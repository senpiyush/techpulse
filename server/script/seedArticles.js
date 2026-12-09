
const mongoose = require("mongoose");
const path = require("path");
const { pathToFileURL } = require("url");

require("dotenv").config();

const Article = require("../models/Article");

const seedArticles = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error("MONGO_URI is missing from .env");
    }

    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected successfully");

    // Load frontend news data
    const frontendDataPath = path.resolve(
      __dirname,
      "../../client/src/data/tempNews.js"
    );

    const { default: newsData } = await import(
      pathToFileURL(frontendDataPath).href
    );

    if (!Array.isArray(newsData) || newsData.length === 0) {
      throw new Error("No articles found in frontend news data");
    }

    // Insert or update articles
    for (const article of newsData) {
      await Article.findOneAndUpdate(
        { legacyId: article.id },
        {
          $set: {
            legacyId: article.id,
            title: article.title,
            description: article.description,
            category: article.category,
            image: article.image,
            author: article.author,
            date: article.date,
            readTime: article.readTime,
            content: article.content,
          },
        },
        {
          upsert: true,
          new: true,
          runValidators: true,
        }
      );
    }

    console.log("--------------------------------");
    console.log(`${newsData.length} articles migrated successfully!`);
    console.log("--------------------------------");

  } catch (error) {
    console.error("Migration failed:", error.message);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
      console.log("MongoDB connection closed");
    }
  }
};

seedArticles();
