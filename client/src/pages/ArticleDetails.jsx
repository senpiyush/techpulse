
import { useParams, Link } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "../context/AuthContext";

const API_BASE = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

const API_URL = `${API_BASE}/articles`;
const COMMENTS_API = `${API_BASE}/comments`;
const READER_EVENTS_API = `${API_BASE}/reader-events`;

// Save reader events locally and in MongoDB
const saveReaderEvent = async (event, token, mongoArticleId) => {
  try {
    const events = JSON.parse(
      localStorage.getItem("techpulse-reader-events") || "[]"
    );

    const updatedEvents = [event, ...events].slice(0, 100);

    localStorage.setItem(
      "techpulse-reader-events",
      JSON.stringify(updatedEvents)
    );
  } catch (error) {
    console.error("Unable to save local reader event:", error);
  }

  if (!token || !mongoArticleId) return;

  try {
    const payload = {
      eventType: event.eventType,
      articleId: mongoArticleId,
      topic: event.topic || event.category || "",
      searchQuery: event.searchQuery || "",
      readingTime: event.durationSeconds || 0,
    };

    const response = await fetch(READER_EVENTS_API, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Unable to track reader event.");
    }

    console.log("Reader event saved to MongoDB:", event.eventType);
  } catch (error) {
    console.error("Backend reader event tracking failed:", error);
  }
};

// Normalize articles API response
const getArticlesFromResponse = (result) => {
  if (Array.isArray(result)) return result;
  if (Array.isArray(result.articles)) return result.articles;
  if (Array.isArray(result.data)) return result.data;
  if (Array.isArray(result.data?.articles)) {
    return result.data.articles;
  }

  return [];
};

