import React, { useState } from 'react';
import { sendMessageToAgent } from './services/api';

function BackendTest() {
  const [text, setText] = useState("");
  const [reply, setReply] = useState("");

  const handleSend = async () => {
    // We use a dummy session_id for this proof-of-concept
    const data = await sendMessageToAgent(text, "israel_test_user");
    setReply(data.ui_message);
    console.log("Full AWS Data:", data);
  };

  return (
    <div style={{ padding: '20px', background: '#1a1a1a', color: 'white' }}>
      <h3>Live AWS Backend Test</h3>
      <input 
        onChange={(e) => setText(e.target.value)} 
        placeholder="Ask the Lagos AI..." 
        style={{ color: 'black', width: '300px' }}
      />
      <button onClick={handleSend}>Send to AWS</button>
      <div style={{ marginTop: '20px', border: '1px solid #444', padding: '10px' }}>
        <strong>Agent Reply:</strong> {reply || "Waiting for message..."}
      </div>
    </div>
  );
}