
const express = require("express");

const router = express.Router();

const {
  getArticles,
  getArticleById,
  createArticle,
} = require("../controllers/articleController");

// GET all articles
router.get("/", getArticles);

// GET single article
router.get("/:id", getArticleById);

// CREATE article
router.post("/", createArticle);

module.exports = router;
