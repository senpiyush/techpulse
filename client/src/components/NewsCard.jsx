
import { useState } from "react";
import { Link } from "react-router-dom";
import { Bookmark } from "lucide-react";

function NewsCard({ news }) {
  const [saved, setSaved] = useState(() => {
    const bookmarks = JSON.parse(
      localStorage.getItem("techpulse-bookmarks") || "[]"
    );

    return bookmarks.includes(news.id);
  });

  function saveReaderEvent(event) {
    try {
      const events = JSON.parse(
        localStorage.getItem("techpulse-reader-events") || "[]"
      );

      localStorage.setItem(
        "techpulse-reader-events",
        JSON.stringify([event, ...events].slice(0, 100))
      );
    } catch (error) {
      console.error("Bookmark event tracking failed:", error);
    }
  }

  function toggleBookmark() {
    const bookmarks = JSON.parse(
      localStorage.getItem("techpulse-bookmarks") || "[]"
    );

    const isCurrentlySaved = bookmarks.includes(news.id);

    let updatedBookmarks;

    if (isCurrentlySaved) {
      updatedBookmarks = bookmarks.filter((id) => id !== news.id);

      saveReaderEvent({
        eventType: "bookmark_remove",
        articleId: news.id,
        title: news.title,
        category: news.category,
        author: news.author,
        timestamp: new Date().toISOString(),
      });
    } else {
      updatedBookmarks = [...bookmarks, news.id];

      saveReaderEvent({
        eventType: "bookmark",
        articleId: news.id,
        title: news.title,
        category: news.category,
        author: news.author,
        timestamp: new Date().toISOString(),
      });
    }

    localStorage.setItem(
      "techpulse-bookmarks",
      JSON.stringify(updatedBookmarks)
    );

    setSaved(!isCurrentlySaved);
  }

  return (
    <article className="group overflow-hidden rounded-2xl border border-white/10 bg-[#101827] transition duration-300 hover:-translate-y-1 hover:border-cyan-400/40">

      <Link to={`/article/${news.id}`}>
        <div className="h-52 overflow-hidden">
          <img
            src={news.image}
            alt={news.title}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        </div>
      </Link>

      <div className="p-5">

        <div className="flex items-center justify-between">
          <span className="text-xs font-bold tracking-wider text-cyan-400">
            {news.category}
          </span>

          <button
            onClick={toggleBookmark}
            aria-label={saved ? "Remove bookmark" : "Save article"}
            className="rounded-lg p-2 text-gray-400 transition hover:bg-white/10 hover:text-cyan-400"
          >
            <Bookmark
              size={20}
              fill={saved ? "currentColor" : "none"}
              className={saved ? "text-cyan-400" : ""}
            />
          </button>
        </div>

        <Link to={`/article/${news.id}`}>
          <h2 className="mt-3 text-xl font-bold leading-snug text-white transition group-hover:text-cyan-400">
            {news.title}
          </h2>
        </Link>

        <p className="mt-3 text-sm leading-6 text-gray-400">
          {news.description}
        </p>

        <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-gray-500">
          <span>{news.author}</span>
          <span>{news.readTime}</span>
        </div>

      </div>
    </article>
  );
}

export default NewsCard;
