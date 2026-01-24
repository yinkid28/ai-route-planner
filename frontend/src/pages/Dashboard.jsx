// src/pages/Dashboard.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Icon from "../components/Common/Icon";
import Button from "../components/Common/Button";
import Input from "../components/Common/Input";
import ChatInterface from "../components/Chat/ChatContainer";
import MapContainer from "../components/Map/MapContainer";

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

  // Get user's current location on mount (handled by MapContainer)
  useEffect(() => {
    // Map initialization is handled by MapContainer component
  }, []);

  // Handle route data from chat
  const handleRouteUpdate = (data) => {
    // Store polyline for map
    if (data.route_data?.polyline) {
      setActiveRoute(data.route_data.polyline);
    }
    
    // Extract start and end coordinates from polyline
    if (data.mapContext?.polyline_coords) {
      const coords = data.mapContext.polyline_coords;
      if (coords.length > 0) {
        // First point is start
        setStartPoint({
          lat: coords[0][0],
          lng: coords[0][1],
        });
        
        // Last point is destination
        setEndPoint({
          lat: coords[coords.length - 1][0],
          lng: coords[coords.length - 1][1],
        });
      }
    }
    
    // Only show stops if AI included them in the response
    if (data.route_data?.stops && data.route_data.stops.length > 0) {
      setRouteStops(
        data.route_data.stops.map(stop => ({
          lat: stop.lat,
          lng: stop.lng,
        }))
      );
    } else {
      // No stops from AI, keep empty
      setRouteStops([]);
    }
    
    // Store eco metrics
    if (data.route_data) {
      setEcoMetrics(data.route_data);
    }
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
    <div className="fixed inset-0 flex flex-col bg-slate-950 text-white overflow-hidden">
      {/* Header - Responsive */}
      <div className="flex-shrink-0 bg-gradient-to-r from-slate-900 to-slate-800 border-b border-slate-700 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-4 flex items-center justify-between">
          {/* Menu Button */}
          <button
            onClick={() => setMenuOpen(true)}
            className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-slate-800 border border-slate-600 flex items-center justify-center shadow-lg hover:bg-slate-700 hover:-translate-y-0.5 sm:hover:-translate-y-1 transition-all"
            aria-label="Open menu"
          >
            <Icon name="menu" size={20} className="sm:w-6 sm:h-6" />
          </button>

          {/* Title */}
          <h1 className="text-lg sm:text-xl font-semibold text-center">
            OptiRoute Dashboard
          </h1>

          {/* AI Assistant Quick Access */}
          <button
            onClick={() => setChatOpen(true)}
            className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-emerald-500 hover:bg-emerald-600 flex items-center justify-center shadow-lg hover:scale-105 transition"
            aria-label="Open AI Assistant"
          >
            <Icon name="bot" size={20} className="sm:w-6 sm:h-6" />
          </button>
        </div>
      </div>

      {/* Main Content - Map and Panels */}
      <div className="flex-1 relative">
        {/* Enhanced Map Container with Markers and Live Tracking */}
        <div className="absolute inset-0">
          <MapContainer
            activeRoute={activeRoute}
            startLocation={startPoint}
            endLocation={endPoint}
            stops={routeStops}
            isTracking={chatOpen}
            onMapReady={() => console.log('Map initialized')}
          />
        </div>

        {/* Eco Metrics - Responsive Positioning */}
        {ecoMetrics && (
          <div className="absolute top-3 sm:top-4 right-3 sm:right-4 lg:right-6 z-40 animate-fadeIn">
            <div className="bg-slate-900/90 backdrop-blur-xl border border-emerald-400/30 rounded-lg sm:rounded-xl px-4 py-3 sm:px-5 sm:py-4 shadow-xl max-w-[200px] sm:max-w-none">
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase">
                <Icon name="leaf" size={14} className="sm:w-4 sm:h-4" />
                CO₂ Saved
              </div>
              <div className="text-xl sm:text-2xl font-bold text-white mt-1">
                {ecoMetrics.total_co2_kg} kg
              </div>
              <div className="text-xs sm:text-sm text-slate-400 mt-1">
                {ecoMetrics.sustainability_rating}
              </div>
            </div>
          </div>
        )}

        {/* Route Panel - Responsive Positioning & Size */}
        <div className="absolute bottom-3 sm:bottom-4 left-3 sm:left-4 lg:left-6 right-3 sm:right-auto z-40 
                      w-auto sm:w-[380px] lg:w-[420px] bg-slate-900/95 backdrop-blur-sm border border-slate-700 
                      rounded-xl sm:rounded-2xl shadow-2xl">
          <div className="p-4 sm:p-5 border-b border-slate-700">
            <h3 className="text-base sm:text-lg font-semibold text-white">Plan Your Route</h3>
          </div>
          <div className="p-4 sm:p-5 flex flex-col gap-3 sm:gap-4">
            <Input
              label="Starting Point"
              placeholder="Enter your starting location"
              value={startLocation}
              onChange={(e) => setStartLocation(e.target.value)}
              icon={<Icon name="location" size={18} className="sm:w-5 sm:h-5" />}
              fullWidth
              size="sm"
            />
            <Input
              label="Destination"
              placeholder="Where do you want to go?"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              icon={<Icon name="navigation" size={18} className="sm:w-5 sm:h-5" />}
              fullWidth
              size="sm"
            />
            <Button
              variant="primary"
              size="lg"
              fullWidth
              disabled={!startLocation || !destination}
              onClick={handleFindRoute}
              icon={<Icon name="search" size={18} className="sm:w-5 sm:h-5" />}
              className="py-3"
            >
              Find Route
            </Button>
          </div>
        </div>

        {/* Floating Actions - Responsive */}
        <div className="absolute right-3 sm:right-4 lg:right-6 bottom-20 sm:bottom-24 flex flex-col gap-3 sm:gap-4 z-40">
          {/* Add Location Button */}
          <button 
            className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-slate-800/90 backdrop-blur-sm border border-slate-700 
                     flex items-center justify-center shadow-lg hover:bg-slate-700 hover:scale-105 transition"
            onClick={() => navigate("/locations")}
            aria-label="Add location"
          >
            <Icon name="plus" size={20} className="sm:w-6 sm:h-6" />
          </button>

          {/* AI Assistant Button */}
          <button
            onClick={() => setChatOpen(!chatOpen)}
            className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center shadow-xl 
                       transition transform duration-200 ${
                         chatOpen 
                           ? "bg-emerald-600" 
                           : "bg-emerald-500 animate-pulse hover:scale-110 hover:shadow-2xl hover:shadow-emerald-400"
                       }`}
            aria-label={chatOpen ? "Close AI Assistant" : "Open AI Assistant"}
          >
            <Icon name="message" size={22} className="sm:w-6 sm:h-6" />
            {!chatOpen && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full animate-ping" />
            )}
          </button>
        </div>
      </div>

      {/* Overlay - Always rendered but toggled */}
      {chatOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-40 transition-opacity" 
          onClick={() => setChatOpen(false)} 
        />
      )}

      {/* Chat Panel - Persistent (always mounted, just toggled visibility) */}
      <div 
        className={`fixed top-0 right-0 h-full flex flex-col z-50 
          transition-all duration-300 ${
            chatOpen 
              ? 'w-full sm:w-[500px] lg:w-[550px] opacity-100 translate-x-0' 
              : 'w-0 opacity-0 translate-x-full pointer-events-none'
          } bg-slate-950 shadow-2xl`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Chat Header */}
        <div className="flex-shrink-0 p-4 sm:p-6 flex justify-between items-center border-b border-slate-800 bg-slate-900">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500/20 rounded-lg">
              <Icon name="bot" size={20} className="sm:w-6 sm:h-6 text-emerald-400" />
            </div>
            <div>
              <h3 className="text-lg sm:text-xl font-semibold text-emerald-400">AI Route Assistant</h3>
              <p className="text-xs sm:text-sm text-slate-400">Get personalized route suggestions</p>
            </div>
          </div>
          <button 
            onClick={() => setChatOpen(false)}
            className="p-2 rounded-lg hover:bg-slate-800 transition"
            aria-label="Close chat"
          >
            <Icon name="close" size={20} className="sm:w-6 sm:h-6" />
          </button>
        </div>
        
        {/* Chat Interface */}
        <div className="flex-1 min-h-0">
          <ChatInterface 
            initialMessage={routeQuery} 
            onRouteUpdate={handleRouteUpdate} 
            compact={true}
          />
        </div>
      </div>

      {/* Sidebar Menu - Responsive */}
      {menuOpen && (
        <>
          {/* Overlay */}
          <div 
            className="fixed inset-0 bg-black/70 z-40" 
            onClick={() => setMenuOpen(false)} 
          />
          
          {/* Sidebar */}
          <div className="fixed top-0 left-0 h-full w-full max-w-[320px] sm:max-w-[350px] bg-slate-900 z-50 
                        animate-slideInLeft shadow-2xl flex flex-col">
            {/* Sidebar Header */}
            <div className="flex-shrink-0 p-5 sm:p-6 flex justify-between items-center border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-500/20 rounded-lg">
                  <Icon name="route" size={20} className="sm:w-6 sm:h-6 text-emerald-400" />
                </div>
                <h2 className="text-lg sm:text-xl font-semibold text-emerald-400">OptiRoute AI</h2>
              </div>
              <button 
                onClick={() => setMenuOpen(false)}
                className="p-2 rounded-lg hover:bg-slate-800 transition"
                aria-label="Close menu"
              >
                <Icon name="close" size={20} className="sm:w-6 sm:h-6" />
              </button>
            </div>

            {/* Navigation */}
            <nav className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-2">
              <button
                onClick={() => { navigate("/profile"); setMenuOpen(false); }}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-slate-800 transition text-left"
              >
                <Icon name="user" size={20} className="sm:w-5 sm:h-5" />
                <span className="flex-1 text-sm sm:text-base">User Profile</span>
                <Icon name="chevronRight" size={16} className="sm:w-4 sm:h-4 text-slate-400" />
              </button>

              <button
                onClick={() => { navigate("/routes"); setMenuOpen(false); }}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-slate-800 transition text-left"
              >
                <Icon name="route" size={20} className="sm:w-5 sm:h-5" />
                <span className="flex-1 text-sm sm:text-base">Recent Routes</span>
                <Icon name="chevronRight" size={16} className="sm:w-4 sm:h-4 text-slate-400" />
              </button>

              <button
                onClick={() => { navigate("/locations"); setMenuOpen(false); }}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-slate-800 transition text-left"
              >
                <Icon name="bookmark" size={20} className="sm:w-5 sm:h-5" />
                <span className="flex-1 text-sm sm:text-base">Saved Locations</span>
                <Icon name="chevronRight" size={16} className="sm:w-4 sm:h-4 text-slate-400" />
              </button>

              <button
                onClick={() => { navigate("/settings"); setMenuOpen(false); }}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-slate-800 transition text-left"
              >
                <Icon name="settings" size={20} className="sm:w-5 sm:h-5" />
                <span className="flex-1 text-sm sm:text-base">Settings</span>
                <Icon name="chevronRight" size={16} className="sm:w-4 sm:h-4 text-slate-400" />
              </button>

              <div className="h-px bg-slate-700 my-4" />

              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-400 hover:bg-red-500/10 transition text-left"
              >
                <Icon name="arrowLeft" size={20} className="sm:w-5 sm:h-5" />
                <span className="flex-1 text-sm sm:text-base">Logout</span>
              </button>
            </nav>

            {/* Footer */}
            <div className="flex-shrink-0 p-4 sm:p-5 text-center text-xs sm:text-sm text-slate-500 border-t border-slate-800">
              Version 1.0.0 • OptiRoute AI
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Dashboard;