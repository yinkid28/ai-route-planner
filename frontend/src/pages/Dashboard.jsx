// src/pages/Dashboard.jsx
// Main dashboard with map view, route input panel, and chat integration
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../components/Common/Icon';
import Button from '../components/Common/Button';
import Input from '../components/Common/Input';
import ChatInterface from '../components/Chat/ChatContainer';
import './Dashboard.css';

const Dashboard = () => {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [startLocation, setStartLocation] = useState('');
  const [destination, setDestination] = useState('');
  const [routeQuery, setRouteQuery] = useState('');

  const handleFindRoute = () => {
    if (startLocation && destination) {
      // Create query message
      const query = `I need to plan a route from ${startLocation} to ${destination}. Please help me find the best options.`;
      setRouteQuery(query);
      // Open chat with the query
      setChatOpen(true);
    }
  };

  const handleLogout = () => {
    // Clear any stored auth data
    localStorage.removeItem('authToken');
    sessionStorage.clear();
    // Navigate to home
    navigate('/');
  };

  return (
    <div className="dashboard">
      {/* Menu Button - Top Left */}
      <button 
        className="menu-trigger"
        onClick={() => setMenuOpen(true)}
      >
        <Icon name="menu" size={24} />
      </button>

      {/* Map Placeholder */}
      <div className="map-container">
        <div className="map-placeholder">
          <Icon name="map" size={64} color="var(--color-text-secondary)" />
          <p>Map View</p>
          <small>Map integration coming soon</small>
        </div>
        
        {/* Route visualization would go here */}
        <div className="route-path">
          {/* Dashed line showing route */}
        </div>
      </div>

      {/* Route Input Panel - Bottom Left */}
      <div className="route-input-panel">
        <div className="panel-header">
          <h3>Plan Your Route</h3>
        </div>

        <div className="panel-content">
          <Input
            label="Starting Point"
            placeholder="Enter starting location"
            value={startLocation}
            onChange={(e) => setStartLocation(e.target.value)}
            icon={<Icon name="location" size={20} />}
            iconPosition="left"
            fullWidth
          />

          <Input
            label="Destination"
            placeholder="Tap to ask AI assistant"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            icon={<Icon name="navigation" size={20} />}
            iconPosition="left"
            fullWidth
          />

          <Button
            variant="primary"
            size="lg"
            fullWidth
            onClick={handleFindRoute}
            disabled={!startLocation || !destination}
            icon={<Icon name="search" size={20} />}
          >
            Find Route
          </Button>
        </div>
      </div>

      {/* Floating Action Buttons - Right Side */}
      <div className="floating-actions">
        {/* Add Waypoint Button */}
        <button className="fab fab-secondary" title="Add waypoint">
          <Icon name="plus" size={24} />
        </button>
        
        {/* Chat/AI Assistant Button - Bottom Right */}
        <button 
          className="fab fab-chat" 
          title="AI Assistant"
          onClick={() => setChatOpen(!chatOpen)}
        >
          <Icon name="message" size={24} />
          {chatOpen && <span className="fab-indicator" />}
        </button>
      </div>

      {/* Chat Panel Overlay */}
      {chatOpen && (
        <>
          <div className="chat-backdrop" onClick={() => setChatOpen(false)} />
          <div className="chat-panel animate-slideInRight">
            <div className="chat-panel-header">
              <h3>AI Route Assistant</h3>
              <button className="close-btn" onClick={() => setChatOpen(false)}>
                <Icon name="close" size={24} />
              </button>
            </div>
            <div className="chat-panel-content">
              <ChatInterface initialMessage={routeQuery} />
            </div>
          </div>
        </>
      )}

      {/* Sidebar Menu Overlay */}
      {menuOpen && (
        <>
          <div className="backdrop" onClick={() => setMenuOpen(false)} />
          <div className="sidebar animate-slideInLeft">
            <div className="sidebar-header">
              <h2>OptiRoute AI</h2>
              <button className="close-btn" onClick={() => setMenuOpen(false)}>
                <Icon name="close" size={24} />
              </button>
            </div>

            <nav className="sidebar-nav">
              <button className="nav-item" onClick={() => {
                setMenuOpen(false);
                navigate('/profile');
              }}>
                <Icon name="user" size={24} color="var(--color-primary)" />
                <span>User Profile</span>
                <Icon name="chevronRight" size={20} />
              </button>

              <button className="nav-item" onClick={() => {
                setMenuOpen(false);
                navigate('/routes');
              }}>
                <Icon name="route" size={24} color="var(--color-primary)" />
                <span>Recent Routes</span>
                <Icon name="chevronRight" size={20} />
              </button>

              <button className="nav-item" onClick={() => {
                setMenuOpen(false);
                navigate('/locations');
              }}>
                <Icon name="bookmark" size={24} color="var(--color-primary)" />
                <span>Saved Locations</span>
                <Icon name="chevronRight" size={20} />
              </button>

              <button className="nav-item" onClick={() => {
                setMenuOpen(false);
                navigate('/credits');
              }}>
                <Icon name="credit" size={24} color="var(--color-primary)" />
                <span>Account Credits</span>
                <Icon name="chevronRight" size={20} />
              </button>

              <button className="nav-item" onClick={() => {
                setMenuOpen(false);
                navigate('/settings');
              }}>
                <Icon name="settings" size={24} color="var(--color-primary)" />
                <span>System Settings</span>
                <Icon name="chevronRight" size={20} />
              </button>

              {/* Divider */}
              <div className="nav-divider" />

              {/* Logout Button */}
              <button className="nav-item nav-item-danger" onClick={handleLogout}>
                <Icon name="arrowLeft" size={24} color="var(--color-error)" />
                <span>Logout</span>
              </button>
            </nav>

            <div className="sidebar-footer">
              <p>Version 1.0.0</p>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;