// src/services/api.js
const API_URL = process.env.REACT_APP_AGENT_API_URL;

export const loginUser = async (email, password) => {
  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { 
        "Content-Type": "application/json" 
      },
      body: JSON.stringify({ email, password }), // Changed from username to email
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.message || 'Login failed');
    }

    const data = await response.json();
    
    // Store the token
    if (data.token) {
      sessionStorage.setItem('authToken', data.token);
      sessionStorage.setItem('userId', data.userId);
    }
    
    return data;
  } catch (error) {
    console.error("Login failed:", error);
    throw error;
  }
};

export const sendMessageToAgent = async (userMessage, chatHistory = [], sessionId = "user_123") => {
  try {
    // Get token from sessionStorage
    const token = sessionStorage.getItem('authToken');
    
    if (!token) {
      throw new Error('No authentication token found. Please log in again.');
    }

    // 1. Format history for Gemini/Pydantic
    const formattedHistory = chatHistory
      .filter(msg => msg.text) // Ensure no empty messages are sent
      .map(msg => ({
        role: msg.role === 'model' ? 'model' : 'user',
        parts: [{ text: String(msg.text) }] 
      }));

    console.log("Sending request to AWS...");
    console.log("Formatted History:", formattedHistory);
    console.log("Using token:", token.substring(0, 20) + '...'); // Log first 20 chars for debugging

    // 2. The Fetch Call
    const response = await fetch(`${API_URL}/agent/process`, {
      method: "POST",
      headers: { 
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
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
      
      // If 401, clear token and prompt re-login
      if (response.status === 401) {
        sessionStorage.removeItem('authToken');
        sessionStorage.removeItem('userId');
        throw new Error('Session expired. Please log in again.');
      }
      
      throw new Error(`Cloud engine error: ${response.status} - ${errorData}`);
    }

    const data = await response.json();
    console.log("RAW AGENT RESPONSE:", data);
    
    return data;

  } catch (error) {
    // Log the error but still return fallback
    console.error("Agent Connection Failed:", error);

    return { 
      agent_response: error.message.includes('Session expired') 
        ? "Your session has expired. Please log in again." 
        : "The routing engine is unresponsive. This usually happens if the AWS Lambda function times out or the Gemini API key is invalid.", 
      history: chatHistory 
    };
  }
};

// Optional: Add a logout function
export const logoutUser = () => {
  sessionStorage.removeItem('authToken');
  sessionStorage.removeItem('userId');
};