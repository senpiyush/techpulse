
import { useState } from "react";
import { Routes, Route, Link, Outlet, Navigate } from "react-router-dom";
import {
  ArrowRight,
  TrendingUp,
  BrainCircuit,
  Code2,
  ShieldCheck,
  Cloud,
  Smartphone,
  Laptop,
  Rocket,
  Zap,
  Mail,
} from "lucide-react";

import Navbar from "./components/Navbar";
import newsData from "./data/tempNews.js";
import NewsCard from "./components/NewsCard";

import ArticleDetails from "./pages/ArticleDetails";
import Trending from "./pages/Trending";
import News from "./pages/News";
import SavedArticles from "./pages/SavedArticles";
import ReadingHistory from "./pages/ReadingHistory";
import PersonalizedFeed from "./pages/PersonalizedFeed";
import ReaderDashboard from "./pages/ReaderDashboard";
import About from "./pages/About";

import Login from "./pages/Login";
import Register from "./pages/Register";
import ProtectedRoute from "./components/ProtectedRoute";

const categories = [
  { name: "AI", icon: BrainCircuit },
  { name: "Web Development", icon: Code2 },
  { name: "Cybersecurity", icon: ShieldCheck },
  { name: "Cloud", icon: Cloud },
  { name: "Mobile", icon: Smartphone },
  { name: "Gadgets", icon: Laptop },
  { name: "Startups", icon: Rocket },
];

const newsletterTopics = [
  "AI",
  "Web Development",
  "Cybersecurity",
  "Cloud",
  "Mobile",
  "Gadgets",
  "Startups",
];

