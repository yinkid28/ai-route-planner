// src/services/auth.js
export const authService = {
  isAuthenticated: () => {
    const token = localStorage.getItem('token');
    // Basic check: does the token exist? 
    // You could also add logic here to check if it's expired
    return !!token; 
  },
  
  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    window.location.href = '/login';
  }
};