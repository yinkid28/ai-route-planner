import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'https://your-api-gateway-url.com/prod';

/**
 * Communicates with the Gemini 3 Backend.
 * @param {string} message - User's chat input.
 * @param {object} sessionState - The current history/context (crucial for Thought Signatures).
 */
export const sendMessageToAgent = async (message, sessionId, sessionState = {}) => {
  try {
    const response = await axios.post(`${API_URL}/agent`, {
      message: message,
      session_id: sessionId,
      session_state: sessionState // This contains the 'history' from the previous turn
    });

    // The backend returns { ui_message, map_context, session_state, history }
    return response.data;
  } catch (error) {
    console.error("Agent Communication Error:", error);
    throw error;
  }
};