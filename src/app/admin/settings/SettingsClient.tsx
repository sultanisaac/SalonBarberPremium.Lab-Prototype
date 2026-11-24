// src/app/admin/settings/SettingsClient.tsx
"use client";

import { useState, useEffect } from "react";
import {
  Volume2,
  VolumeX,
  Play,
  Square,
  Upload,
  Trash2,
  Check,
  Lock,
  KeyRound,
  Sparkles,
  Building2,
  Phone,
  Mail,
  MapPin,
} from "lucide-react";
import {
  NOTIFICATION_PRESETS,
  getActiveSoundId,
  setActiveSoundId,
  isSoundMuted,
  setSoundMuted,
  previewSound,
  stopNotificationSound,
  subscribeAudioPlayback,
  getCustomSound,
  saveCustomSound,
  deleteCustomSound,
  type CustomSoundInfo,
} from "@/lib/notificationSound";
import { BRAND_CONFIG } from "@/config/brand";
import { toast } from "sonner";

export function SettingsClient() {
  const [activeSound, setActiveSound] = useState("chime");
  const [muted, setMuted] = useState(false);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [customSound, setCustomSound] = useState<CustomSoundInfo | null>(null);

  // PIN settings state
  const [currentPin, setCurrentPin] = useState("");
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");
  const [pinMessage, setPinMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    setActiveSound(getActiveSoundId());
    setMuted(isSoundMuted());
    setCustomSound(getCustomSound());

    const unsub = subscribeAudioPlayback((isPlaying, soundId) => {
      setPlayingId(isPlaying ? soundId || "audio" : null);
    });

    return () => unsub();
  }, []);

  const handleSelectSound = (id: string) => {
    setActiveSoundId(id);
    setActiveSound(id);
    previewSound(id);
    toast.success(`Chime set to: ${id}`);
  };

  const handleTogglePlay = (id: string) => {
    if (playingId === id) {
      stopNotificationSound();
    } else {
      previewSound(id);
    }
  };

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    setSoundMuted(next);
    if (next) {
      stopNotificationSound();
      toast.info("Notification audio muted");
    } else {
      toast.success("Notification audio enabled");
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("audio/")) {
      toast.error("Please select a valid audio file (.mp3, .wav, etc.)");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error("Audio file is too large (maximum 2MB recommended)");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (dataUrl) {
        saveCustomSound(file.name, dataUrl);
        setCustomSound({ name: file.name, dataUrl, uploadedAt: new Date().toISOString() });
        setActiveSoundId("custom");
        setActiveSound("custom");
        previewSound("custom", dataUrl);
        toast.success(`Uploaded and set custom chime: ${file.name}`);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDeleteCustomSound = () => {
    deleteCustomSound();
    setCustomSound(null);
    setActiveSound("chime");
    toast.info("Custom chime removed. Switched back to Gentle Salon Chime.");
  };

  const handleUpdatePin = (e: React.FormEvent) => {
    e.preventDefault();
    const storedPin = localStorage.getItem("app_custom_admin_pin") || BRAND_CONFIG.defaultAdminPin;

    if (currentPin !== storedPin) {
      setPinMessage({ type: "error", text: "Current PIN is incorrect." });
      return;
    }

    if (newPin.length < 4 || newPin.length > 8) {
      setPinMessage({ type: "error", text: "New PIN must be between 4 and 8 digits." });
      return;
    }

    if (newPin !== confirmPin) {
      setPinMessage({ type: "error", text: "New PIN and confirmation PIN do not match." });
      return;
    }

    localStorage.setItem("app_custom_admin_pin", newPin);
    setCurrentPin("");
    setNewPin("");
    setConfirmPin("");
    setPinMessage({ type: "success", text: "Admin security PIN updated successfully!" });
    toast.success("Admin PIN updated successfully!");
  };

  return (
    <div className="flex flex-col gap-8">
      {/* 1. Notification Audio Studio */}
      <section className="glass-card p-6 md:p-8 border border-white/10">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 pb-6 border-b border-white/10">
          <div>
            <h2 className="text-xl font-display text-gold flex items-center gap-2">
              <Volume2 className="w-5 h-5" />
              <span>Chime Audio Synthesizer</span>
            </h2>
            <p className="text-xs text-muted mt-1">
              Test and configure the real-time audio chimes played when new reservations arrive.
            </p>
          </div>

          <button
            onClick={handleToggleMute}
            className={`px-4 py-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
              muted
                ? "bg-red-500/10 text-red-400 border-red-500/30"
                : "bg-white/5 text-foreground hover:bg-white/10 border-white/10"
            }`}
          >
            {muted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4 text-gold" />}
            <span>{muted ? "Audio Muted (Disabled)" : "Audio Enabled"}</span>
          </button>
        </div>

        {/* Preset Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-6">
          {NOTIFICATION_PRESETS.map((preset) => {
            const isSelected = activeSound === preset.id;
            const isPlaying = playingId === preset.id;

            return (
              <div
                key={preset.id}
                onClick={() => handleSelectSound(preset.id)}
                className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? "bg-gold/10 border-gold/50 shadow-[0_0_15px_rgba(201,169,110,0.15)]"
                    : "bg-white/5 border-white/5 hover:border-white/20"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-semibold text-sm text-foreground flex items-center gap-2">
                      {preset.name}
                      {isSelected && (
                        <span className="text-[10px] bg-gold text-background font-bold px-1.5 py-0.5 rounded uppercase">
                          Active
                        </span>
                      )}
                    </span>
                    <span className="text-[11px] font-mono text-muted">{preset.toneInfo}</span>
                  </div>
                  <p className="text-xs text-muted">{preset.description}</p>
                </div>

                <div className="flex items-center justify-between mt-4 pt-3 border-t border-white/5">
                  <span className="text-[11px] text-muted">
                    {isSelected ? "Currently selected" : "Click card to select"}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleTogglePlay(preset.id);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
                      isPlaying
                        ? "bg-red-500 text-white animate-pulse"
                        : "bg-white/10 hover:bg-gold/20 text-foreground"
                    }`}
                  >
                    {isPlaying ? <Square className="w-3 h-3 fill-white" /> : <Play className="w-3 h-3 fill-foreground" />}
                    <span>{isPlaying ? "Stop" : "Preview"}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Custom Audio Upload */}
        <div className="p-5 rounded-xl bg-white/5 border border-white/10">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
            <div>
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                <Upload className="w-4 h-4 text-gold" />
                <span>Custom Chime Sound Upload</span>
              </h3>
              <p className="text-xs text-muted mt-0.5">
                Upload your salon&apos;s custom .mp3 or .wav audio (persisted in browser storage).
              </p>
            </div>

            <label className="px-4 py-2 bg-white/10 hover:bg-gold hover:text-background text-foreground text-xs font-semibold rounded-lg border border-white/10 transition-colors cursor-pointer flex items-center gap-2 self-start sm:self-auto">
              <Upload className="w-3.5 h-3.5" />
              <span>Choose Audio File</span>
              <input type="file" accept="audio/*" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>

          {customSound && (
            <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-foreground font-medium">{customSound.name}</span>
                {activeSound === "custom" && (
                  <span className="text-[9px] bg-gold text-background font-bold px-1.5 py-0.5 rounded uppercase">
                    Active
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleTogglePlay("custom")}
                  className="px-3 py-1 rounded bg-white/10 hover:bg-white/20 text-xs flex items-center gap-1"
                >
                  {playingId === "custom" ? <Square className="w-3 h-3 fill-white text-red-400" /> : <Play className="w-3 h-3" />}
                  <span>{playingId === "custom" ? "Stop" : "Test"}</span>
                </button>
                <button
                  onClick={() => handleSelectSound("custom")}
                  className="px-3 py-1 rounded bg-gold/15 hover:bg-gold/30 text-gold text-xs"
                >
                  Use as Active
                </button>
                <button
                  onClick={handleDeleteCustomSound}
                  className="p-1.5 text-muted hover:text-red-400 transition"
                  title="Remove custom audio"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 2. Admin Security PIN Settings */}
      <section className="glass-card p-6 md:p-8 border border-white/10">
        <div className="mb-6 pb-4 border-b border-white/10">
          <h2 className="text-xl font-display text-gold flex items-center gap-2">
            <Lock className="w-5 h-5" />
            <span>Admin Security Passcode</span>
          </h2>
          <p className="text-xs text-muted mt-1">
            Change the PIN code required to access the admin portal and appointments.
          </p>
        </div>

        <form onSubmit={handleUpdatePin} className="max-w-md flex flex-col gap-4">
          <div>
            <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
              Current PIN
            </label>
            <input
              type="password"
              maxLength={8}
              value={currentPin}
              onChange={(e) => setCurrentPin(e.target.value)}
              placeholder="••••"
              className="w-full bg-background/50 border border-white/10 rounded-lg px-4 py-2.5 text-foreground text-sm focus:outline-none focus:border-gold transition"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
                New PIN (4-8 digits)
              </label>
              <input
                type="password"
                maxLength={8}
                value={newPin}
                onChange={(e) => setNewPin(e.target.value)}
                placeholder="••••"
                className="w-full bg-background/50 border border-white/10 rounded-lg px-4 py-2.5 text-foreground text-sm focus:outline-none focus:border-gold transition"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-1.5">
                Confirm New PIN
              </label>
              <input
                type="password"
                maxLength={8}
                value={confirmPin}
                onChange={(e) => setConfirmPin(e.target.value)}
                placeholder="••••"
                className="w-full bg-background/50 border border-white/10 rounded-lg px-4 py-2.5 text-foreground text-sm focus:outline-none focus:border-gold transition"
                required
              />
            </div>
          </div>

          {pinMessage && (
            <p
              className={`text-xs font-medium ${
                pinMessage.type === "success" ? "text-green-400" : "text-red-400"
              }`}
            >
              {pinMessage.text}
            </p>
          )}

          <button
            type="submit"
            className="w-full py-3 bg-gold text-background rounded-lg font-medium text-sm hover:bg-gold/90 transition mt-2 cursor-pointer"
          >
            Update Security Passcode
          </button>
        </form>
      </section>

      {/* 3. Salon Brand & Location Parameters */}
      <section className="glass-card p-6 md:p-8 border border-white/10">
        <div className="mb-6 pb-4 border-b border-white/10">
          <h2 className="text-xl font-display text-gold flex items-center gap-2">
            <Building2 className="w-5 h-5" />
            <span>Brand & Salon Identity</span>
          </h2>
          <p className="text-xs text-muted mt-1">
            Current configuration loaded from <code className="text-gold font-mono">src/config/brand.ts</code>.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="p-4 rounded-xl bg-white/5 border border-white/5 flex items-start gap-3">
            <Building2 className="w-4 h-4 text-gold shrink-0 mt-0.5" />
            <div>
              <span className="text-xs font-mono text-muted uppercase block">Business Name</span>
              <span className="text-foreground font-medium">{BRAND_CONFIG.name}</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white/5 border border-white/5 flex items-start gap-3">
            <Phone className="w-4 h-4 text-gold shrink-0 mt-0.5" />
            <div>
              <span className="text-xs font-mono text-muted uppercase block">WhatsApp Direct</span>
              <span className="text-foreground font-medium">{BRAND_CONFIG.supportWhatsApp}</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white/5 border border-white/5 flex items-start gap-3">
            <Mail className="w-4 h-4 text-gold shrink-0 mt-0.5" />
            <div>
              <span className="text-xs font-mono text-muted uppercase block">Support Email</span>
              <span className="text-foreground font-medium">{BRAND_CONFIG.supportEmail}</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-white/5 border border-white/5 flex items-start gap-3">
            <MapPin className="w-4 h-4 text-gold shrink-0 mt-0.5" />
            <div>
              <span className="text-xs font-mono text-muted uppercase block">Salon Address</span>
              <span className="text-foreground font-medium">{BRAND_CONFIG.clinicAddress}</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

