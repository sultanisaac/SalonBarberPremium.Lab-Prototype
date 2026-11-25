// src/components/booking/BookingFlow.tsx
"use client";

import { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  SERVICES_DATA,
  SERVICE_CATEGORIES,
  AVAILABLE_BARBERS,
  TIME_SLOTS,
  formatIDR,
  type ServiceItem,
} from "@/data/servicesData";
import {
  submitBooking,
  fetchAllBookings,
  findBookingByCodeAction,
  type Booking,
  type DayScheduleOverride,
  type GlobalStoreScheduleConfig,
} from "@/actions/booking";
import {
  isSlotClosedByOverride,
  isDateClosedByGlobalConfig,
  evaluateSlotStatus,
} from "@/actions/kv";
import { BRAND_CONFIG } from "@/config/brand";
import { BookingCalendar } from "./BookingCalendar";
import {
  Calendar as CalendarIcon,
  Clock,
  User,
  Scissors,
  CheckCircle2,
  ChevronRight,
  ChevronLeft,
  Trash2,
  AlertCircle,
  Sparkles,
  ShieldCheck,
  Phone,
  Mail,
  FileText,
  Loader2,
  Search,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export function BookingFlow() {
  const router = useRouter();

  // Wizard Step (1, 2, 3, 4)
  const [currentStep, setCurrentStep] = useState<number>(1);

  // Step 1: Services Selection (multi-select IDs)
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>(["master-consultation"]);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  // Step 2: Schedule & Barber
  const todayStr = new Date().toISOString().split("T")[0];
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [selectedTime, setSelectedTime] = useState<string>("10:00");
  const [selectedBarber, setSelectedBarber] = useState<string>(AVAILABLE_BARBERS[0]);

  // Existing bookings & live availability for slot lockout
  const [existingBookings, setExistingBookings] = useState<Booking[]>([]);
  const [fullyBookedDates, setFullyBookedDates] = useState<string[]>([]);
  const [closedDates, setClosedDates] = useState<string[]>([]);
  const [scheduleOverrides, setScheduleOverrides] = useState<
    Record<string, DayScheduleOverride>
  >({});
  const [globalConfig, setGlobalConfig] =
    useState<GlobalStoreScheduleConfig | null>(null);
  const [isLoadingAvailability, setIsLoadingAvailability] = useState<boolean>(false);

  // Live availability sync function connecting with /admin/calendar & Upstash KV
  const refreshAvailability = async (targetDate?: string) => {
    try {
      setIsLoadingAvailability(true);
      const queryDate = targetDate || selectedDate;
      const res = await fetch(`/api/booking/availability?date=${encodeURIComponent(queryDate)}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          if (Array.isArray(data.fullyBookedDates)) {
            setFullyBookedDates(data.fullyBookedDates);
          }
          if (Array.isArray(data.closedDates)) {
            setClosedDates(data.closedDates);
          }
          if (data.scheduleOverrides && typeof data.scheduleOverrides === "object") {
            setScheduleOverrides(data.scheduleOverrides);
          }
          if (data.globalConfig && typeof data.globalConfig === "object") {
            setGlobalConfig(data.globalConfig);
          }
        }
      }
      const latest = await fetchAllBookings();
      setExistingBookings(latest);
    } catch {
      // Non-blocking fallback
    } finally {
      setIsLoadingAvailability(false);
    }
  };

  // Step 3: Client Details
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientNotes, setClientNotes] = useState("");
  const [hasSavedProfile, setHasSavedProfile] = useState(false);

  // Track Existing Booking Code Lookup state
  const [lookupCode, setLookupCode] = useState("");
  const [isLookingUp, setIsLookingUp] = useState(false);

  // Submission state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Load returning client profile from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem("sbp_client_profile");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.name) setClientName(parsed.name);
        if (parsed.email) setClientEmail(parsed.email);
        if (parsed.phone) setClientPhone(parsed.phone);
        if (parsed.name || parsed.email || parsed.phone) {
          setHasSavedProfile(true);
        }
      }
    } catch {
      // Ignore storage error
    }
  }, []);

  const handleTrackBookingLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupCode.trim()) return;
    setIsLookingUp(true);
    try {
      const res = await findBookingByCodeAction(lookupCode);
      if (res.success && res.bookingId) {
        toast.success("Found your reservation! Opening live tracker...");
        router.push(`/appointment/${res.bookingId}`);
      } else {
        toast.error(res.error || "No booking found with that code.");
      }
    } finally {
      setIsLookingUp(false);
    }
  };

  // Fetch live bookings on mount
  useEffect(() => {
    refreshAvailability(selectedDate);
  }, []);

  // Sync live calendar whenever selectedDate changes or entering Step 2
  useEffect(() => {
    if (currentStep === 2) {
      refreshAvailability(selectedDate);
    }
  }, [selectedDate, currentStep]);

  // Compute selected service objects
  const selectedServices = useMemo(() => {
    return SERVICES_DATA.filter((s) => selectedServiceIds.includes(s.id));
  }, [selectedServiceIds]);

  // Compute total price and duration
  const totalPrice = useMemo(() => {
    return selectedServices.reduce((sum, s) => sum + s.numericPrice, 0);
  }, [selectedServices]);

  const totalDuration = useMemo(() => {
    return selectedServices.reduce((sum, s) => sum + s.numericMinutes, 0);
  }, [selectedServices]);

  // Active schedule override for selectedDate (if any)
  const currentDayOverride = useMemo(() => {
    return scheduleOverrides[selectedDate] || null;
  }, [scheduleOverrides, selectedDate]);

  // Barbers marked off duty on selectedDate
  const offBarbersForDate = useMemo(() => {
    const offSet = new Set<string>(
      Array.isArray(currentDayOverride?.offBarbers)
        ? currentDayOverride!.offBarbers!
        : []
    );
    if (currentDayOverride?.barberSchedules) {
      for (const [bName, bSched] of Object.entries(
        currentDayOverride.barberSchedules
      )) {
        if (bSched?.isOff) offSet.add(bName);
      }
    }
    return Array.from(offSet);
  }, [currentDayOverride]);

  // Auto-reset selectedBarber if they are off duty on the selectedDate
  useEffect(() => {
    if (
      selectedBarber !== "Any Specialist" &&
      offBarbersForDate.includes(selectedBarber)
    ) {
      setSelectedBarber("Any Specialist");
      toast.info(`${selectedBarber} is off duty on ${selectedDate}. Switched to Any Specialist.`);
    }
  }, [selectedBarber, offBarbersForDate, selectedDate]);

  // Comprehensive per-slot evaluation (Passed hours, Closed hours, Multi-hour duration overlap & Per-barber booking)
  const slotEvaluations = useMemo(() => {
    const map: Record<
      string,
      {
        available: boolean;
        reason?: "Passed" | "Closed" | "Barber Off" | "Booked" | "Overlap";
        busyBarbers?: string[];
      }
    > = {};
    TIME_SLOTS.forEach((slot) => {
      map[slot] = evaluateSlotStatus({
        date: selectedDate,
        slotTime: slot,
        durationMinutes: totalDuration || 60,
        barber: selectedBarber,
        activeBookings: existingBookings,
        override: currentDayOverride,
        globalConfig,
        checkPassed: true,
      });
    });
    return map;
  }, [
    selectedDate,
    totalDuration,
    selectedBarber,
    existingBookings,
    currentDayOverride,
    globalConfig,
  ]);

  // Combined unavailable slots for the selected date, duration & barber
  const unavailableSlots = useMemo(() => {
    return TIME_SLOTS.filter((slot) => !slotEvaluations[slot]?.available);
  }, [slotEvaluations]);

  // Auto-adjust selectedDate if the current date is closed all day
  useEffect(() => {
    const isCurrentClosed =
      closedDates.includes(selectedDate) ||
      isDateClosedByGlobalConfig(selectedDate, currentDayOverride, globalConfig);
    if (isCurrentClosed) {
      const base = new Date();
      for (let i = 1; i <= 30; i++) {
        const nextD = new Date(base);
        nextD.setDate(base.getDate() + i);
        const dStr = nextD.toISOString().split("T")[0];
        const nextOverride = scheduleOverrides[dStr];
        if (
          !closedDates.includes(dStr) &&
          !isDateClosedByGlobalConfig(dStr, nextOverride, globalConfig) &&
          !fullyBookedDates.includes(dStr)
        ) {
          setSelectedDate(dStr);
          break;
        }
      }
    }
  }, [closedDates, fullyBookedDates, selectedDate, currentDayOverride, globalConfig, scheduleOverrides]);

  // Auto-adjust selectedTime if the current slot is or becomes booked/closed
  useEffect(() => {
    if (unavailableSlots.includes(selectedTime)) {
      const firstAvailable = TIME_SLOTS.find((s) => !unavailableSlots.includes(s));
      if (firstAvailable) {
        setSelectedTime(firstAvailable);
      }
    }
  }, [unavailableSlots, selectedTime]);

  // Filter services by category tab
  const filteredServices = useMemo(() => {
    if (selectedCategory === "All") return SERVICES_DATA;
    return SERVICES_DATA.filter((s) => s.category === selectedCategory);
  }, [selectedCategory]);

  const toggleService = (id: string) => {
    setSelectedServiceIds((prev) => {
      if (prev.includes(id)) {
        if (prev.length === 1) {
          toast.info("Please select at least one service.");
          return prev;
        }
        return prev.filter((item) => item !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  const removeService = (id: string) => {
    if (selectedServiceIds.length <= 1) {
      toast.info("Please select at least one service.");
      return;
    }
    setSelectedServiceIds((prev) => prev.filter((item) => item !== id));
  };

  // Step Navigation Validators
  const canProceedStep1 = selectedServiceIds.length > 0;
  const canProceedStep2 =
    Boolean(selectedDate) &&
    Boolean(selectedTime) &&
    !closedDates.includes(selectedDate) &&
    !unavailableSlots.includes(selectedTime);
  const canProceedStep3 =
    clientName.trim().length >= 2 &&
    clientEmail.includes("@") &&
    clientPhone.replace(/[^\d]/g, "").length >= 8;

  const handleNext = () => {
    setErrorMessage(null);
    if (currentStep === 1 && canProceedStep1) setCurrentStep(2);
    else if (currentStep === 2 && canProceedStep2) setCurrentStep(3);
    else if (currentStep === 3 && canProceedStep3) setCurrentStep(4);
  };

  const handleBack = () => {
    setErrorMessage(null);
    if (currentStep > 1) setCurrentStep((prev) => prev - 1);
  };

  // Final Submission
  const handleSubmitBooking = async () => {
    setIsSubmitting(true);
    setErrorMessage(null);

    const treatmentNames = selectedServices.map((s) => s.name);

    const res = await submitBooking({
      fullName: clientName,
      email: clientEmail,
      phone: clientPhone,
      treatments: treatmentNames,
      barber: selectedBarber,
      date: selectedDate,
      time: selectedTime,
      moreInfo: clientNotes,
      totalPrice,
      durationMinutes: totalDuration,
    });

    setIsSubmitting(false);

    if (res.success && res.booking) {
      try {
        localStorage.setItem(
          "sbp_client_profile",
          JSON.stringify({
            name: clientName.trim(),
            email: clientEmail.trim(),
            phone: clientPhone.trim(),
          })
        );
      } catch {
        // Ignore storage error
      }
      toast.success("Reservation request submitted successfully!");
      router.push(`/appointment/${res.booking.id}`);
    } else {
      const err = res.error || "Failed to submit booking. Please try another time slot.";
      setErrorMessage(err);
      toast.error(err);
      // If double booking conflict, return to Step 2 so user can choose an open slot
      if (err.toLowerCase().includes("already reserved") || err.toLowerCase().includes("slot")) {
        setCurrentStep(2);
        refreshAvailability(selectedDate);
      }
    }
  };

  return (
    <div className="w-full">
      {/* Track Existing Booking Lookup Bar */}
      <div className="max-w-3xl mx-auto mb-7">
        <form
          onSubmit={handleTrackBookingLookup}
          className="p-3 rounded-2xl bg-white/[0.03] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 text-xs text-muted px-1">
            <Search className="w-4 h-4 text-gold shrink-0" />
            <span>
              Already have a reservation? Enter your{" "}
              <strong className="text-foreground font-mono">#CODE</strong> to track, reschedule, or cancel:
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <input
              type="text"
              value={lookupCode}
              onChange={(e) => setLookupCode(e.target.value)}
              placeholder="e.g. #9A7B3C2D"
              className="bg-background/80 border border-white/15 rounded-xl px-3 py-1.5 text-xs font-mono text-foreground focus:outline-none focus:border-gold w-36 sm:w-40 uppercase"
            />
            <button
              type="submit"
              disabled={isLookingUp || !lookupCode.trim()}
              className="px-3.5 py-1.5 rounded-xl bg-gold/15 hover:bg-gold/25 border border-gold/30 text-gold text-xs font-bold transition flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
            >
              {isLookingUp ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <span>Track →</span>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Step Indicators */}
      <div className="mb-10 max-w-3xl mx-auto">
        <div className="grid grid-cols-4 gap-2 sm:gap-4 text-center">
          {[
            { step: 1, label: "Services", icon: Scissors },
            { step: 2, label: "Schedule", icon: CalendarIcon },
            { step: 3, label: "Your Details", icon: User },
            { step: 4, label: "Confirmation", icon: ShieldCheck },
          ].map((item) => {
            const isCompleted = currentStep > item.step;
            const isCurrent = currentStep === item.step;
            const Icon = item.icon;

            return (
              <div
                key={item.step}
                onClick={() => {
                  if (item.step < currentStep) setCurrentStep(item.step);
                }}
                className={cn(
                  "flex flex-col items-center gap-1.5 p-2 rounded-xl transition-all",
                  item.step < currentStep ? "cursor-pointer" : ""
                )}
              >
                <div
                  className={cn(
                    "w-9 h-9 sm:w-11 sm:h-11 rounded-full flex items-center justify-center font-bold text-xs sm:text-sm border transition-all duration-300",
                    isCurrent
                      ? "bg-gold text-background border-gold shadow-[0_0_15px_rgba(201,169,110,0.5)] scale-105"
                      : isCompleted
                      ? "bg-green-500/20 text-green-400 border-green-500/40"
                      : "bg-white/5 text-muted border-white/10"
                  )}
                >
                  {isCompleted ? <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5" /> : <Icon className="w-4 h-4 sm:w-5 sm:h-5" />}
                </div>
                <span
                  className={cn(
                    "text-[11px] sm:text-xs font-medium tracking-wide",
                    isCurrent ? "text-gold font-bold" : isCompleted ? "text-foreground" : "text-muted"
                  )}
                >
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Centered Wide Wizard Container */}
      <div className="max-w-5xl mx-auto w-full flex flex-col gap-6">
        {/* STEP 1: Services Selection */}
        {currentStep === 1 && (
          <div className="glass-card p-6 md:p-8 border border-white/10 animate-in fade-in duration-300">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
              <div>
                <h2 className="text-2xl font-display text-gold font-bold">1. Select Your Services</h2>
                <p className="text-sm text-muted mt-1">
                  Choose one or multiple treatments for your session.
                </p>
              </div>
              <div className="flex items-center gap-3 bg-white/5 border border-gold/25 rounded-xl px-4 py-2.5 shrink-0 self-start sm:self-auto">
                <div className="text-xs font-mono text-muted">
                  <span className="text-foreground font-semibold">{selectedServices.length}</span> selected
                  <span className="mx-1.5 text-white/20">•</span>
                  <span>{totalDuration} mins</span>
                </div>
                <div className="h-4 w-px bg-white/10" />
                <span className="font-display font-bold text-base text-gold">
                  {formatIDR(totalPrice)}
                </span>
              </div>
            </div>

            {/* Category Pills */}
            <div className="flex gap-2 overflow-x-auto pb-3 mb-5 scrollbar-hide">
              {SERVICE_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={cn(
                    "px-4 py-2 rounded-full text-xs font-medium whitespace-nowrap border transition-all",
                    selectedCategory === cat
                      ? "bg-gold text-background border-gold font-semibold shadow-md"
                      : "bg-white/5 text-muted hover:text-foreground border-white/10 hover:border-white/20"
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Services Grid — 3 Columns on Desktop to Minimize Scrolling */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {filteredServices.map((service) => {
                const isChecked = selectedServiceIds.includes(service.id);
                return (
                  <div
                    key={service.id}
                    onClick={() => toggleService(service.id)}
                    className={cn(
                      "p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between group",
                      isChecked
                        ? "bg-gold/10 border-gold shadow-[0_0_20px_rgba(201,169,110,0.15)] ring-1 ring-gold"
                        : "bg-white/5 border-white/10 hover:border-gold/30 hover:bg-white/[0.07]"
                    )}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-1.5">
                        <h3 className="font-display font-semibold text-sm sm:text-base text-foreground group-hover:text-gold transition-colors">
                          {service.name}
                        </h3>
                        <div
                          className={cn(
                            "w-5 h-5 rounded-full border flex items-center justify-center shrink-0 mt-0.5 transition-colors",
                            isChecked
                              ? "bg-gold border-gold text-background"
                              : "border-white/20 bg-background/50"
                          )}
                        >
                          {isChecked && <CheckCircle2 className="w-3.5 h-3.5 stroke-[3]" />}
                        </div>
                      </div>
                      <p className="text-xs text-muted leading-relaxed mb-3 line-clamp-2">
                        {service.overview}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2.5 border-t border-white/5 text-xs">
                      <span className="font-mono text-muted flex items-center gap-1">
                        <Clock className="w-3 h-3 text-gold/70" />
                        <span>{service.duration}</span>
                      </span>
                      <div className="flex items-center gap-2">
                        {service.originalPrice && (
                          <span className="line-through text-muted text-[11px] font-mono">
                            {service.originalPrice}
                          </span>
                        )}
                        <span className="font-semibold text-gold font-mono text-sm">
                          {service.price}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* STEP 2: Schedule & Barber Selection — Side-by-Side Layout */}
        {currentStep === 2 && (
          <div className="glass-card p-6 md:p-8 border border-white/10 animate-in fade-in duration-300">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <div>
                <h2 className="text-2xl font-display text-gold font-bold">2. Choose Specialist, Date & Time</h2>
                <p className="text-sm text-muted mt-1">
                  Pick a specialist to view their personal schedule and open time slots in real time.
                </p>
              </div>
              <span className="text-[11px] text-muted font-mono flex items-center gap-1.5 bg-white/5 border border-white/10 px-3 py-1.5 rounded-full self-start sm:self-auto shrink-0">
                {isLoadingAvailability ? (
                  <>
                    <Loader2 className="w-3 h-3 animate-spin text-gold" />
                    <span>Syncing live calendar...</span>
                  </>
                ) : (
                  <span className="text-emerald-400/90 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Live Calendar Synced
                  </span>
                )}
              </span>
            </div>

            {/* Interactive Specialist / Barber Selector Pills at Top of Step 2 */}
            <div className="mb-6 p-4 rounded-2xl bg-white/[0.02] border border-white/10">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                <label className="text-xs font-mono text-muted uppercase tracking-wider flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-gold" />
                  <span>Select Specialist / Barber (Filters Open Slots Live)</span>
                </label>
                {selectedBarber !== "Any Specialist" &&
                  currentDayOverride?.barberSchedules?.[selectedBarber]?.openTime && (
                    <span className="text-[10px] font-mono text-gold bg-gold/10 border border-gold/25 px-2 py-0.5 rounded">
                      {selectedBarber.split(" (")[0]}&apos;s Hours:{" "}
                      {currentDayOverride.barberSchedules[selectedBarber].openTime} –{" "}
                      {currentDayOverride.barberSchedules[selectedBarber].closeTime || "21:00"} WIB
                    </span>
                  )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                {AVAILABLE_BARBERS.map((barber) => {
                  const isOff =
                    barber !== "Any Specialist" &&
                    offBarbersForDate.includes(barber);
                  const isSelected = selectedBarber === barber;
                  const bSched = currentDayOverride?.barberSchedules?.[barber];
                  const shortName = barber.split(" (")[0];
                  const roleTag = barber.includes("(")
                    ? barber.split("(")[1]?.replace(")", "")
                    : "Fastest Available";

                  return (
                    <button
                      key={barber}
                      type="button"
                      disabled={isOff}
                      onClick={() => setSelectedBarber(barber)}
                      className={cn(
                        "p-2.5 rounded-xl border text-left transition-all flex flex-col justify-between gap-1",
                        isOff
                          ? "bg-red-500/5 border-red-500/20 text-muted/30 cursor-not-allowed opacity-50"
                          : isSelected
                          ? "bg-gold text-background border-gold font-bold shadow-[0_0_15px_rgba(201,169,110,0.35)]"
                          : "bg-white/5 border-white/10 text-foreground hover:border-gold/40 hover:bg-white/10 cursor-pointer"
                      )}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-semibold truncate">
                          {shortName}
                        </span>
                        {isOff ? (
                          <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded bg-red-500/20 text-red-400">
                            Off
                          </span>
                        ) : bSched?.openTime ? (
                          <span
                            className={cn(
                              "text-[9px] font-mono px-1 rounded",
                              isSelected
                                ? "bg-black/20 text-background"
                                : "bg-gold/15 text-gold"
                            )}
                          >
                            {bSched.openTime}–{bSched.closeTime || "21:00"}
                          </span>
                        ) : null}
                      </div>
                      <span
                        className={cn(
                          "text-[10px] truncate",
                          isSelected ? "text-background/80" : "text-muted"
                        )}
                      >
                        {roleTag}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Interactive Luxury Mini-Calendar */}
              <div className="lg:col-span-6">
                <label className="text-xs font-mono text-muted uppercase tracking-wider flex items-center gap-1.5 mb-2">
                  <CalendarIcon className="w-3.5 h-3.5 text-gold" />
                  <span>Select Appointment Date</span>
                </label>
                <BookingCalendar
                  selectedDate={selectedDate}
                  onSelectDate={(newDate) => {
                    setSelectedDate(newDate);
                  }}
                  fullyBookedDates={fullyBookedDates}
                  closedDates={closedDates}
                  scheduleOverrides={scheduleOverrides}
                  globalConfig={globalConfig}
                />
              </div>

              {/* Right Column: Time Slots Grid + Schedule Recap */}
              <div className="lg:col-span-6 flex flex-col gap-5">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <label className="text-xs font-mono text-muted uppercase tracking-wider flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-gold" />
                      <span>
                        {selectedBarber === "Any Specialist"
                          ? "Available Time Slots (WIB)"
                          : `${selectedBarber.split(" (")[0]}'s Time Slots (WIB)`}
                      </span>
                    </label>
                    {currentDayOverride && !currentDayOverride.isClosed ? (
                      <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-gold/15 border border-gold/30 text-gold">
                        Special Hours: {currentDayOverride.openTime} – {currentDayOverride.closeTime} WIB
                        {currentDayOverride.note ? ` • ${currentDayOverride.note}` : ""}
                      </span>
                    ) : (
                      <span className="text-[11px] text-muted font-mono">
                        Hours: {globalConfig?.defaultOpenTime || "09:00"} - {globalConfig?.defaultCloseTime || "21:00"}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                    {TIME_SLOTS.map((slot) => {
                      const status = slotEvaluations[slot] || { available: true };
                      const isDisabled = !status.available;
                      const reason = status.reason;
                      const isSelected = selectedTime === slot && !isDisabled;

                      return (
                        <button
                          key={slot}
                          type="button"
                          disabled={isDisabled}
                          onClick={() => setSelectedTime(slot)}
                          className={cn(
                            "py-3 px-2 rounded-xl text-xs font-mono font-medium border transition-all flex flex-col items-center justify-center gap-0.5",
                            reason === "Booked" || reason === "Overlap"
                              ? "bg-white/5 border-red-500/20 text-muted/40 cursor-not-allowed line-through"
                              : isDisabled
                              ? "bg-white/[0.02] border-white/5 text-muted/25 cursor-not-allowed line-through"
                              : isSelected
                              ? "bg-gold text-background border-gold font-bold shadow-[0_0_15px_rgba(201,169,110,0.4)]"
                              : "bg-white/5 border-white/10 text-foreground hover:border-gold/50 hover:bg-white/10"
                          )}
                        >
                          <span>{slot}</span>
                          {reason === "Booked" ? (
                            <span className="text-[9px] uppercase font-sans text-red-400 no-underline">
                              Booked
                            </span>
                          ) : reason === "Overlap" ? (
                            <span className="text-[9px] uppercase font-sans text-amber-400/80 no-underline">
                              {Math.ceil((totalDuration || 60) / 60)}h Overlap
                            </span>
                          ) : reason === "Barber Off" ? (
                            <span className="text-[9px] uppercase font-sans text-muted/40 no-underline">
                              Barber Off
                            </span>
                          ) : reason === "Passed" ? (
                            <span className="text-[9px] uppercase font-sans text-muted/40 no-underline">
                              Passed
                            </span>
                          ) : isDisabled ? (
                            <span className="text-[9px] uppercase font-sans text-muted/40 no-underline">
                              Closed
                            </span>
                          ) : (
                            <span className="text-[9px] opacity-70">WIB</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Active Schedule Recap Box */}
                <div className="p-4 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-between text-xs">
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] font-mono uppercase text-muted">Selected Slot</span>
                    <span className="text-foreground font-semibold font-mono">
                      {selectedDate} at {selectedTime} WIB
                    </span>
                    <span className="text-gold text-[11px]">{selectedBarber}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-mono uppercase text-muted block">
                      {selectedServices.length} Service{selectedServices.length > 1 ? "s" : ""} ({totalDuration}m)
                    </span>
                    <span className="font-display font-bold text-lg text-gold">
                      {formatIDR(totalPrice)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: Client Details */}
        {currentStep === 3 && (
          <div className="glass-card p-6 md:p-8 border border-white/10 animate-in fade-in duration-300">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
              <div>
                <h2 className="text-2xl font-display text-gold font-bold">3. Contact Details</h2>
                <p className="text-sm text-muted mt-1">
                  We will send your instant booking confirmation receipt and tracking link here.
                </p>
              </div>
              {hasSavedProfile && (
                <button
                  type="button"
                  onClick={() => {
                    try {
                      localStorage.removeItem("sbp_client_profile");
                    } catch {}
                    setClientName("");
                    setClientEmail("");
                    setClientPhone("");
                    setHasSavedProfile(false);
                    toast.info("Cleared saved contact details.");
                  }}
                  className="text-xs font-mono text-gold hover:underline self-start sm:self-auto cursor-pointer"
                >
                  Auto-filled returning client • Clear
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-gold" />
                  <span>Full Name *</span>
                </label>
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="e.g. Budi Santoso"
                  className="w-full bg-background/60 border border-white/10 rounded-xl px-4 py-3 text-foreground text-sm focus:outline-none focus:border-gold transition"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-gold" />
                  <span>Email Address *</span>
                </label>
                <input
                  type="email"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder="budi@example.com"
                  className="w-full bg-background/60 border border-white/10 rounded-xl px-4 py-3 text-foreground text-sm focus:outline-none focus:border-gold transition"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-gold" />
                  <span>WhatsApp Number *</span>
                </label>
                <input
                  type="tel"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  placeholder="0812-3456-7890"
                  className="w-full bg-background/60 border border-white/10 rounded-xl px-4 py-3 text-foreground text-sm focus:outline-none focus:border-gold transition"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-gold" />
                <span>Special Notes or Preferences (Optional)</span>
              </label>
              <textarea
                value={clientNotes}
                onChange={(e) => setClientNotes(e.target.value)}
                placeholder="Any specific requests or hair concerns..."
                rows={3}
                className="w-full bg-background/60 border border-white/10 rounded-xl px-4 py-3 text-foreground text-sm focus:outline-none focus:border-gold transition resize-none"
              />
            </div>
          </div>
        )}

        {/* STEP 4: Review & Final Confirmation */}
        {currentStep === 4 && (
          <div className="glass-card p-6 md:p-8 border border-white/10 animate-in fade-in duration-300">
            <div className="mb-6">
              <h2 className="text-2xl font-display text-gold font-bold">4. Review & Confirm</h2>
              <p className="text-sm text-muted mt-1">
                Please review your reservation details before locking in your appointment.
              </p>
            </div>

            {/* Review Summary Breakdown */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-6 flex flex-col gap-5">
              <div>
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/10">
                  <span className="text-xs font-mono text-muted uppercase tracking-wider">
                    Selected Services ({selectedServices.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setCurrentStep(1)}
                    className="text-xs text-gold hover:underline font-medium"
                  >
                    Edit Services
                  </button>
                </div>

                <div className="flex flex-col gap-2.5">
                  {selectedServices.map((s) => (
                    <div
                      key={s.id}
                      className="flex justify-between items-center text-sm bg-white/[0.03] px-3.5 py-2.5 rounded-xl border border-white/5"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-foreground font-medium">{s.name}</span>
                        <span className="text-xs font-mono text-muted">({s.duration})</span>
                      </div>
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-gold font-semibold">{s.price}</span>
                        {selectedServices.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeService(s.id)}
                            className="text-muted hover:text-red-400 transition p-1"
                            title="Remove service"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Total Duration & Price Bar */}
              <div className="flex flex-wrap items-center justify-between gap-4 py-3.5 px-4 rounded-xl bg-gold/10 border border-gold/25">
                <div className="flex items-center gap-2 text-xs font-mono text-muted">
                  <Clock className="w-4 h-4 text-gold" />
                  <span>Estimated Duration:</span>
                  <span className="text-foreground font-semibold">{totalDuration} mins</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono uppercase text-muted">Total Price:</span>
                  <span className="font-display text-2xl font-bold text-gold">
                    {formatIDR(totalPrice)}
                  </span>
                </div>
              </div>

              {/* Schedule & Client Info Grid */}
              <div className="pt-2 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                <div>
                  <span className="text-xs font-mono text-muted uppercase block mb-0.5">Date & Time</span>
                  <span className="text-foreground font-semibold">
                    {selectedDate} at {selectedTime} WIB
                  </span>
                </div>
                <div>
                  <span className="text-xs font-mono text-muted uppercase block mb-0.5">Specialist</span>
                  <span className="text-foreground font-semibold">{selectedBarber}</span>
                </div>
                <div>
                  <span className="text-xs font-mono text-muted uppercase block mb-0.5">Client Name</span>
                  <span className="text-foreground font-semibold">{clientName}</span>
                </div>
                <div>
                  <span className="text-xs font-mono text-muted uppercase block mb-0.5">Contact</span>
                  <span className="text-foreground font-semibold break-all">
                    {clientPhone} • {clientEmail}
                  </span>
                </div>
              </div>

              {clientNotes.trim() && (
                <div className="pt-3 border-t border-white/10 text-xs">
                  <span className="font-mono text-muted uppercase block mb-1">Special Notes</span>
                  <p className="text-foreground/90 italic">{clientNotes}</p>
                </div>
              )}
            </div>

            {/* What Happens Next & Policy Row */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-6">
              <div className="md:col-span-8 p-4 rounded-2xl bg-gold/10 border border-gold/30 flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-gold shrink-0 mt-0.5" />
                <div className="text-xs leading-relaxed text-foreground/90">
                  <span className="font-bold text-gold block text-sm mb-0.5">
                    What Happens Next?
                  </span>
                  1. You will receive an immediate automated confirmation email with your unique{" "}
                  <strong>#XXXXXXXX</strong> booking code.
                  <br />
                  2. Track your status live, sync to Google or Apple Calendar with alarms, and chat directly with our concierge on WhatsApp.
                </div>
              </div>
              <div className="md:col-span-4 p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center gap-3 text-xs text-muted">
                <ShieldCheck className="w-5 h-5 text-gold shrink-0" />
                <span>
                  Free cancellation up to 2 hours before appointment. No upfront payment required.
                </span>
              </div>
            </div>

            {errorMessage && (
              <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2 mb-6">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleSubmitBooking}
              className="w-full py-4 bg-gold text-background rounded-xl font-bold text-base hover:bg-gold/90 active:scale-98 transition shadow-[0_0_20px_rgba(201,169,110,0.4)] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Locking in Your Reservation...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-5 h-5" />
                  <span>Confirm & Lock In My Slot →</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* Wizard Back/Next Buttons for Steps 1-3 */}
        {currentStep < 4 && (
          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={handleBack}
              disabled={currentStep === 1}
              className="px-5 py-2.5 rounded-xl border border-white/10 hover:bg-white/5 text-muted hover:text-foreground text-sm font-medium transition disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-1.5"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            <button
              type="button"
              onClick={handleNext}
              disabled={
                (currentStep === 1 && !canProceedStep1) ||
                (currentStep === 2 && !canProceedStep2) ||
                (currentStep === 3 && !canProceedStep3)
              }
              className="px-6 py-2.5 rounded-xl bg-gold text-background hover:bg-gold/90 text-sm font-bold transition disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5 shadow-md cursor-pointer"
            >
              <span>Continue to Step {currentStep + 1}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default BookingFlow;

