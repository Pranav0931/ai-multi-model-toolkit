import React, { useState, useEffect } from "react";

const SAMPLE_TEXTS = {
  sentiment: [
    "I absolutely love this AI Multi-Model Toolkit! It is extremely fast and beautifully designed.",
    "This was a terrible experience. The server took forever to respond and the results were mediocre.",
    "The package arrived on time. It is decent, works as expected, but nothing extraordinary."
  ],
  summarize: [
    "Artificial intelligence (AI) is intelligence demonstrated by machines, as opposed to the natural intelligence displayed by animals including humans. AI research has been defined as the field of study of intelligent agents, which refers to any system that perceives its environment and takes actions that maximize its chance of achieving its goals. More specifically, AI is the ability of a computer or robot to perform tasks commonly associated with intelligent beings.",
    "Hugging Face is a French-American company based in New York City that demystifies and democratizes AI. The company develops tools for building applications using machine learning. It is most famous for its transformers library built for natural language processing applications, which allows users to easily download and fine-tune state-of-the-art models for a wide variety of tasks."
  ],
  generate: [
    "In a shocking turn of events, artificial intelligence has",
    "Once upon a time in a faraway galaxy, a small robot named",
    "The secret to building a successful software application is"
  ]
};

const API_BASE = import.meta.env.VITE_API_BASE_URL || "";

