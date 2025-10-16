import React, { useState } from "react";
import { Sparkles, Loader2, Copy, Check } from "lucide-react";

export default function AIContentRepurposer() {
  const [inputText, setInputText] = useState("");
  const [generatedTweet, setGeneratedTweet] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    if (!inputText.trim()) {
      setError("Please enter some text to repurpose");
      return;
    }

    setLoading(true);
    setError("");
    setGeneratedTweet("");

    try {
      const response = await fetch("http://localhost:8000/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text: inputText }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate tweet");
      }

      const data = await response.json();
      setGeneratedTweet(data.tweet);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedTweet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="ai-repurposer-container">
      <div className="ai-repurposer-wrapper">
        <div className="ai-repurposer-header">
          <div className="ai-repurposer-header-content">
            <Sparkles className="ai-repurposer-icon" />
            <h1 className="ai-repurposer-title">AI Content Repurposer</h1>
          </div>
          <p className="ai-repurposer-subtitle">
            Transform your long-form content into catchy, engaging tweets ✨
          </p>
        </div>

        <div className="ai-repurposer-card">
          <div>
            <label className="ai-repurposer-input-label">Your Content</label>
            <textarea
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Paste your paragraph here... (e.g., article excerpt, blog post, product description)"
              className="ai-repurposer-textarea"
            />
            <div className="ai-repurposer-input-meta">
              <span className="ai-repurposer-char-count">
                {inputText.length} characters
              </span>
              {inputText && (
                <button
                  onClick={() => setInputText("")}
                  className="ai-repurposer-clear-btn"
                >
                  Clear
                </button>
              )}
            </div>
          </div>

          <button
            onClick={handleGenerate}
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
                Generate Tweet
              </>
            )}
          </button>

          {error && <div className="ai-repurposer-error">{error}</div>}

          {generatedTweet && (
            <div className="ai-repurposer-tweet-container">
              <div className="ai-repurposer-tweet-header">
                <h3 className="ai-repurposer-tweet-title">
                  Your Generated Tweet
                </h3>
                <button onClick={handleCopy} className="ai-repurposer-copy-btn">
                  {copied ? (
                    <>
                      <Check className="ai-repurposer-check-icon" />
                      <span className="ai-repurposer-copy-text copied">
                        Copied!
                      </span>
                    </>
                  ) : (
                    <>
                      <Copy />
                      <span className="ai-repurposer-copy-text">Copy</span>
                    </>
                  )}
                </button>
              </div>
              <div className="ai-repurposer-tweet-content">
                <p className="ai-repurposer-tweet-text">{generatedTweet}</p>
              </div>
              <div className="ai-repurposer-tweet-meta">
                {generatedTweet.length} characters
              </div>
            </div>
          )}
        </div>

        <div className="ai-repurposer-tips">
          <h3 className="ai-repurposer-tips-title">💡 Tips for Best Results</h3>
          <ul className="ai-repurposer-tips-list">
            <li className="ai-repurposer-tip-item">
              <span className="ai-repurposer-tip-bullet">•</span>
              <span>
                Keep your input between 100-500 characters for optimal results
              </span>
            </li>
            <li className="ai-repurposer-tip-item">
              <span className="ai-repurposer-tip-bullet">•</span>
              <span>
                The AI will automatically add relevant emojis and hashtags
              </span>
            </li>
            <li className="ai-repurposer-tip-item">
              <span className="ai-repurposer-tip-bullet">•</span>
              <span>
                Generated tweets are designed to be engaging and shareable
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}
