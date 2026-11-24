// src/components/PinProtection.tsx
"use client";

import { useState, useEffect } from "react";
import { Lock, Delete, ArrowRight } from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";

export function PinProtection({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (
      sessionStorage.getItem("admin_authenticated") === "true" ||
      localStorage.getItem("admin_auth") === "true"
    ) {
      setIsAuthenticated(true);
    }
    setLoading(false);
  }, []);

  const handleDigit = (digit: string) => {
    if (pin.length < 8) {
      const next = pin + digit;
      setPin(next);
      setError(false);
    }
  };

  const handleBackspace = () => {
    setPin((prev) => prev.slice(0, -1));
    setError(false);
  };

  const handleVerify = () => {
    const customPin = localStorage.getItem("app_custom_admin_pin");
    const validPin = customPin || BRAND_CONFIG.defaultAdminPin;

    if (pin === validPin) {
      sessionStorage.setItem("admin_authenticated", "true");
      localStorage.setItem("admin_auth", "true");
      setIsAuthenticated(true);
      setError(false);
    } else {
      setError(true);
      setPin("");
    }
  };

  if (loading) return null;
  if (isAuthenticated) return <>{children}</>;

  return (
    <div className="fixed inset-0 bg-background/90 backdrop-blur-md z-[100] flex items-center justify-center p-4">
      <div className="glass-card max-w-sm w-full p-8 text-center border border-white/10 shadow-2xl relative">
        <div className="w-14 h-14 rounded-full bg-gold/10 border border-gold/30 flex items-center justify-center mx-auto mb-4 text-gold">
          <Lock className="w-6 h-6" />
        </div>

        <h2 className="font-display text-2xl text-gold font-bold">Admin Portal Passcode</h2>
        <p className="text-xs text-muted mt-1 mb-6">
          Enter your security PIN to access {BRAND_CONFIG.name} management
        </p>

        {/* PIN Dots (6 slots) */}
        <div className="flex justify-center gap-3 mb-6">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className={`w-3.5 h-3.5 rounded-full border transition-all duration-200 ${
                i < pin.length
                  ? "bg-gold border-gold scale-110 shadow-[0_0_10px_rgba(201,169,110,0.5)]"
                  : "border-white/20 bg-white/5"
              }`}
            />
          ))}
        </div>

        {error && (
          <p className="text-xs text-red-400 font-semibold mb-4 animate-shake">
            Incorrect security PIN. Please try again.
          </p>
        )}

        {/* Numpad */}
        <div className="grid grid-cols-3 gap-2.5 mb-6">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "DEL"].map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                if (key === "C") {
                  setPin("");
                  setError(false);
                } else if (key === "DEL") {
                  handleBackspace();
                } else {
                  handleDigit(key);
                }
              }}
              className="py-3.5 rounded-xl bg-white/5 hover:bg-gold/15 active:scale-95 text-foreground font-mono text-lg font-bold border border-white/5 hover:border-gold/30 transition-all flex items-center justify-center"
            >
              {key === "DEL" ? <Delete className="w-5 h-5 text-muted" /> : key}
            </button>
          ))}
        </div>

        <button
          onClick={handleVerify}
          disabled={pin.length === 0}
          className="w-full py-3.5 bg-gold text-background rounded-xl font-medium tracking-wide hover:bg-gold/90 active:scale-98 transition disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          <span>Unlock Admin Panel</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export default PinProtection;
