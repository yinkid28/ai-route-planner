// src/pages/Home.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/Common/Button';
import Icon from '../components/Common/Icon';
import './Home.css';

function Home() {
  const navigate = useNavigate();

  return (
    <div className="home-page">
      <div className="home-container">
        {/* Logo & Branding */}
        <div className="home-logo animate-fadeIn">
          <div className="logo-icon">
            <Icon name="navigation" size={64} color="var(--color-primary)" />
          </div>
          <h1 className="home-title">OptiRoute AI</h1>
          <p className="home-subtitle">Smart Navigation, Optimized Routes</p>
        </div>

        {/* Call to Action */}
        <div className="home-cta animate-slideInUp">
          <p className="cta-text">Get Started</p>
          
          <div className="home-buttons">
            <Button
              variant="primary"
              size="lg"
              fullWidth
              onClick={() => navigate('/dashboard')}
            >
              Sign In
            </Button>

            <Button
              variant="secondary"
              size="lg"
              fullWidth
              onClick={() => navigate('/dashboard')}
            >
              Continue as Guest
            </Button>
          </div>

          <button 
            className="credits-link"
            onClick={() => navigate('/settings')}
          >
            View Credits
          </button>
        </div>

        {/* Help Button */}
        <button className="help-button" title="Help">
          <Icon name="help" size={24} color="var(--color-text-secondary)" />
        </button>
      </div>
    </div>
  );
}

export default Home;