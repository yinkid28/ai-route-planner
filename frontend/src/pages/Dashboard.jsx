// src/pages/Dashboard.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Icon from "../components/Common/Icon";
import ChatInterface from "../components/Chat/ChatContainer";
import MapContainer from "../components/Map/MapContainer";
import Wordmark from "../components/Brand/Wordmark";

const Dashboard = () => {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  // Route data
  const [activeRoute, setActiveRoute] = useState(null);
  const [ecoMetrics, setEcoMetrics] = useState(null);
  const [startPoint, setStartPoint] = useState(null);
  const [endPoint, setEndPoint] = useState(null);
  const [routeStops, setRouteStops] = useState([]);

  // Search inputs
  const [startLocation, setStartLocation] = useState("");
  const [destination, setDestination] = useState("");
  const [routeQuery, setRouteQuery] = useState("");

  useEffect(() => {
    // Map initialization is handled by MapContainer component
  }, []);

  const handleRouteUpdate = (data) => {
    if (data.route_data?.polyline) setActiveRoute(data.route_data.polyline);

    if (data.mapContext?.polyline_coords) {
      const coords = data.mapContext.polyline_coords;
      if (coords.length > 0) {
        setStartPoint({ lat: coords[0][0], lng: coords[0][1] });
        setEndPoint({ lat: coords[coords.length - 1][0], lng: coords[coords.length - 1][1] });
      }
    }

    if (data.route_data?.stops && data.route_data.stops.length > 0) {
      setRouteStops(data.route_data.stops.map((stop) => ({ lat: stop.lat, lng: stop.lng })));
    } else {
      setRouteStops([]);
    }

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

  const navItems = [
    { icon: "user", label: "User Profile", to: "/profile" },
    { icon: "route", label: "Recent Routes", to: "/routes" },
    { icon: "bookmark", label: "Saved Locations", to: "/locations" },
    { icon: "settings", label: "Settings", to: "/settings" },
  ];

  const floatBtn =
    "w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white border border-[#E3DCCE] text-[#17150F] " +
    "flex items-center justify-center shadow-[0_6px_20px_rgba(0,0,0,0.12)] hover:bg-[#F4F1EA] transition";

  return (
    <div className="fixed inset-0 flex flex-col bg-[#F4F1EA] text-[#17150F] font-sans overflow-hidden">
      {/* Header */}
      <header className="flex-shrink-0 bg-[#F4F1EA]/95 backdrop-blur border-b border-[#E3DCCE] z-30">
        <div className="px-4 sm:px-6 py-3 grid grid-cols-3 items-center">
          <button
            onClick={() => setMenuOpen(true)}
            className="justify-self-start w-10 h-10 rounded-md border border-[#D6CFC2] bg-white text-[#17150F] flex items-center justify-center hover:bg-[#EFEBE1] transition"
            aria-label="Open menu"
          >
            <Icon name="menu" size={18} />
          </button>

          <div className="justify-self-center">
            <Wordmark className="text-[#17150F]" />
          </div>

          <div aria-hidden="true" />
        </div>
      </header>

      {/* Map + overlays */}
      <div className="flex-1 relative">
        <div className="absolute inset-0">
          <MapContainer
            activeRoute={activeRoute}
            startLocation={startPoint}
            endLocation={endPoint}
            stops={routeStops}
            isTracking={chatOpen}
            onMapReady={() => console.log("Map initialized")}
          />
        </div>

        {/* Eco metrics */}
        {ecoMetrics && (
          <div className="absolute top-3 sm:top-4 right-3 sm:right-4 lg:right-6 z-20 animate-fadeIn">
            <div className="bg-white/95 backdrop-blur border border-[#E3DCCE] rounded-xl px-5 py-4 shadow-[0_8px_30px_rgba(0,0,0,0.10)] max-w-[220px]">
              <div className="flex items-center gap-2 text-[#1E7A4B] text-xs font-semibold uppercase tracking-[0.12em]">
                <Icon name="leaf" size={14} /> CO₂ Saved
              </div>
              <div className="font-display text-4xl text-[#17150F] mt-1 leading-none">
                {ecoMetrics.total_co2_kg} <span className="text-2xl">kg</span>
              </div>
              <div className="text-sm text-[#6B655A] mt-1">{ecoMetrics.sustainability_rating}</div>
            </div>
          </div>
        )}

        {/* Route panel */}
        <div className="absolute bottom-3 sm:bottom-4 left-3 sm:left-4 lg:left-6 right-3 sm:right-auto z-20
                        w-auto sm:w-[380px] lg:w-[400px] bg-white/95 backdrop-blur border border-[#E3DCCE]
                        rounded-2xl shadow-[0_12px_40px_rgba(0,0,0,0.14)]">
          <div className="px-5 pt-5 pb-4 border-b border-[#E3DCCE]">
            <p className="text-xs tracking-[0.2em] uppercase text-[#A8411F] mb-1">Plan</p>
            <h3 className="font-display text-3xl leading-none">Plan your route</h3>
          </div>
          <div className="p-5 flex flex-col gap-5">
            <div>
              <label className="block text-xs uppercase tracking-[0.15em] text-[#6B655A] mb-2">Starting point</label>
              <div className="flex items-center gap-2 border-b border-[#D6CFC2] focus-within:border-[#17150F] transition-colors">
                <Icon name="location" size={16} className="text-[#A8411F]" />
                <input
                  value={startLocation}
                  onChange={(e) => setStartLocation(e.target.value)}
                  placeholder="Enter your starting location"
                  className="flex-1 bg-transparent outline-none py-2 text-[15px] placeholder:text-[#B5AE9F]"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs uppercase tracking-[0.15em] text-[#6B655A] mb-2">Destination</label>
              <div className="flex items-center gap-2 border-b border-[#D6CFC2] focus-within:border-[#17150F] transition-colors">
                <Icon name="navigation" size={16} className="text-[#A8411F]" />
                <input
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="Where do you want to go?"
                  className="flex-1 bg-transparent outline-none py-2 text-[15px] placeholder:text-[#B5AE9F]"
                />
              </div>
            </div>
            <button
              onClick={handleFindRoute}
              disabled={!startLocation || !destination}
              className="mt-1 w-full bg-[#17150F] text-[#F4F1EA] py-3.5 rounded-md text-sm uppercase tracking-[0.12em] font-medium hover:bg-[#2A271E] disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
            >
              <Icon name="search" size={16} /> Find route
            </button>
          </div>
        </div>

        {/* Floating actions */}
        <div className="absolute right-3 sm:right-4 lg:right-6 bottom-20 sm:bottom-24 flex flex-col gap-3 z-20">
          <button className={floatBtn} onClick={() => navigate("/locations")} aria-label="Add location">
            <Icon name="plus" size={18} />
          </button>
          <button
            onClick={() => setChatOpen(!chatOpen)}
            className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#A8411F] text-white flex items-center justify-center shadow-[0_10px_30px_rgba(168,65,31,0.4)] hover:bg-[#8F3718] hover:scale-105 transition"
            aria-label={chatOpen ? "Close AI Assistant" : "Open AI Assistant"}
          >
            <Icon name="message" size={22} />
          </button>
        </div>
      </div>

      {/* Chat overlay + panel */}
      <div
        className={`fixed inset-0 bg-[#17150F]/40 z-40 transition-opacity duration-300 ${
          chatOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={() => setChatOpen(false)}
      />
      <div
        className={`fixed top-0 right-0 h-full flex flex-col z-50 transition-all duration-300 bg-[#F4F1EA] shadow-2xl ${
          chatOpen
            ? "w-full sm:w-[460px] lg:w-[520px] opacity-100 translate-x-0"
            : "w-0 opacity-0 translate-x-full pointer-events-none"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex-shrink-0 px-6 py-5 flex justify-between items-center border-b border-[#E3DCCE]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-md bg-[#A8411F] text-white flex items-center justify-center">
              <Icon name="message" size={18} />
            </div>
            <div>
              <h3 className="font-display text-2xl leading-none">Route assistant</h3>
              <p className="text-xs text-[#6B655A] mt-0.5">Get personalized route suggestions</p>
            </div>
          </div>
          <button
            onClick={() => setChatOpen(false)}
            className="w-9 h-9 rounded-md hover:bg-[#EFEBE1] flex items-center justify-center transition"
            aria-label="Close chat"
          >
            <Icon name="close" size={18} />
          </button>
        </div>
        <div className="flex-1 min-h-0">
          <ChatInterface initialMessage={routeQuery} onRouteUpdate={handleRouteUpdate} compact={true} />
        </div>
      </div>

      {/* Sidebar menu */}
      <div
        className={`fixed inset-0 bg-[#17150F]/40 z-40 transition-opacity duration-300 ${
          menuOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={() => setMenuOpen(false)}
      />
      <div
        className={`fixed top-0 left-0 h-full w-full max-w-[320px] bg-[#F4F1EA] z-50 shadow-2xl flex flex-col transition-transform duration-300 ease-out ${
          menuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
            <div className="flex-shrink-0 px-6 py-5 flex justify-between items-center border-b border-[#E3DCCE]">
              <Wordmark className="text-[#17150F]" />
              <button
                onClick={() => setMenuOpen(false)}
                className="w-9 h-9 rounded-md hover:bg-[#EFEBE1] flex items-center justify-center transition"
                aria-label="Close menu"
              >
                <Icon name="close" size={18} />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto p-4 space-y-1">
              {navItems.map((item) => (
                <button
                  key={item.to}
                  onClick={() => { navigate(item.to); setMenuOpen(false); }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-[#EFEBE1] transition text-left"
                >
                  <Icon name={item.icon} size={18} className="text-[#6B655A]" />
                  <span className="flex-1 text-[15px]">{item.label}</span>
                  <Icon name="chevronRight" size={14} className="text-[#B5AE9F]" />
                </button>
              ))}

              <div className="h-px bg-[#E3DCCE] my-3" />

              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-[#B42318] hover:bg-[#B42318]/5 transition text-left"
              >
                <Icon name="arrowLeft" size={18} />
                <span className="flex-1 text-[15px]">Logout</span>
              </button>
            </nav>

            <div className="flex-shrink-0 p-4 text-center text-xs text-[#A8A192] border-t border-[#E3DCCE]">
              Version 1.0.0 · OptiRoute AI
            </div>
      </div>
    </div>
  );
};

export default Dashboard;
