
import { Link } from "react-router-dom";
import newsData from "../data/tempNews.js";
import NewsCard from "../components/NewsCard";
import { TrendingUp, Flame } from "lucide-react";

function Trending() {
  return (
    <main className="min-h-screen bg-[#080d18] px-6 py-12 text-white">
      <div className="mx-auto max-w-7xl">

        <div className="mb-10">
          <div className="flex items-center gap-2 text-cyan-400">
            <TrendingUp size={22} />
            <span className="font-semibold uppercase tracking-widest text-sm">
              What's Popular
            </span>
          </div>

          <h1 className="mt-4 text-4xl font-bold md:text-5xl">
            Trending <span className="text-cyan-400">Now</span>
          </h1>

          <p className="mt-4 text-gray-400">
            Explore the hottest stories in technology and innovation.
          </p>
        </div>

        <div className="mb-8 flex items-center gap-2">
          <Flame className="text-orange-400" />
          <h2 className="text-xl font-semibold">Popular Stories</h2>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {newsData.map((news) => (
            <NewsCard key={news.id} news={news} />
          ))}
        </div>

        <div className="mt-12">
          <Link
            to="/"
            className="text-cyan-400 hover:underline"
          >
            ← Back to Home
          </Link>
        </div>

      </div>
    </main>
  );
}

export default Trending;
