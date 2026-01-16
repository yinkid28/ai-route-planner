// src/services/api.js
const API_URL = process.env.REACT_APP_AGENT_API_URL;

export const loginUser = async (username, password) => {
  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { 
        "Content-Type": "application/json" 
      },
      body: JSON.stringify({ username, password }),
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.message || 'Login failed');
    }

    return await response.json();
  } catch (error) {
    console.error("Login failed:", error);
    throw error;
  }
};

export const sendMessageToAgent = async (userMessage, chatHistory = [], sessionId = "user_123") => {
  try {
    // 1. Format history for Gemini/Pydantic
    const formattedHistory = chatHistory
      .filter(msg => msg.text) // Ensure no empty messages are sent
      .map(msg => ({
        role: msg.role === 'model' ? 'model' : 'user',
        parts: [{ text: String(msg.text) }] 
      }));

    console.log("Sending request to AWS...");
    console.log("Formatted History:", formattedHistory);

    // 2. The Fetch Call
    const response = await fetch(`${API_URL}/agent/process`, {
      method: "POST",
      headers: { 
        "Content-Type": "application/json",
        "Authorization": `Bearer ${sessionStorage.getItem('authToken')}`
      },
      body: JSON.stringify({
        message: userMessage,
        session_id: sessionId,
        session_state: { 
          history: formattedHistory 
        } 
      }),
    });

    console.log("Response Status:", response.status);

    // 3. Handle AWS Gateway Errors (like 504 Timeouts or 403 Forbidden)
    if (!response.ok) {
      const errorData = await response.text();
      console.error(`AWS Gateway Error (${response.status}):`, errorData);
      throw new Error(`Cloud engine error: ${response.status} - ${errorData}`);
    }

    const data = await response.json();
    console.log("RAW AGENT RESPONSE:", data);
    
    return data;

  } catch (error) {
    // Log the error but still return fallback
    console.error("Agent Connection Failed:", error);

    return { 
      agent_response: "The routing engine is unresponsive. This usually happens if the AWS Lambda function times out or the Gemini API key is invalid.", 
      history: chatHistory 
    };
  }
};