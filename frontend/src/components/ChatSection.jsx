import { useState, useRef, useEffect } from 'react';
import { Send, MonitorPlay } from 'lucide-react';

export default function ChatSection({ videoState, messages, setMessages, selectedModel }) {
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleChat = async (e) => {
    e.preventDefault();
    if (!input.trim() || !videoState) return;

    const userMsg = input.trim();
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setInput('');
    setIsTyping(true);

    try {
      const res = await fetch('http://localhost:8000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: userMsg, video_id: videoState.video_id, model_name: selectedModel })
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Failed chat request');
      
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: data.answer,
        retrieved: data.retrieved_chunks 
      }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', content: `Error: ${err.message}` }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <section className="flex-1 min-h-0 bg-slate-900 rounded-2xl border border-slate-800 flex flex-col shadow-lg overflow-hidden">
      <div className="flex-1 overflow-y-auto p-4 md:p-6 flex flex-col gap-6">
        {!videoState && messages.length === 0 && (
          <div className="m-auto text-slate-500 flex flex-col items-center gap-4 text-center max-w-sm">
            <MonitorPlay className="w-16 h-16 text-slate-800" />
            <p>Paste a YouTube URL above to download its transcript and start asking questions.</p>
          </div>
        )}
        
        {messages.map((m, i) => (
          <div key={i} className={`flex gap-4 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {m.role === 'assistant' && (
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center shrink-0 shadow-md text-sm font-bold">
                AI
              </div>
            )}
            
            <div className={`max-w-[80%] rounded-2xl p-4 ${
              m.role === 'user' 
                ? 'bg-slate-800 text-purple-100 rounded-tr-none border border-slate-700' 
                : 'bg-slate-950 text-slate-300 rounded-tl-none border border-slate-800'
            }`}>
              <p className="whitespace-pre-wrap leading-relaxed">{m.content}</p>
              
              {m.retrieved && m.retrieved.length > 0 && (
                <div className="mt-4 pt-4 border-t border-slate-800/50">
                  <details className="group">
                    <summary className="text-xs font-semibold text-slate-500 uppercase tracking-wider cursor-pointer hover:text-slate-400 transition-colors list-none flex items-center gap-2 select-none">
                      <span className="text-purple-500 group-open:rotate-90 transition-transform text-[10px]">▶</span>
                      View Retrieved Transcript Sources ({m.retrieved.length})
                    </summary>
                    <div className="flex flex-col gap-3 mt-3">
                      {m.retrieved.map((r, ri) => (
                        <div key={ri} className="bg-slate-900/50 rounded-lg p-3 text-xs text-slate-400 border border-slate-800/50 shadow-inner">
                          <div className="text-purple-400 font-mono mb-1 font-semibold">[{r.start_time}]</div>
                          <div className="leading-relaxed whitespace-pre-wrap">{r.text}</div>
                        </div>
                      ))}
                    </div>
                  </details>
                </div>
              )}
            </div>
          </div>
        ))}
        
        {isTyping && (
          <div className="flex gap-4 justify-start">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center shrink-0 text-sm font-bold">
              AI
            </div>
            <div className="bg-slate-950 border border-slate-800 rounded-2xl rounded-tl-none p-4 flex items-center gap-2 max-w-[80%] shadow-sm">
              <div className="w-2 h-2 rounded-full bg-slate-500 animate-bounce" style={{animationDelay: '0ms'}}></div>
              <div className="w-2 h-2 rounded-full bg-slate-500 animate-bounce" style={{animationDelay: '150ms'}}></div>
              <div className="w-2 h-2 rounded-full bg-slate-500 animate-bounce" style={{animationDelay: '300ms'}}></div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 bg-slate-950/50 border-t border-slate-800">
        <form onSubmit={handleChat} className="relative flex items-center">
          <input
            disabled={!videoState || isTyping}
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder={videoState ? "Ask something about the video..." : "Ingest a video first..."}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl pl-4 pr-12 py-4 text-slate-200 outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-inner"
          />
          <button 
            type="submit"
            disabled={!videoState || isTyping || !input.trim()}
            className="absolute right-2 p-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>
    </section>
  );
}
