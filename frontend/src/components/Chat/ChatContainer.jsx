import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { Send, User, Bot, Loader2, Leaf, Zap, Train, Plane, Clock, Info } from 'lucide-react';
import { sendMessageToAgent } from './api';

// --- NEW: Sub-component for Route Cards ---
const RouteCard = ({ data }) => {
  const isGreen = data.sustainability_rating === "Green Choice";
  return (
    <div className={`my-2 p-4 rounded-xl border-2 transition-all ${
      isGreen ? 'border-green-500 bg-green-50' : 'border-blue-500 bg-blue-50'
    }`}>
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center gap-2">
          {data.mode === 'TRAIN' ? <Train size={18} className="text-blue-600" /> : <Plane size={18} className="text-blue-600" />}
          <h3 className="font-bold text-sm">{data.mode} Segment</h3>
        </div>
        {isGreen && (
          <span className="flex items-center gap-1 bg-green-600 text-white text-[10px] px-2 py-0.5 rounded-full uppercase font-bold">
            <Leaf size={10} /> Green Choice
          </span>
        )}
      </div>
      <div className="grid grid-cols-2 gap-2 text-xs mb-2">
        <div className="flex items-center gap-1 text-gray-600"><Clock size={14} /> {data.distance_km} km</div>
        <div className="flex items-center gap-1 text-gray-600"><Zap size={14} /> {data.total_co2_kg}kg CO2</div>
      </div>
      <p className="text-[11px] text-gray-500 italic border-t pt-2">{data.insight}</p>
    </div>
  );
};

const ChatInterface = () => {
  const [messages, setMessages] = useState([
    { role: 'model', text: 'Hello! I am your Global Route Optimizer. Where are we heading?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    try {
      const response = await sendMessageToAgent(userMessage, messages);
      
      // We check if the backend response contains structured routeData
      setMessages(prev => [...prev, { 
        role: 'model', 
        text: response.agent_response,
        routeData: response.route_data // Key update: Capture the optimization data
      }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'model', text: '⚠️ Connection Error.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen max-w-2xl mx-auto border bg-white shadow-xl rounded-lg overflow-hidden">
      <div className="bg-blue-600 p-4 text-white font-bold flex items-center gap-2 shadow-md">
        <Bot size={20} /> Global Route Optimizer
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className={`p-2 rounded-full h-8 w-8 flex items-center justify-center shrink-0 ${msg.role === 'user' ? 'bg-blue-100' : 'bg-green-100'}`}>
                {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
              </div>
              <div className={`p-3 rounded-2xl shadow-sm ${msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-white text-gray-800 border'}`}>
                {/* RENDER TEXT CONTENT */}
                <ReactMarkdown className="prose prose-sm max-w-none">
                  {msg.text}
                </ReactMarkdown>

                {/* NEW: RENDER ROUTE CARD IF DATA EXISTS */}
                {msg.routeData && <RouteCard data={msg.routeData} />}
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start items-center gap-2 text-gray-500 italic text-sm ml-11">
            <Loader2 className="animate-spin" size={14} /> Running Optimization Logic...
          </div>
        )}
      </div>

      <div className="p-4 border-t bg-white flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          placeholder="e.g., Best way to travel from Paris to Rome?"
          className="flex-1 border rounded-full px-4 py-2 focus:ring-2 focus:ring-blue-500 outline-none"
        />
        <button onClick={handleSend} disabled={isLoading} className="bg-blue-600 text-white p-2 rounded-full hover:bg-blue-700 disabled:bg-gray-400">
          <Send size={20} />
        </button>
      </div>
    </div>
  );
};

export default ChatInterface;