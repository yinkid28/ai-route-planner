// src/utils/validators.js
// Small, dependency-free validators shared by the auth pages.

// Pragmatic email check (not RFC-perfect, but rejects the common mistakes).
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email) {
  return EMAIL_RE.test(String(email || "").trim());
}

/**
 * Returns an error string if the password is weak, or "" if it's acceptable.
 * Rules: >= 8 chars, at least one letter and one number.
 */
export function getPasswordError(password) {
  const p = String(password || "");
  if (p.length < 8) return "Password must be at least 8 characters.";
  if (!/[A-Za-z]/.test(p)) return "Password must include a letter.";
  if (!/[0-9]/.test(p)) return "Password must include a number.";
  return "";
}

/**
 * Maps a fetch failure / error response to a friendly, user-safe message.
 * `kind` tailors wording for the specific form.
 */
export function friendlyAuthError(err, kind = "generic") {
  // Network / fetch rejection (no response at all).
  if (err && err.name === "TypeError") {
    return "Can't reach the server. Check your connection and try again.";
  }
  const msg = (err && err.message) || "";
  // Our backend returns these for misconfiguration / server faults.
  if (/Server configuration error|Internal Server Error/i.test(msg)) {
    return "Something went wrong on our end. Please try again shortly.";
  }
  if (kind === "login" && /invalid credentials/i.test(msg)) {
    return "Incorrect email or password.";
  }
  return msg || "Something went wrong. Please try again.";
}
