
const express = require("express");

const router = express.Router();

// Test API
router.get("/test", (req, res) => {
  res.status(200).json({
    success: true,
    message: "TechPulse API is working perfectly 🚀",
  });
});

module.exports = router;
