import re
from typing import Any, Dict, List
from utils import format_timestamp

# In-memory storage for chunked transcripts
# Format: { "video_id": [{"start_time": "00:00:15", "text": "..."}] }
memory_index = {}

def store_chunks(video_id: str, chunks: List[Dict[str, str]]):
    memory_index[video_id] = chunks

def has_chunks(video_id: str) -> bool:
    return video_id in memory_index

def chunk_transcript(transcript: List[Dict[str, Any]], group_size: int = 15) -> List[Dict[str, str]]:
    chunks = []
    current_text = ""
    start_time = 0.0

    for i, t in enumerate(transcript):
        if i % group_size == 0:
            if current_text:
                chunks.append({"start_time": format_timestamp(start_time), "text": current_text.strip()})
            current_text = t["text"] + " "
            start_time = t["start"]
        else:
            current_text += list(t["text"])[0] if type(t["text"]) == list else t["text"] + " "
            
    if current_text:
        chunks.append({"start_time": format_timestamp(start_time), "text": current_text.strip()})
        
    return chunks

def tokenize(text: str) -> set:
    return set(re.findall(r"\w+", text.lower()))

def retrieve_chunks(query: str, video_id: str, top_k: int = 5) -> List[Dict[str, str]]:
    chunks = memory_index.get(video_id, [])
    if not chunks:
        return []

    query_tokens = tokenize(query)
    if not query_tokens:
        return chunks[:top_k]

    scored_chunks = []
    for chunk in chunks:
        chunk_tokens = tokenize(chunk["text"])
        score = len(query_tokens.intersection(chunk_tokens))
        scored_chunks.append((score, chunk))

    scored_chunks.sort(key=lambda x: x[0], reverse=True)
    best_chunks = [c for score, c in scored_chunks if score > 0][:top_k]
    return best_chunks if best_chunks else chunks[:top_k]
