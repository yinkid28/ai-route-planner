const API_URL = process.env.REACT_APP_AGENT_API_URL;

/**
 * Sends the user message to the Gemini 3 Brain on AWS.
 * @param {string} userMessage - The text from the chat input.
 * @param {Array} chatHistory - The history array we get back from the API.
 * @param {string} sessionId - A unique string for the user session.
 */
export const sendMessageToAgent = async (userMessage, chatHistory = [], sessionId = "user_123") => {
  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: userMessage,
        session_id: sessionId,
        session_state: { history: chatHistory } // This sends back the Thought Signatures
      }),
    });

    if (!response.ok) {
      throw new Error(`Server Error: ${response.status}`);
    }

    const data = await response.json();
    
    // Returns: { ui_message, map_context, history }
    return data; 
  } catch (error) {
    console.error("Agent Connection Failed:", error);
    console.log("Current API URL:", API_URL);
    return {
      ui_message: "I'm having trouble connecting to the routing engine. Check your internet or the API status.",
      history: chatHistory, // Keep history so we don't lose the conversation
    };
  }
};