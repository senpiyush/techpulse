
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");

const testRoutes = require("./routes/testRoutes");
const articleRoutes = require("./routes/articleRoutes");
const authRoutes = require("./routes/authRoutes");
const readerRoutes = require("./routes/readerRoutes");
const commentRoutes = require("./routes/commentRoutes");
const readerEventRoutes = require("./routes/readerEventRoutes");
const readerAnalyticsRoutes = require("./routes/readerAnalyticsRoutes");
const aiRoutes = require("./routes/aiRoutes");

const app = express();

app.set("trust proxy", 1);

// Allowed frontend origins
const allowedOrigins = [
  process.env.CLIENT_URL,
  "http://localhost:5173",
].filter(Boolean);

// Allow this project's Vercel deployment URLs
const isAllowedVercelOrigin = (origin) => {
  return /^https:\/\/techpulse(?:-[a-z0-9-]+)?-senpiyushs-projects\.vercel\.app$/.test(
    origin
  );
};

// CORS Configuration
const corsOptions = {
  origin: (origin, callback) => {
    if (
      !origin ||
      allowedOrigins.includes(origin) ||
      isAllowedVercelOrigin(origin)
    ) {
      return callback(null, true);
    }

    console.error("Blocked CORS origin:", origin);
    return callback(new Error("Not allowed by CORS"));
  },
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

app.use(cors(corsOptions));

// Body Parser
app.use(express.json());

// Health Check
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "TechPulse Backend is running 🚀",
  });
});

// API Routes
app.use("/api", testRoutes);
app.use("/api/articles", articleRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/reader", readerRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/reader-events", readerEventRoutes);
app.use("/api/reader-analytics", readerAnalyticsRoutes);
app.use("/api/ai", aiRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error("Server Error:", err.message);

  if (res.headersSent) {
    return next(err);
  }

  res.status(500).json({
    success: false,
    message: "Internal Server Error",
  });
});

// Start Server
const startServer = async () => {
  try {
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`TechPulse server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
