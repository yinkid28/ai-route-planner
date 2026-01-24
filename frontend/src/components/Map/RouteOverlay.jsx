import React from 'react';
import { useMap } from '@vis.gl/react-google-maps';
import polyline from '@mapbox/polyline';

const RouteOverlay = ({ encodedPolyline, strokeColor = '#10b981' }) => {
  const map = useMap();

  React.useMemo(() => {
    if (!map || !encodedPolyline) return;

    try {
      const path = polyline.decode(encodedPolyline).map(([lat, lng]) => ({ lat, lng }));

      const polylineObj = new window.google.maps.Polyline({
        path,
        geodesic: true,
        strokeColor,
        strokeOpacity: 0.8,
        strokeWeight: 4,
        map,
      });

      return () => polylineObj.setMap(null);
    } catch (error) {
      console.error('Error rendering route overlay:', error);
    }
  }, [map, encodedPolyline, strokeColor]);

  return null;
};

export default RouteOverlay;