// src/pages/ComponentShowcase.jsx
// This is a test page to showcase all components and design system
// Use this to verify everything is working correctly

import React, { useState } from 'react';
import Icon, { iconNames } from '../components/Common/Icon';
import Button from '../components/Common/Button';
import Input from '../components/Common/Input';
import './ComponentShowcase.css';

const ComponentShowcase = () => {
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);

  const handleButtonClick = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 2000);
  };

  return (
    <div className="showcase">
      <div className="showcase-header">
        <Icon name="navigation" size={48} color="var(--color-primary)" />
        <h1>OptiRoute AI Component Showcase</h1>
        <p className="text-secondary">Design System & Component Library</p>
      </div>

      {/* Color Palette */}
      <section className="showcase-section">
        <h2>Color Palette</h2>
        <div className="color-grid">
          <div className="color-card">
            <div className="color-swatch" style={{ backgroundColor: '#00FFA3' }}></div>
            <span>Primary</span>
            <code>#00FFA3</code>
          </div>
          <div className="color-card">
            <div className="color-swatch" style={{ backgroundColor: '#0A1628' }}></div>
            <span>Background</span>
            <code>#0A1628</code>
          </div>
          <div className="color-card">
            <div className="color-swatch" style={{ backgroundColor: '#1A2942' }}></div>
            <span>Surface</span>
            <code>#1A2942</code>
          </div>
          <div className="color-card">
            <div className="color-swatch" style={{ backgroundColor: '#FF4D4D' }}></div>
            <span>Error</span>
            <code>#FF4D4D</code>
          </div>
        </div>
      </section>

      {/* Typography */}
      <section className="showcase-section">
        <h2>Typography</h2>
        <div className="typography-samples">
          <h1>Heading 1 - 36px Bold</h1>
          <h2>Heading 2 - 30px Bold</h2>
          <h3>Heading 3 - 24px Bold</h3>
          <h4>Heading 4 - 20px Bold</h4>
          <p className="text-primary">Body Text Primary - 16px Regular</p>
          <p className="text-secondary">Body Text Secondary - 16px Regular</p>
          <small>Small Text - 14px</small>
        </div>
      </section>

      {/* Buttons */}
      <section className="showcase-section">
        <h2>Buttons</h2>
        <div className="button-grid">
          <div>
            <h4>Primary</h4>
            <Button variant="primary">Primary Button</Button>
          </div>
          <div>
            <h4>Secondary</h4>
            <Button variant="secondary">Secondary Button</Button>
          </div>
          <div>
            <h4>Outline</h4>
            <Button variant="outline">Outline Button</Button>
          </div>
          <div>
            <h4>Ghost</h4>
            <Button variant="ghost">Ghost Button</Button>
          </div>
          <div>
            <h4>With Icon</h4>
            <Button 
              variant="primary" 
              icon={<Icon name="navigation" size={20} />}
            >
              Find Route
            </Button>
          </div>
          <div>
            <h4>Loading</h4>
            <Button variant="primary" loading={loading} onClick={handleButtonClick}>
              {loading ? 'Loading...' : 'Click Me'}
            </Button>
          </div>
          <div>
            <h4>Disabled</h4>
            <Button variant="primary" disabled>Disabled</Button>
          </div>
          <div>
            <h4>Sizes</h4>
            <div className="flex flex-col gap-2">
              <Button variant="primary" size="sm">Small</Button>
              <Button variant="primary" size="md">Medium</Button>
              <Button variant="primary" size="lg">Large</Button>
            </div>
          </div>
        </div>
      </section>

      {/* Inputs */}
      <section className="showcase-section">
        <h2>Input Fields</h2>
        <div className="input-grid">
          <Input
            label="Starting Point"
            placeholder="Enter starting location"
            icon={<Icon name="location" size={20} />}
            iconPosition="left"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
          />
          <Input
            label="Destination"
            placeholder="Tap to ask AI assistant"
            icon={<Icon name="navigation" size={20} />}
            iconPosition="left"
          />
          <Input
            label="Search"
            placeholder="Search..."
            icon={<Icon name="search" size={20} />}
            iconPosition="right"
          />
          <Input
            label="With Error"
            placeholder="Invalid input"
            error="This field is required"
          />
          <Input
            label="Disabled"
            placeholder="Disabled input"
            disabled
          />
        </div>
      </section>

      {/* Icons */}
      <section className="showcase-section">
        <h2>Icons ({iconNames.length} total)</h2>
        <div className="icon-grid">
          {iconNames.slice(0, 24).map((iconName) => (
            <div key={iconName} className="icon-card">
              <Icon name={iconName} size={32} />
              <span>{iconName}</span>
            </div>
          ))}
        </div>
        <p className="text-secondary" style={{ marginTop: '1rem' }}>
          Showing 24 of {iconNames.length} icons. See Icon.jsx for full list.
        </p>
      </section>

      {/* Shadows */}
      <section className="showcase-section">
        <h2>Shadows & Elevation</h2>
        <div className="shadow-grid">
          <div className="shadow-card" style={{ boxShadow: 'var(--shadow-sm)' }}>
            <span>Small</span>
          </div>
          <div className="shadow-card" style={{ boxShadow: 'var(--shadow-md)' }}>
            <span>Medium</span>
          </div>
          <div className="shadow-card" style={{ boxShadow: 'var(--shadow-lg)' }}>
            <span>Large</span>
          </div>
          <div className="shadow-card" style={{ boxShadow: 'var(--shadow-glow-md)' }}>
            <span>Glow</span>
          </div>
        </div>
      </section>

      {/* Spacing */}
      <section className="showcase-section">
        <h2>Spacing System (8px base)</h2>
        <div className="spacing-demo">
          <div style={{ padding: 'var(--spacing-sm)', background: 'var(--color-surface)' }}>
            Small (8px)
          </div>
          <div style={{ padding: 'var(--spacing-md)', background: 'var(--color-surface)' }}>
            Medium (16px)
          </div>
          <div style={{ padding: 'var(--spacing-lg)', background: 'var(--color-surface)' }}>
            Large (24px)
          </div>
          <div style={{ padding: 'var(--spacing-xl)', background: 'var(--color-surface)' }}>
            XLarge (32px)
          </div>
        </div>
      </section>

      {/* Border Radius */}
      <section className="showcase-section">
        <h2>Border Radius</h2>
        <div className="radius-grid">
          <div className="radius-card" style={{ borderRadius: 'var(--radius-sm)' }}>
            Small (6px)
          </div>
          <div className="radius-card" style={{ borderRadius: 'var(--radius-md)' }}>
            Medium (8px)
          </div>
          <div className="radius-card" style={{ borderRadius: 'var(--radius-lg)' }}>
            Large (12px)
          </div>
          <div className="radius-card" style={{ borderRadius: 'var(--radius-xl)' }}>
            XLarge (16px)
          </div>
          <div className="radius-card" style={{ borderRadius: 'var(--radius-full)' }}>
            Full (9999px)
          </div>
        </div>
      </section>

      {/* Animations */}
      <section className="showcase-section">
        <h2>Animations</h2>
        <div className="animation-grid">
          <div className="animation-card animate-fadeIn">
            Fade In
          </div>
          <div className="animation-card animate-slideInUp">
            Slide Up
          </div>
          <div className="animation-card animate-pulse">
            Pulse
          </div>
          <div className="animation-card">
            <Icon name="loader" size={32} className="animate-spin" />
            <span>Spin</span>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ComponentShowcase;