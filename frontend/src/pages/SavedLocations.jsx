// src/pages/SavedLocations.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Icon from "../components/Common/Icon";
import Button from "../components/Common/Button";
import Input from "../components/Common/Input";
import Modal from "../components/Common/Modal";

const SavedLocations = () => {
  const navigate = useNavigate();
  const [showAddModal, setShowAddModal] = useState(false);
  const [newLocation, setNewLocation] = useState({ name: "", address: "", category: "home" });

  const [locations, setLocations] = useState([
    { id: 1, name: "Home", address: "Victoria Island, Lagos", category: "home", icon: "home" },
    { id: 2, name: "Office", address: "Lekki Phase 1, Lagos", category: "work", icon: "briefcase" },
    { id: 3, name: "Gym", address: "Ikeja GRA, Lagos", category: "other", icon: "activity" },
    { id: 4, name: "Parents House", address: "Surulere, Lagos", category: "home", icon: "home" }
  ]);

  const handleAddLocation = () => {
    const newLoc = {
      id: Date.now(),
      ...newLocation,
      icon: newLocation.category === "home" ? "home" : newLocation.category === "work" ? "briefcase" : "location"
    };
    setLocations([...locations, newLoc]);
    setShowAddModal(false);
    setNewLocation({ name: "", address: "", category: "home" });
  };

  const handleDelete = (id) => setLocations(locations.filter(loc => loc.id !== id));
  const handleUseLocation = (location) => { console.log("Using location:", location); navigate("/dashboard"); };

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
        <h1 className="font-semibold text-xl tracking-tight">Saved Locations</h1>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center justify-center p-2 rounded-md transition-all bg-emerald-500 hover:scale-110"
        >
          <Icon name="plus" size={20} />
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto max-w-3xl mx-auto px-4 py-6 flex flex-col gap-6">
        {locations.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {locations.map((loc) => (
              <div
                key={loc.id}
                className="bg-slate-800 rounded-xl p-6 flex flex-col gap-4 transition hover:shadow-lg hover:-translate-y-1"
              >
                <div className="w-16 h-16 rounded-full bg-emerald-500/10 flex items-center justify-center mb-2">
                  <Icon name={loc.icon || "location"} size={32} color="var(--color-primary)" />
                </div>

                <div className="flex-1 flex flex-col gap-1">
                  <h3 className="text-lg font-semibold">{loc.name}</h3>
                  <p className="text-sm text-slate-400">{loc.address}</p>
                  <span className="text-xs font-medium text-emerald-400 capitalize">{loc.category}</span>
                </div>

                <div className="flex gap-2 mt-2">
                  <Button variant="primary" size="sm" onClick={() => handleUseLocation(loc)}>
                    Use Location
                  </Button>
                  <button
                    className="w-9 h-9 rounded-md border border-red-500 text-red-500 flex items-center justify-center transition hover:bg-red-500/10"
                    onClick={() => handleDelete(loc.id)}
                  >
                    <Icon name="trash" size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-6 py-16 text-center">
            <Icon name="bookmark" size={64} color="var(--color-text-tertiary)" />
            <h3 className="text-white text-lg font-semibold">No Saved Locations</h3>
            <p className="text-slate-400">Save your frequently visited places for quick access</p>
            <Button variant="primary" onClick={() => setShowAddModal(true)}>
              <Icon name="plus" size={20} /> Add Location
            </Button>
          </div>
        )}
      </div>

      {/* Add Location Modal */}
      {showAddModal && (
        <Modal onClose={() => setShowAddModal(false)}>
          <div className="flex flex-col gap-4 p-4">
            <h2 className="text-xl font-semibold">Add New Location</h2>
            <Input
              label="Location Name"
              placeholder="e.g., Home, Office, Gym"
              value={newLocation.name}
              onChange={(e) => setNewLocation({ ...newLocation, name: e.target.value })}
              fullWidth
            />
            <Input
              label="Address"
              placeholder="Enter full address"
              value={newLocation.address}
              onChange={(e) => setNewLocation({ ...newLocation, address: e.target.value })}
              fullWidth
            />
            <div className="flex flex-col gap-2">
              <label className="font-medium">Category</label>
              <div className="flex gap-2">
                {["home", "work", "other"].map((cat) => (
                  <button
                    key={cat}
                    className={`flex-1 py-2 rounded-lg border text-sm font-medium transition capitalize ${
                      newLocation.category === cat
                        ? "border-emerald-500 bg-emerald-500/10 text-emerald-400"
                        : "border-slate-600 text-slate-300"
                    }`}
                    onClick={() => setNewLocation({ ...newLocation, category: cat })}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <Button variant="secondary" fullWidth onClick={() => setShowAddModal(false)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                fullWidth
                onClick={handleAddLocation}
                disabled={!newLocation.name || !newLocation.address}
              >
                Save Location
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default SavedLocations;
