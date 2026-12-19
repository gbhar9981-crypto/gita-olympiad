import React, { useEffect, useState } from "react";
import { Sparkles, ShieldCheck } from "lucide-react";
import RegistrationForm from "./components/RegistrationForm";
import AdminDashboard from "./components/AdminDashboard";

export default function App() {
  const [config, setConfig] = useState(null);
  const [view, setView] = useState("form");

  const loadConfig = async () => {
    const res = await fetch("/api/form-config");
    const data = await res.json();
    setConfig(data);
  };

  useEffect(() => {
    loadConfig();
  }, []);

  if (!config) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#0f2942] text-amber-300 gap-3">
        <Sparkles className="w-8 h-8 animate-pulse" />
        <p className="font-royal tracking-widest text-sm uppercase">
          Loading Gita Olympiad Portal...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Royal Peacock-Blue Header */}
      <nav className="bg-[#0b1f33]/95 backdrop-blur-md border-b border-amber-500/30 sticky top-0 z-40 shadow-lg">
        <div className="max-w-6xl mx-auto px-4 h-[72px] flex items-center justify-between gap-3">
          <button
            onClick={() => setView("form")}
            className="flex items-center gap-3 text-left group min-w-0"
          >
            <div className="w-11 h-11 shrink-0 rounded-full gold-shimmer p-[2px] shadow-md overflow-hidden">
              <img
                src="/Krishna.jpeg"
                alt="Lord Krishna animated emblem"
                className="w-full h-full rounded-full object-cover bg-[#0b1f33]"
              />
            </div>
            <div className="flex flex-col justify-center min-w-0">
              <span className="font-royal font-bold text-amber-300 text-lg sm:text-2xl tracking-wide leading-tight whitespace-nowrap">
                Gita Olympiad
              </span>
              <span className="text-[9px] sm:text-[11px] text-amber-100/75 tracking-[0.08em] sm:tracking-[0.14em] uppercase leading-tight whitespace-nowrap mt-0.5">
                Wisdom of Kurukshetra
              </span>
            </div>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setView("form")}
              className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition ${
                view === "form"
                  ? "bg-amber-400 text-[#0b1f33] shadow-sm"
                  : "text-amber-100 hover:bg-white/10"
              }`}
            >
              Register
            </button>
            <button
              onClick={() => setView("admin")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition border ${
                view === "admin"
                  ? "bg-white text-[#0b1f33] border-white"
                  : "text-amber-200 border-amber-400/40 hover:bg-amber-400/10"
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Admin
            </button>
          </div>
        </div>
      </nav>

      <main className="flex-1 px-3 sm:px-6 py-6 sm:py-10">
        {view === "form" ? (
          <RegistrationForm config={config} />
        ) : (
          <AdminDashboard config={config} onConfigUpdated={loadConfig} />
        )}
      </main>

      {/* Subtle Spiritual Footer */}
      <footer className="bg-[#0b1f33] text-amber-100/70 border-t border-amber-500/20 py-5 text-center px-4">
        <p className="font-sanskrit text-amber-300 text-sm mb-1">
          यदा यदा हि धर्मस्य ग्लानिर्भवति भारत ।
        </p>
        <p className="text-xs tracking-wide">
          © 2026 Gita Olympiad Portal • May the eternal wisdom guide your path
        </p>
      </footer>
    </div>
  );
}