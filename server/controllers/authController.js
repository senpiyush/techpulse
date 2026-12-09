
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Generate JWT Token
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

// Register User
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide name, email and password",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    });

    const token = generateToken(user._id);

    res.status(201).json({
      success: true,
      message: "Registration successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Registration failed",
      error: error.message,
    });
  }
};

// Login User
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide email and password",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isPasswordCorrect = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Login failed",
      error: error.message,
    });
  }
};

// Get Logged-in User Profile
const getMyProfile = async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        followedTopics: req.user.followedTopics,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch profile",
    });
  }
};

// Update Followed Topics
const updateFollowedTopics = async (req, res) => {
  try {
    const { followedTopics } = req.body;

    if (!Array.isArray(followedTopics)) {
      return res.status(400).json({
        success: false,
        message: "followedTopics must be an array",
      });
    }

    const allowedTopics = [
      "AI",
      "Web Development",
      "Cybersecurity",
      "Cloud",
      "Mobile",
      "Gadgets",
      "Startups",
    ];

    const invalidTopics = followedTopics.filter(
      (topic) =>
        typeof topic !== "string" ||
        !allowedTopics.includes(topic)
    );

    if (invalidTopics.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid topic provided",
        invalidTopics,
      });
    }

    req.user.followedTopics = [...new Set(followedTopics)];

    await req.user.save();

    res.status(200).json({
      success: true,
      message: "Followed topics updated successfully",
      followedTopics: req.user.followedTopics,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to update followed topics",
      error: error.message,
    });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getMyProfile,
  updateFollowedTopics,
};
