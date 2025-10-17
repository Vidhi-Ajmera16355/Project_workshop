import React, { useState, useEffect } from "react";
import {
  Sparkles,
  Loader2,
  Copy,
  Check,
  FileText,
  Heart,
  TrendingUp,
  Sun,
  Moon,
} from "lucide-react";
import "./App.css";

export default function AIContentRepurposer() {
  const [inputText, setInputText] = useState("");
  const [activeTab, setActiveTab] = useState("tweet");
  const [results, setResults] = useState({
    tweet: null,
    summary: null,
    sentiment: null,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");
  const [darkMode, setDarkMode] = useState(false);

  const API_BASE = "http://localhost:8000";

  // Initialize dark mode from system preference or localStorage
  useEffect(() => {
    const savedDarkMode = localStorage.getItem("darkMode");
    const systemPrefersDark = window.matchMedia(
      "(prefers-color-scheme: dark)"
    ).matches;

    if (savedDarkMode !== null) {
      setDarkMode(JSON.parse(savedDarkMode));
    } else {
      setDarkMode(systemPrefersDark);
    }
  }, []);

  // Apply dark mode class to document
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
      document.body.classList.add("dark-mode");
    } else {
      document.documentElement.classList.remove("dark");
      document.body.classList.remove("dark-mode");
    }
    localStorage.setItem("darkMode", JSON.stringify(darkMode));
  }, [darkMode]);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
  };

  const handleGenerate = async (type) => {
    if (!inputText.trim()) {
      setError("Please enter some text to analyze");
      return;
    }

    const minLength = type === "summary" || type === "all" ? 50 : 10;
    if (inputText.length < minLength) {
      setError(`Please enter at least ${minLength} characters for ${type}`);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const endpoints = {
        tweet: "/generate",
        summary: "/summarize",
        sentiment: "/sentiment",
        all: "/analyze-all",
      };

      const response = await fetch(`${API_BASE}${endpoints[type]}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: inputText }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || "Failed to generate content");
      }

      const data = await response.json();

      if (type === "all") {
        setResults({
          tweet: data.tweet,
          summary: data.summary,
          sentiment: {
            label: data.sentiment,
            confidence: data.sentiment_confidence,
          },
        });
      } else {
        setResults((prev) => ({
          ...prev,
          [type]:
            type === "tweet"
              ? data.tweet
              : type === "summary"
              ? data.summary
              : { label: data.sentiment, confidence: data.confidence },
        }));
      }
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text, type) => {
    navigator.clipboard.writeText(text);
    setCopied(type);
    setTimeout(() => setCopied(""), 2000);
  };

  const clearAll = () => {
    setInputText("");
    setResults({ tweet: null, summary: null, sentiment: null });
    setError("");
  };

  const getSentimentColor = (sentiment) => {
    return sentiment === "POSITIVE"
      ? "positive-sentiment"
      : "negative-sentiment";
  };

  const getSentimentEmoji = (sentiment) => {
    return sentiment === "POSITIVE" ? "😊" : "😔";
  };

  return (
    <div className="ai-repurposer-container">
      <div className="ai-repurposer-wrapper">
        {/* Header */}
        <div className="ai-repurposer-header">
          <div className="ai-repurposer-header-top">
            <div className="ai-repurposer-header-content">
              <Sparkles className="ai-repurposer-icon" />
              <h1 className="ai-repurposer-title">AI Content Assistant</h1>
            </div>
            <button
              onClick={toggleDarkMode}
              className="dark-mode-toggle"
              aria-label={
                darkMode ? "Switch to light mode" : "Switch to dark mode"
              }
            >
              {darkMode ? (
                <Sun className="dark-mode-icon" />
              ) : (
                <Moon className="dark-mode-icon" />
              )}
            </button>
          </div>
          <p className="ai-repurposer-subtitle">
            Transform, summarize, and analyze your content with AI ✨
          </p>
        </div>

        {/* Main Card */}
        <div className="ai-repurposer-card">
          {/* Input Section */}
          <div>
            <label className="ai-repurposer-input-label">Your Content</label>
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Paste your text here... (article, blog post, product description, etc.)"
              className="ai-repurposer-textarea"
            />
            <div className="ai-repurposer-input-meta">
              <span className="ai-repurposer-char-count">
                {inputText.length} characters
              </span>
              {inputText && (
                <button onClick={clearAll} className="ai-repurposer-clear-btn">
                  Clear All
                </button>
              )}
            </div>
          </div>

          {/* Tabs */}
          <div className="tabs-container">
            <button
              onClick={() => setActiveTab("tweet")}
              className={`tab-btn ${activeTab === "tweet" ? "active" : ""}`}
            >
              <Sparkles className="tab-icon" />
              Tweet
            </button>
            <button
              onClick={() => setActiveTab("summary")}
              className={`tab-btn ${activeTab === "summary" ? "active" : ""}`}
            >
              <FileText className="tab-icon" />
              Summary
            </button>
            <button
              onClick={() => setActiveTab("sentiment")}
              className={`tab-btn ${activeTab === "sentiment" ? "active" : ""}`}
            >
              <Heart className="tab-icon" />
              Sentiment
            </button>
            <button
              onClick={() => setActiveTab("all")}
              className={`tab-btn ${activeTab === "all" ? "active" : ""}`}
            >
              <TrendingUp className="tab-icon" />
              All
            </button>
          </div>

          {/* Generate Button */}
          <button
            onClick={() => handleGenerate(activeTab)}
            disabled={loading || !inputText.trim()}
            className="ai-repurposer-generate-btn"
          >
            {loading ? (
              <>
                <Loader2 className="ai-repurposer-spinner" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles />
                Generate{" "}
                {activeTab === "all"
                  ? "All"
                  : activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
              </>
            )}
          </button>

          {/* Error Message */}
          {error && <div className="ai-repurposer-error">{error}</div>}

          {/* Results Section */}
          <div className="results-container">
            {/* Tweet Result */}
            {results.tweet && (
              <ResultCard
                title="Generated Tweet"
                content={results.tweet}
                onCopy={() => handleCopy(results.tweet, "tweet")}
                copied={copied === "tweet"}
                icon="🐦"
              />
            )}

            {/* Summary Result */}
            {results.summary && (
              <ResultCard
                title="Summary"
                content={results.summary}
                onCopy={() => handleCopy(results.summary, "summary")}
                copied={copied === "summary"}
                icon="📝"
              />
            )}

            {/* Sentiment Result */}
            {results.sentiment && (
              <div className="sentiment-card">
                <div className="sentiment-header">
                  <h3 className="sentiment-title">💭 Sentiment Analysis</h3>
                </div>
                <div className="sentiment-content">
                  <div className="sentiment-info">
                    <div
                      className={`sentiment-label ${getSentimentColor(
                        results.sentiment.label
                      )}`}
                    >
                      {results.sentiment.label}{" "}
                      {getSentimentEmoji(results.sentiment.label)}
                    </div>
                    <div className="sentiment-confidence">
                      Confidence:{" "}
                      {(results.sentiment.confidence * 100).toFixed(1)}%
                    </div>
                  </div>
                  <div className="sentiment-chart">
                    <svg className="circular-chart" viewBox="0 0 36 36">
                      <path
                        className="circle-bg"
                        d="M18 2.0845
                           a 15.9155 15.9155 0 0 1 0 31.831
                           a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                      <path
                        className={`circle ${
                          results.sentiment.label === "POSITIVE"
                            ? "circle-positive"
                            : "circle-negative"
                        }`}
                        strokeDasharray={`${
                          results.sentiment.confidence * 100
                        }, 100`}
                        d="M18 2.0845
                           a 15.9155 15.9155 0 0 1 0 31.831
                           a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                      <text x="18" y="20.35" className="percentage">
                        {(results.sentiment.confidence * 100).toFixed(0)}%
                      </text>
                    </svg>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Tips Section */}
        <div className="ai-repurposer-tips">
          <h3 className="ai-repurposer-tips-title">💡 Tips for Best Results</h3>
          <ul className="ai-repurposer-tips-list">
            <li className="ai-repurposer-tip-item">
              <span className="ai-repurposer-tip-bullet">•</span>
              <span>For tweets: 100-500 characters work best</span>
            </li>
            <li className="ai-repurposer-tip-item">
              <span className="ai-repurposer-tip-bullet">•</span>
              <span>For summaries: Minimum 50 characters required</span>
            </li>
            <li className="ai-repurposer-tip-item">
              <span className="ai-repurposer-tip-bullet">•</span>
              <span>Sentiment analysis works with any length of text</span>
            </li>
            <li className="ai-repurposer-tip-item">
              <span className="ai-repurposer-tip-bullet">•</span>
              <span>Use "All" tab for complete analysis at once</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

function ResultCard({ title, content, onCopy, copied, icon }) {
  return (
    <div className="result-card">
      <div className="result-header">
        <h3 className="result-title">
          {icon} {title}
        </h3>
        <button onClick={onCopy} className="ai-repurposer-copy-btn">
          {copied ? (
            <>
              <Check className="copy-icon" />
              <span className="copy-text copied">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="copy-icon" />
              <span className="copy-text">Copy</span>
            </>
          )}
        </button>
      </div>
      <div className="result-content">
        <p className="result-text">{content}</p>
      </div>
      <div className="result-meta">{content.length} characters</div>
    </div>
  );
}