export default function App() {
  const [activeTab, setActiveTab] = useState("sentiment");
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  const [modelsInfo, setModelsInfo] = useState([]);
  const [history, setHistory] = useState([]);
  
  // Custom settings for specific tasks
  const [temperature, setTemperature] = useState(0.7);
  const [maxLength, setMaxLength] = useState(100);
  const [sumMinLen, setSumMinLen] = useState(30);
  const [sumMaxLen, setSumMaxLen] = useState(130);

  // Fetch model loading status on mount
  useEffect(() => {
    fetchModelsStatus();
  }, []);

  const fetchModelsStatus = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/models`);
      if (res.ok) {
        const data = await res.json();
        setModelsInfo(data);
      }
    } catch (err) {
      console.error("Failed to fetch model list status:", err);
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setInputText("");
    setResults(null);
    setError(null);
  };

  const handleUseSample = (text) => {
    setInputText(text);
  };

  const handleClear = () => {
    setInputText("");
    setResults(null);
    setError(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    setIsLoading(true);
    setError(null);
    setResults(null);

    let endpoint = "";
    let payload = {};

    if (activeTab === "sentiment") {
      endpoint = `${API_BASE}/api/sentiment`;
      payload = { text: inputText };
    } else if (activeTab === "summarize") {
      endpoint = `${API_BASE}/api/summarize`;
      payload = { 
        text: inputText,
        min_length: parseInt(sumMinLen),
        max_length: parseInt(sumMaxLen)
      };
    } else if (activeTab === "generate") {
      endpoint = `${API_BASE}/api/generate`;
      payload = { 
        text: inputText,
        max_length: parseInt(maxLength),
        temperature: parseFloat(temperature)
      };
    }

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "An error occurred during inference.");
      }

      setResults(data);
      
      // Save run to local history
      const historyItem = {
        id: Date.now(),
        tab: activeTab,
        input: inputText.length > 50 ? inputText.substring(0, 50) + "..." : inputText,
        model: data.model,
        time: new Date().toLocaleTimeString(),
        metrics: data.metrics
      };
      setHistory(prev => [historyItem, ...prev].slice(0, 8)); // keep last 8 items
      
      // Refresh models status to see if "ready" changed to "loaded"
      fetchModelsStatus();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    alert("Copied to clipboard!");
  };

  return (
    <div className="app-container">
      {/* Dynamic Animated Nebula Background */}
      <div className="background-glow top-left"></div>
      <div className="background-glow bottom-right"></div>

      <header className="app-header">
        <div className="logo-section">
          <span className="logo-icon">🚀</span>
          <div>
            <h1>AI Multi-Model Toolkit</h1>
            <p className="subtitle">High-performance AI model experimentation sandbox</p>
          </div>
        </div>
        <div className="header-meta">
          <span className="author-badge">Created by Pranav093</span>
        </div>
      </header>

      <main className="app-content">
        {/* Left column: Controls & Interactive Tabs */}
        <section className="interactive-card">
          <nav className="tab-navigation">
            <button 
              className={`tab-btn ${activeTab === "sentiment" ? "active" : ""}`}
              onClick={() => handleTabChange("sentiment")}
            >
              🎭 Sentiment Analysis
            </button>
            <button 
              className={`tab-btn ${activeTab === "summarize" ? "active" : ""}`}
              onClick={() => handleTabChange("summarize")}
            >
              📝 Summarization
            </button>
            <button 
              className={`tab-btn ${activeTab === "generate" ? "active" : ""}`}
              onClick={() => handleTabChange("generate")}
            >
              🔮 Text Generation
            </button>
          </nav>

          <form onSubmit={handleSubmit} className="task-form">
            <label className="input-label">
              <span>Input Text</span>
              <span className="char-count">{inputText.length} characters</span>
            </label>
            
            <textarea
              className="styled-textarea"
              placeholder={
                activeTab === "sentiment" 
                  ? "Enter a sentence to analyze sentiment (positive/negative)..."
                  : activeTab === "summarize"
                  ? "Paste long article/text to summarize here..."
                  : "Type a prompt to kickstart generative model..."
              }
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              rows={6}
            />

            {/* Custom Task Parameters */}
            {activeTab === "summarize" && (
              <div className="parameters-grid">
                <div className="parameter-field">
                  <label>Min Length: {sumMinLen} words</label>
                  <input 
                    type="range" 
                    min="10" 
                    max="100" 
                    value={sumMinLen} 
                    onChange={(e) => setSumMinLen(e.target.value)}
                  />
                </div>
                <div className="parameter-field">
                  <label>Max Length: {sumMaxLen} words</label>
                  <input 
                    type="range" 
                    min="101" 
                    max="250" 
                    value={sumMaxLen} 
                    onChange={(e) => setSumMaxLen(e.target.value)}
                  />
                </div>
              </div>
            )}

            {activeTab === "generate" && (
              <div className="parameters-grid">
                <div className="parameter-field">
                  <label>Tokens to generate: {maxLength}</label>
                  <input 
                    type="range" 
                    min="20" 
                    max="300" 
                    step="10"
                    value={maxLength} 
                    onChange={(e) => setMaxLength(e.target.value)}
                  />
                </div>
                <div className="parameter-field">
                  <label>Creativity (Temp): {temperature}</label>
                  <input 
                    type="range" 
                    min="0.2" 
                    max="1.5" 
                    step="0.1"
                    value={temperature} 
                    onChange={(e) => setTemperature(e.target.value)}
                  />
                </div>
              </div>
            )}

            {/* Sample Prompts */}
            <div className="samples-container">
              <span className="samples-title">💡 Try samples:</span>
              <div className="samples-list">
                {SAMPLE_TEXTS[activeTab].map((text, idx) => (
                  <button 
                    key={idx} 
                    type="button" 
                    className="sample-btn"
                    onClick={() => handleUseSample(text)}
                  >
                    Sample {idx + 1}
                  </button>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="button-group">
              <button 
                type="button" 
                className="btn btn-secondary" 
                onClick={handleClear}
                disabled={isLoading}
              >
                🗑️ Clear
              </button>
              <button 
                type="submit" 
                className="btn btn-primary" 
                disabled={isLoading || !inputText.trim()}
              >
                {isLoading ? (
                  <span className="loading-spinner">
                    ⚡ Processing...
                  </span>
                ) : (
                  "🔥 Run Inference"
                )}
              </button>
            </div>
          </form>

          {/* Model downloading disclaimer */}
          {isLoading && (
            <div className="download-notice">
              <span className="pulse-dot"></span>
              <p>
                <strong>First run notice:</strong> If this is the first time running this model, the server will download it from Hugging Face (~200MB - 1.2GB). This may take up to 2 minutes. Subsequent runs are instantaneous.
              </p>
            </div>
          )}
        </section>

        {/* Right column: Results & Status Panels */}
        <section className="results-and-status">
          {/* Inference output */}
          <div className="output-card">
            <h3 className="section-title">✨ Inference Result</h3>
            
            {error && (
              <div className="error-panel">
                <span className="error-icon">⚠️</span>
                <div className="error-details">
                  <h4>Inference Failure</h4>
                  <p>{error}</p>
                </div>
              </div>
            )}

            {!results && !error && !isLoading && (
              <div className="empty-panel">
                <span className="empty-icon">🤖</span>
                <p>Run inference on the left panel to generate high-fidelity AI output.</p>
              </div>
            )}

            {isLoading && (
              <div className="skeleton-loading-panel">
                <div className="skeleton-bar title"></div>
                <div className="skeleton-bar body"></div>
                <div className="skeleton-bar body-short"></div>
              </div>
            )}

            {results && (
              <div className="results-container">
                <div className="results-header">
                  <div className="model-badge">
                    <span>Model: {results.model}</span>
                  </div>
                  <button 
                    className="copy-btn" 
                    onClick={() => {
                      const textToCopy = activeTab === "sentiment"
                        ? `Sentiment: ${results.result.label} (Confidence: ${Math.round(results.result.score * 100)}%)`
                        : activeTab === "summarize"
                        ? results.result.summary
                        : results.result.full_text;
                      handleCopy(textToCopy);
                    }}
                  >
                    📋 Copy Content
                  </button>
                </div>

                <div className="results-body">
                  {activeTab === "sentiment" && (
                    <div className="sentiment-card">
                      <div className={`sentiment-indicator ${results.result.label.toLowerCase()}`}>
                        {results.result.label === "POSITIVE" ? "🟢" : "🔴"} {results.result.label}
                      </div>
                      <div className="confidence-meter-container">
                        <label>Confidence Level: {Math.round(results.result.score * 100)}%</label>
                        <div className="meter-bg">
                          <div 
                            className={`meter-fill ${results.result.label.toLowerCase()}`}
                            style={{ width: `${results.result.score * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  )}

                  {activeTab === "summarize" && (
                    <div className="summary-result">
                      <p className="summary-text">{results.result.summary}</p>
                    </div>
                  )}

                  {activeTab === "generate" && (
                    <div className="generation-result">
                      <p className="prompt-part">{inputText}</p>
                      <p className="generated-part">{results.result.generated_part}</p>
                    </div>
                  )}
                </div>

                {/* Performance indicators */}
                <div className="metrics-grid">
                  <div className="metric-badge">
                    <span className="metric-label">Inference Speed</span>
                    <span className="metric-val">{results.metrics.duration_seconds}s</span>
                  </div>
                  <div className="metric-badge">
                    <span className="metric-label">Input Chars</span>
                    <span className="metric-val">{results.metrics.char_count || results.metrics.input_char_count}</span>
                  </div>
                  {results.metrics.output_char_count !== undefined && (
                    <div className="metric-badge">
                      <span className="metric-label">Output Chars</span>
                      <span className="metric-val">{results.metrics.output_char_count}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Model status board */}
          <div className="status-card">
            <h4 className="card-sub-title">🛡️ Sandboxed Model Registry</h4>
            <div className="model-registry-list">
              {modelsInfo.length === 0 ? (
                <div className="registry-loading">Connecting to core server registry...</div>
              ) : (
                modelsInfo.map((model) => (
                  <div key={model.key} className="registry-item">
                    <div className="registry-details">
                      <div className="registry-row">
                        <span className="registry-name">{model.name}</span>
                        <span className={`status-pill ${model.status}`}>
                          {model.status === "loaded" ? "Cached & Loaded" : "On Standby"}
                        </span>
                      </div>
                      <span className="registry-id">{model.model_id}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Local Session History */}
          {history.length > 0 && (
            <div className="history-card">
              <h4 className="card-sub-title">⏳ Session Trace History</h4>
              <div className="history-list">
                {history.map((item) => (
                  <div key={item.id} className="history-item">
                    <div className="history-row">
                      <span className="history-tab-tag">{item.tab === "sentiment" ? "🎭" : item.tab === "summarize" ? "📝" : "🔮"}</span>
                      <span className="history-input">{item.input}</span>
                      <span className="history-time">{item.time}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </main>

      <footer className="app-footer">
        <p>AI Multi-Model Toolkit &bull; Built under authorization of Pranav093 &bull; Powered by FastAPI & React 19</p>
      </footer>
    </div>
  );
}
