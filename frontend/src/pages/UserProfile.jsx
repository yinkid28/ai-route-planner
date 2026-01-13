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
    <div className="h-screen flex flex-col bg-slate-900 text-white">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-slate-900 p-4 flex items-center justify-between shadow-md">
        <button
          onClick={() => navigate("/dashboard")}
          className="flex items-center justify-center p-2 rounded-md transition-all hover:bg-[var(--color-surface-hover)] hover:-translate-x-0.5"
        >
          <Icon name="chevronLeft" size={24} />
        </button>
        <h1 className="font-semibold text-xl tracking-tight">User Profile</h1>
        <button
          onClick={() => setEditing(!editing)}
          className="flex items-center justify-center p-2 rounded-md transition-all hover:bg-[var(--color-surface-hover)] hover:scale-105"
        >
          <Icon name={editing ? "close" : "edit"} size={20} />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto max-w-3xl mx-auto px-4 py-6 flex flex-col gap-6">
        {/* Profile Avatar */}
        <div className="flex flex-col items-center gap-4">
          <div className="w-36 h-36 rounded-full bg-gradient-to-br from-slate-800 to-slate-700 border-4 border-emerald-500 flex items-center justify-center shadow-md">
            <Icon name="user" size={64} color="var(--color-primary)" />
          </div>
          {editing && (
            <Button variant="outline" size="sm">
              Change Photo
            </Button>
          )}
        </div>

        {/* Personal Info */}
        <div className="bg-slate-800 rounded-xl p-6 flex flex-col gap-4">
          <h3 className="text-emerald-400 font-semibold text-lg">Personal Information</h3>
          <Input
            label="Full Name"
            value={profile.name}
            onChange={(e) => setProfile({ ...profile, name: e.target.value })}
            disabled={!editing}
            fullWidth
            icon={<Icon name="user" size={20} />}
          />
          <Input
            label="Email Address"
            type="email"
            value={profile.email}
            onChange={(e) => setProfile({ ...profile, email: e.target.value })}
            disabled={!editing}
            fullWidth
            icon={<Icon name="mail" size={20} />}
          />
          <Input
            label="Phone Number"
            type="tel"
            value={profile.phone}
            onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
            disabled={!editing}
            fullWidth
            icon={<Icon name="phone" size={20} />}
          />
          <Input
            label="Location"
            value={profile.location}
            onChange={(e) => setProfile({ ...profile, location: e.target.value })}
            disabled={!editing}
            fullWidth
            icon={<Icon name="location" size={20} />}
          />
        </div>

        {/* Preferences */}
        <div className="bg-slate-800 rounded-xl p-6 flex flex-col gap-4">
          <h3 className="text-emerald-400 font-semibold text-lg">Travel Preferences</h3>
          <div className="grid grid-cols-3 gap-4">
            {["eco-friendly", "balanced", "fastest"].map((mode) => (
              <button
                key={mode}
                className={`flex flex-col items-center gap-2 p-4 rounded-lg border transition-all ${
                  profile.preferredMode === mode
                    ? "border-emerald-500 bg-slate-700 text-emerald-400"
                    : "border-slate-600 text-slate-300"
                }`}
                onClick={() => editing && setProfile({ ...profile, preferredMode: mode })}
                disabled={!editing}
              >
                <Icon
                  name={mode === "eco-friendly" ? "heart" : mode === "fastest" ? "navigation" : "route"}
                  size={32}
                />
                <span className="capitalize">{mode.replace("-", " ")}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className="bg-slate-800 rounded-xl p-6 flex flex-col gap-4">
          <h3 className="text-emerald-400 font-semibold text-lg">Your Stats</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="flex flex-col items-center p-4 bg-slate-700 rounded-lg">
              <Icon name="route" size={32} color="var(--color-primary)" />
              <div className="text-2xl font-bold">47</div>
              <div className="text-sm text-slate-400">Routes Planned</div>
            </div>
            <div className="flex flex-col items-center p-4 bg-slate-700 rounded-lg">
              <Icon name="heart" size={32} color="var(--color-success)" />
              <div className="text-2xl font-bold">156 kg</div>
              <div className="text-sm text-slate-400">CO₂ Saved</div>
            </div>
            <div className="flex flex-col items-center p-4 bg-slate-700 rounded-lg">
              <Icon name="bookmark" size={32} color="var(--color-warning)" />
              <div className="text-2xl font-bold">12</div>
              <div className="text-sm text-slate-400">Saved Locations</div>
            </div>
          </div>
        </div>

        {/* Actions */}
        {editing && (
          <div className="flex flex-col sm:flex-row gap-4">
            <Button variant="secondary" fullWidth onClick={() => setEditing(false)}>
              Cancel
            </Button>
            <Button variant="primary" fullWidth onClick={handleSave}>
              Save Changes
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserProfile;
