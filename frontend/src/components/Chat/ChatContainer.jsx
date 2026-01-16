// src/components/Chat/ChatContainer.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { sendMessageToAgent } from '../../services/api';
import Icon from '../Common/Icon';

const RouteCard = ({ data }) => {
  if (!data || typeof data !== 'object') return null;
  const isGreen = data.sustainability_rating === "Green Choice";

  return (
    <div 
      className={`mt-4 p-4 sm:p-5 bg-slate-800 border rounded-xl ${
        isGreen 
          ? 'border-emerald-500 bg-emerald-500/5' 
          : 'border-slate-600 bg-slate-800/50'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 sm:gap-0 mb-3">
        <div className="flex items-center gap-2">
          <Icon name={data.mode === 'TRAIN' ? 'train' : 'car'} size={20} />
          <span className="font-semibold text-base text-white">
            {data.mode}
          </span>
        </div>
        {isGreen && (
          <span className="inline-flex items-center gap-1 bg-emerald-500/20 text-emerald-400 px-3 py-1.5 rounded-lg text-xs font-bold uppercase">
            <Icon name="leaf" size={12} />
            GREEN CHOICE
          </span>
        )}
      </div>
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div className="flex flex-col">
          <span className="text-slate-400">Distance</span>
          <span className="font-semibold text-white">{data.distance_km} km</span>
        </div>
        <div className="flex flex-col">
          <span className="text-slate-400">CO₂ Emissions</span>
          <span className={`font-semibold ${isGreen ? 'text-emerald-400' : 'text-amber-400'}`}>
            {data.total_co2_kg} kg
          </span>
        </div>
      </div>
      {data.duration && (
        <div className="mt-3 pt-3 border-t border-slate-700">
          <div className="flex items-center gap-2 text-slate-300">
            <Icon name="clock" size={16} />
            <span>{data.duration}</span>
          </div>
        </div>
      )}
    </div>
  );
};

const ChatInterface = ({ initialMessage, onRouteUpdate, compact = false, onClose }) => {
  const [messages, setMessages] = useState([
    {
      role: 'model',
      text: "Hello! I'm your **Route Optimizer AI**.\n\nTell me where you're starting from and where you'd like to go!"
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [totalSavings, setTotalSavings] = useState(0);

  const scrollRef = useRef(null);
  const hasAutoSent = useRef(false);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSendMessage = useCallback(
    async (messageText) => {
      const textToSend = messageText || input;
      if (!textToSend.trim() || isLoading) return;

      setInput('');
      const newUserMessage = { role: 'user', text: String(textToSend) };
      const updatedHistory = [...messages, newUserMessage];

      setMessages(updatedHistory);
      setIsLoading(true);

      try {
        const response = await sendMessageToAgent(
          newUserMessage.text,
          updatedHistory
        );

        const aiText = String(
          response?.agent_response ||
          response?.ui_message ||
          'Route optimized successfully.'
        );

        const routeData = response?.route_data || null;
        const mapContext = response?.map_context || response?.mapContext || null;

        if (onRouteUpdate && (mapContext || routeData)) {
          onRouteUpdate({
            mapContext:
              typeof mapContext === 'string'
                ? { polyline: mapContext }
                : mapContext,
            routeData: routeData
          });
        }

        if (routeData?.sustainability_rating === 'Green Choice') {
          setTotalSavings(prev => prev + (routeData.total_co2_kg || 0));
        }

        setMessages(prev => [
          ...prev,
          { role: 'model', text: aiText, routeData }
        ]);
      } catch (error) {
        console.error("Chat error:", error);
        setMessages(prev => [
          ...prev,
          {
            role: 'model',
            text: "⚠️ **Connection issue.** Please check your network and try again."
          }
        ]);
      } finally {
        setIsLoading(false);
      }
    },
    [input, isLoading, messages, onRouteUpdate]
  );

  useEffect(() => {
    if (initialMessage && !hasAutoSent.current) {
      hasAutoSent.current = true;
      setTimeout(() => handleSendMessage(initialMessage), 500);
    }
  }, [initialMessage, handleSendMessage]);

  return (
    <div className={`flex flex-col h-full w-full bg-slate-900 ${compact ? '' : 'max-w-4xl mx-auto'}`}>
      {/* Single Clean Header with Close Button */}
      <div className="flex-shrink-0 bg-gradient-to-r from-slate-800 to-slate-900 border-b border-slate-700">
        <div className="px-4 sm:px-6 py-3 sm:py-4">
          <div className="flex items-center justify-between">
            {/* Left side: AI Assistant info */}
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-500/20 rounded-lg">
                <Icon name="bot" size={compact ? 20 : 24} className="text-emerald-400" />
              </div>
              <div>
                <h1 className="font-semibold text-white text-sm sm:text-base">
                  AI Route Assistant
                </h1>
                <p className="text-xs text-slate-400">
                  Get eco-friendly route suggestions
                </p>
              </div>
            </div>
            
            {/* Right side: Close button and CO₂ Stats */}
            <div className="flex items-center gap-3">
              {/* CO₂ Saved Stats */}
              <div className="hidden sm:flex items-center gap-2 bg-slate-800/50 px-3 sm:px-4 py-2 rounded-lg">
                <Icon name="leaf" size={compact ? 14 : 16} className="text-emerald-400" />
                <div className="text-right">
                  <div className="text-xs text-slate-400">CO₂ Saved</div>
                  <div className="text-sm sm:text-base font-bold text-white">{totalSavings.toFixed(1)} kg</div>
                </div>
              </div>
              
              {/* Close Button */}
              {onClose && (
                <button
                  onClick={onClose}
                  className="p-2 rounded-lg hover:bg-slate-800 transition text-slate-400 hover:text-white"
                  aria-label="Close chat"
                >
                  <Icon name="x" size={20} />
                </button>
              )}
            </div>
          </div>
          
          {/* CO₂ Stats for mobile (below the header) */}
          <div className="sm:hidden mt-3 pt-3 border-t border-slate-700">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Icon name="leaf" size={16} className="text-emerald-400" />
                <span className="text-sm text-slate-400">Total CO₂ Saved:</span>
              </div>
              <div className="text-base font-bold text-white">{totalSavings.toFixed(1)} kg</div>
            </div>
          </div>
        </div>
      </div>

      {/* Messages Area - Improved spacing */}
      <div 
        ref={scrollRef} 
        className="flex-1 overflow-y-auto min-h-0 p-3 sm:p-4 lg:p-5 bg-slate-950"
      >
        <div className="flex flex-col gap-3 sm:gap-4 max-w-3xl mx-auto">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex animate-fadeIn ${
                msg.role === 'user'
                  ? 'justify-end'
                  : 'justify-start'
              }`}
            >
              <div 
                className={`max-w-[90%] sm:max-w-[85%] px-4 py-3 sm:px-5 sm:py-4 rounded-xl sm:rounded-2xl ${
                  msg.role === 'user'
                    ? 'bg-gradient-to-br from-emerald-600 to-emerald-700 text-white'
                    : 'bg-slate-800/80 text-slate-100 border border-slate-700'
                }`}
              >
                <div className="whitespace-pre-wrap text-sm sm:text-base leading-relaxed markdown-content">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {msg.text}
                  </ReactMarkdown>
                </div>

                {msg.routeData && <RouteCard data={msg.routeData} />}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-3 text-slate-400 text-sm px-2 animate-pulse">
              <div className="w-5 h-5 border-2 border-slate-600 border-t-emerald-500 rounded-full animate-spin" />
              <span>Finding the best eco-friendly route...</span>
            </div>
          )}
        </div>
      </div>

      {/* Input Area - Fixed but with proper spacing */}
      <div className="flex-shrink-0 p-3 sm:p-4 lg:p-5 bg-slate-900 border-t border-slate-800 shadow-lg">
        <div className="max-w-3xl mx-auto">
          <div className="flex gap-2 sm:gap-3 items-end">
            <div className="flex-1 relative">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                className="w-full px-4 py-3 pr-10 sm:px-5 sm:py-4 rounded-xl sm:rounded-lg border border-slate-600 bg-slate-800 text-white text-sm sm:text-base outline-none transition-all focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 disabled:opacity-50 disabled:cursor-not-allowed placeholder:text-slate-500"
                placeholder="Describe your journey (e.g., 'From Lagos to Abuja avoiding tolls')..."
                disabled={isLoading}
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500">
                <Icon name="route" size={18} />
              </div>
            </div>
            
            <button
              onClick={() => handleSendMessage()}
              disabled={isLoading || !input.trim()}
              className="flex-shrink-0 w-12 h-12 sm:w-auto sm:px-5 sm:h-14 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl sm:rounded-lg font-medium text-sm sm:text-base transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span className="hidden sm:inline">Planning</span>
                </>
              ) : (
                <>
                  <Icon name="send" size={18} className="sm:hidden" />
                  <span className="hidden sm:inline">Send</span>
                  <Icon name="send" size={18} className="hidden sm:block" />
                </>
              )}
            </button>
          </div>
          
          <div className="mt-2 sm:mt-3 flex items-center justify-center gap-2 text-xs text-slate-500">
            <Icon name="info" size={12} />
            <span>Press Enter to send</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;