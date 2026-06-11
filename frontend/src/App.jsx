import { useState, useEffect, useRef } from 'react';

export default function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);

  const BACKEND_URL = 'http://localhost:5000/api';

  useEffect(() => {
    async function fetchHistory() {
      try {
        const res = await fetch(`${BACKEND_URL}/history`);
        const data = await res.json();
        const historyItems = Array.isArray(data) ? data : (Array.isArray(data?.history) ? data.history : []);
        const formattedMessages = historyItems.flatMap((chat) => [
          { id: `${chat._id || Date.now()}-u`, sender: 'user', text: chat.userMessage || '' },
          { id: `${chat._id || Date.now()}-a`, sender: 'ai', text: chat.aiResponse || '' },
        ]);
        setMessages(formattedMessages);
      } catch (err) {
        console.error('Error loading history:', err);
        setMessages([]);
      }
    }
    fetchHistory();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userPrompt = input.trim();
    setInput('');
    setLoading(true);

    setMessages((prev) => [...prev, { id: Date.now() + '-user', sender: 'user', text: userPrompt }]);

    try {
      const response = await fetch(`${BACKEND_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userPrompt }),
      });

      const data = await response.json();
      if (!response.ok || data?.error) {
        throw new Error(data?.error || 'Unable to get a response');
      }

      setMessages((prev) => [...prev, { id: `${data._id || Date.now()}-ai`, sender: 'ai', text: data.aiResponse || 'Sorry, I couldn\'t fetch a response.' }]);
    } catch (error) {
      console.error(error);
      setMessages((prev) => [...prev, { id: Date.now() + '-err', sender: 'ai', text: 'Sorry, I couldn\'t fetch a response.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-[#111827] text-gray-100 w-screen overflow-hidden font-sans">
      
      {/* 1. Left Sidebar (इंटरव्यूअर को इम्प्रेस करने के लिए साइडबार) */}
      <aside className="w-64 bg-[#1f2937] border-r border-gray-700 hidden md:flex flex-col p-4 justify-between">
        <div>
          <div className="flex items-center gap-2 px-2 py-3 mb-6">
            <span className="text-xl font-bold bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
              FAQ Assistant
            </span>
            <span className="text-xs bg-blue-500/20 text-blue-400 px-2 py-0.5 rounded-full font-medium">v1.0</span>
          </div>
          
          <button className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-2.5 font-medium transition-all shadow-lg shadow-blue-600/20 text-sm">
            <span>+</span> New Chat
          </button>
        </div>

        <div className="border-t border-gray-700 pt-4 px-2">
          <p className="text-xs text-gray-400">Developed for Assignment</p>
          <p className="text-sm font-semibold text-gray-300 mt-1">Akash Kumar</p>
        </div>
      </aside>

      {/* 2. Main Chat Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        
        {/* Top Header */}
        <header className="bg-[#1f2937]/50 backdrop-blur-md border-b border-gray-700/60 p-4 text-center shadow-sm shrink-0 flex justify-between items-center px-6">
          <div className="md:hidden font-bold text-blue-400">FAQ Assistant</div>
          <div className="hidden md:block text-sm text-gray-400">Core Engine: <span className="text-emerald-400 font-mono">Gemini 1.5 Flash</span></div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="text-xs text-gray-300 font-medium tracking-wide">SYSTEM ONLINE</span>
          </div>
        </header>

        {/* Chat Messages Screen */}
        <main className="flex-1 overflow-y-auto p-6 space-y-6 max-w-4xl w-full mx-auto scrollbar-thin scrollbar-thumb-gray-700">
          {messages.length === 0 && !loading && (
            <div className="flex flex-col items-center justify-center h-full text-center space-y-3 mt-12">
              <div className="w-16 h-16 bg-blue-600/10 rounded-2xl flex items-center justify-center border border-blue-500/20 text-2xl text-blue-400 shadow-inner">
                🤖
              </div>
              <h3 className="text-lg font-semibold text-gray-200">How can I help you today?</h3>
              <p className="text-sm text-gray-400 max-w-sm">
                Ask me technical definitions, program explanations, or general FAQs. All queries are handled in real-time.
              </p>
            </div>
          )}

          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}>
              <div className={`max-w-2xl rounded-2xl px-4 py-3 shadow-md whitespace-pre-wrap ${
                msg.sender === 'user' 
                  ? 'bg-blue-600 text-white rounded-tr-none' 
                  : 'bg-[#1f2937] border border-gray-700 text-gray-100 rounded-tl-none'
              }`}>
                <div className="flex items-center justify-between mb-1 opacity-60">
                  <span className="text-[11px] font-bold tracking-wider uppercase">
                    {msg.sender === 'user' ? 'You' : 'AI Assistant'}
                  </span>
                </div>
                <p className="text-[15px] leading-relaxed font-normal text-gray-100">{msg.text}</p>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="bg-[#1f2937] border border-gray-700 text-gray-400 rounded-2xl rounded-tl-none px-5 py-3 max-w-xl shadow-md flex items-center gap-3">
                <div className="flex space-x-1.5 items-center">
                  <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                  <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
                <span className="text-xs font-medium tracking-wide">AI is thinking...</span>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </main>

        {/* Bottom Input Area */}
        <footer className="border-t border-gray-700/60 bg-[#1f2937]/30 p-4 shrink-0 backdrop-blur-md">
          <form onSubmit={handleSendMessage} className="max-w-4xl mx-auto flex gap-3 bg-[#1f2937] border border-gray-700 rounded-xl p-1.5 shadow-xl focus-within:border-blue-500/70 transition-all">
            <input
              type="text"
              className="flex-1 bg-transparent rounded-lg px-4 py-2.5 focus:outline-none text-sm text-gray-100 placeholder-gray-400"
              placeholder="Ask anything (e.g., 'What is file handling?')..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
            />
            <button 
              type="submit" 
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-2.5 rounded-lg text-sm transition-all shadow-lg shadow-blue-600/10 active:scale-95 disabled:opacity-40 disabled:pointer-events-none" 
              disabled={loading}
            >
              Send
            </button>
          </form>
        </footer>
      </div>
    </div>
  );
}