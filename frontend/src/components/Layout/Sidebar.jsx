// src/components/Layout/Sidebar.jsx
import React from "react";
import { useNavigate } from "react-router-dom";
import Icon from "../Common/Icon";

const Sidebar = ({ menuOpen, setMenuOpen }) => {
  const navigate = useNavigate();

  const menuItems = [
    { label: "User Profile", icon: "user", path: "/profile" },
    { label: "Recent Routes", icon: "route", path: "/routes" },
    { label: "Saved Locations", icon: "bookmark", path: "/locations" },
    { label: "Settings", icon: "settings", path: "/settings" }, // <-- Added Settings
  ];

  return (
    <>
      {menuOpen && (
        <>
          {/* Overlay */}
          <div
            className="fixed inset-0 bg-black/70 z-40"
            onClick={() => setMenuOpen(false)}
          />

          {/* Sidebar */}
          <div className="fixed top-0 left-0 w-[300px] h-full bg-slate-900 z-50 animate-slideInLeft shadow-2xl flex flex-col">
            {/* Header */}
            <div className="p-6 flex justify-between border-b border-slate-800">
              <h2 className="text-xl text-emerald-400">OptiRoute AI</h2>
              <button onClick={() => setMenuOpen(false)}>
                <Icon name="close" size={24} />
              </button>
            </div>

            {/* Menu Items */}
            <nav className="flex-1 p-4 space-y-2">
              {menuItems.map((item) => (
                <button
                  key={item.path}
                  onClick={() => {
                    navigate(item.path);
                    setMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-slate-800 transition"
                >
                  <Icon name={item.icon} size={22} />
                  <span className="flex-1 text-left">{item.label}</span>
                  <Icon name="chevronRight" size={18} />
                </button>
              ))}

              <div className="h-px bg-slate-700 my-4" />

              <button
                onClick={() => {
                  localStorage.removeItem("authToken");
                  sessionStorage.clear();
                  navigate("/");
                  setMenuOpen(false);
                }}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-400 hover:bg-red-500/10 transition"
              >
                <Icon name="arrowLeft" size={22} />
                Logout
              </button>
            </nav>

            {/* Footer */}
            <div className="p-4 text-center text-xs text-slate-500">
              Version 1.0.0
            </div>
          </div>
        </>
      )}
    </>
  );
};

export default Sidebar;
