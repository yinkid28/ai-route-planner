// src/pages/Settings.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Icon from "../components/Common/Icon";
import Button from "../components/Common/Button";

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

  const renderToggle = (key, disabled = false) => (
    <button
      className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 ${
        settings[key] ? "bg-emerald-500" : "bg-slate-600"
      } ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
      onClick={() => !disabled && handleToggle(key)}
      disabled={disabled}
      role="switch"
      aria-checked={settings[key]}
    >
      <span
        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
          settings[key] ? "translate-x-5" : "translate-x-0"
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
        { label: "Clear Cache", desc: "Free up storage space", type: "action", icon: "trash", onClick: handleClearCache },
        { label: "Reset Settings", desc: "Restore default settings", type: "action", icon: "refreshCw", onClick: handleResetSettings },
        { label: "About OptiRoute AI", desc: "Version 1.0.0", type: "action", icon: "info", onClick: () => navigate("/about") },
      ],
    },
    {
      title: "Danger Zone",
      icon: "alertTriangle",
      danger: true,
      items: [
        { label: "Delete Account", desc: "Permanently delete your account", type: "action", icon: "trash2", danger: true, onClick: () => alert("Account deletion coming soon") },
      ],
    },
  ];

  return (
    <div className="fixed inset-0 flex flex-col bg-slate-900 text-white overflow-hidden">
      {/* Header - Consistent with other pages */}
      <div className="flex-shrink-0 bg-slate-900 border-b border-slate-800 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center gap-3 sm:gap-5">
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center justify-center p-2 rounded-md transition-all hover:bg-slate-800 hover:-translate-x-0.5"
            aria-label="Go back"
          >
            <Icon name="chevronLeft" size={24} />
          </button>
          <h1 className="font-semibold text-lg sm:text-xl tracking-tight">System Settings</h1>
        </div>
      </div>

      {/* Content - Wider container with better responsive layout */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <div className="flex flex-col gap-6 sm:gap-8">
            {sections.map((section, idx) => (
              <div
                key={idx}
                className={`rounded-xl border ${
                  section.danger 
                    ? "border-red-500/30 bg-red-500/5" 
                    : "border-slate-700 bg-slate-800/50"
                } p-5 sm:p-6 hover:border-slate-600 transition-all`}
              >
                {/* Section Header */}
                <div className="flex items-center gap-3 mb-4 sm:mb-6 pb-3 border-b border-slate-700/50">
                  <div className={`p-2 rounded-lg ${
                    section.danger 
                      ? "bg-red-500/10 text-red-400" 
                      : "bg-emerald-500/10 text-emerald-400"
                  }`}>
                    <Icon name={section.icon} size={24} />
                  </div>
                  <h3 className={`text-lg sm:text-xl font-semibold ${
                    section.danger ? "text-red-400" : "text-white"
                  }`}>
                    {section.title}
                  </h3>
                </div>

                {/* Settings Items */}
                <div className="flex flex-col gap-3 sm:gap-4">
                  {section.items.map((item, i) => {
                    const isDisabled = 
                      (item.key === "autoDetectLocation" && !settings.locationServices) ||
                      (["routeUpdates", "trafficAlerts"].includes(item.key) && !settings.pushNotifications);

                    if (item.type === "toggle") {
                      return (
                        <div 
                          key={i} 
                          className="flex items-center justify-between gap-4 p-3 sm:p-4 bg-slate-700/50 rounded-xl hover:bg-slate-700 transition"
                        >
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-white text-sm sm:text-base">{item.label}</div>
                            <div className="text-xs sm:text-sm text-slate-400 mt-0.5">{item.desc}</div>
                          </div>
                          <div className="flex-shrink-0">
                            {renderToggle(item.key, isDisabled)}
                          </div>
                        </div>
                      );
                    } else if (item.type === "select") {
                      return (
                        <div 
                          key={i} 
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 p-3 sm:p-4 bg-slate-700/50 rounded-xl hover:bg-slate-700 transition"
                        >
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-white text-sm sm:text-base">{item.label}</div>
                            <div className="text-xs sm:text-sm text-slate-400 mt-0.5">{item.desc}</div>
                          </div>
                          <div className="flex-shrink-0">
                            <select
                              className="w-full sm:w-48 bg-slate-800 border border-slate-600 rounded-lg px-3 sm:px-4 py-2 text-white text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition"
                              value={settings[item.key]}
                              onChange={(e) => handleSelect(item.key, e.target.value)}
                            >
                              {item.options.map((opt) => (
                                <option key={opt} value={opt} className="bg-slate-800">
                                  {opt.charAt(0).toUpperCase() + opt.slice(1)}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      );
                    } else if (item.type === "action") {
                      return (
                        <button
                          key={i}
                          onClick={item.onClick}
                          className={`flex items-center justify-between gap-3 sm:gap-4 w-full p-3 sm:p-4 rounded-xl transition-all ${
                            item.danger 
                              ? "bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 hover:border-red-500/50" 
                              : "bg-slate-700/50 text-white hover:bg-slate-700"
                          }`}
                        >
                          <div className="flex items-center gap-3 sm:gap-4 flex-1 min-w-0">
                            <div className={`p-2 rounded-lg ${
                              item.danger 
                                ? "bg-red-500/20" 
                                : "bg-slate-700"
                            }`}>
                              <Icon name={item.icon} size={20} />
                            </div>
                            <div className="flex-1 min-w-0 text-left">
                              <div className={`font-medium text-sm sm:text-base ${
                                item.danger ? "text-red-400" : "text-white"
                              }`}>
                                {item.label}
                              </div>
                              <div className="text-xs sm:text-sm text-slate-400 mt-0.5">{item.desc}</div>
                            </div>
                          </div>
                          <Icon name="chevronRight" size={20} className="text-slate-400" />
                        </button>
                      );
                    }
                    return null;
                  })}
                </div>
              </div>
            ))}

            {/* Quick Actions Footer */}
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-4 border-t border-slate-800">
              <Button
                variant="outline"
                size="lg"
                fullWidth
                onClick={handleResetSettings}
                icon={<Icon name="refreshCw" size={20} />}
                className="py-3"
              >
                Reset All Settings
              </Button>
              <Button
                variant="primary"
                size="lg"
                fullWidth
                onClick={handleClearCache}
                icon={<Icon name="trash" size={20} />}
                className="py-3"
              >
                Clear App Cache
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;