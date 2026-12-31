// src/services/googleAuth.js
// Google Identity Services (ID-token flow). Unlike the old access-token flow,
// the backend verifies the ID token's `aud` against our client id, so a token
// minted for any other OAuth app is rejected — closing token-substitution.

const API_BASE = process.env.REACT_APP_AGENT_API_URL;
const GOOGLE_CLIENT_ID = process.env.REACT_APP_GOOGLE_CLIENT_ID;

// The GIS script (accounts.google.com/gsi/client) loads async; wait for it.
function waitForGoogleId(timeoutMs = 5000, intervalMs = 100) {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.id) {
      resolve(window.google.accounts.id);
      return;
    }
    let waited = 0;
    const timer = setInterval(() => {
      if (window.google?.accounts?.id) {
        clearInterval(timer);
        resolve(window.google.accounts.id);
      } else if ((waited += intervalMs) >= timeoutMs) {
        clearInterval(timer);
        reject(new Error("Google Sign-In failed to load. Please refresh."));
      }
    }, intervalMs);
  });
}

// Exchange a Google ID token (`credential`) for our own session JWT.
async function exchangeCredential(credential) {
  const res = await fetch(`${API_BASE}/auth/google`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ credential }),
  });
  const result = await res.json().catch(() => ({}));
  if (!res.ok || !result.token) {
    throw new Error(result.message || "Google authentication failed.");
  }
  return result.token;
}

/**
 * Initialize GIS and render the official Google button into `container`.
 * @param {HTMLElement} container - element to render the button into
 * @param {(token: string) => void} onToken - called with our session JWT
 * @param {(err: Error) => void} [onError]
 */
// GIS must be initialize()d exactly once per page load. Each page just re-renders
// the button and swaps in its own success/error handlers via these module refs.
let gisInitialized = false;
let currentOnToken = null;
let currentOnError = null;

export async function renderGoogleButton(container, onToken, onError) {
  if (!GOOGLE_CLIENT_ID) {
    onError?.(new Error("Google Client ID is not configured (REACT_APP_GOOGLE_CLIENT_ID)."));
    return;
  }

  // Latest caller's handlers win (matches GIS's single-instance model).
  currentOnToken = onToken;
  currentOnError = onError;

  let googleId;
  try {
    googleId = await waitForGoogleId();
  } catch (err) {
    onError?.(err);
    return;
  }

  if (!gisInitialized) {
    googleId.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: async (response) => {
        if (!response?.credential) {
          currentOnError?.(new Error("No Google credential returned."));
          return;
        }
        try {
          currentOnToken?.(await exchangeCredential(response.credential));
        } catch (err) {
          currentOnError?.(err);
        }
      },
    });
    gisInitialized = true;
  }

  if (container) {
    googleId.renderButton(container, {
      theme: "filled_black",
      size: "large",
      text: "continue_with",
      shape: "pill",
      width: 320,
    });
  }
}
