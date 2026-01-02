import React, { useState } from 'react';
import { sendMessageToAgent } from './services/api';

function App() {
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);

  const testApi = async () => {
    setLoading(true);
    const result = await sendMessageToAgent("Hello! Connection test.");
    setResponse(result.ui_message);
    setLoading(false);
  };

  return (
    <div style={{ padding: '40px', fontFamily: 'sans-serif' }}>
      <h1>🌍 Travel Agent AI</h1>
      <p>Status: {process.env.REACT_APP_AGENT_API_URL ? "✅ API Configured" : "❌ API URL Missing"}</p>
      
      <button 
        onClick={testApi} 
        disabled={loading}
        style={{ padding: '10px 20px', cursor: 'pointer' }}
      >
        {loading ? "Thinking..." : "Test Backend Connection"}
      </button>

      {response && (
        <div style={{ marginTop: '20px', border: '1px solid #ccc', padding: '15px' }}>
          <strong>Agent says:</strong>
          <p>{response}</p>
        </div>
      )}
    </div>
  );
}

export default App;