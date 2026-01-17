// src/components/Auth/ProtectedRoute.jsx
import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { authService } from '../../services/auth';

const ProtectedRoute = () => {
  // Use your service to check status
  const isAuth = authService.isAuthenticated();

  // If not authenticated, redirect to login
  // If authenticated, render the "Outlet" (the child route)
  return isAuth ? <Outlet /> : <Navigate to="/" replace />;
};

export default ProtectedRoute;