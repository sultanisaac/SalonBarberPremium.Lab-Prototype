// src/components/DayScheduleModal.tsx
"use client";

import { useState, useEffect, useMemo } from "react";
import {
  X,
  Calendar as CalendarIcon,
  Clock,
  Ban,
  CheckCircle2,
  RotateCcw,
  Save,
  Loader2,
  Sparkles,
  FileText,
  Trash2,
  UserX,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { format, parseISO, addDays } from "date-fns";
import { TIME_SLOTS, AVAILABLE_BARBERS } from "@/data/servicesData";
import {
  isSlotClosedByOverride,
  type DayScheduleOverride,
  type BarberDaySchedule,
} from "@/actions/kv";
import {
  saveScheduleOverrideAction,
  removeScheduleOverrideAction,
} from "@/actions/booking";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface DayScheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialDate?: string;
  overrides: Record<string, DayScheduleOverride>;
  onOverridesChange: (nextOverrides: Record<string, DayScheduleOverride>) => void;
}

type ScheduleMode = "regular" | "short" | "closed";

export function DayScheduleModal({
  isOpen,
  onClose,
  initialDate,
  overrides,
  onOverridesChange,
}: DayScheduleModalProps) {
  const todayStr = useMemo(() => format(new Date(), "yyyy-MM-dd"), []);
  const tomorrowStr = useMemo(
    () => format(addDays(new Date(), 1), "yyyy-MM-dd"),
    []
  );

  const [selectedDate, setSelectedDate] = useState<string>(
    initialDate || todayStr
  );
  const [mode, setMode] = useState<ScheduleMode>("regular");
  const [openTime, setOpenTime] = useState<string>("09:00");
  const [closeTime, setCloseTime] = useState<string>("21:00");
  const [closedSlots, setClosedSlots] = useState<string[]>([]);
  const [offBarbers, setOffBarbers] = useState<string[]>([]);
  const [barberSchedules, setBarberSchedules] = useState<
    Record<string, BarberDaySchedule>
  >({});
  const [note, setNote] = useState<string>("");
  const [isSaving, setIsSaving] = useState<boolean>(false);

  const namedBarbers = useMemo(
    () => AVAILABLE_BARBERS.filter((b) => b !== "Any Specialist"),
    []
  );

  // Sync when modal opens with a specific date
  useEffect(() => {
    if (isOpen && initialDate) {
      setSelectedDate(initialDate);
    }
  }, [isOpen, initialDate]);

  // Load existing override whenever selectedDate or overrides change
  useEffect(() => {
    const existing = overrides[selectedDate];
    if (!existing) {
      setMode("regular");
      setOpenTime("09:00");
      setCloseTime("21:00");
      setClosedSlots([]);
      setOffBarbers([]);
      setBarberSchedules({});
      setNote("");
    } else if (existing.isClosed) {
      setMode("closed");
      setOpenTime(existing.openTime || "09:00");
      setCloseTime(existing.closeTime || "21:00");
      setClosedSlots(existing.closedSlots || []);
      setOffBarbers(existing.offBarbers || []);
      setBarberSchedules(existing.barberSchedules || {});
      setNote(existing.note || "");
    } else {
      const hasCustomHours =
        (existing.openTime && existing.openTime !== "09:00") ||
        (existing.closeTime && existing.closeTime !== "21:00") ||
        (Array.isArray(existing.closedSlots) && existing.closedSlots.length > 0);
      setMode(hasCustomHours ? "short" : "regular");
      setOpenTime(existing.openTime || "09:00");
      setCloseTime(existing.closeTime || "21:00");
      setClosedSlots(existing.closedSlots || []);
      setOffBarbers(existing.offBarbers || []);
      setBarberSchedules(existing.barberSchedules || {});
      setNote(existing.note || "");
    }
  }, [selectedDate, overrides]);

  const hasCustomBarberSchedules = useMemo(() => {
    return Object.values(barberSchedules).some(
      (bs) => bs.isOff || bs.openTime || bs.closeTime
    );
  }, [barberSchedules]);

  // Preview of current draft override
  const draftOverride: DayScheduleOverride | null = useMemo(() => {
    if (
      mode === "regular" &&
      offBarbers.length === 0 &&
      !hasCustomBarberSchedules &&
      !note.trim()
    )
      return null;
    return {
      date: selectedDate,
      isClosed: mode === "closed",
      openTime: mode === "regular" ? "09:00" : openTime,
      closeTime: mode === "regular" ? "21:00" : closeTime,
      closedSlots: mode === "regular" ? [] : closedSlots,
      offBarbers,
      barberSchedules,
      note,
    };
  }, [
    mode,
    selectedDate,
    openTime,
    closeTime,
    closedSlots,
    offBarbers,
    barberSchedules,
    hasCustomBarberSchedules,
    note,
  ]);

  const openSlotsCount = useMemo(() => {
    if (mode === "regular") return TIME_SLOTS.length;
    if (mode === "closed") return 0;
    return TIME_SLOTS.filter(
      (slot) => !isSlotClosedByOverride(slot, draftOverride)
    ).length;
  }, [mode, draftOverride]);

  const toggleExtraClosedSlot = (slot: string) => {
    setClosedSlots((prev) =>
      prev.includes(slot) ? prev.filter((s) => s !== slot) : [...prev, slot]
    );
  };

  const toggleOffBarber = (barberName: string) => {
    setOffBarbers((prev) =>
      prev.includes(barberName)
        ? prev.filter((b) => b !== barberName)
        : [...prev, barberName]
    );
  };

  const updateBarberCustomHours = (
    barberName: string,
    patch: Partial<BarberDaySchedule> | null
  ) => {
    setBarberSchedules((prev) => {
      const next = { ...prev };
      if (!patch) {
        delete next[barberName];
      } else {
        next[barberName] = { ...(next[barberName] || {}), ...patch };
      }
      return next;
    });
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // If mode is regular and no barbers are off/custom and no note, remove any existing override
      if (
        mode === "regular" &&
        offBarbers.length === 0 &&
        !hasCustomBarberSchedules &&
        !note.trim()
      ) {
        if (overrides[selectedDate]) {
          const res = await removeScheduleOverrideAction(selectedDate);
          if (!res.success) {
            toast.error(res.error || "Failed to reset schedule");
            setIsSaving(false);
            return;
          }
          const next = { ...overrides };
          delete next[selectedDate];
          onOverridesChange(next);
        }
        toast.success(`Restored regular hours & full team for ${selectedDate}`);
        setIsSaving(false);
        onClose();
        return;
      }

      // Validate short hours openTime <= closeTime
      if (mode === "short") {
        const openH = parseInt(openTime.split(":")[0], 10);
        const closeH = parseInt(closeTime.split(":")[0], 10);
        if (openH > closeH) {
          toast.error("Opening time must be earlier than or equal to closing time.");
          setIsSaving(false);
          return;
        }
      }

      const payload: DayScheduleOverride = {
        date: selectedDate,
        isClosed: mode === "closed" || (mode === "short" && openSlotsCount === 0),
        openTime: mode === "short" ? openTime : "09:00",
        closeTime: mode === "short" ? closeTime : "21:00",
        closedSlots: mode === "short" ? closedSlots : [],
        offBarbers: mode === "closed" ? [] : offBarbers,
        barberSchedules: mode === "closed" ? {} : barberSchedules,
        note: note.trim(),
      };

      const res = await saveScheduleOverrideAction(payload);
      if (!res.success) {
        toast.error(res.error || "Failed to save schedule settings");
        setIsSaving(false);
        return;
      }

      const next = { ...overrides, [selectedDate]: payload };
      onOverridesChange(next);

      toast.success(
        payload.isClosed
          ? `Marked ${selectedDate} as CLOSED all day`
          : `Saved custom hours (${payload.openTime} – ${payload.closeTime} WIB) for ${selectedDate}`
      );
      setIsSaving(false);
      onClose();
    } catch {
      toast.error("Failed to save schedule settings");
      setIsSaving(false);
    }
  };

  const handleQuickDeleteOverride = async (dateKey: string) => {
    setIsSaving(true);
    try {
      const res = await removeScheduleOverrideAction(dateKey);
      if (res.success) {
        const next = { ...overrides };
        delete next[dateKey];
        onOverridesChange(next);
        toast.success(`Restored regular hours for ${dateKey}`);
      } else {
        toast.error(res.error || "Failed to remove override");
      }
    } finally {
      setIsSaving(false);
    }
  };

  const sortedActiveOverrides = useMemo(() => {
    return Object.values(overrides).sort((a, b) =>
      a.date.localeCompare(b.date)
    );
  }, [overrides]);

  const formattedSelectedDate = useMemo(() => {
    try {
      const parsed = parseISO(selectedDate);
      if (!isNaN(parsed.getTime())) {
        return format(parsed, "EEEE, MMMM d, yyyy");
      }
    } catch {}
    return selectedDate;
  }, [selectedDate]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.2 }}
          onClick={(e) => e.stopPropagation()}
          className="w-full max-w-2xl rounded-2xl bg-[#121214] border border-gold/25 shadow-[0_25px_70px_rgba(0,0,0,0.95)] overflow-hidden flex flex-col max-h-[90vh]"
        >
          {/* Modal Header */}
          <div className="px-6 py-4 border-b border-white/10 bg-white/[0.03] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gold/15 border border-gold/30 flex items-center justify-center text-gold">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-gold tracking-wide">
                  Store Hours & Closed Days
                </h2>
                <p className="text-xs text-muted">
                  Set full-day closures or short operating hours synced live with /book
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-muted hover:text-foreground transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Modal Body */}
          <div className="p-6 overflow-y-auto custom-scrollbar space-y-5">
            {/* 1. Target Date Picker */}
            <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <label className="text-[11px] font-mono uppercase tracking-wider text-muted flex items-center gap-1.5 mb-1">
                  <CalendarIcon className="w-3.5 h-3.5 text-gold" />
                  <span>Target Date</span>
                </label>
                <p className="text-sm font-semibold text-foreground">
                  {formattedSelectedDate}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedDate(todayStr)}
                  className={cn(
                    "px-2.5 py-1.5 rounded-lg text-xs font-mono border transition cursor-pointer",
                    selectedDate === todayStr
                      ? "bg-gold text-background border-gold font-bold"
                      : "bg-white/5 text-muted hover:text-foreground border-white/10"
                  )}
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedDate(tomorrowStr)}
                  className={cn(
                    "px-2.5 py-1.5 rounded-lg text-xs font-mono border transition cursor-pointer",
                    selectedDate === tomorrowStr
                      ? "bg-gold text-background border-gold font-bold"
                      : "bg-white/5 text-muted hover:text-foreground border-white/10"
                  )}
                >
                  Tomorrow
                </button>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => {
                    if (e.target.value) setSelectedDate(e.target.value);
                  }}
                  className="bg-background/80 border border-white/15 rounded-lg px-3 py-1.5 text-xs font-mono text-foreground focus:outline-none focus:border-gold cursor-pointer"
                />
              </div>
            </div>

            {/* 2. Schedule Mode Selector (3 Cards) */}
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-muted mb-2">
                Operating Mode for {selectedDate}
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* Regular Hours */}
                <button
                  type="button"
                  onClick={() => setMode("regular")}
                  className={cn(
                    "p-3.5 rounded-xl border text-left transition flex flex-col justify-between gap-2 cursor-pointer",
                    mode === "regular"
                      ? "bg-emerald-500/10 border-emerald-500/50 ring-1 ring-emerald-500/40"
                      : "bg-white/[0.02] border-white/10 hover:bg-white/[0.05]"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-400 uppercase font-mono">
                      Regular Hours
                    </span>
                    <CheckCircle2
                      className={cn(
                        "w-4 h-4",
                        mode === "regular" ? "text-emerald-400" : "text-white/20"
                      )}
                    />
                  </div>
                  <p className="text-[11px] text-muted leading-snug">
                    Standard full schedule open from <strong>09:00 to 21:00 WIB</strong>.
                  </p>
                </button>

                {/* Short / Custom Hours */}
                <button
                  type="button"
                  onClick={() => setMode("short")}
                  className={cn(
                    "p-3.5 rounded-xl border text-left transition flex flex-col justify-between gap-2 cursor-pointer",
                    mode === "short"
                      ? "bg-gold/15 border-gold ring-1 ring-gold/50"
                      : "bg-white/[0.02] border-white/10 hover:bg-white/[0.05]"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-gold uppercase font-mono">
                      Short / Custom Time
                    </span>
                    <Clock
                      className={cn(
                        "w-4 h-4",
                        mode === "short" ? "text-gold" : "text-white/20"
                      )}
                    />
                  </div>
                  <p className="text-[11px] text-muted leading-snug">
                    Adjust custom opening & closing hours or block specific slots.
                  </p>
                </button>

                {/* Closed All Day */}
                <button
                  type="button"
                  onClick={() => setMode("closed")}
                  className={cn(
                    "p-3.5 rounded-xl border text-left transition flex flex-col justify-between gap-2 cursor-pointer",
                    mode === "closed"
                      ? "bg-red-500/15 border-red-500/60 ring-1 ring-red-500/40"
                      : "bg-white/[0.02] border-white/10 hover:bg-white/[0.05]"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-red-400 uppercase font-mono">
                      Closed All Day
                    </span>
                    <Ban
                      className={cn(
                        "w-4 h-4",
                        mode === "closed" ? "text-red-400" : "text-white/20"
                      )}
                    />
                  </div>
                  <p className="text-[11px] text-muted leading-snug">
                    Close the shop for the entire day. Customers cannot book any slot.
                  </p>
                </button>
              </div>
            </div>

            {/* 3. Short / Custom Hours Configurator */}
            {mode === "short" && (
              <div className="p-4 rounded-xl bg-gold/[0.05] border border-gold/25 space-y-4 animate-in fade-in duration-200">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-gold mb-1.5">
                      First Available Slot (Open Time)
                    </label>
                    <select
                      value={openTime}
                      onChange={(e) => setOpenTime(e.target.value)}
                      className="w-full bg-background border border-white/15 rounded-xl px-3.5 py-2.5 text-sm font-mono text-foreground focus:outline-none focus:border-gold cursor-pointer"
                    >
                      {TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot} className="bg-[#121214]">
                          {slot} WIB
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-mono uppercase tracking-wider text-gold mb-1.5">
                      Last Available Slot (Close Time)
                    </label>
                    <select
                      value={closeTime}
                      onChange={(e) => setCloseTime(e.target.value)}
                      className="w-full bg-background border border-white/15 rounded-xl px-3.5 py-2.5 text-sm font-mono text-foreground focus:outline-none focus:border-gold cursor-pointer"
                    >
                      {TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot} className="bg-[#121214]">
                          {slot} WIB
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Quick Presets for Short Hours */}
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[10px] font-mono uppercase text-muted mr-1 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-gold" />
                    Quick Presets:
                  </span>
                  {[
                    { label: "Morning Only (09:00–13:00)", open: "09:00", close: "13:00" },
                    { label: "Short Day (10:00–15:00)", open: "10:00", close: "15:00" },
                    { label: "Afternoon/Evening (14:00–20:00)", open: "14:00", close: "20:00" },
                    { label: "Late Open (12:00–21:00)", open: "12:00", close: "21:00" },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setOpenTime(preset.open);
                        setCloseTime(preset.close);
                        setClosedSlots([]);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-mono text-foreground transition cursor-pointer"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                {/* Interactive Slot Preview & Midday Break Toggle */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-mono uppercase text-muted">
                      Interactive Slot Preview (Click any open slot to block a break)
                    </span>
                    <span className="text-[11px] font-mono text-gold font-semibold">
                      {openSlotsCount} of {TIME_SLOTS.length} slots open
                    </span>
                  </div>
                  <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
                    {TIME_SLOTS.map((slot) => {
                      const slotH = parseInt(slot.split(":")[0], 10);
                      const openH = parseInt(openTime.split(":")[0], 10);
                      const closeH = parseInt(closeTime.split(":")[0], 10);
                      const isOutsideRange = slotH < openH || slotH > closeH;
                      const isBreakBlocked = closedSlots.includes(slot);
                      const isOpenSlot = !isOutsideRange && !isBreakBlocked;

                      return (
                        <button
                          key={slot}
                          type="button"
                          disabled={isOutsideRange}
                          onClick={() => toggleExtraClosedSlot(slot)}
                          className={cn(
                            "py-2 px-1 rounded-lg text-xs font-mono border transition flex flex-col items-center justify-center",
                            isOutsideRange
                              ? "bg-white/[0.02] border-white/5 text-muted/30 line-through cursor-not-allowed"
                              : isBreakBlocked
                              ? "bg-red-500/15 border-red-500/40 text-red-400 line-through cursor-pointer"
                              : "bg-emerald-500/15 border-emerald-500/40 text-emerald-300 font-semibold hover:bg-emerald-500/25 cursor-pointer"
                          )}
                          title={
                            isOutsideRange
                              ? "Outside open/close range"
                              : isBreakBlocked
                              ? "Click to re-open slot"
                              : "Click to block this hour"
                          }
                        >
                          <span>{slot}</span>
                          <span className="text-[8px] uppercase font-sans">
                            {isOutsideRange ? "Closed" : isBreakBlocked ? "Break" : "Open"}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* 4. Per-Barber Shift Hours & Day-Off Configurator (shown when shop is open) */}
            {mode !== "closed" && (
              <div className="p-4 rounded-xl bg-white/[0.02] border border-white/10">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <label className="text-[11px] font-mono uppercase tracking-wider text-muted flex items-center gap-1.5">
                    <UserX className="w-3.5 h-3.5 text-gold" />
                    <span>Per-Specialist Shift Hours & Day-Offs on {selectedDate}</span>
                  </label>
                  <span className="text-[10px] font-mono text-muted">
                    Adjust individual barber shifts or mark off duty
                  </span>
                </div>
                <div className="space-y-2">
                  {namedBarbers.map((barber) => {
                    const isOff = offBarbers.includes(barber);
                    const bSched = barberSchedules[barber];
                    const hasCustomShift = Boolean(!isOff && (bSched?.openTime || bSched?.closeTime));

                    return (
                      <div
                        key={barber}
                        className={cn(
                          "p-2.5 rounded-xl border transition flex flex-col sm:flex-row sm:items-center justify-between gap-2.5",
                          isOff
                            ? "bg-red-500/10 border-red-500/30"
                            : hasCustomShift
                            ? "bg-gold/10 border-gold/30"
                            : "bg-white/[0.02] border-white/10"
                        )}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={cn(
                              "text-xs font-medium truncate",
                              isOff ? "line-through text-red-300" : "text-foreground"
                            )}
                          >
                            {barber}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                          {/* Mode buttons for this barber: Full Shift / Custom Shift / Off */}
                          <button
                            type="button"
                            onClick={() => {
                              if (isOff) toggleOffBarber(barber);
                              updateBarberCustomHours(barber, null);
                            }}
                            className={cn(
                              "px-2 py-1 rounded text-[10px] font-mono uppercase border transition cursor-pointer",
                              !isOff && !hasCustomShift
                                ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-300 font-bold"
                                : "bg-white/5 border-white/10 text-muted hover:text-foreground"
                            )}
                          >
                            Full Shift
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              if (isOff) toggleOffBarber(barber);
                              updateBarberCustomHours(barber, {
                                openTime: bSched?.openTime || "10:00",
                                closeTime: bSched?.closeTime || "16:00",
                              });
                            }}
                            className={cn(
                              "px-2 py-1 rounded text-[10px] font-mono uppercase border transition cursor-pointer",
                              hasCustomShift
                                ? "bg-gold text-background border-gold font-bold"
                                : "bg-white/5 border-white/10 text-muted hover:text-foreground"
                            )}
                          >
                            Short Shift
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              if (!isOff) toggleOffBarber(barber);
                              updateBarberCustomHours(barber, null);
                            }}
                            className={cn(
                              "px-2 py-1 rounded text-[10px] font-mono uppercase border transition cursor-pointer",
                              isOff
                                ? "bg-red-500/25 border-red-500/50 text-red-300 font-bold"
                                : "bg-white/5 border-white/10 text-muted hover:text-red-400"
                            )}
                          >
                            Off Today
                          </button>

                          {/* If Short Shift is active for this barber, show start/end time pickers */}
                          {hasCustomShift && (
                            <div className="flex items-center gap-1 ml-1">
                              <select
                                value={bSched?.openTime || "10:00"}
                                onChange={(e) =>
                                  updateBarberCustomHours(barber, {
                                    openTime: e.target.value,
                                    closeTime: bSched?.closeTime || "16:00",
                                  })
                                }
                                className="bg-background border border-gold/40 rounded px-1.5 py-0.5 text-[11px] font-mono text-gold focus:outline-none cursor-pointer"
                              >
                                {TIME_SLOTS.map((s) => (
                                  <option key={s} value={s} className="bg-[#121214]">
                                    {s}
                                  </option>
                                ))}
                              </select>
                              <span className="text-muted text-[10px]">to</span>
                              <select
                                value={bSched?.closeTime || "16:00"}
                                onChange={(e) =>
                                  updateBarberCustomHours(barber, {
                                    openTime: bSched?.openTime || "10:00",
                                    closeTime: e.target.value,
                                  })
                                }
                                className="bg-background border border-gold/40 rounded px-1.5 py-0.5 text-[11px] font-mono text-gold focus:outline-none cursor-pointer"
                              >
                                {TIME_SLOTS.map((s) => (
                                  <option key={s} value={s} className="bg-[#121214]">
                                    {s}
                                  </option>
                                ))}
                              </select>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 5. Note / Reason Field */}
            {(mode !== "regular" || offBarbers.length > 0 || hasCustomBarberSchedules) && (
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-muted mb-1.5 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-gold" />
                  <span>Reason / Public Note (Optional)</span>
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={
                    mode === "closed"
                      ? "e.g. National Holiday, Private Event, Maintenance..."
                      : "e.g. Early Closing, Special Holiday Hours..."
                  }
                  className="w-full bg-background/80 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-foreground focus:outline-none focus:border-gold"
                />
              </div>
            )}

            {/* 5. Active Configured Overrides List */}
            {sortedActiveOverrides.length > 0 && (
              <div className="pt-3 border-t border-white/10">
                <span className="block text-[11px] font-mono uppercase tracking-wider text-muted mb-2.5">
                  Configured Closed & Short-Hour Days ({sortedActiveOverrides.length})
                </span>
                <div className="space-y-2 max-h-40 overflow-y-auto custom-scrollbar pr-1">
                  {sortedActiveOverrides.map((item) => (
                    <div
                      key={item.date}
                      onClick={() => setSelectedDate(item.date)}
                      className={cn(
                        "px-3.5 py-2.5 rounded-xl border flex items-center justify-between gap-3 cursor-pointer transition",
                        item.date === selectedDate
                          ? "bg-white/10 border-gold/50"
                          : "bg-white/[0.02] border-white/10 hover:bg-white/[0.05]"
                      )}
                    >
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-mono font-bold text-foreground">
                          {item.date}
                        </span>
                        {item.isClosed ? (
                          <span className="px-2 py-0.5 rounded bg-red-500/15 border border-red-500/30 text-red-400 text-[10px] font-mono font-bold uppercase">
                            Closed All Day
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded bg-gold/15 border border-gold/30 text-gold text-[10px] font-mono font-bold uppercase">
                            Short Hours: {item.openTime} – {item.closeTime} WIB
                          </span>
                        )}
                        {item.note && (
                          <span className="text-muted text-[11px] italic">
                            • {item.note}
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleQuickDeleteOverride(item.date);
                        }}
                        className="p-1.5 rounded-lg text-muted hover:text-red-400 hover:bg-red-500/10 transition cursor-pointer shrink-0"
                        title="Reset to regular hours"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Modal Footer */}
          <div className="px-6 py-4 border-t border-white/10 bg-white/[0.02] flex items-center justify-between gap-3">
            {overrides[selectedDate] ? (
              <button
                type="button"
                disabled={isSaving}
                onClick={() => handleQuickDeleteOverride(selectedDate)}
                className="px-3.5 py-2 rounded-xl border border-white/15 hover:bg-white/5 text-xs font-medium text-muted hover:text-foreground transition flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Day to Normal</span>
              </button>
            ) : (
              <div />
            )}

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl border border-white/10 hover:bg-white/5 text-xs font-medium text-muted hover:text-foreground transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isSaving}
                onClick={handleSave}
                className="px-5 py-2 rounded-xl bg-gold text-background hover:bg-gold/90 text-xs font-bold transition shadow-md flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Schedule</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

