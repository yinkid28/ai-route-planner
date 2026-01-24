// src/components/Map/MapContainer.jsx
import React, { useState, useEffect } from 'react';
import { APIProvider } from '@vis.gl/react-google-maps';
import EnhancedMap from './EnhancedMap';
import MapControls from './MapControls';

const MapContainer = ({
  activeRoute,
  startLocation,
  endLocation,
  stops = [],
  isTracking = false,
  onMapReady,
}) => {
  const [mapCenter, setMapCenter] = useState({ lat: 6.5244, lng: 3.3792 });

  // Get user's current location on mount
  useEffect(() => {
    navigator.geolocation?.getCurrentPosition(
      (position) => {
        setMapCenter({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        if (onMapReady) onMapReady();
      },
      (error) => console.error('Geolocation error:', error)
    );
  }, [onMapReady]);

  return (
    <div className="relative w-full h-full bg-slate-900">
      <APIProvider apiKey={process.env.REACT_APP_GOOGLE_MAPS_API_KEY}>
        <EnhancedMap
          mapCenter={mapCenter}
          encodedPolyline={activeRoute}
          startLocation={startLocation}
          endLocation={endLocation}
          stops={stops}
          isTracking={isTracking}
        />

        {/* Map Controls (Zoom, etc.) */}
        <MapControls />
      </APIProvider>
    </div>
  );
};

export default MapContainer;
