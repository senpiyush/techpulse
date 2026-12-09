
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import NewsCard from "../components/NewsCard";

const API_URL = `${(
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "")}/articles`;

const categories = [
  "All",
  "AI",
  "Web Development",
  "Cybersecurity",
  "Cloud",
  "Mobile",
  "Gadgets",
  "Startups",
];

const categoryMapping = {
  AI: ["AI", "ARTIFICIAL INTELLIGENCE"],
  "Web Development": ["WEB DEVELOPMENT"],
  Cybersecurity: ["CYBERSECURITY"],
  Cloud: ["CLOUD"],
  Mobile: ["MOBILE", "SMARTPHONES"],
  Gadgets: ["GADGETS"],
  Startups: ["STARTUPS"],
};

function News() {
  const [searchParams, setSearchParams] = useSearchParams();

  const searchQuery = searchParams.get("search") || "";
  const urlCategory = searchParams.get("category") || "All";

  const validCategory = categories.includes(urlCategory)
    ? urlCategory
    : "All";

  const [newsData, setNewsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  const [selectedCategory, setSelectedCategory] =
    useState(validCategory);

  const [sortOrder, setSortOrder] = useState("latest");
  const [currentPage, setCurrentPage] = useState(1);

  const articlesPerPage = 6;

  // Fetch articles from backend
  useEffect(() => {
    const controller = new AbortController();

    const fetchArticles = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(API_URL, {
          method: "GET",
          headers: {
            Accept: "application/json",
          },
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(
            `Failed to fetch articles. Status: ${response.status}`
          );
        }

        const result = await response.json();

        const articles = Array.isArray(result)
          ? result
          : Array.isArray(result.articles)
          ? result.articles
          : Array.isArray(result.data)
          ? result.data
          : Array.isArray(result.data?.articles)
          ? result.data.articles
          : [];

        const formattedArticles = articles.map((article) => ({
          ...article,
          id: article.legacyId ?? article._id,
        }));

        setNewsData(formattedArticles);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Articles fetching failed:", err);
          setError(err.message || "Unable to load articles.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchArticles();

    return () => controller.abort();
  }, [retryCount]);

  // Sync category with URL
  useEffect(() => {
    setSelectedCategory(validCategory);
    setCurrentPage(1);
  }, [validCategory]);

  // Track search events locally
  useEffect(() => {
    const query = searchQuery.trim();

    if (!query) return;

    try {
      const events = JSON.parse(
        localStorage.getItem("techpulse-reader-events") || "[]"
      );

      const lastSearch = events.find(
        (event) => event.eventType === "search"
      );

      if (lastSearch?.searchQuery === query) return;

      const searchEvent = {
        eventType: "search",
        searchQuery: query,
        timestamp: new Date().toISOString(),
      };

      localStorage.setItem(
        "techpulse-reader-events",
        JSON.stringify([searchEvent, ...events].slice(0, 100))
      );
    } catch (err) {
      console.error("Search event tracking failed:", err);
    }
  }, [searchQuery]);

  // Reset pagination on search
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  // Filter and sort articles
  const filteredNews = newsData
    .filter((news) => {
      const category = news.category?.toUpperCase() || "";

      const matchesCategory =
        selectedCategory === "All" ||
        categoryMapping[selectedCategory]?.includes(category);

      const query = searchQuery.toLowerCase();

      const matchesSearch =
        (news.title || "").toLowerCase().includes(query) ||
        (news.description || "").toLowerCase().includes(query) ||
        (news.category || "").toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    })
    .sort((a, b) => {
      const dateA = new Date(a.date).getTime() || 0;
      const dateB = new Date(b.date).getTime() || 0;

      return sortOrder === "latest"
        ? dateB - dateA
        : dateA - dateB;
    });

  const totalPages = Math.ceil(
    filteredNews.length / articlesPerPage
  );

  const startIndex = (currentPage - 1) * articlesPerPage;

  const currentArticles = filteredNews.slice(
    startIndex,
    startIndex + articlesPerPage
  );

  // Category change
  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    setCurrentPage(1);

    const updatedParams = new URLSearchParams(searchParams);

    if (category === "All") {
      updatedParams.delete("category");
    } else {
      updatedParams.set("category", category);
    }

    setSearchParams(updatedParams);
  };

  // Sorting
  const handleSortChange = (order) => {
    setSortOrder(order);
    setCurrentPage(1);
  };

  // Clear search
  const handleClearSearch = () => {
    const updatedParams = new URLSearchParams(searchParams);

    updatedParams.delete("search");

    setSearchParams(updatedParams);
    setCurrentPage(1);
  };

  return (
    <div className="min-h-screen bg-[#080d18] px-6 py-12 text-white">
      <div className="mx-auto max-w-7xl">

        {/* Page Header */}
        <div className="mb-10">
          <h1 className="mb-3 text-4xl font-bold">
            Latest Technology News
          </h1>

          <p className="text-gray-400">
            Explore the latest updates from the world of technology.
          </p>
        </div>

        {/* Search Results */}
        {searchQuery && (
          <div className="mb-6 flex flex-wrap items-center gap-3">
            <p className="text-gray-400">
              Search results for:{" "}
              <span className="text-cyan-400">
                {searchQuery}
              </span>
            </p>

            <button
              onClick={handleClearSearch}
              className="text-sm text-red-400 hover:text-red-300"
            >
              Clear Search
            </button>
          </div>
        )}

        {/* Filters */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-3">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => handleCategoryChange(category)}
                className={`rounded-full px-5 py-2 text-sm transition ${
                  selectedCategory === category
                    ? "bg-cyan-400 text-black"
                    : "border border-white/10 text-gray-300 hover:border-cyan-400"
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          <select
            value={sortOrder}
            onChange={(e) => handleSortChange(e.target.value)}
            className="rounded-lg border border-white/10 bg-[#111827] px-4 py-2 text-white outline-none"
          >
            <option value="latest">Latest First</option>
            <option value="oldest">Oldest First</option>
          </select>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="py-20 text-center">
            <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-cyan-400 border-t-transparent" />

            <p className="text-gray-400">
              Loading latest articles...
            </p>
          </div>
        )}

        {/* Error State */}
        {!loading && error && (
          <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-8 text-center">
            <p className="mb-3 text-red-400">
              {error}
            </p>

            <button
              onClick={() => setRetryCount((count) => count + 1)}
              className="rounded-lg bg-cyan-400 px-5 py-2 font-medium text-black"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Articles */}
        {!loading && !error && (
          <>
            {currentArticles.length > 0 ? (
              <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {currentArticles.map((news) => (
                  <NewsCard
                    key={news.id}
                    news={news}
                  />
                ))}
              </div>
            ) : (
              <p className="py-16 text-center text-gray-400">
                No articles found.
              </p>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-12 flex items-center justify-center gap-4">
                <button
                  onClick={() =>
                    setCurrentPage((page) => page - 1)
                  }
                  disabled={currentPage === 1}
                  className="rounded-lg border border-white/10 px-5 py-2 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                <span className="text-gray-300">
                  Page {currentPage} of {totalPages}
                </span>

                <button
                  onClick={() =>
                    setCurrentPage((page) => page + 1)
                  }
                  disabled={currentPage === totalPages}
                  className="rounded-lg border border-white/10 px-5 py-2 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}

      </div>
    </div>
  );
}

export default News;
