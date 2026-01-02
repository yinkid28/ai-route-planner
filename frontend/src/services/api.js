const API_URL = process.env.REACT_APP_AGENT_API_URL;

export const sendMessageToAgent = async (userMessage, chatHistory = [], sessionId = "user_123") => {
  try {
    // 1. Clean and Format History for Gemini's strict 'parts' requirement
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
        // DUAL-KEY STRATEGY: 
        // We send both to satisfy every possible check in your Python handler
        history: formattedHistory, 
        session_state: { history: formattedHistory } 
      }),
    });

    if (!response.ok) throw new Error(`Server Error: ${response.status}`);
    
    return await response.json(); 
  } catch (error) {
    console.error("Agent Connection Failed:", error);
    // This is the message you saw in your screenshot!
    return { 
      ui_message: "The engine is having trouble parsing the conversation history.", 
      history: chatHistory 
    };
  }
};