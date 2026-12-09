
const ReaderEvent = require("../models/ReaderEvent");
const Article = require("../models/Article");
const mongoose = require("mongoose");

// Track Reader Event
const trackReaderEvent = async (req, res) => {
  try {
    const {
      eventType,
      articleId,
      topic,
      searchQuery,
      readingTime,
    } = req.body;

    const allowedEvents = [
      "article_visit",
      "topic_selection",
      "article_view",
      "reading_time",
      "search",
      "bookmark",
      "share",
    ];

    if (!allowedEvents.includes(eventType)) {
      return res.status(400).json({
        success: false,
        message: "Invalid event type",
      });
    }

    let article = null;

    if (articleId) {
      if (!mongoose.Types.ObjectId.isValid(articleId)) {
        return res.status(400).json({
          success: false,
          message: "Invalid article ID",
        });
      }

      article = await Article.findById(articleId);

      if (!article) {
        return res.status(404).json({
          success: false,
          message: "Article not found",
        });
      }
    }

    if (
      eventType === "reading_time" &&
      (!Number.isFinite(readingTime) || readingTime < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid reading time is required",
      });
    }

    const readerEvent = await ReaderEvent.create({
      user: req.user._id,
      eventType,
      article: article ? article._id : null,
      topic: topic || "",
      searchQuery: searchQuery || "",
      readingTime: readingTime || 0,
    });

    res.status(201).json({
      success: true,
      message: "Reader event tracked successfully",
      event: readerEvent,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to track reader event",
      error: error.message,
    });
  }
};

// Get Logged-in User's Events
const getReaderEvents = async (req, res) => {
  try {
    const events = await ReaderEvent.find({
      user: req.user._id,
    })
      .populate("article", "title category author")
      .sort({ createdAt: -1 })
      .limit(100);

    res.status(200).json({
      success: true,
      count: events.length,
      events,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch reader events",
      error: error.message,
    });
  }
};

module.exports = {
  trackReaderEvent,
  getReaderEvents,
};
