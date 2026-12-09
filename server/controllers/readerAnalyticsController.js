
const ReaderEvent = require("../models/ReaderEvent");

const getReaderAnalytics = async (req, res) => {
  try {
    const events = await ReaderEvent.find({
      user: req.user._id,
    })
      .populate("article", "title category author")
      .sort({ createdAt: -1 })
      .limit(500)
      .lean();

    const topicCounts = {};
    const articleCounts = {};
    const authorCounts = {};
    const searchCounts = {};
    const dailyActivity = {};

    let totalReadingTime = 0;

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    events.forEach((event) => {
      // Topic preferences
      const topic =
        event.topic || event.article?.category;

      if (topic) {
        topicCounts[topic] = (topicCounts[topic] || 0) + 1;
      }

      // Frequently viewed articles
      if (
        event.article &&
        ["article_view", "article_visit"].includes(event.eventType)
      ) {
        const articleId = event.article._id.toString();

        if (!articleCounts[articleId]) {
          articleCounts[articleId] = {
            title: event.article.title,
            category: event.article.category,
            views: 0,
          };
        }

        articleCounts[articleId].views++;
      }

      // Frequently viewed authors
      if (
        event.article?.author &&
        ["article_view", "article_visit"].includes(event.eventType)
      ) {
        const author = event.article.author;
        authorCounts[author] = (authorCounts[author] || 0) + 1;
      }

      // Search patterns
      if (event.eventType === "search" && event.searchQuery) {
        const search = event.searchQuery.trim().toLowerCase();

        if (search) {
          searchCounts[search] = (searchCounts[search] || 0) + 1;
        }
      }

      // Reading time
      if (event.eventType === "reading_time") {
        totalReadingTime += event.readingTime || 0;
      }

      // Last 7 days activity
      if (new Date(event.createdAt) >= sevenDaysAgo) {
        const date = new Date(event.createdAt)
          .toISOString()
          .split("T")[0];

        dailyActivity[date] = (dailyActivity[date] || 0) + 1;
      }
    });

    const sortByCount = (data) =>
      Object.entries(data)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count);

    const topArticles = Object.values(articleCounts)
      .sort((a, b) => b.views - a.views)
      .slice(0, 5);

    const topTopics = sortByCount(topicCounts).slice(0, 5);
    const topAuthors = sortByCount(authorCounts).slice(0, 5);
    const topSearches = sortByCount(searchCounts).slice(0, 5);

    const preferredTopic = topTopics[0]?.name || "Not enough data";

    res.status(200).json({
      success: true,
      analytics: {
        totalEvents: events.length,
        totalReadingTime,
        preferredTopic,
        topTopics,
        topArticles,
        topAuthors,
        topSearches,
        dailyActivity,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to generate reader analytics",
      error: error.message,
    });
  }
};

module.exports = {
  getReaderAnalytics,
};

