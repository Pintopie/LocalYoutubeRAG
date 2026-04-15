import logging
import os
from typing import Optional

import ollama
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from youtube_transcript_api import YouTubeTranscriptApi

from utils import extract_video_id, format_timestamp
from rag import chunk_transcript, retrieve_chunks, store_chunks, has_chunks

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

OLLAMA_HOST = os.getenv("OLLAMA_HOST", "http://127.0.0.1:11434")
DEFAULT_MODEL = os.getenv("OLLAMA_MODEL", "llama3.2:1b")

app = FastAPI(title="TubeRAG API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class IngestRequest(BaseModel):
    url: str

class ChatRequest(BaseModel):
    prompt: str
    video_id: str
    model_name: Optional[str] = None


@app.post("/api/ingest")
def ingest_video(req: IngestRequest):
    video_id = extract_video_id(req.url)
    if not video_id:
        raise HTTPException(status_code=400, detail="Invalid YouTube URL format.")

    try:
        client = YouTubeTranscriptApi()
        fetched = client.fetch(video_id)
        raw_transcript = [{"text": s.text, "start": s.start} for s in fetched.snippets]
        chunks = chunk_transcript(raw_transcript, group_size=20)
        store_chunks(video_id, chunks)
        
        return {
            "success": True,
            "video_id": video_id,
            "chunk_count": len(chunks),
            "total_length_str": format_timestamp(raw_transcript[-1]["start"]) if raw_transcript else "00:00:00",
            "chunks": chunks
        }
    except Exception as e:
        logger.error(f"Failed to fetch transcript: {e}")
        raise HTTPException(status_code=400, detail=f"Could not retrieve transcript. Make sure the video has closed captions available. Error: {str(e)}")


@app.get("/api/models")
def get_models():
    try:
        client = ollama.Client(host=OLLAMA_HOST)
        return {"models": [m.model for m in client.list().models]}
    except Exception as e:
        logger.error(f"Error fetching models: {e}")
        return {"models": ["deepseek-r1:14b"], "error": str(e)}


@app.post("/api/chat")
def chat_with_video(req: ChatRequest):
    if not has_chunks(req.video_id):
        raise HTTPException(status_code=404, detail="Video not ingested yet. Please submit the URL first.")

    try:
        client = ollama.Client(host=OLLAMA_HOST)
        available_models = [m.model for m in client.list().models]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Cannot connect to Ollama: {str(e)}")
        
    if not available_models:
        raise HTTPException(status_code=500, detail="No models installed. Run 'ollama run deepseek-r1:14b'.")

    model_name = req.model_name or DEFAULT_MODEL
    if model_name not in available_models:
        model_name = "deepseek-r1:14b" if "deepseek-r1:14b" in available_models else available_models[0]
        
    retrieved = retrieve_chunks(req.prompt, req.video_id, top_k=7)
    
    context_str = "\n\n".join([f"[Timestamp {c['start_time']}]: {c['text']}" for c in retrieved])
    
    system_prompt = (
        "You are an expert AI assistant that helps users understand YouTube video tutorials. "
        "You will be given excerpts from the video transcript along with their timestamps. "
        "Answer the user's question directly and concisely, using ONLY the provided transcript context. "
        "When appropriate, cite the timestamp in your answer (e.g. 'At 00:05:23, the creator explains...')."
    )
    
    user_prompt = f"Video Transcript Excerpts:\n{context_str}\n\nUser Question: {req.prompt}"

    try:
        client = ollama.Client(host=OLLAMA_HOST)
        response = client.chat(
            model=model_name,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt}
            ]
        )
        answer = response.get("message", {}).get("content", "")
        # Remove deepseek thought tags if present
        import re as regex
        answer = regex.sub(r"<think>.*?</think>", "", answer, flags=regex.DOTALL).strip()
        
        return {"answer": answer, "retrieved_chunks": retrieved}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to communicate with local Ollama: {str(e)}")
