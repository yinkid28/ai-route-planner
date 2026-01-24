// src/components/Map/MarkerComponent.jsx
import React from 'react';
import { AdvancedMarker, Pin } from '@vis.gl/react-google-maps';

const MarkerComponent = ({ position, type = 'default', label, onClick }) => {
  const colorMap = {
    start: { bg: '#10b981', border: '#059669', glyph: '#ffffff' },
    end: { bg: '#ef4444', border: '#dc2626', glyph: '#ffffff' },
    stop: { bg: '#f59e0b', border: '#d97706', glyph: '#ffffff' },
    default: { bg: '#3b82f6', border: '#1e40af', glyph: '#ffffff' },
  };

  const colors = colorMap[type] || colorMap.default;

  return (
    <AdvancedMarker
      position={position}
      title={label}
      onClick={onClick}
    >
      <Pin
        background={colors.bg}
        glyphColor={colors.glyph}
        borderColor={colors.border}
      />
    </AdvancedMarker>
  );
};

export default MarkerComponent;