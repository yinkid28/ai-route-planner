// src/pages/UserProfile.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Icon from "../components/Common/Icon";
import Button from "../components/Common/Button";
import Input from "../components/Common/Input";

const UserProfile = () => {
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [profile, setProfile] = useState({
    name: "John Doe",
    email: "john.doe@example.com",
    phone: "+234 801 234 5678",
    location: "Lagos, Nigeria",
    preferredMode: "balanced",
  });

  const handleSave = () => {
    console.log("Saving profile:", profile);
    setEditing(false);
  };

  return (
    <div className="fixed inset-0 flex flex-col bg-slate-900 text-white overflow-hidden">
      {/* Header - Consistent with RecentRoutes */}
      <div className="flex-shrink-0 bg-slate-900 border-b border-slate-800 shadow-lg">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center justify-center p-2 rounded-md transition-all hover:bg-slate-800 hover:-translate-x-0.5"
          >
            <Icon name="chevronLeft" size={24} />
          </button>
          <h1 className="font-semibold text-lg sm:text-xl tracking-tight">User Profile</h1>
          <button
            onClick={() => setEditing(!editing)}
            className="flex items-center justify-center p-2 rounded-md transition-all hover:bg-slate-800 hover:scale-105"
            aria-label={editing ? "Cancel editing" : "Edit profile"}
          >
            <Icon name={editing ? "close" : "edit"} size={20} />
          </button>
        </div>
      </div>

      {/* Content - Wider container with better spacing */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex flex-col gap-6 sm:gap-8">
          {/* Profile Avatar Section */}
          <div className="flex flex-col items-center gap-4 sm:gap-6">
            <div className="relative">
              <div className="w-32 h-32 sm:w-40 sm:h-40 rounded-full bg-gradient-to-br from-slate-800 to-slate-700 border-4 border-emerald-500 flex items-center justify-center shadow-xl">
                <Icon name="user" size={56} className="sm:w-16 sm:h-16 text-emerald-400" />
              </div>
              {editing && (
                <button className="absolute bottom-0 right-0 bg-emerald-500 p-2 rounded-full shadow-lg hover:bg-emerald-600 transition">
                  <Icon name="camera" size={20} />
                </button>
              )}
            </div>
            {editing && (
              <div className="flex flex-col sm:flex-row gap-3">
                <Button variant="outline" size="sm">
                  Change Photo
                </Button>
                <Button variant="ghost" size="sm">
                  Remove Photo
                </Button>
              </div>
            )}
          </div>

          {/* Personal Info - Better responsive grid */}
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 sm:p-6 lg:p-8 flex flex-col gap-5 sm:gap-6 hover:border-slate-600 transition">
            <div className="flex items-center gap-3">
              <Icon name="userCircle" size={24} className="text-emerald-400" />
              <h3 className="text-emerald-400 font-semibold text-lg sm:text-xl">Personal Information</h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              <Input
                label="Full Name"
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                disabled={!editing}
                fullWidth
                icon={<Icon name="user" size={20} />}
                className="text-sm sm:text-base"
              />
              <Input
                label="Email Address"
                type="email"
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                disabled={!editing}
                fullWidth
                icon={<Icon name="mail" size={20} />}
                className="text-sm sm:text-base"
              />
              <Input
                label="Phone Number"
                type="tel"
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                disabled={!editing}
                fullWidth
                icon={<Icon name="phone" size={20} />}
                className="text-sm sm:text-base"
              />
              <Input
                label="Location"
                value={profile.location}
                onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                disabled={!editing}
                fullWidth
                icon={<Icon name="location" size={20} />}
                className="text-sm sm:text-base"
              />
            </div>
          </div>

          {/* Travel Preferences - Improved responsive layout */}
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 sm:p-6 lg:p-8 flex flex-col gap-5 sm:gap-6 hover:border-slate-600 transition">
            <div className="flex items-center gap-3">
              <Icon name="settings" size={24} className="text-emerald-400" />
              <h3 className="text-emerald-400 font-semibold text-lg sm:text-xl">Travel Preferences</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
              {[
                { id: "eco", label: "Eco-friendly", icon: "heart", description: "Lowest emissions" },
                { id: "balanced", label: "Balanced", icon: "route", description: "Mix of speed & eco" },
                { id: "fastest", label: "Fastest", icon: "navigation", description: "Quickest route" }
              ].map((mode) => (
                <button
                  key={mode.id}
                  className={`flex flex-col items-center gap-3 p-4 sm:p-5 rounded-xl border-2 transition-all ${
                    profile.preferredMode === mode.id
                      ? "border-emerald-500 bg-slate-700/50 text-emerald-400 shadow-lg"
                      : "border-slate-600 text-slate-300 hover:border-slate-500 hover:bg-slate-700/30"
                  } ${!editing ? "cursor-default" : ""}`}
                  onClick={() => editing && setProfile({ ...profile, preferredMode: mode.id })}
                  disabled={!editing}
                >
                  <div className={`p-3 rounded-lg ${profile.preferredMode === mode.id ? "bg-emerald-500/20" : "bg-slate-700"}`}>
                    <Icon name={mode.icon} size={28} className="sm:w-8 sm:h-8" />
                  </div>
                  <div className="text-center">
                    <div className="font-medium text-sm sm:text-base capitalize">{mode.label}</div>
                    <div className="text-xs text-slate-400 mt-1">{mode.description}</div>
                  </div>
                </button>
              ))}
            </div>
            {!editing && (
              <p className="text-xs text-slate-400 text-center mt-2">
                Tap edit to change your preferred travel mode
              </p>
            )}
          </div>

          {/* Stats - Enhanced with better visuals */}
          <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 sm:p-6 lg:p-8 flex flex-col gap-5 sm:gap-6 hover:border-slate-600 transition">
            <div className="flex items-center gap-3">
              <Icon name="barChart" size={24} className="text-emerald-400" />
              <h3 className="text-emerald-400 font-semibold text-lg sm:text-xl">Your Stats</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
              {[
                { label: "Routes Planned", value: "47", icon: "route", color: "text-sky-400", bgColor: "bg-sky-500/10" },
                { label: "CO₂ Saved", value: "156 kg", icon: "heart", color: "text-emerald-400", bgColor: "bg-emerald-500/10" },
                { label: "Saved Locations", value: "12", icon: "bookmark", color: "text-amber-400", bgColor: "bg-amber-500/10" }
              ].map((stat, index) => (
                <div 
                  key={index} 
                  className="flex items-center gap-4 p-4 sm:p-5 bg-slate-700/50 rounded-xl hover:bg-slate-700 transition"
                >
                  <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                    <Icon name={stat.icon} size={24} className={stat.color} />
                  </div>
                  <div>
                    <div className="text-2xl sm:text-3xl font-bold">{stat.value}</div>
                    <div className="text-sm text-slate-400">{stat.label}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Action Buttons - Better responsive layout */}
          {editing && (
            <div className="sticky bottom-0 bg-slate-900/95 backdrop-blur-sm border-t border-slate-800 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-4 sm:py-5">
              <div className="max-w-4xl mx-auto">
                <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                  <Button
                    variant="outline"
                    size="lg"
                    fullWidth
                    onClick={() => setEditing(false)}
                    className="py-3"
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="primary"
                    size="lg"
                    fullWidth
                    onClick={handleSave}
                    className="py-3 shadow-lg shadow-emerald-500/20"
                  >
                    Save Changes
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserProfile;