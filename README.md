# 🎥 TubeRAG (Local YouTube RAG)

TubeRAG is a "Quality of Life" Local AI Developer tool. It allows you to paste the URL of a YouTube tutorial, automatically fetches the video's transcript, and lets you interrogate the video entirely locally. 

This project proves local Retrieval-Augmented Generation (RAG) by chunking transcripts chronologically, finding text overlap, and sending context to your local Ollama instance—bypassing brittle PDF processors and expensive cloud API providers.

---

## 🛠️ Prerequisites

Before you start, ensure you have:
1. **Python 3.10+** (for the FastAPI backend)
2. **Node.js 18+** (for the React/Vite frontend)
3. **[Ollama](https://ollama.com/)** running locally in the background. Pull your preferred model (default is `deepseek-r1:14b`).
   - In your terminal: `ollama run deepseek-r1:14b` (to ensure the model is installed)

---

## 🚀 One-Click Start (Windows)

```powershell
cd path/to/LocalYoutubeRAG
.\start_tuberag.ps1
```
Then open `http://localhost:5173` in your browser.

---

## 🏗️ Manual Setup

### 1. Backend (FastAPI)
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```
*Backend runs on `http://localhost:8000`.*

### 2. Frontend (React + Vite + TailwindCSS 4)
```bash
cd frontend
npm install
npm run dev
```
*Frontend runs on `http://localhost:5173`.*

---

## 💡 How to Use

1. Make sure **Ollama** is running locally.
2. Go to `http://localhost:5173`.
3. Paste a YouTube URL and hit **Ingest**.
4. Ask questions in the chat — the AI answers citing exact timestamps.
