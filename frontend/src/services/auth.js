// src/services/auth.js
export const authService = {
  /**
   * Check if user is authenticated
   * Checks sessionStorage for 'authToken' (matching Login.jsx storage)
   */
  isAuthenticated: () => {
    const token = sessionStorage.getItem('authToken'); 
    console.log('authService.isAuthenticated() - token exists:', !!token);
    return !!token;
  },

  /**
   * Get the auth token
   */
  getToken: () => {
    return sessionStorage.getItem('authToken');
  },

  /**
   * Get the user ID
   */
  getUserId: () => {
    return sessionStorage.getItem('userId');
  },

  /**
   * Store auth credentials
   */
  setAuth: (token, userId = null) => {
    console.log('authService.setAuth() - storing token');
    sessionStorage.setItem('authToken', token);
    if (userId) {
      sessionStorage.setItem('userId', userId);
    }
  },

  /**
   * Logout - clear auth data and redirect
   */
  logout: () => {
    console.log('authService.logout() - clearing auth data');
    sessionStorage.removeItem('authToken');
    sessionStorage.removeItem('userId');
    window.location.href = '/login';
  }
};