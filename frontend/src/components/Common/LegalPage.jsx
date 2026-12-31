// src/components/Common/LegalPage.jsx
// Shared layout for static legal pages (Terms, Privacy).
import React from "react";
import { useNavigate } from "react-router-dom";
import Button from "./Button";

function LegalPage({ title, lastUpdated, children }) {
  const navigate = useNavigate();
  return (
    <div className="fixed inset-0 bg-gradient-to-b from-slate-950 to-slate-900 overflow-y-auto">
      <div className="min-h-full flex justify-center p-4">
        <div className="w-full max-w-2xl mx-auto py-10">
          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-1">{title}</h1>
          {lastUpdated && (
            <p className="text-xs text-slate-500 mb-6">Last updated: {lastUpdated}</p>
          )}
          <div className="flex flex-col gap-4 text-sm text-slate-300 leading-relaxed">
            {children}
          </div>
          <div className="mt-8 max-w-xs">
            <Button variant="secondary" size="md" fullWidth onClick={() => navigate(-1)}>
              Go Back
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LegalPage;
