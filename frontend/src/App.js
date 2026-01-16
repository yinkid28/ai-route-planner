// src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { APIProvider } from '@vis.gl/react-google-maps'; //
import './index.css';
import './App.css';

// Import pages
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Settings from './pages/Settings';
import UserProfile from './pages/UserProfile';
import RecentRoutes from './pages/RecentRoutes';
import SavedLocations from './pages/SavedLocations';
import AccountCredits from './pages/AccountCredits';
import Login from './pages/Login';

function App() {
  return (
    /* Wrapping the entire app here ensures the Google Maps script 
      starts loading immediately upon first visit.
    */
    <APIProvider apiKey={process.env.REACT_APP_GOOGLE_MAPS_API_KEY}>
      <Router>
        <div className="App">
          <Routes>
            {/* Landing Page */}
            <Route path="/" element={<Home />} />
            
            {/* Dashboard with Chat */}
            <Route path="/dashboard" element={<Dashboard />} />
            
            {/* User Profile */}
            <Route path="/profile" element={<UserProfile />} />
            
            {/* Recent Routes */}
            <Route path="/routes" element={<RecentRoutes />} />
            
            {/* Saved Locations */}
            <Route path="/locations" element={<SavedLocations />} />
            
            {/* Account Credits */}
            <Route path="/credits" element={<AccountCredits />} />
            
            {/* Settings */}
            <Route path="/settings" element={<Settings />} />
            
            {/* Login redirects to dashboard */}
            <Route path="/login" element={<Login/>} />
            
            {/* Catch all - redirect to home */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </Router>
    </APIProvider>
  );
}

export default App;