
const ReaderEvent = require("../models/ReaderEvent");
const Article = require("../models/Article");
const generateAIResponse = require("../services/geminiService");

// AI Reader Behavior Analysis
const analyzeReaderBehavior = async (req, res) => {
  try {
    // Fetch user's latest reading activities
    const events = await ReaderEvent.find({
      user: req.user._id,
    })
      .populate("article", "title category author")
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    if (events.length === 0) {
      return res.status(200).json({
        success: true,
        message: "Not enough reader activity for AI analysis yet.",
        aiAnalysis: null,
      });
    }

    // Fetch available articles for recommendations
    const articles = await Article.find()
      .select("title description category author")
      .limit(50)
      .lean();

    // Prepare reader activity summary
    const readerActivity = events.map((event) => ({
      eventType: event.eventType,
      topic: event.topic,
      searchQuery: event.searchQuery,
      readingTime: event.readingTime,
      article: event.article
        ? {
            title: event.article.title,
            category: event.article.category,
            author: event.article.author,
          }
        : null,
      date: event.createdAt,
    }));

    // Prepare available article list
    const availableArticles = articles.map((article) => ({
      id: article._id.toString(),
      title: article.title,
      description: article.description,
      category: article.category,
      author: article.author,
    }));

    const prompt = `
You are an AI-powered technology news recommendation assistant.

Analyze the following reader activity and available articles.

READER ACTIVITY:
${JSON.stringify(readerActivity)}

AVAILABLE ARTICLES:
${JSON.stringify(availableArticles)}

Your tasks:
1. Identify the reader's preferred technology topics.
2. Understand their reading and search behavior.
3. Generate a short personalized behavior summary.
4. Suggest topics the reader may enjoy exploring.
5. Recommend relevant articles ONLY from the available article list.
6. Explain briefly why each recommended article matches the reader's interests.

Return ONLY valid JSON in this exact structure:

{
  "behaviorSummary": "Short personalized analysis",
  "preferredTopics": ["AI", "Web Development"],
  "suggestedTopics": ["Cloud", "Cybersecurity"],
  "recommendations": [
    {
      "articleId": "EXACT_ID_FROM_AVAILABLE_ARTICLES",
      "reason": "Why this article is relevant"
    }
  ],
  "readingInsights": [
    "Reader insight 1",
    "Reader insight 2"
  ]
}

Rules:
- Never invent article IDs.
- Recommend only articles from the available article list.
- Do not claim a preference without supporting activity.
- If data is insufficient, clearly mention it.
- Return JSON only, without Markdown fences.
`;

    // Generate actual AI analysis using Gemini
    const aiResponse = await generateAIResponse(prompt);

    let parsedAnalysis;

    try {
      const cleanedResponse = aiResponse
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/\s*```$/, "")
        .trim();

      parsedAnalysis = JSON.parse(cleanedResponse);
    } catch (error) {
      return res.status(502).json({
        success: false,
        message: "Gemini returned an invalid JSON response",
        aiResponse,
      });
    }

    // Match AI recommendations with real MongoDB articles
    const articleMap = new Map(
      articles.map((article) => [
        article._id.toString(),
        article,
      ])
    );

    const recommendations = (
      Array.isArray(parsedAnalysis.recommendations)
        ? parsedAnalysis.recommendations
        : []
    )
      .filter((item) => articleMap.has(item.articleId))
      .map((item) => ({
        article: articleMap.get(item.articleId),
        reason: item.reason,
      }));

    res.status(200).json({
      success: true,
      message: "AI reader analysis generated successfully",
      aiAnalysis: {
        behaviorSummary: parsedAnalysis.behaviorSummary,
        preferredTopics: parsedAnalysis.preferredTopics,
        suggestedTopics: parsedAnalysis.suggestedTopics,
        readingInsights: parsedAnalysis.readingInsights,
        recommendations,
      },
    });
  } catch (error) {
    console.error("AI Analysis Error:", error.message);

    res.status(500).json({
      success: false,
      message: "AI reader analysis failed",
      error: error.message,
    });
  }
};

module.exports = {
  analyzeReaderBehavior,
};
