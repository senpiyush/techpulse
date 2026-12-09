
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

const topics = [
  "ARTIFICIAL INTELLIGENCE",
  "WEB DEVELOPMENT",
  "CYBERSECURITY",
  "CLOUD",
  "SMARTPHONES",
  "GADGETS",
  "STARTUPS",
];

function PersonalizedFeed() {
  const { token } = useAuth();

  const [selectedTopics, setSelectedTopics] = useState([]);
  const [savedTopics, setSavedTopics] = useState([]);

  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [loadingAI, setLoadingAI] = useState(true);
  const [aiError, setAiError] = useState("");
  const [savingPreferences, setSavingPreferences] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  // Fetch AI reader analysis
  const fetchAIAnalysis = useCallback(async () => {
    if (!token) {
      setLoadingAI(false);
      setAiError("Please log in to view your AI-powered recommendations.");
      return;
    }

    try {
      setLoadingAI(true);
      setAiError("");

      const response = await fetch(`${API_URL}/ai/analyze`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load AI analysis.");
      }

      setAiAnalysis(result.aiAnalysis || null);
    } catch (error) {
      console.error("AI analysis error:", error);
      setAiError(error.message || "Something went wrong.");
    } finally {
      setLoadingAI(false);
    }
  }, [token]);

  useEffect(() => {
    fetchAIAnalysis();
  }, [fetchAIAnalysis]);

  const toggleTopic = (topic) => {
    setSelectedTopics((prev) =>
      prev.includes(topic)
        ? prev.filter((item) => item !== topic)
        : [...prev, topic]
    );

    setSaveMessage("");
  };

  const selectAllTopics = () => {
    setSelectedTopics([...topics]);
    setSaveMessage("");
  };

  const clearAllTopics = () => {
    setSelectedTopics([]);
    setSaveMessage("");
  };

  // Save selected topics as reader activity in MongoDB
  const savePreferences = async () => {
    if (!token) {
      setSaveMessage("Please log in to save your preferences.");
      return;
    }

    try {
      setSavingPreferences(true);
      setSaveMessage("");

      const response = await fetch(`${API_URL}/reader-events`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          eventType: "topic_selection",
          topic: selectedTopics.join(", "),
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to save preferences.");
      }

      setSavedTopics([...selectedTopics]);
      setSaveMessage("Your preferences have been saved successfully.");

      // Refresh AI recommendations using updated reader activity
      await fetchAIAnalysis();
    } catch (error) {
      console.error("Preference saving error:", error);
      setSaveMessage(error.message || "Unable to save preferences.");
    } finally {
      setSavingPreferences(false);
    }
  };

  const resetChanges = () => {
    setSelectedTopics([...savedTopics]);
    setSaveMessage("");
  };

  const hasChanges =
    JSON.stringify(selectedTopics) !== JSON.stringify(savedTopics);

  const recommendations = aiAnalysis?.recommendations || [];

  return (
    <main className="min-h-screen bg-[#080d18] px-6 py-12 text-white">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <p className="font-semibold tracking-widest text-cyan-400">
          YOUR INTERESTS
        </p>

        <h1 className="mt-3 text-3xl font-bold md:text-5xl">
          Personalized <span className="text-cyan-400">Feed</span>
        </h1>

        <p className="mt-4 text-gray-400">
          Discover technology news and recommendations powered by AI.
        </p>

        {/* Topic Preferences */}
        <section className="mt-10 rounded-2xl border border-white/10 bg-[#101827] p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold">
                Manage Your Interests
              </h2>

              <p className="mt-2 text-sm text-gray-400">
                Select topics you want to explore.
              </p>
            </div>

            <p className="text-sm text-cyan-400">
              {selectedTopics.length} / {topics.length} selected
            </p>
          </div>

          {/* Select / Clear */}
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              onClick={selectAllTopics}
              className="rounded-lg border border-cyan-500/40 px-4 py-2 text-sm text-cyan-400 hover:bg-cyan-500/10"
            >
              Select All
            </button>

            <button
              onClick={clearAllTopics}
              className="rounded-lg border border-gray-700 px-4 py-2 text-sm text-gray-300 hover:border-red-400 hover:text-red-400"
            >
              Clear All
            </button>
          </div>

          {/* Topics */}
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {topics.map((topic) => {
              const isSelected = selectedTopics.includes(topic);

              return (
                <button
                  key={topic}
                  onClick={() => toggleTopic(topic)}
                  className={`rounded-xl border p-4 text-left text-sm font-semibold transition ${
                    isSelected
                      ? "border-cyan-400 bg-cyan-400/10 text-cyan-400"
                      : "border-white/10 text-gray-400 hover:border-cyan-400"
                  }`}
                >
                  <span className="mr-2">
                    {isSelected ? "✓" : "+"}
                  </span>

                  {topic}

                  <span className="mt-2 block text-xs font-normal text-gray-500">
                    {isSelected ? "Selected" : "Not selected"}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Actions */}
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              onClick={savePreferences}
              disabled={!hasChanges || savingPreferences}
              className="rounded-lg bg-cyan-400 px-6 py-3 font-semibold text-black transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {savingPreferences ? "Saving..." : "Save Preferences"}
            </button>

            <button
              onClick={resetChanges}
              disabled={!hasChanges || savingPreferences}
              className="rounded-lg border border-gray-700 px-6 py-3 font-semibold text-gray-300 transition hover:border-cyan-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Reset Changes
            </button>
          </div>

          {hasChanges && (
            <p className="mt-4 text-sm text-yellow-400">
              You have unsaved preference changes.
            </p>
          )}

          {saveMessage && (
            <p className="mt-4 text-sm text-cyan-400">
              {saveMessage}
            </p>
          )}
        </section>

        {/* AI Reader Analysis */}
        <section className="mt-14">
          <div className="mb-7">
            <p className="font-semibold tracking-widest text-cyan-400">
              INTELLIGENT READER ANALYSIS
            </p>

            <h2 className="mt-2 text-2xl font-bold">
              Your Reading <span className="text-cyan-400">Insights</span>
            </h2>

            <p className="mt-2 text-sm text-gray-400">
              AI analyzes your reading activity to understand your interests.
            </p>
          </div>

          {loadingAI ? (
            <div className="rounded-xl border border-white/10 bg-[#101827] p-8 text-center">
              <p className="text-cyan-400">
                Analyzing your reading activity...
              </p>
            </div>
          ) : aiError ? (
            <div className="rounded-xl border border-white/10 bg-[#101827] p-8 text-center">
              <p className="text-gray-300">{aiError}</p>

              <button
                onClick={fetchAIAnalysis}
                className="mt-4 rounded-lg bg-cyan-400 px-5 py-2 font-semibold text-black hover:bg-cyan-300"
              >
                Try Again
              </button>
            </div>
          ) : !aiAnalysis ? (
            <div className="rounded-xl border border-white/10 bg-[#101827] p-8 text-center">
              <h3 className="text-lg font-semibold">
                Not enough reading activity yet
              </h3>

              <p className="mt-2 text-sm text-gray-400">
                Read a few articles to help AI understand your interests and generate personalized insights.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Behavior Summary */}
              <div className="rounded-2xl border border-cyan-500/20 bg-[#101827] p-6">
                <h3 className="text-lg font-bold text-cyan-400">
                  AI Behavior Summary
                </h3>

                <p className="mt-3 leading-7 text-gray-300">
                  {aiAnalysis.behaviorSummary ||
                    "Your reading behavior is being analyzed."}
                </p>
              </div>

              {/* Preferred and Suggested Topics */}
              <div className="grid gap-6 md:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-[#101827] p-6">
                  <h3 className="font-bold">
                    Preferred Topics
                  </h3>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {(aiAnalysis.preferredTopics || []).length > 0 ? (
                      aiAnalysis.preferredTopics.map((topic) => (
                        <span
                          key={topic}
                          className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-2 text-xs text-cyan-400"
                        >
                          {topic}
                        </span>
                      ))
                    ) : (
                      <p className="text-sm text-gray-400">
                        No preferred topics identified yet.
                      </p>
                    )}
                  </div>
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#101827] p-6">
                  <h3 className="font-bold">
                    Suggested Topics
                  </h3>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {(aiAnalysis.suggestedTopics || []).length > 0 ? (
                      aiAnalysis.suggestedTopics.map((topic) => (
                        <span
                          key={topic}
                          className="rounded-full border border-purple-500/30 bg-purple-500/10 px-3 py-2 text-xs text-purple-300"
                        >
                          {topic}
                        </span>
                      ))
                    ) : (
                      <p className="text-sm text-gray-400">
                        No suggested topics available.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Reading Insights */}
              <div className="rounded-2xl border border-white/10 bg-[#101827] p-6">
                <h3 className="text-lg font-bold">
                  Reading Insights
                </h3>

                <ul className="mt-4 space-y-3">
                  {(aiAnalysis.readingInsights || []).map((insight, index) => (
                    <li
                      key={index}
                      className="flex gap-3 text-sm leading-6 text-gray-300"
                    >
                      <span className="text-cyan-400">✦</span>
                      {insight}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </section>

        {/* AI Recommendations */}
        <section className="mt-14">
          <div className="mb-7">
            <p className="font-semibold tracking-widest text-cyan-400">
              AI-POWERED RECOMMENDATIONS
            </p>

            <h2 className="mt-2 text-2xl font-bold">
              Recommended <span className="text-cyan-400">For You</span>
            </h2>

            <p className="mt-2 text-sm text-gray-400">
              Articles selected based on your reading behavior and interests.
            </p>
          </div>

          {loadingAI ? (
            <div className="rounded-xl border border-white/10 bg-[#101827] p-8 text-center text-gray-400">
              Finding articles for you...
            </div>
          ) : recommendations.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-[#101827] p-8 text-center">
              <h3 className="text-lg font-semibold">
                No AI recommendations available
              </h3>

              <p className="mt-2 text-sm text-gray-400">
                Read more articles so AI can generate recommendations based on your interests.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {recommendations.map((item) => {
                const article = item.article;

                if (!article?._id) return null;

                return (
                  <div
                    key={article._id}
                    className="overflow-hidden rounded-2xl border border-white/10 bg-[#101827] transition hover:-translate-y-1 hover:border-cyan-400/50"
                  >
                    {article.image && (
                      <img
                        src={article.image}
                        alt={article.title}
                        className="h-48 w-full object-cover"
                      />
                    )}

                    <div className="p-5">
                      <p className="text-xs font-semibold tracking-wider text-cyan-400">
                        {article.category}
                      </p>

                      <h3 className="mt-3 text-lg font-bold leading-7">
                        {article.title}
                      </h3>

                      <p className="mt-3 text-sm leading-6 text-gray-400">
                        {article.description}
                      </p>

                      <div className="mt-4 rounded-lg bg-cyan-500/5 p-3">
                        <p className="text-xs font-semibold text-cyan-400">
                          WHY THIS ARTICLE?
                        </p>

                        <p className="mt-2 text-sm leading-6 text-gray-300">
                          {item.reason}
                        </p>
                      </div>

                      <Link
                        to={`/article/${article._id}`}
                        className="mt-5 inline-flex items-center gap-2 font-semibold text-cyan-400 hover:text-cyan-300"
                      >
                        Read Article
                        <span>→</span>
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default PersonalizedFeed;
