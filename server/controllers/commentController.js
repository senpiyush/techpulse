
const Comment = require("../models/Comment");
const Article = require("../models/Article");

// Add Comment
const addComment = async (req, res) => {
  try {
    const { articleId, text } = req.body;

    if (!articleId || !text || !text.trim()) {
      return res.status(400).json({
        success: false,
        message: "Article ID and comment text are required",
      });
    }

    if (text.trim().length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Comment cannot exceed 1000 characters",
      });
    }

    const article = await Article.findById(articleId);

    if (!article) {
      return res.status(404).json({
        success: false,
        message: "Article not found",
      });
    }

    const comment = await Comment.create({
      article: articleId,
      user: req.user._id,
      text: text.trim(),
    });

    const populatedComment = await Comment.findById(comment._id)
      .populate("user", "name");

    res.status(201).json({
      success: true,
      message: "Comment added successfully",
      comment: populatedComment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to add comment",
      error: error.message,
    });
  }
};

// Get Comments for an Article
const getComments = async (req, res) => {
  try {
    const { articleId } = req.params;

    const article = await Article.findById(articleId);

    if (!article) {
      return res.status(404).json({
        success: false,
        message: "Article not found",
      });
    }

    const comments = await Comment.find({
      article: articleId,
    })
      .populate("user", "name")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: comments.length,
      comments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch comments",
      error: error.message,
    });
  }
};

module.exports = {
  addComment,
  getComments,
};
