import { useState } from 'react';
import { Loader2, PlaySquare } from 'lucide-react';

export default function IngestForm({ onIngestSuccess, onReset }) {
  const [url, setUrl] = useState('');
  const [isIngesting, setIsIngesting] = useState(false);
  const [videoState, setVideoState] = useState(null);

  const handleIngest = async (e) => {
    e.preventDefault();
    if (!url) return;
    setIsIngesting(true);
    setVideoState(null);
    onReset();

    try {
      const res = await fetch('http://localhost:8000/api/ingest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Failed to ingest video');
      
      setVideoState(data);
      onIngestSuccess(data);
    } catch (err) {
      alert(err.message);
    } finally {
      setIsIngesting(false);
    }
  };

  return (
    <section className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-lg shrink-0 transition-all">
      <form onSubmit={handleIngest} className="flex gap-4 items-end">
        <div className="flex-1">
          <label className="block text-sm font-medium text-slate-400 mb-2">
            YouTube Video URL
          </label>
          <input 
            type="text" 
            value={url}
            onChange={e => setUrl(e.target.value)}
            placeholder="https://www.youtube.com/watch?v=..."
            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-slate-200 outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all font-mono text-sm"
          />
        </div>
        <button 
          type="submit" 
          disabled={isIngesting || !url}
          className="bg-purple-600 hover:bg-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium px-6 py-3 rounded-lg flex items-center gap-2 transition-colors h-[46px]"
        >
          {isIngesting ? <Loader2 className="w-5 h-5 animate-spin" /> : <PlaySquare className="w-5 h-5" />}
          {isIngesting ? 'Loading...' : 'Ingest'}
        </button>
      </form>
      {videoState && (
        <div className="mt-4 flex items-center gap-2 text-sm text-emerald-400 bg-emerald-400/10 inline-flex px-3 py-1.5 rounded-md border border-emerald-400/20">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
          Video processing complete. Ready to chat.
        </div>
      )}
    </section>
  );
}
