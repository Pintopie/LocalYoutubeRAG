import { useState, useEffect } from 'react';
import { MonitorPlay } from 'lucide-react';
import IngestForm from './components/IngestForm';
import ChatSection from './components/ChatSection';
import './App.css';

function App() {
  const [videoState, setVideoState] = useState(null); 
  const [messages, setMessages] = useState([]);
  const [models, setModels] = useState([]);
  const [selectedModel, setSelectedModel] = useState('');

  useEffect(() => {
    fetch('http://localhost:8000/api/models')
      .then(r => r.json())
      .then(data => {
        if (data.models && data.models.length > 0) {
          setModels(data.models);
          // Auto select deepseek if available, else first model
          const deepseek = data.models.find(m => m.includes('deepseek-r1'));
          setSelectedModel(deepseek || data.models[0]);
        }
      })
      .catch(console.error);
  }, []);

  const handleIngestSuccess = (data) => {
    setVideoState(data);
    setMessages([{ role: 'assistant', content: `Success! I've loaded the transcript for this video (${data.total_length_str}). What would you like to know?` }]);
  };

  const handleReset = () => {
    setMessages([]);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center">
      <header className="w-full bg-slate-900 border-b border-slate-800 p-4 sticky top-0 z-10 shadow-md">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-3 text-purple-400 font-bold text-2xl">
              <MonitorPlay className="w-8 h-8 text-red-500" />
              TubeRAG
            </div>
            <div className="text-slate-400 text-sm">
              Local AI Video Transcript Analysis
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-slate-400">Model:</span>
            {models.length > 0 ? (
              <select 
                value={selectedModel} 
                onChange={e => setSelectedModel(e.target.value)}
                className="bg-slate-950 border border-slate-700 text-slate-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all font-mono shadow-inner cursor-pointer"
              >
                {models.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            ) : (
              <span className="text-sm text-yellow-500 bg-yellow-500/10 px-3 py-2 rounded border border-yellow-500/20">Loading models...</span>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-4xl max-h-[calc(100vh-80px)] flex flex-col p-4 md:p-6 gap-6 overflow-hidden">
        <IngestForm onIngestSuccess={handleIngestSuccess} onReset={handleReset} />
        
        {videoState && videoState.chunks && (
          <section className="bg-slate-900 rounded-2xl border border-slate-800 shadow-lg px-6 py-4 shrink-0 mt-[-10px]">
            <details className="group">
              <summary className="text-sm font-semibold text-slate-400 cursor-pointer list-none flex items-center gap-2 select-none hover:text-slate-300 transition-colors">
                <span className="text-purple-500 group-open:rotate-90 transition-transform text-xs">▶</span>
                View Full Extracted Transcript ({videoState.chunk_count} paragraphs)
              </summary>
              <div className="mt-4 max-h-48 overflow-y-auto flex flex-col gap-2 pr-3" style={{scrollbarWidth: 'thin', scrollbarColor: '#475569 transparent'}}>
                {videoState.chunks.map((c, i) => (
                  <div key={i} className="bg-slate-950 p-3 rounded-lg border border-slate-800 shadow-inner">
                     <span className="inline-block text-purple-400 font-mono text-xs font-semibold mr-3 bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/20">[{c.start_time}]</span>
                     <span className="text-slate-300 text-sm leading-relaxed">{c.text}</span>
                  </div>
                ))}
              </div>
            </details>
          </section>
        )}

        <ChatSection videoState={videoState} messages={messages} setMessages={setMessages} selectedModel={selectedModel} />
      </main>
    </div>
  );
}

export default App;
