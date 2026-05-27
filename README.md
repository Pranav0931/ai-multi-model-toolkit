# AI Multi-Model Toolkit

> Serve and experiment with multiple state-of-the-art Hugging Face models via an asynchronous FastAPI backend and a premium, responsive React (Vite) frontend. Crafted by **Pranav093**.

---

## 🚀 Overview

The **AI Multi-Model Toolkit** is a developer-friendly sandbox designed for running, analyzing, and comparing natural language processing tasks. It couples a blazing-fast FastAPI backend with a visually spectacular, glassmorphic dark-theme React interface. Models are loaded asynchronously on-demand and cached locally for maximum performance.

```
┌──────────────────────────────────────────┐
│      React Frontend (Vite + CSS)         │
│  (Glassmorphism UI, Performance Metrics) │
└────────────────────┬─────────────────────┘
                     │  REST API Requests
                     ▼
┌──────────────────────────────────────────┐
│         FastAPI Backend (Python)         │
│   (Lazy Model Loader, CORS, Multithread) │
└────────────────────┬─────────────────────┘
                     │  Local Inference
                     ▼
┌──────────────────────────────────────────┐
│        Hugging Face Transformers         │
│   ├── Sentiment Analysis (DistilBERT)    │
│   ├── Summarization      (DistilBART)    │
│   └── Text Generation    (GPT-2)         │
└──────────────────────────────────────────┘
```

---

## ✨ Features

- **🎭 Sentiment Analysis**: Fine-grained evaluation (Positive/Negative classification) with confidence meters powered by `distilbert-base-uncased-finetuned-sst-2-english`.
- **📝 Text Summarization**: Intelligent summarization with customizable min/max length parameters powered by `distilbart-cnn-12-6`.
- **🔮 Open-Ended Text Generation**: Creative text completion with adjustable creativity (temperature) and token limits powered by `gpt-2`.
- **💎 Premium Glassmorphism UI**: High-fidelity dark space theme featuring glowing nebula animations, responsive layouts, and smooth micro-transitions.
- **⚡ Performance Analytics**: Live tracking of inference processing speeds, token/character counts, and model cache registry indicators.
- **⏳ Session Trace History**: Trace back your recent runs locally in a dedicated session history tracker.
- **🛠️ Lazy Pipeline Loading**: Pre-allocates and initializes model instances on their first request to achieve instant backend startup speeds.

---

## 💻 Tech Stack

- **Frontend**: React 19, Vite, Vanilla HSL CSS variables, TypeScript configuration.
- **Backend**: Python 3.13+, FastAPI, Uvicorn, Pydantic validation.
- **Deep Learning**: PyTorch, Hugging Face Transformers.

---

## 🛠️ Installation & Setup

### 1. Backend Setup

Prerequisites: Python 3.10+ installed.

```bash
# Navigate to backend directory
cd backend

# Install dependencies (Downloads PyTorch & Transformers)
pip install -r requirements.txt

# Run the FastAPI server
uvicorn app:app --reload --port 8000
```
*Note: The first request to each endpoint triggers the model download (~200MB to 1.2GB). Subsequent runs are cached and run in milliseconds.*

### 2. Frontend Setup

Prerequisites: Node.js (v18+) installed.

```bash
# In the root project folder
npm install

# Run the development server
npm run dev
```

Open your browser to **http://localhost:5173** to access the toolkit.

---

## 📡 API Reference

| Method | Endpoint | Description | Payload Schema |
| :--- | :--- | :--- | :--- |
| **GET** | `/` | API Health & Metadata Check | None |
| **GET** | `/api/models` | List served models & loaded state | None |
| **POST** | `/api/sentiment` | Run sentiment analysis | `{"text": "string"}` |
| **POST** | `/api/summarize` | Summarize long form text | `{"text": "string", "min_length": 30, "max_length": 130}` |
| **POST** | `/api/generate` | Generate text completions | `{"text": "string", "max_length": 100, "temperature": 0.7}` |

---

## 🌐 Deployment

### Frontend (Vercel)
The React frontend is configured for instant Vercel deployments. Ensure your proxy configurations or environment variables point to your deployed backend domain.
1. Connect this repo to Vercel.
2. Set build command: `npm run build`.
3. Set output directory: `dist`.

### Backend (Render or Railway)
FastAPI can be containerized or deployed directly:
1. Connect backend folder.
2. Start Command: `uvicorn backend.app:app --host 0.0.0.0 --port $PORT`.
3. Note: Ensure the environment allocation has at least 2GB of RAM to handle Hugging Face model downloads.

---

## 🗺️ Roadmap & Improvements

- [ ] Support local browser-based execution using ONNX Runtime WebAssembly (`transformers.js`).
- [ ] Add PDF and Text file uploader support for direct summarization.
- [ ] Add multi-lingual translations support for sentiment classification.
- [ ] Integrate user-authentication token support.

---

## 📄 License

This project is licensed under the MIT License - see the `LICENSE` file for details.
