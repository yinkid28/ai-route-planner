// src/App.js
import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { APIProvider } from "@vis.gl/react-google-maps";
import "./index.css";
import "./App.css";
import ProtectedRoute from "./components/Auth/ProtectedRoute";

// Import pages
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Settings from "./pages/Settings";
import UserProfile from "./pages/UserProfile";
import RecentRoutes from "./pages/RecentRoutes";
import SavedLocations from "./pages/SavedLocations";
import AccountCredits from "./pages/AccountCredits";
import Login from "./pages/Login";
import Signup from "./pages/Signup"; // ✅ ADD THIS

function App() {
  return (
    <APIProvider apiKey={process.env.REACT_APP_GOOGLE_MAPS_API_KEY}>
      <Router>
        <div className="App"> 
          <Routes>
            {/* Landing Page */}
            <Route path="/" element={<Home />} />

            {/* Auth */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} /> {/* ✅ SIGN UP */}

            {/* Main App */}
            <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/profile" element={<UserProfile />} />
            <Route path="/routes" element={<RecentRoutes />} />
            <Route path="/locations" element={<SavedLocations />} />
            <Route path="/credits" element={<AccountCredits />} />
            <Route path="/settings" element={<Settings />} />
            </Route>

            {/* Catch all */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </Router>
    </APIProvider>
  );
}

export default App;
