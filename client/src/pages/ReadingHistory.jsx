
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Clock, Trash2 } from "lucide-react";
import newsData from "../data/tempNews.js";
import NewsCard from "../components/NewsCard";


function ReadingHistory() {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const storedHistory = JSON.parse(
      localStorage.getItem("techpulse-history") || "[]"
    );

    const articles = storedHistory
      .map((item) => ({
        ...newsData.find((news) => news.id === item.id),
        viewedAt: item.viewedAt,
      }))
      .filter((article) => article.id);

    setHistory(articles);
  }, []);

  const clearHistory = () => {
    localStorage.removeItem("techpulse-history");
    setHistory([]);
  };

  return (
    <main className="min-h-screen bg-[#080d18] px-6 py-12 text-white">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 flex items-center gap-2 text-cyan-400">
              <Clock size={18} /> YOUR ACTIVITY
            </p>

            <h1 className="text-3xl font-bold md:text-4xl">
              Reading <span className="text-cyan-400">History</span>
            </h1>

            <p className="mt-3 text-gray-400">
              Revisit the articles you have recently read.
            </p>
          </div>

          {history.length > 0 && (
            <button
              onClick={clearHistory}
              className="flex items-center gap-2 rounded-lg border border-red-400/30 px-4 py-2 text-red-400 hover:bg-red-400/10"
            >
              <Trash2 size={17} />
              Clear History
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-[#101827] py-16 text-center">
            <Clock className="mx-auto mb-4 text-gray-500" size={40} />

            <h2 className="text-xl font-bold">
              No Reading History Yet
            </h2>

            <p className="mt-2 text-gray-400">
              Open some articles to see them here.
            </p>

            <Link
              to="/news"
              className="mt-6 inline-block rounded-lg bg-cyan-400 px-5 py-3 font-semibold text-black"
            >
              Explore News
            </Link>
          </div>
        ) : (
          <>
            <p className="mb-6 text-sm text-gray-400">
              {history.length} recently viewed articles
            </p>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {history.map((article) => (
                <div key={article.id}>
                  <NewsCard news={article} />

                  <p className="mt-2 text-xs text-gray-500">
                    Viewed: {new Date(article.viewedAt).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}

export default ReadingHistory;
