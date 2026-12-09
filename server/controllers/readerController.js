
const User = require("../models/User");
const Article = require("../models/Article");

// Get Saved Articles
const getBookmarks = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate("bookmarks");

    res.status(200).json({
      success: true,
      count: user.bookmarks.length,
      bookmarks: user.bookmarks,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch bookmarks",
      error: error.message,
    });
  }
};

// Add Article to Bookmarks
const addBookmark = async (req, res) => {
  try {
    const { articleId } = req.body;

    if (!articleId) {
      return res.status(400).json({
        success: false,
        message: "Article ID is required",
      });
    }

    const article = await Article.findById(articleId);

    if (!article) {
      return res.status(404).json({
        success: false,
        message: "Article not found",
      });
    }

    const alreadySaved = req.user.bookmarks.some(
      (id) => id.toString() === articleId
    );

    if (alreadySaved) {
      return res.status(409).json({
        success: false,
        message: "Article is already bookmarked",
      });
    }

    req.user.bookmarks.push(article._id);
    await req.user.save();

    res.status(200).json({
      success: true,
      message: "Article bookmarked successfully",
      bookmarks: req.user.bookmarks,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to bookmark article",
      error: error.message,
    });
  }
};

// Remove Article from Bookmarks
const removeBookmark = async (req, res) => {
  try {
    const { articleId } = req.params;

    req.user.bookmarks = req.user.bookmarks.filter(
      (id) => id.toString() !== articleId
    );

    await req.user.save();

    res.status(200).json({
      success: true,
      message: "Bookmark removed successfully",
      bookmarks: req.user.bookmarks,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to remove bookmark",
      error: error.message,
    });
  }
};

// Add Article to Reading History
const addReadingHistory = async (req, res) => {
  try {
    const { articleId } = req.body;

    if (!articleId) {
      return res.status(400).json({
        success: false,
        message: "Article ID is required",
      });
    }

    const article = await Article.findById(articleId);

    if (!article) {
      return res.status(404).json({
        success: false,
        message: "Article not found",
      });
    }

    req.user.readingHistory = req.user.readingHistory.filter(
      (item) => item.article.toString() !== articleId
    );

    req.user.readingHistory.unshift({
      article: article._id,
      viewedAt: new Date(),
    });

    // Keep only the latest 20 articles
    req.user.readingHistory = req.user.readingHistory.slice(0, 20);

    await req.user.save();

    res.status(200).json({
      success: true,
      message: "Reading history updated successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update reading history",
      error: error.message,
    });
  }
};

// Get Reading History
const getReadingHistory = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate("readingHistory.article");

    res.status(200).json({
      success: true,
      count: user.readingHistory.length,
      readingHistory: user.readingHistory,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch reading history",
      error: error.message,
    });
  }
};

// Clear Reading History
const clearReadingHistory = async (req, res) => {
  try {
    req.user.readingHistory = [];

    await req.user.save();

    res.status(200).json({
      success: true,
      message: "Reading history cleared successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to clear reading history",
      error: error.message,
    });
  }
};

module.exports = {
  getBookmarks,
  addBookmark,
  removeBookmark,
  addReadingHistory,
  getReadingHistory,
  clearReadingHistory,
};
