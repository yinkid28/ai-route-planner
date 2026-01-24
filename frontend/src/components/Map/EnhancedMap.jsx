
// src/components/Map/EnhancedMap.jsx
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useMap, Map, AdvancedMarker, Pin } from '@vis.gl/react-google-maps';
import polyline from '@mapbox/polyline';

const RouteMarkers = ({ startLocation, endLocation, stops = [] }) => {
  // Start Marker (Green)
  const startPosition = startLocation ? {
    lat: startLocation.lat,
    lng: startLocation.lng
  } : null;

  // End Marker (Red)
  const endPosition = endLocation ? {
    lat: endLocation.lat,
    lng: endLocation.lng
  } : null;

  return (
    <>
      {/* Start Point Marker */}
      {startPosition && (
        <AdvancedMarker position={startPosition} title="Start Point">
          <Pin
            background={'#10b981'}
            glyphColor={'#ffffff'}
            borderColor={'#059669'}
          />
        </AdvancedMarker>
      )}

      {/* End Point Marker */}
      {endPosition && (
        <AdvancedMarker position={endPosition} title="Destination">
          <Pin
            background={'#ef4444'}
            glyphColor={'#ffffff'}
            borderColor={'#dc2626'}
          />
        </AdvancedMarker>
      )}

      {/* Stop Markers (Orange) */}
      {stops.map((stop, idx) => (
        <AdvancedMarker
          key={`stop-${idx}`}
          position={{ lat: stop.lat, lng: stop.lng }}
          title={`Stop ${idx + 1}`}
        >
          <Pin
            background={'#f59e0b'}
            glyphColor={'#ffffff'}
            borderColor={'#d97706'}
          />
        </AdvancedMarker>
      ))}
    </>
  );
};

const RoutePolyline = ({ encodedPolyline }) => {
  const map = useMap();

  useMemo(() => {
    if (!map || !encodedPolyline) return;

    try {
      const path = polyline.decode(encodedPolyline).map(([lat, lng]) => ({ lat, lng }));

      const flightPath = new window.google.maps.Polyline({
        path,
        geodesic: true,
        strokeColor: '#10b981',
        strokeOpacity: 0.8,
        strokeWeight: 4,
        map: map,
      });

      const bounds = new window.google.maps.LatLngBounds();
      path.forEach((coord) => bounds.extend(coord));
      map.fitBounds(bounds);

      return () => flightPath.setMap(null);
    } catch (error) {
      console.error('Error decoding polyline:', error);
    }
  }, [map, encodedPolyline]);

  return null;
};

const LiveLocationMarker = ({ isTracking = false }) => {
  const map = useMap();
  const [currentLocation, setCurrentLocation] = useState(null);
  const watchIdRef = useRef(null);

  useEffect(() => {
    // Get initial location
    navigator.geolocation?.getCurrentPosition(
      (position) => {
        setCurrentLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      (error) => console.error('Geolocation error:', error)
    );

    if (!isTracking) return;

    // Start watching location updates
    watchIdRef.current = navigator.geolocation?.watchPosition(
      (position) => {
        const newLocation = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setCurrentLocation(newLocation);

        // Center map on current location
        if (map) {
          map.setCenter(newLocation);
        }
      },
      (error) => console.error('Watch location error:', error),
      {
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 0,
      }
    );

    return () => {
      if (watchIdRef.current) {
        navigator.geolocation?.clearWatch(watchIdRef.current);
      }
    };
  }, [isTracking, map]);

  if (!currentLocation) return null;

  return (
    <AdvancedMarker
      position={currentLocation}
      title="Your Location"
    >
      <div
        style={{
          position: 'relative',
          width: '40px',
          height: '40px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Pulsing circle animation */}
        <div
          style={{
            position: 'absolute',
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            backgroundColor: 'rgba(16, 185, 129, 0.2)',
            border: '2px solid #10b981',
            animation: 'pulse 2s infinite',
          }}
        />

        {/* Inner circle (static) */}
        <div
          style={{
            position: 'relative',
            width: '24px',
            height: '24px',
            borderRadius: '50%',
            backgroundColor: '#10b981',
            border: '3px solid white',
            boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
            zIndex: 1,
          }}
        />

        {/* CSS animation */}
        <style>{`
          @keyframes pulse {
            0% {
              transform: scale(1);
              opacity: 1;
            }
            100% {
              transform: scale(1.5);
              opacity: 0;
            }
          }
        `}</style>
      </div>
    </AdvancedMarker>
  );
};

const EnhancedMap = ({
  mapCenter = { lat: 6.5244, lng: 3.3792 },
  encodedPolyline,
  startLocation,
  endLocation,
  stops = [],
  isTracking = false,
}) => {
  return (
    <Map
      center={mapCenter}
      defaultZoom={12}
      mapId="OPT_ROUTE_MAP"
      disableDefaultUI
      gestureHandling="greedy"
      className="w-full h-full"
    >
      {/* Route Polyline */}
      {encodedPolyline && <RoutePolyline encodedPolyline={encodedPolyline} />}

      {/* Start, End, and Stop Markers */}
      <RouteMarkers
        startLocation={startLocation}
        endLocation={endLocation}
        stops={stops}
      />

      {/* Live Location Marker with Pulsing Animation */}
      <LiveLocationMarker isTracking={isTracking} />
    </Map>
  );
};

export default EnhancedMap;
