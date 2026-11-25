// src/components/AdminHeader.tsx
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Bell,
  Square,
  Volume2,
  VolumeX,
  Settings,
  Globe,
  Calendar,
  X,
  Clock,
  CheckCircle2,
} from "lucide-react";
import {
  isNotificationAudioPlaying,
  stopNotificationSound,
  subscribeAudioPlayback,
  isSoundMuted,
  setSoundMuted,
  playNotificationSound,
} from "@/lib/notificationSound";
import { BRAND_CONFIG } from "@/config/brand";
import { type Booking } from "@/actions/kv";

interface AdminHeaderProps {
  initialBookings?: Booking[];
}

export function AdminHeader({ initialBookings = [] }: AdminHeaderProps) {
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [bookings, setBookings] = useState<Booking[]>(initialBookings);
  const [lastCount, setLastCount] = useState<number>(initialBookings.length);
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(new Set());

  // Load dismissed notification IDs from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem("app_dismissed_notification_ids");
      if (stored) {
        setDismissedIds(new Set(JSON.parse(stored)));
      }
    } catch {
      // Ignore
    }
  }, []);

  // Active (non-dismissed) pending bookings
  const activePendingBookings = bookings.filter(
    (b) => b.status === "pending" && !dismissedIds.has(b.id)
  );

  const handleClearAllNotifications = (e: React.MouseEvent) => {
    e.stopPropagation();
    stopNotificationSound();
    const newDismissed = new Set(dismissedIds);
    bookings.forEach((b) => {
      if (b.status === "pending") newDismissed.add(b.id);
    });
    setDismissedIds(newDismissed);
    try {
      localStorage.setItem(
        "app_dismissed_notification_ids",
        JSON.stringify(Array.from(newDismissed))
      );
    } catch {
      // Ignore
    }
  };
  useEffect(() => {
    setMuted(isSoundMuted());
    const unsub = subscribeAudioPlayback((playing) => {
      setIsAudioPlaying(playing);
    });
    return () => unsub();
  }, []);

  // Poll for incoming bookings every 15s to trigger alert chimes
  useEffect(() => {
    const pollInterval = setInterval(async () => {
      try {
        const res = await fetch("/api/booking/action", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data)) {
            setBookings(data);
            const pendingList = data.filter((b: Booking) => b.status === "pending");
            if (pendingList.length > lastCount && lastCount > 0) {
              playNotificationSound();
            }
            setLastCount(pendingList.length);
          }
        }
      } catch {
        // Ignore polling errors
      }
    }, 15000);

    return () => clearInterval(pollInterval);
  }, [lastCount]);

  const pendingBookings = bookings.filter((b) => b.status === "pending");

  const handleBellClick = () => {
    const next = !showNotifications;
    setShowNotifications(next);
    if (next) {
      stopNotificationSound(); // Automatically silence ringing audio when opening notifications!
    }
  };

  const handleToggleMute = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    setSoundMuted(nextMuted);
    if (nextMuted) {
      stopNotificationSound();
    }
  };

  return (
    <header className="w-full bg-background/80 backdrop-blur-md border-b border-white/10 px-6 py-3.5 flex items-center justify-between sticky top-0 z-40">
      {/* Left: Branding & Status */}
      <div className="flex items-center gap-3">
        <Link href="/admin" className="font-display text-lg font-bold text-gold flex items-center gap-2">
          <span>{BRAND_CONFIG.shortName} Admin</span>
          <span className="text-[9px] uppercase font-mono tracking-wider bg-white/10 border border-white/20 text-white/70 px-2 py-0.5 rounded-full">
            Live
          </span>
        </Link>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3">
        {/* Pulsing Silence Pill when sound is ringing */}
        {isAudioPlaying && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              stopNotificationSound();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shadow-lg shadow-red-600/30 animate-pulse transition-all cursor-pointer"
            title="Silence ringing chime"
          >
            <Square className="w-3 h-3 fill-white" />
            <span>Stop Sound</span>
          </button>
        )}

        {/* Mute Audio Toggle */}
        <button
          onClick={handleToggleMute}
          className={`p-2 rounded-lg border transition-all ${
            muted
              ? "text-red-400 bg-red-500/10 border-red-500/20"
              : "text-muted hover:text-foreground bg-white/5 border-white/10 hover:border-white/20"
          }`}
          title={muted ? "Sound alerts muted (Click to unmute)" : "Sound alerts enabled"}
        >
          {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>

        {/* Notification Bell */}
        <div className="relative">
          <button
            onClick={handleBellClick}
            className="p-2 rounded-lg bg-white/5 border border-white/10 hover:border-gold/40 text-muted hover:text-gold transition-colors relative cursor-pointer"
            title="View recent reservations"
          >
            <Bell className="w-4 h-4" />
            {activePendingBookings.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-amber-500 text-background text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center animate-bounce shadow-md">
                {activePendingBookings.length}
              </span>
            )}
          </button>

          {/* Quick Notification Dropdown - Solid Dark Opaque Background */}
          {showNotifications && (
            <div className="absolute right-0 mt-3 w-84 bg-[#121214] border border-white/15 shadow-[0_20px_50px_rgba(0,0,0,0.95)] rounded-2xl p-4 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
                <div className="flex items-center gap-2">
                  <span className="font-display font-semibold text-gold text-sm">
                    Pending ({activePendingBookings.length})
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  {activePendingBookings.length > 0 && (
                    <button
                      onClick={handleClearAllNotifications}
                      className="text-[11px] text-muted hover:text-red-400 font-mono transition px-2 py-0.5 rounded bg-white/5 hover:bg-red-500/10 border border-white/10 cursor-pointer"
                      title="Clear notifications list"
                    >
                      Clear All
                    </button>
                  )}
                  <button
                    onClick={() => setShowNotifications(false)}
                    className="text-muted hover:text-foreground p-1 rounded-md hover:bg-white/10 transition cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="max-h-72 overflow-y-auto flex flex-col gap-2 pr-0.5">
                {activePendingBookings.length === 0 ? (
                  <div className="py-8 text-center flex flex-col items-center justify-center gap-1.5">
                    <CheckCircle2 className="w-6 h-6 text-muted/40" />
                    <p className="text-xs text-muted">All caught up! No pending notifications.</p>
                  </div>
                ) : (
                  activePendingBookings.map((b) => (
                    <Link
                      key={b.id}
                      href={`/admin/appointments?id=${b.id}`}
                      onClick={() => setShowNotifications(false)}
                      className="p-3 rounded-xl bg-[#1a1a1e] hover:bg-[#222227] border border-white/10 hover:border-gold/40 transition flex flex-col gap-1 text-xs"
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-semibold text-foreground text-sm">{b.name}</span>
                        <span className="text-amber-400 font-mono text-[10px] uppercase bg-amber-400/10 px-1.5 py-0.5 rounded border border-amber-400/20">
                          Pending
                        </span>
                      </div>
                      <span className="text-muted truncate">{b.service || b.treatment}</span>
                      <div className="flex items-center gap-2 text-muted/70 text-[10px] mt-1 font-mono">
                        <Clock className="w-3 h-3 text-gold/70" />
                        <span>
                          {b.date} at {b.time} WIB
                        </span>
                      </div>
                    </Link>
                  ))
                )}
              </div>

              <div className="border-t border-white/10 pt-2.5 mt-3 text-center">
                <Link
                  href="/admin/appointments"
                  onClick={() => setShowNotifications(false)}
                  className="text-xs text-gold hover:underline font-medium inline-block py-1"
                >
                  View All Appointments →
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Link to Admin Settings */}
        <Link
          href="/admin/settings"
          className="p-2 rounded-lg bg-white/5 border border-white/10 hover:border-gold/40 text-muted hover:text-gold transition-colors"
          title="Notification Chimes & System Settings"
        >
          <Settings className="w-4 h-4" />
        </Link>

        {/* Live Website Pill */}
        <Link
          href="/"
          target="_blank"
          className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-muted hover:text-foreground border border-white/10 text-xs transition"
          title="Open live customer website"
        >
          <Globe className="w-3.5 h-3.5" />
          <span>Website</span>
        </Link>
      </div>
    </header>
  );
}

export default AdminHeader;

