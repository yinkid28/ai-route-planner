import React, { useState, useEffect, useRef } from 'react';
import { sendMessageToAgent } from '../../services/api';

/**
 * RouteCard: Displays optimized segment data from the engine
 */
const RouteCard = ({ data }) => {
  if (!data || typeof data !== 'object') return null;
  const isGreen = data.sustainability_rating === "Green Choice";
  
  return (
    <div style={{
      margin: '16px 0', padding: '20px', borderRadius: '16px', background: 'white',
      border: isGreen ? '1px solid #bbf7d0' : '1px solid #e5e7eb',
      boxShadow: '0 4px 12px rgba(0,0,0,0.05)', fontFamily: 'sans-serif'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
        <span style={{ fontWeight: '700' }}>{data.mode === 'TRAIN' ? '🚆' : '🚌'} {data.mode}</span>
        {isGreen && <span style={{ background: '#dcfce7', color: '#166534', padding: '2px 8px', borderRadius: '10px', fontSize: '10px', fontWeight: 'bold' }}>🌿 GREEN CHOICE</span>}
      </div>
      <div style={{ fontSize: '13px', color: '#4b5563' }}>
        <strong>{data.distance_km} km</strong> • <span style={{ color: isGreen ? '#16a34a' : '#ef4444' }}>{data.total_co2_kg} kg CO₂</span>
      </div>
    </div>
  );
};

const ChatInterface = () => {
  const [messages, setMessages] = useState([
    { role: 'model', text: "Hello! I am your Global Route Optimizer. Where are we heading?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [totalSavings, setTotalSavings] = useState(0); 
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    
    const userMsgText = String(input);
    setInput('');

    const newUserMessage = { role: 'user', text: userMsgText };
    const updatedHistory = [...messages, newUserMessage];
    
    setMessages(updatedHistory);
    setIsLoading(true);

    try {
      const response = await sendMessageToAgent(userMsgText, updatedHistory);
      
      const aiText = String(response?.agent_response || response?.ui_message || "Route optimized.");
      const routeData = response?.route_data || null;

      // --- NEW DYNAMIC SAVINGS CALCULATION ---
      if (routeData && routeData.distance_km) {
        // Baseline: Avg passenger car emits ~0.171kg (171g) CO2 per km
        const carBaseline = parseFloat(routeData.distance_km) * 0.171;
        const optimizedEmissions = parseFloat(routeData.total_co2_kg) || 0;
        
        // Calculate the difference
        const savings = carBaseline - optimizedEmissions;
        
        // Only add to total if it's actually a saving
        if (savings > 0) {
          setTotalSavings(prev => parseFloat((prev + savings).toFixed(2)));
        }
      }

      setMessages(prev => [...prev, { 
        role: 'model', 
        text: aiText, 
        routeData: routeData 
      }]);

    } catch (error) {
      setMessages(prev => [...prev, { role: 'model', text: '⚠️ Connection error. Please check your network.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '90vh', width: '100%', maxWidth: '700px', margin: '10px auto', borderRadius: '24px', overflow: 'hidden', backgroundColor: '#fff', border: '1px solid #eee', fontFamily: 'sans-serif', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}>
      
      {/* Header with Sustainability Tracker */}
      <div style={{ background: '#1d4ed8', color: 'white', padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '18px' }}>🌍 Route Optimizer</h1>
          <p style={{ margin: 0, fontSize: '11px', opacity: 0.8 }}>v1.0 Powered by Gemini 3</p>
        </div>
        <div style={{ background: 'rgba(255,255,255,0.15)', padding: '8px 15px', borderRadius: '12px', textAlign: 'right' }}>
          <div style={{ fontSize: '10px', textTransform: 'uppercase' }}>CO₂ Saved</div>
          <div style={{ fontSize: '16px', fontWeight: 'bold' }}>🌿 {totalSavings} kg</div>
        </div>
      </div>

      {/* Message Area */}
      <div ref={scrollRef} style={{ flex: 1, overflowY: 'auto', padding: '20px', backgroundColor: '#f8fafc' }}>
        {messages.map((msg, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start', marginBottom: '20px' }}>
            <div style={{ 
              padding: '16px', borderRadius: '18px', maxWidth: '85%',
              backgroundColor: msg.role === 'user' ? '#2563eb' : '#fff',
              color: msg.role === 'user' ? '#fff' : '#334155',
              border: msg.role === 'user' ? 'none' : '1px solid #e5e7eb',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
            }}>
              <div style={{ whiteSpace: 'pre-wrap', fontSize: '15px', lineHeight: '1.5' }}>
                {typeof msg.text === 'string' ? msg.text : JSON.stringify(msg.text)}
              </div>
              
              {msg.routeData && <RouteCard data={msg.routeData} />}
            </div>
          </div>
        ))}
        {isLoading && (
          <div style={{ fontSize: '12px', color: '#64748b', marginLeft: '10px', fontStyle: 'italic' }}>
            ⚙️ Analyzing greenest paths...
          </div>
        )}
      </div>

      {/* Input Area */}
      <div style={{ padding: '20px', borderTop: '1px solid #f1f5f9', backgroundColor: '#fff' }}>
        <div style={{ display: 'flex', gap: '10px' }}>
          <input 
            value={input} 
            onChange={(e) => setInput(e.target.value)} 
            onKeyPress={(e) => e.key === 'Enter' && handleSend()} 
            style={{ flex: 1, padding: '12px 18px', borderRadius: '14px', border: '1px solid #e2e8f0', outline: 'none', fontSize: '15px' }} 
            placeholder="Type your journey details..." 
          />
          <button 
            onClick={handleSend} 
            disabled={isLoading}
            style={{ background: '#1d4ed8', color: '#fff', border: 'none', padding: '0 25px', borderRadius: '14px', cursor: isLoading ? 'not-allowed' : 'pointer', fontWeight: 'bold', transition: 'background 0.2s' }}
          >
            {isLoading ? '...' : 'Plan'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatInterface;