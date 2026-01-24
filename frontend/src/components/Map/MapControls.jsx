// src/components/Map/MapControls.jsx
import React from 'react';
import { useMap } from '@vis.gl/react-google-maps';
import Icon from '../Common/Icon';

const MapControls = () => {
  const map = useMap();

  const handleZoom = (direction) => {
    if (!map) return;
    const currentZoom = map.getZoom();
    map.setZoom(direction === 'in' ? currentZoom + 1 : currentZoom - 1);
  };

  const handleRecenter = () => {
    if (!map) return;
    navigator.geolocation?.getCurrentPosition((position) => {
      map.setCenter({
        lat: position.coords.latitude,
        lng: position.coords.longitude,
      });
    });
  };

  return (
    <div className="absolute right-4 sm:right-6 top-4 sm:top-6 z-30 flex flex-col gap-3 sm:gap-4">
      {/* Zoom In */}
      <button
        onClick={() => handleZoom('in')}
        className="w-12 h-12 sm:w-14 sm:h-14 bg-white rounded-xl sm:rounded-2xl shadow-xl hover:shadow-2xl hover:bg-slate-100 transition-all hover:scale-110 flex items-center justify-center text-black font-bold text-xl"
        aria-label="Zoom in"
        title="Zoom In"
      >
        +
      </button>

      {/* Zoom Out */}
      <button
        onClick={() => handleZoom('out')}
        className="w-12 h-12 sm:w-14 sm:h-14 bg-white rounded-xl sm:rounded-2xl shadow-xl hover:shadow-2xl hover:bg-slate-100 transition-all hover:scale-110 flex items-center justify-center text-black font-bold text-2xl"
        aria-label="Zoom out"
        title="Zoom Out"
      >
        −
      </button>

      {/* Divider */}
      <div className="h-px bg-slate-300 my-1" />

      {/* Recenter on User */}
      <button
        onClick={handleRecenter}
        className="w-12 h-12 sm:w-14 sm:h-14 bg-emerald-500 rounded-xl sm:rounded-2xl shadow-xl hover:shadow-2xl hover:bg-emerald-600 transition-all hover:scale-110 flex items-center justify-center text-white"
        aria-label="Recenter on your location"
        title="Center on My Location"
      >
        <Icon name="navigation" size={24} className="sm:w-7 sm:h-7" />
      </button>
    </div>
  );
};

export default MapControls;