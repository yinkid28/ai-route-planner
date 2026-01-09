// src/pages/UserProfile.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../components/Common/Icon';
import Button from '../components/Common/Button';
import Input from '../components/Common/Input';
import './UserProfile.css';

const UserProfile = () => {
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [profile, setProfile] = useState({
    name: 'John Doe',
    email: 'john.doe@example.com',
    phone: '+234 801 234 5678',
    location: 'Lagos, Nigeria',
    preferredMode: 'balanced'
  });

  const handleSave = () => {
    // TODO: API call to save profile
    console.log('Saving profile:', profile);
    setEditing(false);
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <button className="back-button" onClick={() => navigate('/dashboard')}>
          <Icon name="chevronLeft" size={24} />
        </button>
        <h1>User Profile</h1>
        <button className="edit-button" onClick={() => setEditing(!editing)}>
          <Icon name={editing ? 'close' : 'edit'} size={20} />
        </button>
      </div>

      <div className="page-content">
        {/* Profile Avatar */}
        <div className="profile-avatar-section">
          <div className="profile-avatar">
            <Icon name="user" size={64} color="var(--color-primary)" />
          </div>
          {editing && (
            <Button variant="outline" size="sm">
              Change Photo
            </Button>
          )}
        </div>

        {/* Profile Information */}
        <div className="profile-section">
          <h3>Personal Information</h3>
          <div className="profile-fields">
            <Input
              label="Full Name"
              value={profile.name}
              onChange={(e) => setProfile({...profile, name: e.target.value})}
              disabled={!editing}
              fullWidth
              icon={<Icon name="user" size={20} />}
            />
            
            <Input
              label="Email Address"
              type="email"
              value={profile.email}
              onChange={(e) => setProfile({...profile, email: e.target.value})}
              disabled={!editing}
              fullWidth
              icon={<Icon name="mail" size={20} />}
            />
            
            <Input
              label="Phone Number"
              type="tel"
              value={profile.phone}
              onChange={(e) => setProfile({...profile, phone: e.target.value})}
              disabled={!editing}
              fullWidth
              icon={<Icon name="phone" size={20} />}
            />
            
            <Input
              label="Location"
              value={profile.location}
              onChange={(e) => setProfile({...profile, location: e.target.value})}
              disabled={!editing}
              fullWidth
              icon={<Icon name="location" size={20} />}
            />
          </div>
        </div>

        {/* Preferences */}
        <div className="profile-section">
          <h3>Travel Preferences</h3>
          <div className="preference-options">
            {['eco-friendly', 'balanced', 'fastest'].map((mode) => (
              <button
                key={mode}
                className={`preference-card ${profile.preferredMode === mode ? 'active' : ''}`}
                onClick={() => editing && setProfile({...profile, preferredMode: mode})}
                disabled={!editing}
              >
                <Icon 
                  name={mode === 'eco-friendly' ? 'heart' : mode === 'fastest' ? 'navigation' : 'route'} 
                  size={32} 
                />
                <span>{mode.replace('-', ' ')}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className="profile-section">
          <h3>Your Stats</h3>
          <div className="stats-grid">
            <div className="stat-card">
              <Icon name="route" size={32} color="var(--color-primary)" />
              <div className="stat-value">47</div>
              <div className="stat-label">Routes Planned</div>
            </div>
            <div className="stat-card">
              <Icon name="heart" size={32} color="var(--color-success)" />
              <div className="stat-value">156 kg</div>
              <div className="stat-label">CO₂ Saved</div>
            </div>
            <div className="stat-card">
              <Icon name="bookmark" size={32} color="var(--color-warning)" />
              <div className="stat-value">12</div>
              <div className="stat-label">Saved Locations</div>
            </div>
          </div>
        </div>

        {editing && (
          <div className="profile-actions">
            <Button variant="secondary" fullWidth onClick={() => setEditing(false)}>
              Cancel
            </Button>
            <Button variant="primary" fullWidth onClick={handleSave}>
              Save Changes
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserProfile;