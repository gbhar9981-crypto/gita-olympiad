import React, { useEffect, useRef, useState } from "react";
import { Sparkles, ShieldCheck, MoreVertical, FileText } from "lucide-react";
import RegistrationForm from "./components/RegistrationForm";
import AdminDashboard from "./components/AdminDashboard";

export default function App() {
  const [config, setConfig] = useState(null);
  const [view, setView] = useState("form");
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  const loadConfig = async () => {
    const res = await fetch("/api/form-config");
    const data = await res.json();
    setConfig(data);
  };

  useEffect(() => {
    loadConfig();
  }, []);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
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

  const selectView = (nextView) => {
    setView(nextView);
    setMenuOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <nav className="bg-[#0b1f33]/95 backdrop-blur-md border-b border-amber-500/30 sticky top-0 z-40 shadow-lg">
        <div className="max-w-6xl mx-auto px-4 h-[72px] flex items-center justify-between gap-3">
          <button
            onClick={() => selectView("form")}
            className="flex items-center gap-3 text-left group min-w-0"
          >
            <div className="w-11 h-11 shrink-0 rounded-full gold-shimmer p-[2px] shadow-md overflow-hidden">
              <img
                src="/krishna-logo.gif"
                alt="Lord Krishna animated emblem"
                className="w-full h-full rounded-full object-cover bg-[#0b1f33]"
              />
            </div>
            <div className="flex flex-col justify-center min-w-0">
              <span className="font-royal font-bold text-amber-300 text-lg sm:text-2xl tracking-wide leading-tight whitespace-nowrap truncate">
                Gita Olympiad
              </span>
              <span className="text-[9px] sm:text-[11px] text-amber-100/75 tracking-[0.08em] sm:tracking-[0.14em] uppercase leading-tight whitespace-nowrap mt-0.5">
                Wisdom of Kurukshetra
              </span>
            </div>
          </button>

          {/* Three-dot menu on all screens (clean, zero overlap) */}
          <div className="relative shrink-0" ref={menuRef}>
            <button
              type="button"
              aria-label="Open navigation menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
              className="w-10 h-10 rounded-full border border-amber-400/40 text-amber-200 hover:bg-amber-400/10 flex items-center justify-center transition"
            >
              <MoreVertical className="w-5 h-5" />
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2 w-48 rounded-2xl bg-[#0b1f33] border border-amber-400/40 shadow-2xl py-1.5 z-50">
                <button
                  type="button"
                  onClick={() => selectView("form")}
                  className={`w-full px-4 py-2.5 text-left text-sm font-semibold flex items-center gap-2.5 transition ${
                    view === "form"
                      ? "bg-amber-400 text-[#0b1f33]"
                      : "text-amber-100 hover:bg-white/10"
                  }`}
                >
                  <FileText className="w-4 h-4" />
                  Register
                </button>
                <button
                  type="button"
                  onClick={() => selectView("admin")}
                  className={`w-full px-4 py-2.5 text-left text-sm font-semibold flex items-center gap-2.5 transition ${
                    view === "admin"
                      ? "bg-white text-[#0b1f33]"
                      : "text-amber-200 hover:bg-white/10"
                  }`}
                >
                  <ShieldCheck className="w-4 h-4" />
                  Admin
                </button>
              </div>
            )}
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