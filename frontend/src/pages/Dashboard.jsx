// src/pages/Dashboard.jsx
import React, { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useMap, Map } from "@vis.gl/react-google-maps";
import polyline from "@mapbox/polyline";
import Icon from "../components/Common/Icon";
import Button from "../components/Common/Button";
import Input from "../components/Common/Input";
import ChatInterface from "../components/Chat/ChatContainer";

const RoutePath = ({ encodedPolyline }) => {
  const map = useMap();

  useMemo(() => {
    if (!map || !encodedPolyline) return;

    const path = polyline.decode(encodedPolyline).map(([lat, lng]) => ({ lat, lng }));

    const flightPath = new window.google.maps.Polyline({
      path,
      geodesic: true,
      strokeColor: "#10b981",
      strokeOpacity: 1,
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
    navigator.geolocation?.getCurrentPosition(
      (p) => setMapCenter({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => {}
    );
  }, []);

  const handleRouteUpdate = (data) => {
    if (data.route_data?.polyline) setActiveRoute(data.route_data.polyline);
    if (data.route_data) setEcoMetrics(data.route_data);
  };

  const handleFindRoute = () => {
    if (!startLocation || !destination) return;
    setRouteQuery(`I need to plan a route from ${startLocation} to ${destination}.`);
    setChatOpen(true);
  };

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    sessionStorage.clear();
    navigate("/");
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-slate-950">

      {/* Header */}
      <div className="sticky top-0 z-50 flex items-center justify-between bg-black-to-r from-primary to-primary-dark px-6 py-4 shadow-lg">
        {/* Menu button inside header */}
        <button
          onClick={() => setMenuOpen(true)}
          className="w-12 h-12 rounded-2xl bg-slate-900 border border-slate-700 flex items-center justify-center shadow-lg hover:-translate-y-1 transition"
        >
          <Icon name="menu" size={24} />
        </button>

        {/* Title */}
        <h1 className="text-xl font-semibold text-white text-center flex-1">
          Dashboard
        </h1>

        {/* Placeholder for right side */}
        <div className="w-12" />
      </div>

      {/* Map */}
      <div className="w-full h-full relative">
        <Map
          center={mapCenter}
          defaultZoom={12}
          mapId="OPT_ROUTE_MAP"
          disableDefaultUI
          gestureHandling="greedy"
        >
          {activeRoute && <RoutePath encodedPolyline={activeRoute} />}
        </Map>

        {/* Eco Metrics */}
        {ecoMetrics && (
          <div className="absolute top-5 right-5 z-40 animate-fadeIn">
            <div className="bg-slate-900/80 backdrop-blur-xl border border-emerald-400/30 rounded-xl px-5 py-4 shadow-xl">
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase">
                <Icon name="leaf" size={16} />
                CO₂ Saved
              </div>
              <div className="text-2xl font-bold text-white">{ecoMetrics.total_co2_kg} kg</div>
              <small className="text-slate-400">{ecoMetrics.sustainability_rating}</small>
            </div>
          </div>
        )}
      </div>

      {/* Route Panel */}
      <div className="fixed bottom-6 left-6 w-[400px] bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl z-40">
        <div className="p-5 border-b border-slate-700">
          <h3 className="text-lg font-semibold text-white">Plan Your Route</h3>
        </div>
        <div className="p-5 flex flex-col gap-4">
          <Input
            label="Starting Point"
            value={startLocation}
            onChange={(e) => setStartLocation(e.target.value)}
            icon={<Icon name="location" size={20} />}
            fullWidth
          />
          <Input
            label="Destination"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            icon={<Icon name="navigation" size={20} />}
            fullWidth
          />
          <Button
            fullWidth
            disabled={!startLocation || !destination}
            onClick={handleFindRoute}
            icon={<Icon name="search" size={20} />}
          >
            Find Route
          </Button>
        </div>
      </div>

      {/* Floating Actions */}
      <div className="fixed right-6 bottom-6 flex flex-col gap-4 z-40">
        <button className="w-14 h-14 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center shadow-md">
          <Icon name="plus" size={24} />
        </button>

        <button
          onClick={() => setChatOpen(!chatOpen)}
          className="relative w-16 h-16 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-xl animate-pulseSubtle
                     hover:scale-110 hover:shadow-2xl hover:shadow-emerald-400 transition transform duration-200"
        >
          <Icon name="message" size={24} />
          {chatOpen && (
            <span className="absolute top-2 right-2 w-3 h-3 bg-green-400 rounded-full" />
          )}
        </button>

      </div>

      {/* Chat Panel */}
      {chatOpen && (
        <>
          <div className="fixed inset-0 bg-black/60 z-40" onClick={() => setChatOpen(false)} />
          <div className="fixed top-0 right-0 w-[500px] h-full bg-slate-950 z-50 animate-slideInRight shadow-2xl flex flex-col">
            <div className="p-6 flex justify-between items-center border-b border-slate-800">
              <h3 className="text-xl text-emerald-400">AI Route Assistant</h3>
              <button onClick={() => setChatOpen(false)}>
                <Icon name="close" size={24} />
              </button>
            </div>
            <ChatInterface initialMessage={routeQuery} onRouteUpdate={handleRouteUpdate} />
          </div>
        </>
      )}

      {/* Sidebar */}
      {menuOpen && (
        <>
          <div className="fixed inset-0 bg-black/70 z-40" onClick={() => setMenuOpen(false)} />
          <div className="fixed top-0 left-0 w-[300px] h-full bg-slate-900 z-50 animate-slideInLeft shadow-2xl flex flex-col">
            <div className="p-6 flex justify-between border-b border-slate-800">
              <h2 className="text-xl text-emerald-400">OptiRoute AI</h2>
              <button onClick={() => setMenuOpen(false)}>
                <Icon name="close" size={24} />
              </button>
            </div>

            <nav className="flex-1 p-4 space-y-2">
              <button
                onClick={() => navigate("/profile")}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-slate-800 transition"
              >
                <Icon name="user" size={22} />
                <span className="flex-1 text-left">User Profile</span>
                <Icon name="chevronRight" size={18} />
              </button>

              <button
                onClick={() => navigate("/routes")}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-slate-800 transition"
              >
                <Icon name="route" size={22} />
                <span className="flex-1 text-left">Recent Routes</span>
                <Icon name="chevronRight" size={18} />
              </button>

              <button
                onClick={() => navigate("/locations")}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-slate-800 transition"
              >
                <Icon name="bookmark" size={22} />
                <span className="flex-1 text-left">Saved Locations</span>
                <Icon name="chevronRight" size={18} />
              </button>

              <button
                onClick={() => navigate("/settings")}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-slate-800 transition"
              >
                <Icon name="settings" size={22} />
                <span className="flex-1 text-left">Settings</span>
                <Icon name="chevronRight" size={18} />
              </button>

              <div className="h-px bg-slate-700 my-4" />

              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-400 hover:bg-red-500/10 transition"
              >
                <Icon name="arrowLeft" size={22} />
                Logout
              </button>
            </nav>

            <div className="p-4 text-center text-xs text-slate-500">Version 1.0.0</div>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;
