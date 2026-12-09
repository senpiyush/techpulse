
const mongoose = require("mongoose");

const readerEventSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    eventType: {
      type: String,
      required: true,
      enum: [
        "article_visit",
        "topic_selection",
        "article_view",
        "reading_time",
        "search",
        "bookmark",
        "share",
      ],
    },

    article: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Article",
      default: null,
    },

    topic: {
      type: String,
      default: "",
    },

    searchQuery: {
      type: String,
      default: "",
    },

    readingTime: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("ReaderEvent", readerEventSchema);
