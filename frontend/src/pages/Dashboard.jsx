// src/pages/Dashboard.jsx
import React, { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useMap, Map } from "@vis.gl/react-google-maps";
import polyline from "@mapbox/polyline";
import Icon from "../components/Common/Icon";
import Button from "../components/Common/Button";
import Input from "../components/Common/Input";
import ChatInterface from "../components/Chat/ChatContainer";
import "./Dashboard.css";

const RoutePath = ({ encodedPolyline }) => {
  const map = useMap();

  useMemo(() => {
    if (!map || !encodedPolyline) return;

    const path = polyline
      .decode(encodedPolyline)
      .map(([lat, lng]) => ({ lat, lng }));

    const flightPath = new window.google.maps.Polyline({
      path: path,
      geodesic: true,
      strokeColor: "#10b981",
      strokeOpacity: 1.0,
      strokeWeight: 5,
    });

    flightPath.setMap(map);

    const bounds = new window.google.maps.LatLngBounds();
    path.forEach((coord) => bounds.extend(coord));
    map.fitBounds(bounds);

    return () => flightPath.setMap(null);
  }, [map, encodedPolyline]);

  return null;
};

const Dashboard = () => {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [mapCenter, setMapCenter] = useState({ lat: 6.5244, lng: 3.3792 });
  const [activeRoute, setActiveRoute] = useState(null);
  const [ecoMetrics, setEcoMetrics] = useState(null);
  const [startLocation, setStartLocation] = useState("");
  const [destination, setDestination] = useState("");
  const [routeQuery, setRouteQuery] = useState("");

  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (p) =>
          setMapCenter({ lat: p.coords.latitude, lng: p.coords.longitude }),
        () => console.warn("Using fallback center.")
      );
    }
  }, []);

  const handleRouteUpdate = (data) => {
    console.log("Route update received:", data);

    // Use the encoded polyline from route_data
    if (data.route_data?.polyline) {
      setActiveRoute(data.route_data.polyline);
    }

    if (data.route_data) {
      setEcoMetrics(data.route_data);
    }
  };

  const handleFindRoute = () => {
    if (startLocation && destination) {
      setRouteQuery(`Route from ${startLocation} to ${destination}`);
      setChatOpen(true);
    }
  };

  return (
    <div className="dashboard">
      <button className="menu-trigger" onClick={() => setMenuOpen(true)}>
        <Icon name="menu" size={24} />
      </button>

      <div className="map-container">
        <Map
          center={mapCenter}
          defaultZoom={12}
          mapId="OPT_ROUTE_MAP"
          disableDefaultUI={true}
          gestureHandling={"greedy"}
        >
          {activeRoute && <RoutePath encodedPolyline={activeRoute} />}
        </Map>

        {ecoMetrics && (
          <div className="eco-overlay animate-fadeIn">
            <div className="eco-card">
              <div className="eco-header">
                <Icon name="leaf" size={16} />
                <span>CO₂ SAVED</span>
              </div>
              <div className="eco-value">{ecoMetrics.total_co2_kg} kg</div>
              <small>{ecoMetrics.sustainability_rating}</small>
            </div>
          </div>
        )}
      </div>

      <div className="route-input-panel">
        <div className="panel-header">
          <h3>Plan Your Route</h3>
        </div>
        <div className="panel-content">
          <Input
            label="Starting Point"
            value={startLocation}
            onChange={(e) => setStartLocation(e.target.value)}
            fullWidth
          />
          <Input
            label="Destination"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            fullWidth
          />
          <Button
            variant="primary"
            fullWidth
            onClick={handleFindRoute}
            disabled={!startLocation || !destination}
          >
            Find Route
          </Button>
        </div>
      </div>

      {chatOpen && (
        <div className="chat-panel animate-slideInRight">
          <div className="chat-panel-header">
            <h3>AI Route Assistant</h3>
            <button onClick={() => setChatOpen(false)}>
              <Icon name="close" size={24} />
            </button>
          </div>
          <div className="chat-panel-content">
            <ChatInterface
              initialMessage={routeQuery}
              onRouteUpdate={handleRouteUpdate}
            />
          </div>
        </div>
      )}

      {menuOpen && (
        <>
          <div className="backdrop" onClick={() => setMenuOpen(false)} />
          <div className="sidebar animate-slideInLeft">
            <div className="sidebar-header">
              <h2>OptiRoute AI</h2>
              <button onClick={() => setMenuOpen(false)}>
                <Icon name="close" size={24} />
              </button>
            </div>
            <nav className="sidebar-nav">
              <button className="nav-item" onClick={() => navigate("/profile")}>
                <span>User Profile</span>
              </button>
              <button className="nav-item" onClick={() => navigate("/routes")}>
                <span>Recent Routes</span>
              </button>
              <div className="nav-divider" />
              <button
                className="nav-item nav-item-danger"
                onClick={() => navigate("/")}
              >
                <span>Logout</span>
              </button>
            </nav>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
