
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  BookOpen,
  Brain,
  TrendingUp,
  Users,
  Clock,
  Sparkles,
  ArrowRight,
  Eye,
  Target,
} from "lucide-react";
import newsData from "../data/tempNews.js";

function ReaderDashboard() {
  const [history, setHistory] = useState([]);
  const [readerEvents, setReaderEvents] = useState([]);

  useEffect(() => {
    try {
      const storedHistory = JSON.parse(
        localStorage.getItem("techpulse-history") || "[]"
      );
      setHistory(Array.isArray(storedHistory) ? storedHistory : []);
    } catch (error) {
      console.error("Unable to read reading history:", error);
      setHistory([]);
    }

    try {
      const storedEvents = JSON.parse(
        localStorage.getItem("techpulse-reader-events") || "[]"
      );
      setReaderEvents(Array.isArray(storedEvents) ? storedEvents : []);
    } catch (error) {
      console.error("Unable to read reader events:", error);
      setReaderEvents([]);
    }
  }, []);

  const analytics = useMemo(() => {
    const readArticles = history
      .map((item) => {
        const article = newsData.find((news) => news.id === item.id);

        return article
          ? { ...article, viewedAt: item.viewedAt }
          : null;
      })
      .filter(Boolean);

    const categoryCounts = readArticles.reduce((counts, article) => {
      counts[article.category] = (counts[article.category] || 0) + 1;
      return counts;
    }, {});

    const authorCounts = readArticles.reduce((counts, article) => {
      counts[article.author] = (counts[article.author] || 0) + 1;
      return counts;
    }, {});

    const topCategory = Object.entries(categoryCounts).sort(
      (a, b) => b[1] - a[1]
    )[0];

    const topAuthors = Object.entries(authorCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    const readIds = new Set(readArticles.map((article) => article.id));

    const recommendations = newsData
      .filter((article) => !readIds.has(article.id))
      .sort((a, b) => {
        const aMatch = a.category === topCategory?.[0] ? 1 : 0;
        const bMatch = b.category === topCategory?.[0] ? 1 : 0;

        return bMatch - aMatch;
      })
      .slice(0, 3);

    const suggestedTopics = Object.keys(
      newsData.reduce((topics, article) => {
        if (!categoryCounts[article.category]) {
          topics[article.category] = true;
        }
        return topics;
      }, {})
    ).slice(0, 5);

    const interestPercentage = topCategory
      ? Math.round((topCategory[1] / readArticles.length) * 100)
      : 0;

    const lastSevenDays = Array.from({ length: 7 }, (_, index) => {
      const date = new Date();
      date.setHours(0, 0, 0, 0);
      date.setDate(date.getDate() - (6 - index));

      const count = readArticles.filter((article) => {
        const viewedDate = new Date(article.viewedAt);

        return (
          !Number.isNaN(viewedDate.getTime()) &&
          viewedDate.toDateString() === date.toDateString()
        );
      }).length;

      return {
        label: date.toLocaleDateString("en-US", {
          weekday: "short",
        }),
        count,
      };
    });

    // Count all tracked reader events
    const eventCounts = readerEvents.reduce((counts, event) => {
      const type = event.eventType;
      if (type) counts[type] = (counts[type] || 0) + 1;
      return counts;
    }, {});

    // Most searched terms
    const searchCounts = readerEvents
      .filter((event) => event.eventType === "search" && event.searchQuery)
      .reduce((counts, event) => {
        const term = event.searchQuery.trim().toLowerCase();
        if (term) counts[term] = (counts[term] || 0) + 1;
        return counts;
      }, {});

    const topSearches = Object.entries(searchCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    // Most bookmarked categories
    const bookmarkCounts = readerEvents
      .filter((event) => event.eventType === "bookmark" && event.category)
      .reduce((counts, event) => {
        counts[event.category] = (counts[event.category] || 0) + 1;
        return counts;
      }, {});

    const topBookmarkedCategories = Object.entries(bookmarkCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    // Reading time analysis
    const readingTimeEvents = readerEvents.filter(
      (event) =>
        event.eventType === "reading_time" &&
        Number.isFinite(Number(event.durationSeconds))
    );

    const totalReadingSeconds = readingTimeEvents.reduce(
      (total, event) =>
        total + Math.max(0, Number(event.durationSeconds)),
      0
    );

    const averageReadingSeconds = readingTimeEvents.length
      ? Math.round(totalReadingSeconds / readingTimeEvents.length)
      : 0;

    const engagementSummary = [
      `${eventCounts.article_visit || 0} article visits recorded`,
      `${eventCounts.search || 0} searches performed`,
      `${eventCounts.bookmark || 0} articles bookmarked`,
      `${eventCounts.article_share || 0} article shares`,
    ];

    return {
      readArticles,
      categoryCounts,
      topCategory,
      topAuthors,
      recommendations,
      suggestedTopics,
      interestPercentage,
      lastSevenDays,
      eventCounts,
      topSearches,
      topBookmarkedCategories,
      totalReadingSeconds,
      averageReadingSeconds,
      engagementSummary,
    };
  }, [history, readerEvents]);

  const {
    readArticles,
    categoryCounts,
    topCategory,
    topAuthors,
    recommendations,
    suggestedTopics,
    interestPercentage,
    lastSevenDays,
    eventCounts,
    topSearches,
    topBookmarkedCategories,
    totalReadingSeconds,
    averageReadingSeconds,
  } = analytics;

  const stats = [
    {
      title: "Articles Explored",
      value: readArticles.length,
      icon: BookOpen,
    },
    {
      title: "Topics Explored",
      value: Object.keys(categoryCounts).length,
      icon: TrendingUp,
    },
    {
      title: "Authors Explored",
      value: new Set(readArticles.map((article) => article.author)).size,
      icon: Users,
    },
    {
      title: "Top Interest",
      value: topCategory ? topCategory[0] : "Not available",
      icon: Brain,
    },
  ];

  const maxActivity = Math.max(
    ...lastSevenDays.map((day) => day.count),
    1
  );

  return (
    <main className="min-h-screen bg-[#080d18] px-5 py-12 text-white md:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div>
          <p className="flex items-center gap-2 font-semibold tracking-widest text-cyan-400">
            <Activity size={18} />
            READER ANALYTICS
          </p>

          <h1 className="mt-3 text-3xl font-bold md:text-5xl">
            AI Reader <span className="text-cyan-400">Dashboard</span>
          </h1>

          <p className="mt-4 text-gray-400">
            Explore your reading habits, interests and personalized
            recommendations.
          </p>
        </div>

        {/* Statistics */}
        <section className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="rounded-2xl border border-white/10 bg-[#101827] p-6"
              >
                <Icon className="text-cyan-400" size={27} />

                <p className="mt-5 text-sm text-gray-400">
                  {stat.title}
                </p>

                <h2 className="mt-2 break-words text-2xl font-bold">
                  {stat.value}
                </h2>
              </div>
            );
          })}
        </section>

        {/* Reader Insights */}
        <section className="mt-8 rounded-2xl border border-cyan-400/20 bg-[#101827] p-6">
          <div className="flex items-center gap-3">
            <Brain className="text-cyan-400" size={28} />

            <h2 className="text-xl font-bold">
              Reader Insights
            </h2>
          </div>

          <p className="mt-4 leading-7 text-gray-300">
            {topCategory
              ? `Your most explored topic is ${topCategory[0]}. You have viewed ${topCategory[1]} articles in this category. Your reading preferences can help personalize your news experience.`
              : "Start reading technology articles to discover your interests and generate personalized insights."}
          </p>

          <p className="mt-3 text-xs text-gray-500">
            These insights are currently generated from your reading
            history. Actual AI analysis will be integrated with the backend.
          </p>
        </section>

        {/* Interest Indicator */}
        <section className="mt-8 rounded-2xl border border-white/10 bg-[#101827] p-6">
          <div className="flex items-center gap-3">
            <Target className="text-cyan-400" size={26} />

            <h2 className="text-xl font-bold">
              Reader Interest Indicator
            </h2>
          </div>

          {topCategory ? (
            <div className="mt-6">
              <div className="flex flex-wrap justify-between gap-3">
                <p className="text-gray-300">
                  Strongest interest:{" "}
                  <span className="font-semibold text-cyan-400">
                    {topCategory[0]}
                  </span>
                </p>

                <span className="font-bold text-cyan-400">
                  {interestPercentage}%
                </span>
              </div>

              <div className="mt-3 h-3 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-cyan-400 transition-all"
                  style={{ width: `${interestPercentage}%` }}
                />
              </div>

              <p className="mt-3 text-xs text-gray-500">
                Percentage of your recorded article views belonging to
                your most explored category.
              </p>
            </div>
          ) : (
            <p className="mt-4 text-gray-400">
              No reading data available to calculate your interest.
            </p>
          )}
        </section>

        {/* AI Engagement Summary */}
        <section className="mt-8 rounded-2xl border border-white/10 bg-[#101827] p-6">
          <div className="flex items-center gap-3">
            <Activity className="text-cyan-400" size={26} />

            <h2 className="text-xl font-bold">
              Reader <span className="text-cyan-400">Engagement Summary</span>
            </h2>
          </div>

          <p className="mt-2 text-sm text-gray-400">
            A summary of interactions recorded during your visit to TechPulse.
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Article Visits", value: eventCounts.article_visit || 0 },
              { label: "Searches", value: eventCounts.search || 0 },
              { label: "Bookmarks", value: eventCounts.bookmark || 0 },
              { label: "Shares", value: eventCounts.article_share || 0 },
            ].map((item) => (
              <div key={item.label} className="rounded-xl bg-white/5 p-4">
                <p className="text-sm text-gray-400">{item.label}</p>
                <p className="mt-2 text-2xl font-bold text-cyan-400">
                  {item.value}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div>
              <h3 className="font-semibold">Most Searched Terms</h3>

              {topSearches.length > 0 ? (
                <div className="mt-3 space-y-3">
                  {topSearches.map(([term, count]) => (
                    <div key={term} className="flex justify-between gap-3 text-sm">
                      <span className="capitalize text-gray-300">{term}</span>
                      <span className="text-cyan-400">{count} searches</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-sm text-gray-400">
                  No searches recorded yet.
                </p>
              )}
            </div>

            <div>
              <h3 className="font-semibold">Most Bookmarked Categories</h3>

              {topBookmarkedCategories.length > 0 ? (
                <div className="mt-3 space-y-3">
                  {topBookmarkedCategories.map(([category, count]) => (
                    <div key={category} className="flex justify-between gap-3 text-sm">
                      <span className="text-gray-300">{category}</span>
                      <span className="text-cyan-400">{count} bookmarks</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-sm text-gray-400">
                  No bookmarks recorded yet.
                </p>
              )}
            </div>
          </div>

          <div className="mt-6 rounded-xl bg-white/5 p-4">
            <h3 className="font-semibold">Reading Engagement</h3>

            <p className="mt-2 text-sm text-gray-300">
              Total recorded reading time:{" "}
              <span className="font-semibold text-cyan-400">
                {Math.floor(totalReadingSeconds / 60)} min{" "}
                {totalReadingSeconds % 60} sec
              </span>
            </p>

            <p className="mt-1 text-sm text-gray-300">
              Average per tracked article session:{" "}
              <span className="font-semibold text-cyan-400">
                {averageReadingSeconds} sec
              </span>
            </p>
          </div>

          <p className="mt-4 text-xs text-gray-500">
            This summary is calculated from locally recorded reader events.
            It is behavior-based analytics, not an actual AI-generated analysis yet.
          </p>
        </section>

        {/* Reading Patterns */}
        <section className="mt-8 rounded-2xl border border-white/10 bg-[#101827] p-6">
          <div className="flex items-center gap-3">
            <Clock className="text-cyan-400" size={25} />

            <h2 className="text-xl font-bold">
              Reading Patterns
            </h2>
          </div>

          <p className="mt-2 text-sm text-gray-400">
            Your article views over the last seven days.
          </p>

          <div className="mt-8 flex h-44 items-end justify-between gap-3">
            {lastSevenDays.map((day) => (
              <div
                key={day.label}
                className="flex h-full flex-1 flex-col items-center justify-end gap-2"
              >
                <span className="text-xs text-gray-400">
                  {day.count}
                </span>

                <div
                  className="w-full max-w-12 rounded-t-lg bg-cyan-400 transition-all"
                  style={{
                    height: `${Math.max(
                      (day.count / maxActivity) * 100,
                      4
                    )}%`,
                  }}
                />

                <span className="text-xs text-gray-400">
                  {day.label}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Category Breakdown */}
        <section className="mt-8 rounded-2xl border border-white/10 bg-[#101827] p-6">
          <h2 className="text-xl font-bold">
            Preferred <span className="text-cyan-400">Topics</span>
          </h2>

          {Object.keys(categoryCounts).length === 0 ? (
            <p className="mt-5 text-gray-400">
              No reading data available yet. Start exploring news articles.
            </p>
          ) : (
            <div className="mt-6 space-y-5">
              {Object.entries(categoryCounts)
                .sort((a, b) => b[1] - a[1])
                .map(([category, count]) => (
                  <div key={category}>
                    <div className="mb-2 flex justify-between gap-4 text-sm">
                      <span className="text-gray-300">{category}</span>
                      <span className="text-cyan-400">
                        {count} views
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-cyan-400"
                        style={{
                          width: `${
                            (count / readArticles.length) * 100
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
            </div>
          )}
        </section>

        {/* Frequently Viewed Authors */}
        <section className="mt-8 rounded-2xl border border-white/10 bg-[#101827] p-6">
          <div className="flex items-center gap-3">
            <Users className="text-cyan-400" size={25} />

            <h2 className="text-xl font-bold">
              Frequently Viewed Authors
            </h2>
          </div>

          {topAuthors.length === 0 ? (
            <p className="mt-4 text-gray-400">
              Authors will appear here as you explore articles.
            </p>
          ) : (
            <div className="mt-5 space-y-4">
              {topAuthors.map(([author, count]) => (
                <div
                  key={author}
                  className="flex items-center justify-between gap-4 rounded-xl bg-white/5 p-4"
                >
                  <span className="text-gray-200">{author}</span>

                  <span className="text-sm text-cyan-400">
                    {count} views
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Suggested Topics */}
        <section className="mt-8 rounded-2xl border border-white/10 bg-[#101827] p-6">
          <div className="flex items-center gap-3">
            <Sparkles className="text-cyan-400" size={25} />

            <h2 className="text-xl font-bold">
              Suggested Topics
            </h2>
          </div>

          <p className="mt-2 text-sm text-gray-400">
            Explore categories you have not viewed yet.
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            {suggestedTopics.length > 0 ? (
              suggestedTopics.map((topic) => (
                <Link
                  key={topic}
                  to={`/news?category=${encodeURIComponent(topic)}`}
                  className="rounded-full border border-cyan-400/30 px-4 py-2 text-sm text-cyan-400 transition hover:bg-cyan-400 hover:text-[#080d18]"
                >
                  {topic}
                </Link>
              ))
            ) : (
              <p className="text-gray-400">
                You have explored all available topics!
              </p>
            )}
          </div>
        </section>

        {/* Personalized Recommendations */}
        <section className="mt-8 rounded-2xl border border-white/10 bg-[#101827] p-6">
          <div className="flex items-center gap-3">
            <TrendingUp className="text-cyan-400" size={25} />

            <h2 className="text-xl font-bold">
              Recommended <span className="text-cyan-400">Articles</span>
            </h2>
          </div>

          <p className="mt-2 text-sm text-gray-400">
            Unread articles prioritized by your most explored topic.
          </p>

          {recommendations.length === 0 ? (
            <p className="mt-5 text-gray-400">
              No new recommendations available right now.
            </p>
          ) : (
            <div className="mt-6 grid gap-5 md:grid-cols-3">
              {recommendations.map((article) => (
                <Link
                  key={article.id}
                  to={`/article/${article.id}`}
                  className="group overflow-hidden rounded-xl border border-white/10 bg-[#080d18] transition hover:border-cyan-400/50"
                >
                  <img
                    src={article.image}
                    alt={article.title}
                    className="h-44 w-full object-cover transition duration-300 group-hover:scale-105"
                  />

                  <div className="p-4">
                    <p className="text-xs font-semibold text-cyan-400">
                      {article.category}
                    </p>

                    <h3 className="mt-3 font-semibold leading-6 transition group-hover:text-cyan-400">
                      {article.title}
                    </h3>

                    <p className="mt-3 line-clamp-2 text-sm text-gray-400">
                      {article.description}
                    </p>

                    <span className="mt-4 flex items-center gap-2 text-sm text-cyan-400">
                      Read Article
                      <ArrowRight size={15} />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Recent Reader Activity */}
        <section className="mt-8 rounded-2xl border border-white/10 bg-[#101827] p-6">
          <div className="flex items-center gap-3">
            <Eye className="text-cyan-400" size={25} />

            <h2 className="text-xl font-bold">
              Recent Reader Activity
            </h2>
          </div>

          {readArticles.length === 0 ? (
            <p className="mt-4 text-gray-400">
              Your reading activity will appear here.
            </p>
          ) : (
            <div className="mt-5 space-y-4">
              {readArticles.slice(0, 5).map((article, index) => (
                <Link
                  key={`${article.id}-${index}`}
                  to={`/article/${article.id}`}
                  className="flex items-center justify-between gap-4 rounded-xl bg-white/5 p-4 transition hover:bg-white/10"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-gray-200">
                      {article.title}
                    </p>

                    <p className="mt-1 text-xs text-gray-400">
                      {article.category}
                    </p>
                  </div>

                  <span className="shrink-0 text-xs text-cyan-400">
                    Viewed
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Reading History Link */}
        <Link
          to="/history"
          className="mt-8 inline-flex items-center gap-2 text-cyan-400 hover:underline"
        >
          View Complete Reading History
          <ArrowRight size={17} />
        </Link>

      </div>
    </main>
  );
}

export default ReaderDashboard;
