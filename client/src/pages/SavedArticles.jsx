
import { useState, useEffect } from "react";
import newsData from "../data/tempNews.js";
import NewsCard from "../components/NewsCard";
import { Bookmark } from "lucide-react";

function SavedArticles() {
  const [savedNews, setSavedNews] = useState([]);

  useEffect(() => {
    const bookmarks = JSON.parse(
      localStorage.getItem("techpulse-bookmarks") || "[]"
    );

    const articles = newsData.filter((news) =>
      bookmarks.includes(news.id)
    );

    setSavedNews(articles);
  }, []);

  return (
    <main className="min-h-screen bg-[#080d18] px-6 py-12 text-white">
      <div className="mx-auto max-w-7xl">

        <div className="flex items-center gap-3">
          <Bookmark className="text-cyan-400" size={30} />

          <h1 className="text-4xl font-bold">
            Saved <span className="text-cyan-400">Articles</span>
          </h1>
        </div>

        <p className="mt-4 text-gray-400">
          Your personal collection of bookmarked stories.
        </p>

        {savedNews.length > 0 ? (
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {savedNews.map((news) => (
              <NewsCard key={news.id} news={news} />
            ))}
          </div>
        ) : (
          <div className="mt-12 rounded-2xl border border-white/10 bg-[#101827] p-12 text-center">
            <Bookmark className="mx-auto text-gray-500" size={40} />

            <h2 className="mt-5 text-xl font-semibold">
              No saved articles yet
            </h2>

            <p className="mt-2 text-gray-400">
              Bookmark your favourite stories to find them here.
            </p>
          </div>
        )}

      </div>
    </main>
  );
}

export default SavedArticles;
