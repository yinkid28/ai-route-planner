// src/pages/RecentRoutes.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../components/Common/Icon';
import Button from '../components/Common/Button';
import './RecentRoutes.css';

const RecentRoutes = () => {
  const navigate = useNavigate();
  
  // Mock data - will be replaced with API call
  const [routes] = useState([
    {
      id: 1,
      from: 'Victoria Island, Lagos',
      to: 'Lekki Phase 1, Lagos',
      date: '2026-01-03',
      distance: '12.5 km',
      duration: '25 min',
      co2Saved: '2.3 kg',
      mode: 'eco',
      status: 'completed'
    },
    {
      id: 2,
      from: 'Ikeja GRA, Lagos',
      to: 'Maryland, Lagos',
      date: '2026-01-02',
      distance: '8.2 km',
      duration: '18 min',
      co2Saved: '1.5 kg',
      mode: 'balanced',
      status: 'completed'
    },
    {
      id: 3,
      from: 'Ikoyi, Lagos',
      to: 'Surulere, Lagos',
      date: '2026-01-01',
      distance: '15.8 km',
      duration: '32 min',
      co2Saved: '3.1 kg',
      mode: 'fastest',
      status: 'completed'
    }
  ]);

  const handleReplan = (route) => {
    console.log('Replanning route:', route);
    navigate('/dashboard');
  };

  const getModeIcon = (mode) => {
    switch(mode) {
      case 'eco': return 'heart';
      case 'fastest': return 'navigation';
      default: return 'route';
    }
  };

  const getModeColor = (mode) => {
    switch(mode) {
      case 'eco': return 'var(--color-success)';
      case 'fastest': return 'var(--color-warning)';
      default: return 'var(--color-info)';
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <button className="back-button" onClick={() => navigate('/dashboard')}>
          <Icon name="chevronLeft" size={24} />
        </button>
        <h1>Recent Routes</h1>
        <div style={{ width: '40px' }} /> {/* Spacer */}
      </div>

      <div className="page-content">
        {/* Summary Stats */}
        <div className="routes-summary">
          <div className="summary-card">
            <Icon name="route" size={24} color="var(--color-primary)" />
            <div>
              <div className="summary-value">{routes.length}</div>
              <div className="summary-label">Total Routes</div>
            </div>
          </div>
          <div className="summary-card">
            <Icon name="heart" size={24} color="var(--color-success)" />
            <div>
              <div className="summary-value">
                {routes.reduce((sum, r) => sum + parseFloat(r.co2Saved), 0).toFixed(1)} kg
              </div>
              <div className="summary-label">CO₂ Saved</div>
            </div>
          </div>
        </div>

        {/* Routes List */}
        <div className="routes-list">
          <h3>Your Recent Trips</h3>
          {routes.map((route) => (
            <div key={route.id} className="route-card">
              <div className="route-header">
                <div className="route-mode-badge" style={{ borderColor: getModeColor(route.mode) }}>
                  <Icon name={getModeIcon(route.mode)} size={16} color={getModeColor(route.mode)} />
                  <span>{route.mode}</span>
                </div>
                <span className="route-date">{new Date(route.date).toLocaleDateString()}</span>
              </div>

              <div className="route-locations">
                <div className="location-item">
                  <Icon name="location" size={20} color="var(--color-primary)" />
                  <span>{route.from}</span>
                </div>
                <div className="route-arrow">
                  <Icon name="arrowRight" size={16} />
                </div>
                <div className="location-item">
                  <Icon name="navigation" size={20} color="var(--color-error)" />
                  <span>{route.to}</span>
                </div>
              </div>

              <div className="route-stats">
                <div className="stat-item">
                  <Icon name="map" size={16} />
                  <span>{route.distance}</span>
                </div>
                <div className="stat-item">
                  <Icon name="clock" size={16} />
                  <span>{route.duration}</span>
                </div>
                <div className="stat-item success">
                  <Icon name="heart" size={16} />
                  <span>{route.co2Saved} saved</span>
                </div>
              </div>

              <div className="route-actions">
                <Button variant="outline" size="sm" onClick={() => handleReplan(route)}>
                  Replan Route
                </Button>
                <Button variant="ghost" size="sm" icon={<Icon name="bookmark" size={16} />}>
                  Save
                </Button>
                <Button variant="ghost" size="sm" icon={<Icon name="share" size={16} />}>
                  Share
                </Button>
              </div>
            </div>
          ))}
        </div>

        {routes.length === 0 && (
          <div className="empty-state">
            <Icon name="route" size={64} color="var(--color-text-tertiary)" />
            <h3>No Recent Routes</h3>
            <p>Your recent routes will appear here</p>
            <Button variant="primary" onClick={() => navigate('/dashboard')}>
              Plan a Route
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default RecentRoutes;