function Home() {
  const featuredNews = newsData[0];
  const trendingNews = newsData.slice(1, 4);
  const latestNews = newsData.slice(1, 7);

  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterTopicsSelected, setNewsletterTopicsSelected] =
    useState(["AI", "Web Development"]);
  const [newsletterFrequency, setNewsletterFrequency] =
    useState("Weekly");
  const [newsletterMessage, setNewsletterMessage] = useState("");

  const toggleNewsletterTopic = (topic) => {
    setNewsletterTopicsSelected((prev) =>
      prev.includes(topic)
        ? prev.filter((item) => item !== topic)
        : [...prev, topic]
    );
  };

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();

    if (!newsletterEmail.trim()) {
      setNewsletterMessage("Please enter your email address.");
      return;
    }

    if (newsletterTopicsSelected.length === 0) {
      setNewsletterMessage("Please select at least one topic.");
      return;
    }

    const subscription = {
      email: newsletterEmail.trim(),
      topics: newsletterTopicsSelected,
      frequency: newsletterFrequency,
      subscribedAt: new Date().toISOString(),
    };

    localStorage.setItem(
      "techpulse-newsletter-preferences",
      JSON.stringify(subscription)
    );

    setNewsletterMessage(
      "Successfully subscribed! Your preferences have been saved."
    );
  };

  return (
    <main className="min-h-screen bg-[#080d18] text-white">
      {/* Hero Section */}
      <section className="px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <p className="mb-4 font-semibold uppercase tracking-[0.3em] text-cyan-400">
            Technology • Innovation • Future
          </p>

          <h1 className="max-w-3xl text-4xl font-bold leading-tight md:text-6xl">
            Stay Ahead of the
            <span className="text-cyan-400"> Technology Curve.</span>
          </h1>

          <p className="mt-6 max-w-2xl text-lg leading-8 text-gray-400">
            Discover the latest technology news, AI breakthroughs, and digital
            innovations — personalized around your interests.
          </p>

          <Link
            to="/news"
            className="mt-8 inline-flex items-center gap-2 rounded-lg bg-cyan-400 px-6 py-3 font-semibold text-black transition hover:bg-cyan-300"
          >
            Explore Latest News <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Breaking News */}
      <section className="px-6">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 rounded-xl border border-cyan-400/20 bg-cyan-400/5 p-5 md:flex-row md:items-center">
          <div className="flex shrink-0 items-center gap-2">
            <TrendingUp className="text-cyan-400" size={20} />
            <span className="font-bold text-cyan-400">
              BREAKING NEWS
            </span>
          </div>

          <Link
            to={`/article/${featuredNews.id}`}
            className="text-gray-200 transition hover:text-cyan-400"
          >
            {featuredNews.title}
          </Link>
        </div>
      </section>

      {/* Technology Categories */}
      <section className="mx-auto mt-20 max-w-7xl px-6">
        <div className="mb-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-cyan-400">
            Explore Technology
          </p>

          <h2 className="text-3xl font-bold">
            Browse <span className="text-cyan-400">Categories</span>
          </h2>

          <p className="mt-3 text-gray-400">
            Explore the latest updates across different technology fields.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {categories.map((category) => {
            const Icon = category.icon;

            return (
              <Link
                key={category.name}
                to={`/news?category=${encodeURIComponent(category.name)}`}
                className="group flex items-center gap-4 rounded-xl border border-white/10 bg-[#101827] p-5 transition hover:-translate-y-1 hover:border-cyan-400/50 hover:bg-cyan-400/5"
              >
                <div className="rounded-lg bg-cyan-400/10 p-3">
                  <Icon size={23} className="text-cyan-400" />
                </div>

                <span className="font-semibold text-gray-200 transition group-hover:text-cyan-400">
                  {category.name}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Story */}
      <section className="mx-auto mt-20 max-w-7xl px-6">
        <div className="mb-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-cyan-400">
            Editor's Pick
          </p>

          <h2 className="text-3xl font-bold">
            Featured <span className="text-cyan-400">Story</span>
          </h2>
        </div>

        <Link
          to={`/article/${featuredNews.id}`}
          className="group grid overflow-hidden rounded-2xl border border-white/10 bg-[#101827] md:grid-cols-2"
        >
          <div className="h-64 overflow-hidden md:h-full">
            <img
              src={featuredNews.image}
              alt={featuredNews.title}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
          </div>

          <div className="flex flex-col justify-center p-8 md:p-12">
            <span className="mb-4 w-fit rounded-full bg-cyan-400/10 px-4 py-2 text-xs font-semibold text-cyan-400">
              {featuredNews.category}
            </span>

            <h3 className="text-2xl font-bold leading-snug transition group-hover:text-cyan-400 md:text-3xl">
              {featuredNews.title}
            </h3>

            <p className="mt-5 leading-7 text-gray-400">
              {featuredNews.description}
            </p>

            <div className="mt-6 flex items-center gap-2 text-sm text-gray-400">
              <span>{featuredNews.author}</span>
              <span>•</span>
              <span>{featuredNews.readTime}</span>
            </div>

            <span className="mt-8 flex items-center gap-2 font-semibold text-cyan-400">
              Read Full Story <ArrowRight size={18} />
            </span>
          </div>
        </Link>
      </section>

      {/* Trending News */}
      <section className="mx-auto mt-20 max-w-7xl px-6">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 flex items-center gap-2 text-sm font-semibold uppercase tracking-widest text-cyan-400">
              <TrendingUp size={17} />
              Popular Stories
            </p>

            <h2 className="text-3xl font-bold">
              Trending <span className="text-cyan-400">News</span>
            </h2>
          </div>

          <Link
            to="/trending"
            className="flex items-center gap-2 text-sm font-semibold text-cyan-400 hover:text-cyan-300"
          >
            View All Trending <ArrowRight size={18} />
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {trendingNews.map((news) => (
            <NewsCard key={news.id} news={news} />
          ))}
        </div>
      </section>

      {/* Latest News */}
      <section className="mx-auto mt-20 max-w-7xl px-6 pb-20">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-widest text-cyan-400">
              Stay Updated
            </p>

            <h2 className="text-3xl font-bold">
              Latest <span className="text-cyan-400">News</span>
            </h2>
          </div>

          <Link
            to="/news"
            className="flex items-center gap-2 text-sm font-semibold text-cyan-400 hover:text-cyan-300"
          >
            View All News <ArrowRight size={18} />
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {latestNews.map((news) => (
            <NewsCard key={news.id} news={news} />
          ))}
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="border-y border-white/10 bg-[#101827] px-6 py-16">
        <div className="mx-auto max-w-4xl">
          <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-cyan-400/10">
            <Mail size={28} className="text-cyan-400" />
          </div>

          <p className="mb-3 text-center text-sm font-semibold uppercase tracking-widest text-cyan-400">
            TechPulse Newsletter
          </p>

          <h2 className="text-center text-3xl font-bold md:text-4xl">
            Stay Updated with the
            <span className="text-cyan-400"> Future of Tech.</span>
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-center leading-7 text-gray-400">
            Choose your favorite technology topics and how often you want
            to receive newsletter updates.
          </p>

          <form
            onSubmit={handleNewsletterSubmit}
            className="mt-8 rounded-2xl border border-white/10 bg-[#080d18] p-6"
          >
            <label className="mb-2 block text-sm font-semibold">
              Email Address
            </label>

            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Enter your email address"
              className="w-full rounded-lg border border-white/10 bg-[#101827] px-5 py-3 text-white outline-none transition placeholder:text-gray-500 focus:border-cyan-400"
            />

            <div className="mt-7">
              <h3 className="font-semibold">
                Choose Your Topics
              </h3>

              <div className="mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                {newsletterTopics.map((topic) => (
                  <label
                    key={topic}
                    className="flex cursor-pointer items-center gap-3 rounded-lg border border-white/10 p-3 text-sm text-gray-300 transition hover:border-cyan-400/50"
                  >
                    <input
                      type="checkbox"
                      checked={newsletterTopicsSelected.includes(topic)}
                      onChange={() => toggleNewsletterTopic(topic)}
                      className="accent-cyan-400"
                    />
                    {topic}
                  </label>
                ))}
              </div>
            </div>

            <div className="mt-7">
              <label className="mb-3 block font-semibold">
                Newsletter Frequency
              </label>

              <select
                value={newsletterFrequency}
                onChange={(e) => setNewsletterFrequency(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-[#101827] px-5 py-3 text-white outline-none focus:border-cyan-400"
              >
                <option value="Daily">Daily</option>
                <option value="Weekly">Weekly</option>
                <option value="Monthly">Monthly</option>
              </select>
            </div>

            <button
              type="submit"
              className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-cyan-400 px-6 py-3 font-semibold text-black transition hover:bg-cyan-300"
            >
              Subscribe <ArrowRight size={18} />
            </button>

            {newsletterMessage && (
              <p
                role="status"
                className="mt-5 text-center text-sm text-cyan-400"
              >
                {newsletterMessage}
              </p>
            )}
          </form>

          <p className="mt-4 text-center text-xs text-gray-500">
            No spam. Just useful technology updates.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#080d18] px-6 pt-14 pb-8">
        <div className="mx-auto grid max-w-7xl gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <Link to="/" className="flex items-center gap-2 text-2xl font-bold">
              <Zap className="text-cyan-400" size={27} />
              Tech<span className="text-cyan-400">Pulse</span>
            </Link>

            <p className="mt-5 max-w-xs text-sm leading-7 text-gray-400">
              Your personalized destination for technology news,
              innovation, and the future of digital technology.
            </p>
          </div>

          {/* Explore */}
          <div>
            <h3 className="mb-5 font-bold text-white">Explore</h3>

            <div className="flex flex-col gap-3 text-sm text-gray-400">
              <Link to="/" className="transition hover:text-cyan-400">Home</Link>
              <Link to="/news" className="transition hover:text-cyan-400">Latest News</Link>
              <Link to="/trending" className="transition hover:text-cyan-400">Trending</Link>
              <Link to="/personalized" className="transition hover:text-cyan-400">Personalized Feed</Link>
            </div>
          </div>

          {/* Reader */}
          <div>
            <h3 className="mb-5 font-bold text-white">Your Account</h3>

            <div className="flex flex-col gap-3 text-sm text-gray-400">
              <Link to="/saved" className="transition hover:text-cyan-400">Saved Articles</Link>
              <Link to="/history" className="transition hover:text-cyan-400">Reading History</Link>
              <Link to="/dashboard" className="transition hover:text-cyan-400">AI Dashboard</Link>
              <Link to="/about" className="transition hover:text-cyan-400">About Us</Link>
            </div>
          </div>

          {/* Categories */}
          <div>
            <h3 className="mb-5 font-bold text-white">Categories</h3>

            <div className="flex flex-col gap-3 text-sm text-gray-400">
              {categories.map((category) => (
                <Link
                  key={category.name}
                  to={`/news?category=${encodeURIComponent(category.name)}`}
                  className="transition hover:text-cyan-400"
                >
                  {category.name}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="mx-auto mt-12 max-w-7xl border-t border-white/10 pt-6 text-center text-sm text-gray-500">
          © {new Date().getFullYear()} TechPulse. All rights reserved.
        </div>
      </footer>
    </main>
  );
}

// Layout for authenticated pages
function ProtectedLayout() {
  return (
    <>
      <Navbar />
      <Outlet />
    </>
  );
}

function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Protected Routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<ProtectedLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/article/:id" element={<ArticleDetails />} />
          <Route path="/trending" element={<Trending />} />
          <Route path="/saved" element={<SavedArticles />} />
          <Route path="/history" element={<ReadingHistory />} />
          <Route path="/personalized" element={<PersonalizedFeed />} />
          <Route path="/dashboard" element={<ReaderDashboard />} />
          <Route path="/news" element={<News />} />
          <Route path="/about" element={<About />} />
        </Route>
      </Route>

      {/* Unknown Routes */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
