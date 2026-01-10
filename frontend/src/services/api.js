// src/services/api.js
const API_URL = process.env.REACT_APP_AGENT_API_URL;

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

    // 2. The Fetch Call
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { 
        "Content-Type": "application/json" 
      },
      body: JSON.stringify({
        message: userMessage,
        session_id: sessionId,
        session_state: { 
          history: formattedHistory 
        } 
      }),
    });

    // 3. Handle AWS Gateway Errors (like 504 Timeouts or 403 Forbidden)
    if (!response.ok) {
      const errorData = await response.text();
      console.error(`AWS Gateway Error (${response.status}):`, errorData);
      throw new Error(`Cloud engine error: ${response.status}`);
    }

    return await response.json(); 

  } catch (error) {
    // This is the logic that generates the message you see on screen
    console.error("Agent Connection Failed:", error);

    return { 
      agent_response: "The routing engine is unresponsive. This usually happens if the AWS Lambda function times out or the Gemini API key is invalid.", 
      history: chatHistory 
    };
  }
};