
const express = require("express");
const router = express.Router();

const jwt = require("jsonwebtoken");
const User = require("../models/User");

const {
  getBookmarks,
  addBookmark,
  removeBookmark,
  addReadingHistory,
  getReadingHistory,
  clearReadingHistory,
} = require("../controllers/readerController");

// Authentication Middleware
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Not authorized. Please login first.",
      });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User no longer exists",
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};

// All reader routes require authentication
router.use(protect);

// Bookmarks
router.get("/bookmarks", getBookmarks);
router.post("/bookmarks", addBookmark);
router.delete("/bookmarks/:articleId", removeBookmark);

// Reading History
router.get("/history", getReadingHistory);
router.post("/history", addReadingHistory);
router.delete("/history", clearReadingHistory);

module.exports = router;
