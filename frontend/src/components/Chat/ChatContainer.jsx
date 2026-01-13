// src/components/Chat/ChatContainer.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { sendMessageToAgent } from '../../services/api';

const RouteCard = ({ data }) => {
  if (!data || typeof data !== 'object') return null;
  const isGreen = data.sustainability_rating === "Green Choice";

  return (
    <div 
      className={`mt-4 p-6 rounded-lg bg-bg-primary border ${
        isGreen 
          ? 'border-success bg-opacity-5' 
          : 'border-border'
      }`}
    >
      <div className="flex justify-between items-center mb-2">
        <span className="font-bold text-base text-text-primary">
          {data.mode === 'TRAIN' ? '🚆' : '🚗'} {data.mode}
        </span>
        {isGreen && (
          <span className="bg-primary bg-opacity-20 text-primary px-2 py-1 rounded-md text-xs font-bold uppercase">
            🌿 GREEN CHOICE
          </span>
        )}
      </div>
      <div className="text-sm text-text-secondary">
        <strong className="text-text-primary">{data.distance_km} km</strong> •{' '}
        <span className={isGreen ? 'text-success' : 'text-error'}>
          {data.total_co2_kg} kg CO₂
        </span>
      </div>
    </div>
  );
};

const ChatInterface = ({ initialMessage, onRouteUpdate }) => {
  const [messages, setMessages] = useState([
    {
      role: 'model',
      text: "Hello! I am your **Global Route Optimizer**.\n\nWhere are we heading?"
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [totalSavings, setTotalSavings] = useState(0);

  const scrollRef = useRef(null);
  const hasAutoSent = useRef(false);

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

        console.log("🔍 RAW AGENT RESPONSE:", response);

        const aiText = String(
          response?.agent_response ||
          response?.ui_message ||
          'Route optimized.'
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
        setMessages(prev => [
          ...prev,
          {
            role: 'model',
            text: '⚠️ **Connection error.** Please check your network.'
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
      handleSendMessage(initialMessage);
    }
  }, [initialMessage, handleSendMessage]);

  return (
    <div className="flex flex-col h-screen w-full max-w-[800px] mx-auto bg-bg-primary font-sans">
      {/* Simple Header with Green Background */}
      <div className="bg-gradient-to-r from-primary to-primary-dark px-6 py-4 shadow-lg">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <i className="fas fa-globe text-3xl text-text-on-primary"></i>
            <div>
              <h1 className="text-xl font-bold text-text-on-primary m-0">Route Optimizer</h1>
              <p className="text-xs text-text-on-primary opacity-90 m-0">Powered by AI • Eco-friendly routes</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 bg-text-on-primary bg-opacity-20 px-4 py-2 rounded-lg backdrop-blur-sm">
            <i className="fas fa-leaf text-text-on-primary"></i>
            <div className="text-right">
              <div className="text-xs text-text-on-primary opacity-80">CO₂ Saved</div>
              <div className="text-lg font-bold text-text-on-primary">{totalSavings.toFixed(1)} kg</div>
            </div>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div 
        ref={scrollRef} 
        className="flex-1 overflow-y-auto p-6 bg-bg-secondary"
      >
        <div className="flex flex-col gap-6">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`flex animate-slideInUp ${
                msg.role === 'user'
                  ? 'justify-end'
                  : 'justify-start'
              }`}
            >
              <div 
                className={`max-w-[85%] px-6 py-4 rounded-2xl shadow-sm ${
                  msg.role === 'user'
                    ? 'bg-gradient-to-br from-primary to-primary-dark text-text-on-primary'
                    : 'bg-surface text-text-primary border border-border'
                }`}
              >
                <div className="whitespace-pre-wrap text-base leading-relaxed markdown-content">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {msg.text}
                  </ReactMarkdown>
                </div>

                {msg.routeData && <RouteCard data={msg.routeData} />}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-2 text-text-secondary text-sm italic px-2 animate-pulse">
              <span className="w-4 h-4 border-2 border-border border-t-primary rounded-full animate-spin"></span>
              <span>Optimizing paths...</span>
            </div>
          )}
        </div>
      </div>

      {/* Input Area - Fixed at Bottom */}
      <div className="sticky bottom-0 p-6 bg-bg-primary border-t border-border shadow-lg">
        <div className="flex gap-3 items-end">
          <div className="flex-1 relative">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
              className="w-full px-6 py-4 pr-12 rounded-2xl border border-border bg-surface text-text-primary font-sans text-base outline-none transition-all duration-base focus:border-primary focus:shadow-glow-sm disabled:opacity-50 disabled:cursor-not-allowed placeholder:text-text-tertiary"
              placeholder="Describe your journey..."
              disabled={isLoading}
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-text-tertiary">
              <i className="fas fa-route text-sm"></i>
            </div>
          </div>
          
          <button
            onClick={() => handleSendMessage()}
            disabled={isLoading || !input.trim()}
            className="group relative px-6 h-[56px] bg-gradient-to-br from-primary to-primary-dark text-text-on-primary border-none rounded-2xl font-bold text-base cursor-pointer transition-all duration-base shadow-button hover:enabled:shadow-button-hover hover:enabled:scale-105 active:enabled:scale-95 disabled:opacity-50 disabled:cursor-not-allowed overflow-hidden"
          >
            <span className="relative z-10 flex items-center gap-2">
              {isLoading ? (
                <>
                  <span className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin"></span>
                  <span>Planning</span>
                </>
              ) : (
                <>
                  <span>Plan</span>
                  <i className="fas fa-paper-plane text-sm"></i>
                </>
              )}
            </span>
          </button>
        </div>
        
        <div className="mt-3 flex items-center justify-center gap-2 text-xs text-text-tertiary">
          <i className="fas fa-info-circle"></i>
          <span>Press Enter to send • Shift+Enter for new line</span>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;