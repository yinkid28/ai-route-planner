import React, { useState, useEffect, useRef, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { sendMessageToAgent } from '../../services/api';
import './ChatContainer.css';

const RouteCard = ({ data }) => {
  if (!data || typeof data !== 'object') return null;
  const isGreen = data.sustainability_rating === "Green Choice";

  return (
    <div className="route-card" data-green={isGreen}>
      <div className="route-card-header">
        <span className="route-mode">
          {data.mode === 'TRAIN' ? '🚆' : '🚗'} {data.mode}
        </span>
        {isGreen && <span className="route-badge-green">🌿 GREEN CHOICE</span>}
      </div>
      <div className="route-card-details">
        <strong>{data.distance_km} km</strong> •{' '}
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
    <div className="chat-interface">
      <div className="chat-header">
        <div className="chat-header-info">
          <h1 className="chat-title">🌍 Route Optimizer</h1>
        </div>
        <div className="chat-savings-badge">
          <div className="savings-label">CO₂ Saved</div>
          <div className="savings-value">🌿 {totalSavings.toFixed(1)} kg</div>
        </div>
      </div>

      <div ref={scrollRef} className="chat-messages">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`chat-message ${
              msg.role === 'user'
                ? 'chat-message-user'
                : 'chat-message-model'
            }`}
          >
            <div className="chat-message-bubble">
              <div className="chat-message-text markdown">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {msg.text}
                </ReactMarkdown>
              </div>

              {msg.routeData && <RouteCard data={msg.routeData} />}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="chat-loading">
            <span className="loading-spinner"></span>
            <span>Optimizing paths...</span>
          </div>
        )}
      </div>

      <div className="chat-input-area">
        <div className="chat-input-wrapper">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
            className="chat-input"
            placeholder="Type your journey details..."
            disabled={isLoading}
          />
          <button
            onClick={() => handleSendMessage()}
            disabled={isLoading || !input.trim()}
            className="chat-send-button"
          >
            {isLoading ? '...' : 'Plan'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;
