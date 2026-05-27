import time
import logging
from typing import Dict, Any, Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from threading import Lock

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("AI-Multi-Model-Toolkit")

app = FastAPI(
    title="AI Multi-Model Toolkit API",
    description="High-performance backend serving Hugging Face models using FastAPI",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify front-end domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global models cache and locks to avoid race conditions during lazy load
models_cache: Dict[str, Any] = {
    "sentiment": None,
    "summarize": None,
    "generate": None
}
model_locks = {
    "sentiment": Lock(),
    "summarize": Lock(),
    "generate": Lock()
}

# Model details
MODEL_METADATA = {
    "sentiment": {
        "name": "DistilBERT (Sentiment)",
        "id": "distilbert-base-uncased-finetuned-sst-2-english",
        "description": "Fine-tuned DistilBERT model for high-accuracy English sentiment analysis (positive/negative).",
        "size": "~268 MB"
    },
    "summarize": {
        "name": "DistilBART (Summarization)",
        "id": "sshleifer/distilbart-cnn-12-6",
        "description": "Extremely fast text summarization model distilled from BART-large-CNN.",
        "size": "~1.22 GB"
    },
    "generate": {
        "name": "GPT-2 (Text Generation)",
        "id": "gpt2",
        "description": "Standard pre-trained language model for open-ended creative text generation.",
        "size": "~548 MB"
    }
}

# Request / Response Schemas
class SentimentRequest(BaseModel):
    text: str = Field(..., min_length=1, description="Text to analyze")

class SummarizeRequest(BaseModel):
    text: str = Field(..., min_length=1, description="Text to summarize")
    min_length: int = Field(30, description="Minimum length of summary")
    max_length: int = Field(130, description="Maximum length of summary")

class GenerateRequest(BaseModel):
    text: str = Field(..., min_length=1, description="Prompt text to start generating from")
    max_length: int = Field(50, ge=10, le=500, description="Maximum tokens to generate")
    temperature: float = Field(0.7, ge=0.1, le=1.5, description="Sampling temperature")

def get_pipeline(model_key: str):
    """Lazily loads and returns the Hugging Face pipeline for the requested task."""
    if models_cache[model_key] is None:
        with model_locks[model_key]:
            # Double check to prevent loading multiple times if threads queued up
            if models_cache[model_key] is None:
                logger.info(f"Loading model pipeline for: {model_key} ({MODEL_METADATA[model_key]['id']})")
                from transformers import pipeline
                
                if model_key == "sentiment":
                    models_cache[model_key] = pipeline(
                        "sentiment-analysis", 
                        model=MODEL_METADATA[model_key]["id"]
                    )
                elif model_key == "summarize":
                    models_cache[model_key] = pipeline(
                        "summarization", 
                        model=MODEL_METADATA[model_key]["id"]
                    )
                elif model_key == "generate":
                    models_cache[model_key] = pipeline(
                        "text-generation", 
                        model=MODEL_METADATA[model_key]["id"]
                    )
                logger.info(f"Successfully loaded model: {model_key}")
    return models_cache[model_key]

@app.get("/")
def health_check():
    return {
        "status": "healthy",
        "service": "AI Multi-Model Toolkit",
        "author": "Pranav093",
        "timestamp": time.time()
    }

@app.get("/api/models")
def list_models():
    """Returns metadata and loading state of all supported models."""
    response = []
    for key, meta in MODEL_METADATA.items():
        response.append({
            "key": key,
            "name": meta["name"],
            "model_id": meta["id"],
            "description": meta["description"],
            "size": meta["size"],
            "status": "loaded" if models_cache[key] is not None else "ready"
        })
    return response

@app.post("/api/sentiment")
def analyze_sentiment(payload: SentimentRequest):
    start_time = time.time()
    try:
        nlp = get_pipeline("sentiment")
        results = nlp(payload.text)
        duration = time.time() - start_time
        return {
            "success": True,
            "model": MODEL_METADATA["sentiment"]["name"],
            "model_id": MODEL_METADATA["sentiment"]["id"],
            "result": {
                "label": results[0]["label"],
                "score": float(results[0]["score"])
            },
            "metrics": {
                "duration_seconds": round(duration, 3),
                "char_count": len(payload.text)
            }
        }
    except Exception as e:
        logger.error(f"Error during sentiment analysis: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Inference error: {str(e)}")

@app.post("/api/summarize")
def summarize_text(payload: SummarizeRequest):
    start_time = time.time()
    try:
        # Validate that summary length makes sense relative to input
        word_count = len(payload.text.split())
        if word_count < 10:
            raise HTTPException(status_code=400, detail="Input text is too short to summarize (minimum 10 words).")
            
        nlp = get_pipeline("summarize")
        
        # Guard against requested max_length being larger than input length
        max_len = min(payload.max_length, max(word_count - 2, payload.min_length + 5))
        min_len = min(payload.min_length, max_len - 5)
        
        results = nlp(payload.text, min_length=min_len, max_length=max_len)
        duration = time.time() - start_time
        return {
            "success": True,
            "model": MODEL_METADATA["summarize"]["name"],
            "model_id": MODEL_METADATA["summarize"]["id"],
            "result": {
                "summary": results[0]["summary_text"]
            },
            "metrics": {
                "duration_seconds": round(duration, 3),
                "input_char_count": len(payload.text),
                "output_char_count": len(results[0]["summary_text"])
            }
        }
    except HTTPException as he:
        raise he
    except Exception as e:
        logger.error(f"Error during text summarization: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Inference error: {str(e)}")

@app.post("/api/generate")
def generate_text(payload: GenerateRequest):
    start_time = time.time()
    try:
        nlp = get_pipeline("generate")
        # Configure GPT-2 text generation settings
        results = nlp(
            payload.text,
            max_length=len(payload.text.split()) + payload.max_length,
            temperature=payload.temperature,
            num_return_sequences=1,
            pad_token_id=50256  # Standard for GPT-2
        )
        duration = time.time() - start_time
        generated_text = results[0]["generated_text"]
        new_text_only = generated_text[len(payload.text):].strip()
        
        return {
            "success": True,
            "model": MODEL_METADATA["generate"]["name"],
            "model_id": MODEL_METADATA["generate"]["id"],
            "result": {
                "full_text": generated_text,
                "generated_part": new_text_only
            },
            "metrics": {
                "duration_seconds": round(duration, 3),
                "input_char_count": len(payload.text),
                "output_char_count": len(new_text_only)
            }
        }
    except Exception as e:
        logger.error(f"Error during text generation: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Inference error: {str(e)}")
