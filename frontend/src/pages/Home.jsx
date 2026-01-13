// src/pages/Home.jsx
import React from "react";
import { useNavigate } from "react-router-dom";
import Button from "../components/Common/Button";
import Icon from "../components/Common/Icon";

function Home() {
  const navigate = useNavigate();

  return (
    <div className="relative w-full h-screen flex items-center justify-center bg-gradient-to-b from-slate-950 to-slate-900">
      <div className="w-full max-w-md px-8 flex flex-col items-center gap-12">
        {/* Logo & Branding */}
        <div className="flex flex-col items-center gap-6 text-center animate-fadeIn">
        <div className="w-32 h-32 rounded-full border-4 border-emerald-500 bg-emerald-500/10 flex items-center justify-center shadow-[0_0_40px_rgba(16,185,129,0.35)]">
          <Icon
            name="navigation"
            size={64}
            className="animate-spin-slow"
          />
        </div>


          <h1 className="text-4xl font-bold tracking-tight text-white">
            OptiRoute AI
          </h1>

          <p className="text-lg text-slate-400">
            Smart Navigation, Optimized Routes
          </p>
        </div>

        {/* Call to Action */}
        <div className="w-full flex flex-col gap-6 animate-slideInUp">
          <p className="text-center text-slate-400">
            Get Started
          </p>

          <div className="flex flex-col gap-4 w-full">
            <Button
              variant="primary"
              size="lg"
              fullWidth
              onClick={() => navigate("/dashboard")}
            >
              Sign In
            </Button>

            <Button
              variant="secondary"
              size="lg"
              fullWidth
              onClick={() => navigate("/dashboard")}
            >
              Continue as Guest
            </Button>
          </div>

          <button
            onClick={() => navigate("/settings")}
            className="self-center px-4 py-2 text-emerald-400 font-medium hover:text-emerald-300 transition hover:-translate-y-0.5"
          >
            View Credits
          </button>
        </div>
      </div>

      {/* Help Button */}
      <button
        title="Help"
        className="fixed bottom-6 right-6 w-12 h-12 rounded-full bg-slate-900 border border-slate-700 flex items-center justify-center shadow-md hover:-translate-y-1 hover:shadow-xl transition"
      >
        <Icon name="help" size={24} />
      </button>
    </div>
  );
}

export default Home;
