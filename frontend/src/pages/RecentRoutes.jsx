// src/pages/RecentRoutes.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Icon from "../components/Common/Icon";
import Button from "../components/Common/Button";

const RecentRoutes = () => {
  const navigate = useNavigate();

  const [routes] = useState([
    {
      id: 1,
      from: "Victoria Island, Lagos",
      to: "Lekki Phase 1, Lagos",
      date: "2026-01-03",
      distance: "12.5 km",
      duration: "25 min",
      co2Saved: "2.3 kg",
      mode: "eco",
      status: "completed",
    },
    {
      id: 2,
      from: "Ikeja GRA, Lagos",
      to: "Maryland, Lagos",
      date: "2026-01-02",
      distance: "8.2 km",
      duration: "18 min",
      co2Saved: "1.5 kg",
      mode: "balanced",
      status: "completed",
    },
    {
      id: 3,
      from: "Ikoyi, Lagos",
      to: "Surulere, Lagos",
      date: "2026-01-01",
      distance: "15.8 km",
      duration: "32 min",
      co2Saved: "3.1 kg",
      mode: "fastest",
      status: "completed",
    },
  ]);

  const handleReplan = (route) => {
    console.log("Replanning route:", route);
    navigate("/dashboard");
  };

  const getModeIcon = (mode) => {
    switch (mode) {
      case "eco":
        return "heart";
      case "fastest":
        return "navigation";
      default:
        return "route";
    }
  };

  const getModeClasses = (mode) => {
    switch (mode) {
      case "eco":
        return "border-emerald-500 text-emerald-400";
      case "fastest":
        return "border-amber-500 text-amber-400";
      default:
        return "border-sky-500 text-sky-400";
    }
  };

  return (
    <div className="h-screen flex flex-col bg-slate-900 text-white">
      {/* Header */}
      <div className="page-header sticky top-0 z-10 bg-slate-900 p-4 flex items-center gap-5 shadow-md">
        <button
          onClick={() => navigate("/dashboard")}
          className="flex items-center justify-center p-2 rounded-md transition-all hover:bg-[var(--color-surface-hover)] hover:-translate-x-0.5"
        >
          <Icon name="chevronLeft" size={24} />
        </button>
        <h1 className="font-semibold text-xl tracking-tight">Recent Routes</h1>
      </div>

      {/* Content */}
      <div className="page-content flex-1 overflow-y-auto max-w-3xl mx-auto px-4 py-6 flex flex-col gap-6">
        {/* Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-10">
          <div className="flex items-center gap-4 p-6 bg-slate-800 border border-slate-700 rounded-xl">
            <Icon name="route" size={24} />
            <div>
              <div className="text-2xl font-bold">{routes.length}</div>
              <div className="text-sm text-slate-400">Total Routes</div>
            </div>
          </div>

          <div className="flex items-center gap-4 p-6 bg-slate-800 border border-slate-700 rounded-xl">
            <Icon name="heart" size={24} />
            <div>
              <div className="text-2xl font-bold">
                {routes.reduce((sum, r) => sum + parseFloat(r.co2Saved), 0).toFixed(1)} kg
              </div>
              <div className="text-sm text-slate-400">CO₂ Saved</div>
            </div>
          </div>
        </div>

        {/* Routes List */}
        <h3 className="text-emerald-400 font-semibold">Your Recent Trips</h3>
        <div className="flex flex-col gap-6">
          {routes.map((route) => (
            <div
              key={route.id}
              className={`bg-slate-800 border border-slate-700 rounded-xl p-6 flex flex-col gap-4 hover:border-emerald-500 hover:-translate-y-1 hover:shadow-xl transition`}
            >
              {/* Header */}
              <div className="flex justify-between items-center">
                <div
                  className={`flex items-center gap-2 px-3 py-1 rounded-md border text-xs font-medium capitalize ${getModeClasses(
                    route.mode
                  )}`}
                >
                  <Icon name={getModeIcon(route.mode)} size={14} />
                  {route.mode}
                </div>
                <span className="text-sm text-slate-400">
                  {new Date(route.date).toLocaleDateString()}
                </span>
              </div>

              {/* Locations */}
              <div className="flex flex-col md:flex-row items-center gap-3">
                <div className="flex-1 flex items-center gap-3 bg-slate-700 rounded-md px-4 py-2 text-sm">
                  <Icon name="location" size={18} />
                  {route.from}
                </div>

                <Icon
                  name="arrowRight"
                  size={16}
                  className="rotate-90 md:rotate-0 text-slate-500"
                />

                <div className="flex-1 flex items-center gap-3 bg-slate-700 rounded-md px-4 py-2 text-sm">
                  <Icon name="navigation" size={18} />
                  {route.to}
                </div>
              </div>

              {/* Stats */}
              <div className="flex flex-wrap gap-6 py-4 border-y border-slate-700 text-sm">
                <div className="flex items-center gap-2 text-slate-400">
                  <Icon name="map" size={16} />
                  {route.distance}
                </div>
                <div className="flex items-center gap-2 text-slate-400">
                  <Icon name="clock" size={16} />
                  {route.duration}
                </div>
                <div className="flex items-center gap-2 text-emerald-400 font-medium">
                  <Icon name="heart" size={16} />
                  {route.co2Saved} saved
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleReplan(route)}
                >
                  Replan Route
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  icon={<Icon name="bookmark" size={16} />}
                >
                  Save
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  icon={<Icon name="share" size={16} />}
                >
                  Share
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* Empty State */}
        {routes.length === 0 && (
          <div className="flex flex-col items-center gap-6 py-16 text-center">
            <Icon name="route" size={64} />
            <h3 className="text-white text-lg font-semibold">No Recent Routes</h3>
            <p className="text-slate-400">Your recent routes will appear here</p>
            <Button variant="primary" onClick={() => navigate("/dashboard")}>
              Plan a Route
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default RecentRoutes;
