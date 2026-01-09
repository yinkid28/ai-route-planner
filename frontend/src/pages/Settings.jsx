// src/pages/Settings.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../components/Common/Icon';
// import Button from '../components/Common/Button';
import './Settings.css';

const Settings = () => {
  const navigate = useNavigate();
  
  const [settings, setSettings] = useState({
    // Location & Map
    locationServices: true,
    autoDetectLocation: true,
    mapType: 'standard',
    trafficLayer: true,
    
    // Notifications
    pushNotifications: true,
    routeUpdates: true,
    trafficAlerts: true,
    emailNotifications: false,
    
    // Route Preferences
    avoidTolls: false,
    avoidHighways: false,
    preferEcoRoutes: true,
    
    // Display
    darkMode: true,
    language: 'en',
    units: 'metric',
    
    // Privacy
    shareLocation: false,
    saveRouteHistory: true,
    analytics: true
  });

  const handleToggle = (key) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
    // TODO: Save to backend
    console.log('Settings updated:', key, !settings[key]);
  };

  const handleSelect = (key, value) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    console.log('Settings updated:', key, value);
  };

  const handleClearCache = () => {
    if (window.confirm('Clear all cached data? This cannot be undone.')) {
      localStorage.clear();
      sessionStorage.clear();
      alert('Cache cleared successfully!');
    }
  };

  const handleResetSettings = () => {
    if (window.confirm('Reset all settings to default?')) {
      // Reset to defaults
      setSettings({
        locationServices: true,
        autoDetectLocation: true,
        mapType: 'standard',
        trafficLayer: true,
        pushNotifications: true,
        routeUpdates: true,
        trafficAlerts: true,
        emailNotifications: false,
        avoidTolls: false,
        avoidHighways: false,
        preferEcoRoutes: true,
        darkMode: true,
        language: 'en',
        units: 'metric',
        shareLocation: false,
        saveRouteHistory: true,
        analytics: true
      });
      alert('Settings reset to default!');
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <button className="back-button" onClick={() => navigate('/dashboard')}>
          <Icon name="chevronLeft" size={24} />
        </button>
        <h1>System Settings</h1>
        <div style={{ width: '40px' }} />
      </div>

      <div className="page-content">
        {/* Location & Map Settings */}
        <div className="settings-section">
          <div className="section-header">
            <Icon name="location" size={24} color="var(--color-primary)" />
            <h3>Location & Map</h3>
          </div>
          
          <div className="settings-list">
            <div className="setting-item">
              <div className="setting-info">
                <div className="setting-label">Location Services</div>
                <div className="setting-description">Allow app to access your location</div>
              </div>
              <button 
                className={`toggle ${settings.locationServices ? 'active' : ''}`}
                onClick={() => handleToggle('locationServices')}
              >
                <span className="toggle-slider"></span>
              </button>
            </div>

            <div className="setting-item">
              <div className="setting-info">
                <div className="setting-label">Auto-Detect Location</div>
                <div className="setting-description">Automatically detect your current location</div>
              </div>
              <button 
                className={`toggle ${settings.autoDetectLocation ? 'active' : ''}`}
                onClick={() => handleToggle('autoDetectLocation')}
                disabled={!settings.locationServices}
              >
                <span className="toggle-slider"></span>
              </button>
            </div>

            <div className="setting-item">
              <div className="setting-info">
                <div className="setting-label">Map Type</div>
                <div className="setting-description">Choose your preferred map style</div>
              </div>
              <select 
                className="setting-select"
                value={settings.mapType}
                onChange={(e) => handleSelect('mapType', e.target.value)}
              >
                <option value="standard">Standard</option>
                <option value="satellite">Satellite</option>
                <option value="terrain">Terrain</option>
              </select>
            </div>

            <div className="setting-item">
              <div className="setting-info">
                <div className="setting-label">Traffic Layer</div>
                <div className="setting-description">Show real-time traffic on map</div>
              </div>
              <button 
                className={`toggle ${settings.trafficLayer ? 'active' : ''}`}
                onClick={() => handleToggle('trafficLayer')}
              >
                <span className="toggle-slider"></span>
              </button>
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="settings-section">
          <div className="section-header">
            <Icon name="bell" size={24} color="var(--color-primary)" />
            <h3>Notifications</h3>
          </div>
          
          <div className="settings-list">
            <div className="setting-item">
              <div className="setting-info">
                <div className="setting-label">Push Notifications</div>
                <div className="setting-description">Receive push notifications</div>
              </div>
              <button 
                className={`toggle ${settings.pushNotifications ? 'active' : ''}`}
                onClick={() => handleToggle('pushNotifications')}
              >
                <span className="toggle-slider"></span>
              </button>
            </div>

            <div className="setting-item">
              <div className="setting-info">
                <div className="setting-label">Route Updates</div>
                <div className="setting-description">Get notified of route changes</div>
              </div>
              <button 
                className={`toggle ${settings.routeUpdates ? 'active' : ''}`}
                onClick={() => handleToggle('routeUpdates')}
                disabled={!settings.pushNotifications}
              >
                <span className="toggle-slider"></span>
              </button>
            </div>

            <div className="setting-item">
              <div className="setting-info">
                <div className="setting-label">Traffic Alerts</div>
                <div className="setting-description">Real-time traffic notifications</div>
              </div>
              <button 
                className={`toggle ${settings.trafficAlerts ? 'active' : ''}`}
                onClick={() => handleToggle('trafficAlerts')}
                disabled={!settings.pushNotifications}
              >
                <span className="toggle-slider"></span>
              </button>
            </div>

            <div className="setting-item">
              <div className="setting-info">
                <div className="setting-label">Email Notifications</div>
                <div className="setting-description">Receive updates via email</div>
              </div>
              <button 
                className={`toggle ${settings.emailNotifications ? 'active' : ''}`}
                onClick={() => handleToggle('emailNotifications')}
              >
                <span className="toggle-slider"></span>
              </button>
            </div>
          </div>
        </div>

        {/* Route Preferences */}
        <div className="settings-section">
          <div className="section-header">
            <Icon name="route" size={24} color="var(--color-primary)" />
            <h3>Route Preferences</h3>
          </div>
          
          <div className="settings-list">
            <div className="setting-item">
              <div className="setting-info">
                <div className="setting-label">Avoid Tolls</div>
                <div className="setting-description">Prefer routes without tolls</div>
              </div>
              <button 
                className={`toggle ${settings.avoidTolls ? 'active' : ''}`}
                onClick={() => handleToggle('avoidTolls')}
              >
                <span className="toggle-slider"></span>
              </button>
            </div>

            <div className="setting-item">
              <div className="setting-info">
                <div className="setting-label">Avoid Highways</div>
                <div className="setting-description">Prefer local roads</div>
              </div>
              <button 
                className={`toggle ${settings.avoidHighways ? 'active' : ''}`}
                onClick={() => handleToggle('avoidHighways')}
              >
                <span className="toggle-slider"></span>
              </button>
            </div>

            <div className="setting-item">
              <div className="setting-info">
                <div className="setting-label">Prefer Eco-Friendly Routes</div>
                <div className="setting-description">Prioritize sustainable travel options</div>
              </div>
              <button 
                className={`toggle ${settings.preferEcoRoutes ? 'active' : ''}`}
                onClick={() => handleToggle('preferEcoRoutes')}
              >
                <span className="toggle-slider"></span>
              </button>
            </div>
          </div>
        </div>

        {/* Display Settings */}
        <div className="settings-section">
          <div className="section-header">
            <Icon name="eye" size={24} color="var(--color-primary)" />
            <h3>Display</h3>
          </div>
          
          <div className="settings-list">
            <div className="setting-item">
              <div className="setting-info">
                <div className="setting-label">Dark Mode</div>
                <div className="setting-description">Use dark theme</div>
              </div>
              <button 
                className={`toggle ${settings.darkMode ? 'active' : ''}`}
                onClick={() => handleToggle('darkMode')}
              >
                <span className="toggle-slider"></span>
              </button>
            </div>

            <div className="setting-item">
              <div className="setting-info">
                <div className="setting-label">Language</div>
                <div className="setting-description">App language</div>
              </div>
              <select 
                className="setting-select"
                value={settings.language}
                onChange={(e) => handleSelect('language', e.target.value)}
              >
                <option value="en">English</option>
                <option value="yo">Yoruba</option>
                <option value="ig">Igbo</option>
                <option value="ha">Hausa</option>
              </select>
            </div>

            <div className="setting-item">
              <div className="setting-info">
                <div className="setting-label">Units</div>
                <div className="setting-description">Distance measurement</div>
              </div>
              <select 
                className="setting-select"
                value={settings.units}
                onChange={(e) => handleSelect('units', e.target.value)}
              >
                <option value="metric">Metric (km)</option>
                <option value="imperial">Imperial (mi)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Privacy & Data */}
        <div className="settings-section">
          <div className="section-header">
            <Icon name="shield" size={24} color="var(--color-primary)" />
            <h3>Privacy & Data</h3>
          </div>
          
          <div className="settings-list">
            <div className="setting-item">
              <div className="setting-info">
                <div className="setting-label">Share Location Data</div>
                <div className="setting-description">Help improve traffic predictions</div>
              </div>
              <button 
                className={`toggle ${settings.shareLocation ? 'active' : ''}`}
                onClick={() => handleToggle('shareLocation')}
              >
                <span className="toggle-slider"></span>
              </button>
            </div>

            <div className="setting-item">
              <div className="setting-info">
                <div className="setting-label">Save Route History</div>
                <div className="setting-description">Keep record of your routes</div>
              </div>
              <button 
                className={`toggle ${settings.saveRouteHistory ? 'active' : ''}`}
                onClick={() => handleToggle('saveRouteHistory')}
              >
                <span className="toggle-slider"></span>
              </button>
            </div>

            <div className="setting-item">
              <div className="setting-info">
                <div className="setting-label">Analytics</div>
                <div className="setting-description">Help us improve the app</div>
              </div>
              <button 
                className={`toggle ${settings.analytics ? 'active' : ''}`}
                onClick={() => handleToggle('analytics')}
              >
                <span className="toggle-slider"></span>
              </button>
            </div>
          </div>
        </div>

        {/* App Management */}
        <div className="settings-section">
          <div className="section-header">
            <Icon name="settings" size={24} color="var(--color-primary)" />
            <h3>App Management</h3>
          </div>
          
          <div className="settings-list">
            <button className="action-item" onClick={handleClearCache}>
              <Icon name="trash" size={20} />
              <div className="action-info">
                <div className="action-label">Clear Cache</div>
                <div className="action-description">Free up storage space</div>
              </div>
              <Icon name="chevronRight" size={20} />
            </button>

            <button className="action-item" onClick={handleResetSettings}>
              <Icon name="refresh" size={20} />
              <div className="action-info">
                <div className="action-label">Reset Settings</div>
                <div className="action-description">Restore default settings</div>
              </div>
              <Icon name="chevronRight" size={20} />
            </button>

            <button className="action-item" onClick={() => navigate('/about')}>
              <Icon name="info" size={20} />
              <div className="action-info">
                <div className="action-label">About OptiRoute AI</div>
                <div className="action-description">Version 1.0.0</div>
              </div>
              <Icon name="chevronRight" size={20} />
            </button>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="settings-section danger-section">
          <div className="section-header">
            <Icon name="alertTriangle" size={24} color="var(--color-error)" />
            <h3>Danger Zone</h3>
          </div>
          
          <div className="settings-list">
            <button className="action-item danger" onClick={() => alert('Account deletion coming soon')}>
              <Icon name="xCircle" size={20} />
              <div className="action-info">
                <div className="action-label">Delete Account</div>
                <div className="action-description">Permanently delete your account</div>
              </div>
              <Icon name="chevronRight" size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;