const API_URL = process.env.REACT_APP_AGENT_API_URL;

export const sendMessageToAgent = async (userMessage, chatHistory = [], sessionId = "user_123") => {
  try {
    // Format history to satisfy the backend's Pydantic/Gemini models
    const formattedHistory = chatHistory.map(msg => ({
      role: msg.role === 'model' ? 'model' : 'user',
      parts: [{ text: String(msg.text || "") }] 
    }));

    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: userMessage,
        session_id: sessionId,
        // CRITICAL: This must be nested inside session_state to match your Python handler
        session_state: { 
          history: formattedHistory 
        } 
      }),
    });

    if (!response.ok) throw new Error(`Server Error: ${response.status}`);
    return await response.json(); 
    
  } catch (error) {
    console.error("Agent Connection Failed:", error);
    // This is the message appearing in your screenshots
    return { 
      ui_message: "The engine is having trouble parsing the history.", 
      history: chatHistory 
    };
  }
};