function ArticleDetails() {
  const { id } = useParams();
  const { token } = useAuth();

  const [articles, setArticles] = useState([]);
  const [article, setArticle] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [readingProgress, setReadingProgress] = useState(0);

  // Comments state
  const [comments, setComments] = useState([]);
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentsError, setCommentsError] = useState("");
  const [newComment, setNewComment] = useState("");
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [commentMessage, setCommentMessage] = useState("");

  const lastVisitedArticle = useRef(null);
  const readingStartTime = useRef(null);

  // Fetch articles from MongoDB
  useEffect(() => {
    const controller = new AbortController();

    const fetchArticle = async () => {
      try {
        setLoading(true);
        setError("");
        setArticle(null);

        const response = await fetch(API_URL, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(
            `Failed to fetch articles. Status: ${response.status}`
          );
        }

        const result = await response.json();
        const fetchedArticles = getArticlesFromResponse(result);

        if (!fetchedArticles.length) {
          throw new Error("No articles available in database.");
        }

        const formattedArticles = fetchedArticles.map((item) => ({
          ...item,
          id: item.legacyId ?? item._id,
        }));

        setArticles(formattedArticles);

        const selectedArticle = formattedArticles.find(
          (item) =>
            String(item.id) === String(id) ||
            String(item._id) === String(id)
        );

        if (!selectedArticle) {
          setError("Article not found.");
          return;
        }

        setArticle(selectedArticle);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Article fetching failed:", err);
          setError(err.message || "Unable to load article.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchArticle();

    return () => controller.abort();
  }, [id]);

  // Save reading history
  useEffect(() => {
    if (!article) return;

    try {
      const history = JSON.parse(
        localStorage.getItem("techpulse-history") || "[]"
      );

      const updatedHistory = [
        {
          id: article.id,
          viewedAt: new Date().toISOString(),
        },
        ...history.filter(
          (item) => String(item.id) !== String(article.id)
        ),
      ].slice(0, 20);

      localStorage.setItem(
        "techpulse-history",
        JSON.stringify(updatedHistory)
      );
    } catch (error) {
      console.error("Reading history update failed:", error);
    }
  }, [article]);

  // Track article visit and reading time
  useEffect(() => {
    if (!article) return;

    if (lastVisitedArticle.current !== String(article._id)) {
      saveReaderEvent(
        {
          eventType: "article_visit",
          articleId: article.id,
          title: article.title,
          category: article.category,
          author: article.author,
          timestamp: new Date().toISOString(),
        },
        token,
        article._id
      );

      lastVisitedArticle.current = String(article._id);
    }

    readingStartTime.current = Date.now();

    return () => {
      if (!readingStartTime.current) return;

      const durationSeconds = Math.floor(
        (Date.now() - readingStartTime.current) / 1000
      );

      if (durationSeconds >= 2) {
        saveReaderEvent(
          {
            eventType: "reading_time",
            articleId: article.id,
            title: article.title,
            category: article.category,
            durationSeconds,
            timestamp: new Date().toISOString(),
          },
          token,
          article._id
        );
      }

      readingStartTime.current = null;
    };
  }, [article, token]);

  // Fetch comments from MongoDB
  useEffect(() => {
    if (!article?._id) return;

    const controller = new AbortController();

    const fetchComments = async () => {
      try {
        setCommentsLoading(true);
        setCommentsError("");
        setCommentMessage("");

        const response = await fetch(
          `${COMMENTS_API}/${article._id}`,
          { signal: controller.signal }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Unable to load comments.");
        }

        setComments(
          Array.isArray(result.comments) ? result.comments : []
        );
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Comments loading failed:", error);
          setCommentsError(error.message || "Unable to load comments.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setCommentsLoading(false);
        }
      }
    };

    fetchComments();

    return () => controller.abort();
  }, [article]);

  // Add comment to MongoDB
  const handleAddComment = async (e) => {
    e.preventDefault();

    const commentText = newComment.trim();

    if (!commentText || !article?._id) return;

    if (!token) {
      setCommentMessage("Please login to post a comment.");
      return;
    }

    try {
      setCommentSubmitting(true);
      setCommentMessage("");
      setCommentsError("");

      const response = await fetch(COMMENTS_API, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          articleId: article._id,
          text: commentText,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to post comment.");
      }

      if (result.comment) {
        setComments((previousComments) => [
          result.comment,
          ...previousComments,
        ]);
      }

      setNewComment("");
      setCommentMessage("Comment posted successfully!");
    } catch (error) {
      console.error("Comment submission failed:", error);
      setCommentMessage(error.message || "Unable to post comment.");
    } finally {
      setCommentSubmitting(false);
    }
  };

  // Reading progress
  useEffect(() => {
    const handleScroll = () => {
      const scrollableHeight =
        document.documentElement.scrollHeight - window.innerHeight;

      if (scrollableHeight <= 0) {
        setReadingProgress(100);
        return;
      }

      const progress = (window.scrollY / scrollableHeight) * 100;

      setReadingProgress(
        Math.min(100, Math.max(0, progress))
      );
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [id]);

  // Share article
  const handleShare = async () => {
    if (!article) return;

    const shareData = {
      title: article.title,
      text: article.description,
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);

        await saveReaderEvent(
          {
            eventType: "share",
            articleId: article.id,
            title: article.title,
            category: article.category,
            shareMethod: "native",
            timestamp: new Date().toISOString(),
          },
          token,
          article._id
        );
      } else {
        await navigator.clipboard.writeText(shareData.url);

        await saveReaderEvent(
          {
            eventType: "share",
            articleId: article.id,
            title: article.title,
            category: article.category,
            shareMethod: "clipboard",
            timestamp: new Date().toISOString(),
          },
          token,
          article._id
        );

        alert("Article link copied!");
      }
    } catch (error) {
      if (error.name !== "AbortError") {
        alert("Unable to share article.");
      }
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#080d18] text-white">
        <div className="mb-4 h-10 w-10 animate-spin rounded-full border-4 border-cyan-400 border-t-transparent" />
        <p className="text-gray-400">Loading article...</p>
      </div>
    );
  }

  // Error state
  if (error || !article) {
    return (
      <div className="min-h-screen bg-[#080d18] p-10 text-white">
        <h1 className="text-3xl font-bold">
          {error === "Article not found."
            ? "Article Not Found"
            : "Unable to Load Article"}
        </h1>

        <p className="mt-3 text-gray-400">{error}</p>

        <Link
          to="/news"
          className="mt-6 inline-block text-cyan-400 hover:underline"
        >
          ← Back to News
        </Link>
      </div>
    );
  }

  // Related articles
  const relatedArticles = articles
    .filter(
      (news) =>
        String(news.id) !== String(article.id) &&
        news.category === article.category
    )
    .slice(0, 3);

  const tags = [
    article.category,
    "Technology",
    "TechPulse",
  ];

  return (
    <main className="min-h-screen bg-[#080d18] text-white">

      {/* Reading Progress */}
      <div className="fixed left-0 top-0 z-50 h-1 w-full bg-gray-800">
        <div
          className="h-full bg-cyan-400 transition-all duration-150"
          style={{ width: `${readingProgress}%` }}
        />
      </div>

      <div className="mx-auto max-w-4xl px-6 py-12">

        <Link
          to="/news"
          className="text-cyan-400 hover:underline"
        >
          ← Back to News
        </Link>

        {/* Article Header */}
        <p className="mt-10 text-sm font-bold tracking-widest text-cyan-400">
          {article.category}
        </p>

        <h1 className="mt-4 text-3xl font-bold leading-tight md:text-5xl">
          {article.title}
        </h1>

        <div className="mt-5 flex flex-wrap gap-2 text-sm text-gray-400">
          <span>{article.author}</span>
          <span>·</span>
          <span>{article.date}</span>
          <span>·</span>
          <span>{article.readTime}</span>
        </div>

        {/* Featured Image */}
        <img
          src={article.image}
          alt={article.title}
          className="mt-8 h-72 w-full rounded-2xl object-cover md:h-[450px]"
        />

        {/* Description */}
        <p className="mt-8 text-xl leading-8 text-gray-300">
          {article.description}
        </p>

        {/* Full Article Content */}
        <article className="mt-10 space-y-8">
          {Array.isArray(article.content) &&
            article.content.map((section, index) => (
              <section key={index}>
                {section.heading && (
                  <h2 className="mb-4 text-2xl font-bold text-white">
                    {section.heading}
                  </h2>
                )}

                {section.paragraph && (
                  <p className="text-lg leading-8 text-gray-300">
                    {section.paragraph}
                  </p>
                )}
              </section>
            ))}
        </article>

        {/* Article Tags */}
        <section className="mt-10">
          <h3 className="mb-3 font-bold">Article Tags</h3>

          <div className="flex flex-wrap gap-3">
            {tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-4 py-2 text-sm text-cyan-300"
              >
                #{tag.replaceAll(" ", "")}
              </span>
            ))}
          </div>
        </section>

        {/* Share Article */}
        <section className="mt-8 border-y border-gray-800 py-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-bold">Enjoyed this article?</h3>
              <p className="mt-1 text-sm text-gray-400">
                Share it with your friends.
              </p>
            </div>

            <button
              onClick={handleShare}
              className="rounded-lg bg-cyan-500 px-5 py-3 font-semibold text-black transition hover:bg-cyan-400"
            >
              Share Article ↗
            </button>
          </div>
        </section>

        {/* Comments Section */}
        <section className="mt-12">
          <h2 className="text-2xl font-bold">
            Comments ({comments.length})
          </h2>

          <p className="mt-2 text-sm text-gray-400">
            Comments are stored in the database.
          </p>

          {/* Add Comment Form */}
          <form onSubmit={handleAddComment} className="mt-6">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder={
                token
                  ? "Write your comment here..."
                  : "Please login to post a comment..."
              }
              rows="4"
              maxLength="1000"
              disabled={!token || commentSubmitting}
              className="w-full resize-y rounded-xl border border-gray-700 bg-[#101827] p-4 text-white outline-none placeholder:text-gray-500 focus:border-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
            />

            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-gray-500">
                {newComment.length}/1000 characters
              </span>

              <button
                type="submit"
                disabled={
                  !token ||
                  !newComment.trim() ||
                  commentSubmitting
                }
                className="rounded-lg bg-cyan-500 px-5 py-3 font-semibold text-black transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {commentSubmitting ? "Posting..." : "Post Comment"}
              </button>
            </div>

            {!token && (
              <p className="mt-3 text-sm text-yellow-400">
                You must login before posting a comment.
              </p>
            )}

            {commentMessage && (
              <p className="mt-3 text-sm text-cyan-400">
                {commentMessage}
              </p>
            )}
          </form>

          {/* Display Comments */}
          <div className="mt-8 space-y-4">
            {commentsLoading ? (
              <p className="text-gray-400">
                Loading comments...
              </p>
            ) : commentsError ? (
              <p className="text-red-400">{commentsError}</p>
            ) : comments.length > 0 ? (
              comments.map((comment) => (
                <div
                  key={comment._id}
                  className="rounded-xl border border-gray-800 bg-[#101827] p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-cyan-400">
                      {comment.user?.name || "Reader"}
                    </p>

                    <span className="text-xs text-gray-500">
                      {comment.createdAt
                        ? new Date(comment.createdAt).toLocaleString()
                        : ""}
                    </span>
                  </div>

                  <p className="mt-3 leading-7 text-gray-300">
                    {comment.text}
                  </p>
                </div>
              ))
            ) : (
              <p className="rounded-xl border border-gray-800 bg-[#101827] p-6 text-center text-gray-400">
                No comments yet. Be the first to comment!
              </p>
            )}
          </div>
        </section>

        {/* Related Stories */}
        <section className="mt-12">
          <h2 className="mb-6 text-2xl font-bold">
            Related Stories
          </h2>

          {relatedArticles.length > 0 ? (
            <div className="grid gap-6 md:grid-cols-3">
              {relatedArticles.map((news) => (
                <Link
                  key={news.id}
                  to={`/article/${news.id}`}
                  className="overflow-hidden rounded-xl border border-gray-800 bg-[#101827] transition hover:-translate-y-1 hover:border-cyan-500"
                >
                  <img
                    src={news.image}
                    alt={news.title}
                    className="h-40 w-full object-cover"
                  />

                  <div className="p-4">
                    <p className="text-xs font-bold text-cyan-400">
                      {news.category}
                    </p>

                    <h3 className="mt-2 font-semibold leading-6">
                      {news.title}
                    </h3>

                    <p className="mt-3 text-sm text-cyan-400">
                      Read Article →
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-gray-400">
              No related stories available yet.
            </p>
          )}
        </section>

        <p className="mt-10 text-center text-sm text-gray-500">
          Reading progress: {Math.round(readingProgress)}%
        </p>

      </div>
    </main>
  );
}

export default ArticleDetails;
