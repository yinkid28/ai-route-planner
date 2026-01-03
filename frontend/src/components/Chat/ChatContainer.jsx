// src/components/Chat/ChatContainer.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { sendMessageToAgent } from '../../services/api';
import './ChatContainer.css';

/**
 * RouteCard: Displays optimized segment data from the engine
 */
const RouteCard = ({ data }) => {
  if (!data || typeof data !== 'object') return null;
  const isGreen = data.sustainability_rating === "Green Choice";

  return (
    <div className="route-card" data-green={isGreen}>
      <div className="route-card-header">
        <span className="route-mode">
          {data.mode === 'TRAIN' ? '🚆' : '✈️'} {data.mode}
        </span>
        {isGreen && (
          <span className="route-badge-green">
            🌿 GREEN CHOICE
          </span>
        )}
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

const ChatInterface = ({ initialMessage }) => {
  const [messages, setMessages] = useState([
    { role: 'model', text: "Hello! I am your Global Route Optimizer. Where are we heading?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [totalSavings, setTotalSavings] = useState(0);

  const scrollRef = useRef(null);
  const hasAutoSent = useRef(false);

  // Auto-scroll on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  /**
   * Send message handler (memoized to satisfy hooks rules)
   */
  const handleSendMessage = useCallback(
    async (messageText) => {
      const textToSend = messageText || input;
      if (!textToSend.trim() || isLoading) return;

      const userMsgText = String(textToSend);
      setInput('');

      const newUserMessage = { role: 'user', text: userMsgText };
      const updatedHistory = [...messages, newUserMessage];

      setMessages(updatedHistory);
      setIsLoading(true);

      try {
        const response = await sendMessageToAgent(userMsgText, updatedHistory);

        const aiText = String(
          response?.agent_response ||
          response?.ui_message ||
          'Route optimized.'
        );

        const routeData = response?.route_data || null;

        if (routeData?.sustainability_rating === 'Green Choice') {
          setTotalSavings(prev => prev + 50);
        }

        setMessages(prev => [
          ...prev,
          { role: 'model', text: aiText, routeData }
        ]);

      } catch (error) {
        setMessages(prev => [
          ...prev,
          { role: 'model', text: '⚠️ Connection error. Please check your network.' }
        ]);
      } finally {
        setIsLoading(false);
      }
    },
    [input, isLoading, messages]
  );

  // Auto-send initial message once
  useEffect(() => {
    if (initialMessage && !hasAutoSent.current) {
      hasAutoSent.current = true;
      setInput(initialMessage);
      setTimeout(() => {
        handleSendMessage(initialMessage);
      }, 100);
    }
  }, [initialMessage, handleSendMessage]);

  const handleSend = () => {
    handleSendMessage();
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="chat-interface">
      {/* Header */}
      <div className="chat-header">
        <div className="chat-header-info">
          <h1 className="chat-title">🌍 Route Optimizer</h1>
          <p className="chat-subtitle">v1.0 Powered by Gemini 3</p>
        </div>
        <div className="chat-savings-badge">
          <div className="savings-label">CO₂ Saved</div>
          <div className="savings-value">🌿 {totalSavings} kg</div>
        </div>
      </div>

      {/* Messages */}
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
              <div className="chat-message-text">
                {typeof msg.text === 'string'
                  ? msg.text
                  : JSON.stringify(msg.text)}
              </div>

              {msg.routeData && <RouteCard data={msg.routeData} />}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="chat-loading">
            <span className="loading-spinner"></span>
            <span>Analyzing greenest paths...</span>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="chat-input-area">
        <div className="chat-input-wrapper">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            className="chat-input"
            placeholder="Type your journey details..."
            disabled={isLoading}
          />
          <button
            onClick={handleSend}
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
