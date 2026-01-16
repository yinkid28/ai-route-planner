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
    { id: 4, name: "Parents House", address: "Surulere, Lagos", category: "home", icon: "home" },
    { id: 5, name: "Supermarket", address: "Ikoyi, Lagos", category: "other", icon: "shopping-cart" },
    { id: 6, name: "Bank", address: "Marina, Lagos", category: "work", icon: "dollar-sign" }
  ]);

  const handleAddLocation = () => {
    const newLoc = {
      id: Date.now(),
      ...newLocation,
      icon: newLocation.category === "home" ? "home" : newLocation.category === "work" ? "briefcase" : "map-pin"
    };
    setLocations([...locations, newLoc]);
    setShowAddModal(false);
    setNewLocation({ name: "", address: "", category: "home" });
  };

  const handleDelete = (id) => setLocations(locations.filter(loc => loc.id !== id));
  const handleUseLocation = (location) => { console.log("Using location:", location); navigate("/dashboard"); };

  const getCategoryColor = (category) => {
    switch(category) {
      case "home": return "text-emerald-400 bg-emerald-500/10 border-emerald-500";
      case "work": return "text-blue-400 bg-blue-500/10 border-blue-500";
      default: return "text-amber-400 bg-amber-500/10 border-amber-500";
    }
  };

  const getCategoryIcon = (category) => {
    switch(category) {
      case "home": return "home";
      case "work": return "briefcase";
      default: return "map-pin";
    }
  };

  return (
    <div className="fixed inset-0 flex flex-col bg-slate-900 text-white overflow-hidden">
      {/* Header - Consistent with other pages */}
      <div className="flex-shrink-0 bg-slate-900 border-b border-slate-800 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <button
            onClick={() => navigate("/dashboard")}
            className="flex items-center justify-center p-2 rounded-md transition-all hover:bg-slate-800 hover:-translate-x-0.5"
            aria-label="Go back"
          >
            <Icon name="chevronLeft" size={24} />
          </button>
          <h1 className="font-semibold text-lg sm:text-xl tracking-tight">Saved Locations</h1>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center justify-center p-2 rounded-md transition-all bg-emerald-500 hover:bg-emerald-600 hover:scale-105 shadow-lg shadow-emerald-500/25"
            aria-label="Add new location"
          >
            <Icon name="plus" size={20} />
          </button>
        </div>
      </div>

      {/* Content - Wider container with better grid */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {locations.length > 0 ? (
            <>
              {/* Summary Stats */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
                <div className="flex items-center gap-4 p-4 sm:p-5 bg-slate-800 border border-slate-700 rounded-xl hover:border-slate-600 transition">
                  <div className="p-3 bg-emerald-500/10 rounded-lg">
                    <Icon name="bookmark" size={24} className="text-emerald-400" />
                  </div>
                  <div>
                    <div className="text-xl sm:text-2xl font-bold">{locations.length}</div>
                    <div className="text-xs sm:text-sm text-slate-400">Saved Locations</div>
                  </div>
                </div>
                
                <div className="flex items-center gap-4 p-4 sm:p-5 bg-slate-800 border border-slate-700 rounded-xl hover:border-slate-600 transition">
                  <div className="p-3 bg-blue-500/10 rounded-lg">
                    <Icon name="home" size={24} className="text-blue-400" />
                  </div>
                  <div>
                    <div className="text-xl sm:text-2xl font-bold">
                      {locations.filter(loc => loc.category === "home").length}
                    </div>
                    <div className="text-xs sm:text-sm text-slate-400">Home Addresses</div>
                  </div>
                </div>
                
                <div className="flex items-center gap-4 p-4 sm:p-5 bg-slate-800 border border-slate-700 rounded-xl hover:border-slate-600 transition">
                  <div className="p-3 bg-amber-500/10 rounded-lg">
                    <Icon name="briefcase" size={24} className="text-amber-400" />
                  </div>
                  <div>
                    <div className="text-xl sm:text-2xl font-bold">
                      {locations.filter(loc => loc.category === "work").length}
                    </div>
                    <div className="text-xs sm:text-sm text-slate-400">Work Places</div>
                  </div>
                </div>
              </div>

              {/* Locations Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                {locations.map((loc) => (
                  <div
                    key={loc.id}
                    className="bg-slate-800 border border-slate-700 rounded-xl p-5 sm:p-6 flex flex-col gap-4 hover:border-emerald-500 hover:-translate-y-1 hover:shadow-xl transition-all"
                  >
                    {/* Icon and Category */}
                    <div className="flex justify-between items-start gap-3">
                      <div className={`p-3 rounded-lg ${getCategoryColor(loc.category).split(' ')[1]}`}>
                        <Icon name={getCategoryIcon(loc.category)} size={28} className={getCategoryColor(loc.category).split(' ')[0]} />
                      </div>
                      <span className={`text-xs font-medium px-3 py-1 rounded-full border ${getCategoryColor(loc.category)} capitalize`}>
                        {loc.category}
                      </span>
                    </div>

                    {/* Location Details */}
                    <div className="flex-1 flex flex-col gap-2">
                      <h3 className="font-semibold text-lg text-white">{loc.name}</h3>
                      <div className="flex items-start gap-2 text-sm text-slate-400">
                        <Icon name="location" size={16} className="flex-shrink-0 mt-0.5" />
                        <span className="line-clamp-2">{loc.address}</span>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap gap-2 sm:gap-3 pt-4 border-t border-slate-700">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleUseLocation(loc)}
                        className="flex-1 min-w-[120px]"
                      >
                        Use Location
                      </Button>
                      <button
                        className="w-10 h-10 rounded-lg border border-slate-600 text-slate-400 flex items-center justify-center transition hover:border-red-500 hover:text-red-400 hover:bg-red-500/10"
                        onClick={() => handleDelete(loc.id)}
                        aria-label={`Delete ${loc.name}`}
                      >
                        <Icon name="trash" size={18} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            // Empty State - Fixed syntax
            <div className="flex flex-col items-center gap-6 sm:gap-8 py-12 sm:py-16 text-center">
              <Icon name="bookmark" size={64} className="sm:w-20 sm:h-20 text-slate-600" />
              <div className="flex flex-col gap-2">
                <h3 className="text-white text-lg sm:text-xl font-semibold">No Saved Locations</h3>
                <p className="text-sm sm:text-base text-slate-400 max-w-md">
                  Save your frequently visited places for quick access when planning routes
                </p>
              </div>
              <Button
                variant="primary"
                onClick={() => setShowAddModal(true)}
                className="mt-4"
                icon={<Icon name="plus" size={20} />}
              >
                Add Your First Location
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Add Location Modal - Improved responsive design */}
      {showAddModal && (
        <Modal onClose={() => setShowAddModal(false)}>
          <div className="flex flex-col gap-5 sm:gap-6 p-5 sm:p-6">
            <div className="flex items-center gap-3">
              <Icon name="plusCircle" size={24} className="text-emerald-400" />
              <h2 className="text-xl font-semibold">Add New Location</h2>
            </div>
            
            <div className="flex flex-col gap-4">
              <Input
                label="Location Name"
                placeholder="e.g., Home, Office, Gym"
                value={newLocation.name}
                onChange={(e) => setNewLocation({ ...newLocation, name: e.target.value })}
                fullWidth
                icon={<Icon name="tag" size={20} />}
                className="text-sm sm:text-base"
              />
              
              <Input
                label="Address"
                placeholder="Enter full address"
                value={newLocation.address}
                onChange={(e) => setNewLocation({ ...newLocation, address: e.target.value })}
                fullWidth
                icon={<Icon name="location" size={20} />}
                className="text-sm sm:text-base"
              />
              
              <div className="flex flex-col gap-3">
                <label className="font-medium text-sm sm:text-base">Category</label>
                <div className="grid grid-cols-3 gap-2 sm:gap-3">
                  {[
                    { id: "home", label: "Home", icon: "home" },
                    { id: "work", label: "Work", icon: "briefcase" },
                    { id: "other", label: "Other", icon: "map-pin" }
                  ].map((cat) => (
                    <button
                      key={cat.id}
                      className={`flex flex-col items-center gap-2 p-3 sm:p-4 rounded-xl border-2 transition-all ${
                        newLocation.category === cat.id
                          ? "border-emerald-500 bg-slate-800 text-emerald-400"
                          : "border-slate-600 text-slate-300 hover:border-slate-500"
                      }`}
                      onClick={() => setNewLocation({ ...newLocation, category: cat.id })}
                    >
                      <Icon name={cat.icon} size={24} />
                      <span className="text-sm font-medium capitalize">{cat.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-slate-700">
              <Button
                variant="outline"
                size="lg"
                fullWidth
                onClick={() => setShowAddModal(false)}
                className="py-3"
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="lg"
                fullWidth
                onClick={handleAddLocation}
                disabled={!newLocation.name || !newLocation.address}
                className="py-3 shadow-lg shadow-emerald-500/20"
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