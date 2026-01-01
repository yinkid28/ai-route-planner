import axios from 'axios';

// Replace this with the Invoke URL from your AWS Console
const API_URL = "https://your-api-id.execute-api.us-east-1.amazonaws.com/prod";

/**
 * Communicates with the live Gemini 3 Backend on AWS.
 */
export const sendMessageToAgent = async (message, sessionId, sessionState = {}) => {
  try {
    const response = await axios.post(`${API_URL}/agent`, {
      message: message,
      session_id: sessionId,
      session_state: sessionState 
    }, {
      headers: {
        'Content-Type': 'application/json'
      }
    });

    // Axios automatically parses JSON, so we just return response.data
    return response.data;
  } catch (error) {
    // If you see a 'CORS' error here, we need to check the AWS Gateway settings
    console.error("Agent Communication Error:", error);
    throw error;
  }
};