// src/pages/SavedLocations.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Icon from '../components/Common/Icon';
import Button from '../components/Common/Button';
import Input from '../components/Common/Input';
import Modal from '../components/Common/Modal';
import './SavedLocations.css';

const SavedLocations = () => {
  const navigate = useNavigate();
  const [showAddModal, setShowAddModal] = useState(false);
  const [newLocation, setNewLocation] = useState({ name: '', address: '', category: 'home' });
  
  const [locations, setLocations] = useState([
    { id: 1, name: 'Home', address: 'Victoria Island, Lagos', category: 'home', icon: 'home' },
    { id: 2, name: 'Office', address: 'Lekki Phase 1, Lagos', category: 'work', icon: 'briefcase' },
    { id: 3, name: 'Gym', address: 'Ikeja GRA, Lagos', category: 'other', icon: 'activity' },
    { id: 4, name: 'Parents House', address: 'Surulere, Lagos', category: 'home', icon: 'home' }
  ]);

  const handleAddLocation = () => {
    // TODO: API call
    const newLoc = {
      id: Date.now(),
      ...newLocation,
      icon: newLocation.category === 'home' ? 'home' : newLocation.category === 'work' ? 'briefcase' : 'location'
    };
    setLocations([...locations, newLoc]);
    setShowAddModal(false);
    setNewLocation({ name: '', address: '', category: 'home' });
  };

  const handleDelete = (id) => {
    setLocations(locations.filter(loc => loc.id !== id));
  };

  const handleUseLocation = (location) => {
    console.log('Using location:', location);
    navigate('/dashboard');
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <button className="back-button" onClick={() => navigate('/dashboard')}>
          <Icon name="chevronLeft" size={24} />
        </button>
        <h1>Saved Locations</h1>
        <button className="add-button" onClick={() => setShowAddModal(true)}>
          <Icon name="plus" size={20} />
        </button>
      </div>

      <div className="page-content">
        <div className="locations-grid">
          {locations.map((location) => (
            <div key={location.id} className="location-card">
              <div className="location-icon-wrapper">
                <Icon name={location.icon || 'location'} size={32} color="var(--color-primary)" />
              </div>
              
              <div className="location-info">
                <h3>{location.name}</h3>
                <p>{location.address}</p>
                <span className="location-category">{location.category}</span>
              </div>

              <div className="location-actions">
                <Button 
                  variant="primary" 
                  size="sm"
                  onClick={() => handleUseLocation(location)}
                >
                  Use Location
                </Button>
                <button 
                  className="delete-btn"
                  onClick={() => handleDelete(location.id)}
                >
                  <Icon name="trash" size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {locations.length === 0 && (
          <div className="empty-state">
            <Icon name="bookmark" size={64} color="var(--color-text-tertiary)" />
            <h3>No Saved Locations</h3>
            <p>Save your frequently visited places for quick access</p>
            <Button variant="primary" onClick={() => setShowAddModal(true)}>
              <Icon name="plus" size={20} />
              Add Location
            </Button>
          </div>
        )}
      </div>

      {/* Add Location Modal */}
      {showAddModal && (
        <Modal onClose={() => setShowAddModal(false)}>
          <div className="modal-content">
            <h2>Add New Location</h2>
            <div className="modal-form">
              <Input
                label="Location Name"
                placeholder="e.g., Home, Office, Gym"
                value={newLocation.name}
                onChange={(e) => setNewLocation({...newLocation, name: e.target.value})}
                fullWidth
              />
              <Input
                label="Address"
                placeholder="Enter full address"
                value={newLocation.address}
                onChange={(e) => setNewLocation({...newLocation, address: e.target.value})}
                fullWidth
              />
              <div>
                <label className="input-label">Category</label>
                <div className="category-options">
                  {['home', 'work', 'other'].map(cat => (
                    <button
                      key={cat}
                      className={`category-btn ${newLocation.category === cat ? 'active' : ''}`}
                      onClick={() => setNewLocation({...newLocation, category: cat})}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="modal-actions">
              <Button variant="secondary" onClick={() => setShowAddModal(false)}>
                Cancel
              </Button>
              <Button 
                variant="primary" 
                onClick={handleAddLocation}
                disabled={!newLocation.name || !newLocation.address}
              >
                Save Location
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default SavedLocations;