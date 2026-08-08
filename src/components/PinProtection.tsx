"use client";
import { useState, useEffect } from "react";

export function PinProtection({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);

  useEffect(() => {
    if (localStorage.getItem("admin_auth") === "true") {
      setIsAuthenticated(true);
    }
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Default PIN 271302 for prototype if env var not set
    const correctPin = process.env.NEXT_PUBLIC_ADMIN_PIN || "271302";
    if (pin === correctPin) {
      localStorage.setItem("admin_auth", "true");
      setIsAuthenticated(true);
      setError(false);
    } else {
      setError(true);
      setPin("");
    }
  };

  if (isAuthenticated) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-6">
      <form onSubmit={handleSubmit} className="glass-card p-8 md:p-12 max-w-md w-full text-center">
        <h1 className="font-display text-3xl text-gold mb-2">Admin Access</h1>
        <p className="text-muted mb-8">Enter your PIN to continue</p>
        
        <input 
          type="password"
          value={pin}
          onChange={(e) => setPin(e.target.value)}
          className="w-full bg-background/50 border border-white/10 text-center text-2xl tracking-widest px-4 py-4 text-foreground focus:outline-none focus:border-gold transition-colors mb-4"
          placeholder="••••"
          maxLength={8}
          autoFocus
        />
        
        {error && <p className="text-red-400 text-sm mb-4">Incorrect PIN</p>}
        
        <button type="submit" className="w-full py-4 bg-gold text-background font-medium hover:bg-gold/90 transition-colors">
          Enter
        </button>
      </form>
    </div>
  );
}
