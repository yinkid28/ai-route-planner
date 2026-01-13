// src/pages/Settings.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Icon from "../components/Common/Icon";

const Settings = () => {
  const navigate = useNavigate();

  const [settings, setSettings] = useState({
    locationServices: true,
    autoDetectLocation: true,
    mapType: "standard",
    trafficLayer: true,
    pushNotifications: true,
    routeUpdates: true,
    trafficAlerts: true,
    emailNotifications: false,
    avoidTolls: false,
    avoidHighways: false,
    preferEcoRoutes: true,
    darkMode: true,
    language: "en",
    units: "metric",
    shareLocation: false,
    saveRouteHistory: true,
    analytics: true,
  });

  const handleToggle = (key) => setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
  const handleSelect = (key, value) => setSettings((prev) => ({ ...prev, [key]: value }));

  const handleClearCache = () => {
    if (window.confirm("Clear all cached data? This cannot be undone.")) {
      localStorage.clear();
      sessionStorage.clear();
      alert("Cache cleared successfully!");
    }
  };

  const handleResetSettings = () => {
    if (window.confirm("Reset all settings to default?")) {
      setSettings({
        locationServices: true,
        autoDetectLocation: true,
        mapType: "standard",
        trafficLayer: true,
        pushNotifications: true,
        routeUpdates: true,
        trafficAlerts: true,
        emailNotifications: false,
        avoidTolls: false,
        avoidHighways: false,
        preferEcoRoutes: true,
        darkMode: true,
        language: "en",
        units: "metric",
        shareLocation: false,
        saveRouteHistory: true,
        analytics: true,
      });
      alert("Settings reset to default!");
    }
  };

  const renderToggle = (key) => (
    <button
      className={`w-12 h-6 rounded-full transition-all flex-shrink-0 ${
        settings[key] ? "bg-emerald-500" : "bg-slate-600"
      }`}
      onClick={() => handleToggle(key)}
      disabled={
        (key === "autoDetectLocation" && !settings.locationServices) ||
        (["routeUpdates", "trafficAlerts"].includes(key) && !settings.pushNotifications)
      }
    >
      <span
        className={`block w-5 h-5 bg-white rounded-full transform transition-transform ${
          settings[key] ? "translate-x-6" : "translate-x-0.5"
        }`}
      />
    </button>
  );

  const sections = [
    {
      title: "Location & Map",
      icon: "location",
      items: [
        { label: "Location Services", desc: "Allow app to access your location", type: "toggle", key: "locationServices" },
        { label: "Auto-Detect Location", desc: "Automatically detect your current location", type: "toggle", key: "autoDetectLocation" },
        { label: "Map Type", desc: "Choose your preferred map style", type: "select", key: "mapType", options: ["standard", "satellite", "terrain"] },
        { label: "Traffic Layer", desc: "Show real-time traffic on map", type: "toggle", key: "trafficLayer" },
      ],
    },
    {
      title: "Notifications",
      icon: "bell",
      items: [
        { label: "Push Notifications", desc: "Receive push notifications", type: "toggle", key: "pushNotifications" },
        { label: "Route Updates", desc: "Get notified of route changes", type: "toggle", key: "routeUpdates" },
        { label: "Traffic Alerts", desc: "Real-time traffic notifications", type: "toggle", key: "trafficAlerts" },
        { label: "Email Notifications", desc: "Receive updates via email", type: "toggle", key: "emailNotifications" },
      ],
    },
    {
      title: "Route Preferences",
      icon: "route",
      items: [
        { label: "Avoid Tolls", desc: "Prefer routes without tolls", type: "toggle", key: "avoidTolls" },
        { label: "Avoid Highways", desc: "Prefer local roads", type: "toggle", key: "avoidHighways" },
        { label: "Prefer Eco-Friendly Routes", desc: "Prioritize sustainable travel options", type: "toggle", key: "preferEcoRoutes" },
      ],
    },
    {
      title: "Display",
      icon: "eye",
      items: [
        { label: "Dark Mode", desc: "Use dark theme", type: "toggle", key: "darkMode" },
        { label: "Language", desc: "App language", type: "select", key: "language", options: ["en", "yo", "ig", "ha"] },
        { label: "Units", desc: "Distance measurement", type: "select", key: "units", options: ["metric", "imperial"] },
      ],
    },
    {
      title: "Privacy & Data",
      icon: "shield",
      items: [
        { label: "Share Location Data", desc: "Help improve traffic predictions", type: "toggle", key: "shareLocation" },
        { label: "Save Route History", desc: "Keep record of your routes", type: "toggle", key: "saveRouteHistory" },
        { label: "Analytics", desc: "Help us improve the app", type: "toggle", key: "analytics" },
      ],
    },
    {
      title: "App Management",
      icon: "settings",
      items: [
        { label: "Clear Cache", desc: "Free up storage space", type: "action", onClick: handleClearCache },
        { label: "Reset Settings", desc: "Restore default settings", type: "action", onClick: handleResetSettings },
        { label: "About OptiRoute AI", desc: "Version 1.0.0", type: "action", onClick: () => navigate("/about") },
      ],
    },
    {
      title: "Danger Zone",
      icon: "alertTriangle",
      danger: true,
      items: [
        { label: "Delete Account", desc: "Permanently delete your account", type: "action", danger: true, onClick: () => alert("Account deletion coming soon") },
      ],
    },
  ];

  return (
    <div className="h-screen flex flex-col bg-slate-900">
      {/* Sticky Header */}
      <div className="sticky top-0 z-10 bg-slate-900 p-4 flex items-center justify-between shadow-md">
        <button onClick={() => navigate("/dashboard")} className="p-2 rounded-md hover:bg-slate-800 transition">
          <Icon name="chevronLeft" size={24} />
        </button>
        <h1 className="font-semibold text-xl tracking-tight text-white">System Settings</h1>
        <div style={{ width: "40px" }} />
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto px-4 py-6 flex flex-col gap-6 max-w-3xl mx-auto">
        {sections.map((section, idx) => (
          <div
            key={idx}
            className={`rounded-xl p-6 ${
              section.danger ? "border border-red-500/30" : "border border-slate-700"
            } bg-slate-800`}
          >
            <div className="flex items-center gap-3 mb-4 border-b border-slate-700 pb-2">
              <Icon
                name={section.icon}
                size={24}
                color={section.danger ? "var(--color-error)" : "var(--color-primary)"}
              />
              <h3 className={`text-lg font-semibold ${section.danger ? "text-red-500" : "text-white"}`}>
                {section.title}
              </h3>
            </div>

            <div className="flex flex-col gap-3">
              {section.items.map((item, i) => {
                if (item.type === "toggle") {
                  return (
                    <div key={i} className="flex items-center justify-between bg-slate-700 p-3 rounded-lg">
                      <div className="flex flex-col">
                        <span className="font-medium">{item.label}</span>
                        <span className="text-sm text-slate-400">{item.desc}</span>
                      </div>
                      {renderToggle(item.key)}
                    </div>
                  );
                } else if (item.type === "select") {
                  return (
                    <div key={i} className="flex items-center justify-between bg-slate-700 p-3 rounded-lg">
                      <div className="flex flex-col">
                        <span className="font-medium">{item.label}</span>
                        <span className="text-sm text-slate-400">{item.desc}</span>
                      </div>
                      <select
                        className="bg-slate-600 border border-slate-500 rounded-md p-2 text-white"
                        value={settings[item.key]}
                        onChange={(e) => handleSelect(item.key, e.target.value)}
                      >
                        {item.options.map((opt) => (
                          <option key={opt} value={opt}>{opt}</option>
                        ))}
                      </select>
                    </div>
                  );
                } else if (item.type === "action") {
                  return (
                    <button
                      key={i}
                      onClick={item.onClick}
                      className={`flex items-center justify-between w-full p-3 rounded-lg bg-slate-700 hover:bg-slate-600 transition ${
                        item.danger ? "border border-red-500 text-red-500 hover:bg-red-500/10" : ""
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon name={item.icon || "settings"} size={20} />
                        <div className="flex flex-col text-left">
                          <span className="font-medium">{item.label}</span>
                          <span className="text-sm text-slate-400">{item.desc}</span>
                        </div>
                      </div>
                      <Icon name="chevronRight" size={20} />
                    </button>
                  );
                }
                return null;
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Settings;
