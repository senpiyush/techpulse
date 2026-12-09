
const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const {
  registerUser,
  loginUser,
  getMyProfile,
  updateFollowedTopics,
} = require("../controllers/authController");

const router = express.Router();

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

// Register
router.post("/register", registerUser);

// Login
router.post("/login", loginUser);

// Get Profile
router.get("/me", protect, getMyProfile);

// Update Followed Topics
router.put("/followed-topics", protect, updateFollowedTopics);

module.exports = router;
