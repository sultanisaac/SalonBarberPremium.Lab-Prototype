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
import { submitBooking, fetchAllBookings, type Booking } from "@/actions/booking";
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
        if (data.success && Array.isArray(data.fullyBookedDates)) {
          setFullyBookedDates(data.fullyBookedDates);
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

  // Submission state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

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

  // Check which time slots on the selected date are already booked (normalized hour)
  const bookedTimeSlots = useMemo(() => {
    return existingBookings
      .filter((b) => {
        if (b.date !== selectedDate) return false;
        return b.status === "confirmed" || b.status === "pending";
      })
      .map((b) => {
        const hour = parseInt(b.time.split(":")[0], 10);
        return `${hour < 10 ? "0" : ""}${hour}:00`;
      });
  }, [existingBookings, selectedDate]);

  // Auto-adjust selectedTime if the current slot is or becomes booked
  useEffect(() => {
    if (bookedTimeSlots.includes(selectedTime)) {
      const firstAvailable = TIME_SLOTS.find((s) => !bookedTimeSlots.includes(s));
      if (firstAvailable) {
        setSelectedTime(firstAvailable);
      }
    }
  }, [bookedTimeSlots, selectedTime]);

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
  const canProceedStep2 = selectedDate && selectedTime && !bookedTimeSlots.includes(selectedTime);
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

      {/* Main Grid: Left Steps + Right Live Sticky Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN: Wizard Steps (8 Cols) */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {/* STEP 1: Services Selection */}
          {currentStep === 1 && (
            <div className="glass-card p-6 md:p-8 border border-white/10 animate-in fade-in duration-300">
              <div className="mb-6">
                <h2 className="text-2xl font-display text-gold font-bold">1. Select Your Services</h2>
                <p className="text-sm text-muted mt-1">
                  Choose one or multiple treatments. Pricing and duration update live in your summary.
                </p>
              </div>

              {/* Category Pills */}
              <div className="flex gap-2 overflow-x-auto pb-4 mb-6 scrollbar-hide">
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

              {/* Services Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredServices.map((service) => {
                  const isChecked = selectedServiceIds.includes(service.id);
                  return (
                    <div
                      key={service.id}
                      onClick={() => toggleService(service.id)}
                      className={cn(
                        "p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between group",
                        isChecked
                          ? "bg-gold/10 border-gold shadow-[0_0_20px_rgba(201,169,110,0.15)] ring-1 ring-gold"
                          : "bg-white/5 border-white/10 hover:border-gold/30 hover:bg-white/[0.07]"
                      )}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <h3 className="font-display font-semibold text-base text-foreground group-hover:text-gold transition-colors">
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
                        <p className="text-xs text-muted leading-relaxed mb-4">{service.overview}</p>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-white/5 text-xs">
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

          {/* STEP 2: Schedule & Barber Selection */}
          {currentStep === 2 && (
            <div className="glass-card p-6 md:p-8 border border-white/10 animate-in fade-in duration-300">
              <div className="mb-6">
                <h2 className="text-2xl font-display text-gold font-bold">2. Choose Date & Time</h2>
                <p className="text-sm text-muted mt-1">
                  Select your preferred appointment slot and specialist. Booked slots are locked in real-time.
                </p>
              </div>

              {/* Interactive Luxury Mini-Calendar */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-mono text-muted uppercase tracking-wider flex items-center gap-1.5">
                    <CalendarIcon className="w-3.5 h-3.5 text-gold" />
                    <span>Select Appointment Date</span>
                  </label>
                  <span className="text-[11px] text-muted font-mono flex items-center gap-1">
                    {isLoadingAvailability ? (
                      <>
                        <Loader2 className="w-3 h-3 animate-spin text-gold" />
                        <span>Syncing live calendar...</span>
                      </>
                    ) : (
                      <span className="text-emerald-400/80 flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        Live Calendar Synced
                      </span>
                    )}
                  </span>
                </div>

                <BookingCalendar
                  selectedDate={selectedDate}
                  onSelectDate={(newDate) => {
                    setSelectedDate(newDate);
                  }}
                  fullyBookedDates={fullyBookedDates}
                />
              </div>

              {/* Time Slots Grid with Real-time Double Booking Lockout */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-mono text-muted uppercase tracking-wider">
                    Available Time Slots (WIB)
                  </label>
                  <span className="text-[11px] text-muted font-mono">
                    Salon Hours: 09:00 - 22:00
                  </span>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
                  {TIME_SLOTS.map((slot) => {
                    const isBooked = bookedTimeSlots.includes(slot);
                    const isSelected = selectedTime === slot;

                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={isBooked}
                        onClick={() => setSelectedTime(slot)}
                        className={cn(
                          "py-3 px-2 rounded-xl text-xs font-mono font-medium border transition-all flex flex-col items-center justify-center gap-1",
                          isBooked
                            ? "bg-white/5 border-red-500/20 text-muted/40 cursor-not-allowed line-through"
                            : isSelected
                            ? "bg-gold text-background border-gold font-bold shadow-[0_0_15px_rgba(201,169,110,0.4)]"
                            : "bg-white/5 border-white/10 text-foreground hover:border-gold/50 hover:bg-white/10"
                        )}
                      >
                        <span>{slot}</span>
                        {isBooked ? (
                          <span className="text-[9px] uppercase font-sans text-red-400 no-underline">
                            Booked
                          </span>
                        ) : (
                          <span className="text-[9px] opacity-70">WIB</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Preferred Barber */}
              <div>
                <label className="block text-xs font-mono text-muted uppercase tracking-wider mb-2">
                  Preferred Specialist / Barber
                </label>
                <select
                  value={selectedBarber}
                  onChange={(e) => setSelectedBarber(e.target.value)}
                  className="w-full bg-background/60 border border-white/10 rounded-xl px-4 py-3 text-foreground text-sm focus:outline-none focus:border-gold transition cursor-pointer"
                >
                  {AVAILABLE_BARBERS.map((barber) => (
                    <option key={barber} value={barber} className="bg-background text-foreground">
                      {barber}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* STEP 3: Client Details */}
          {currentStep === 3 && (
            <div className="glass-card p-6 md:p-8 border border-white/10 animate-in fade-in duration-300">
              <div className="mb-6">
                <h2 className="text-2xl font-display text-gold font-bold">3. Contact Details</h2>
                <p className="text-sm text-muted mt-1">
                  We will send your instant booking confirmation receipt and tracking link here.
                </p>
              </div>

              <div className="flex flex-col gap-5">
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

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
            </div>
          )}

          {/* STEP 4: Review & Final Confirmation */}
          {currentStep === 4 && (
            <div className="glass-card p-6 md:p-8 border border-white/10 animate-in fade-in duration-300">
              <div className="mb-6">
                <h2 className="text-2xl font-display text-gold font-bold">4. Review & Confirm</h2>
                <p className="text-sm text-muted mt-1">
                  Please review your reservation summary before finalizing.
                </p>
              </div>

              {/* Review Summary Breakdown */}
              <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-6 flex flex-col gap-4">
                <div className="flex items-center justify-between pb-4 border-b border-white/10">
                  <span className="text-xs font-mono text-muted uppercase">Selected Services</span>
                  <button
                    onClick={() => setCurrentStep(1)}
                    className="text-xs text-gold hover:underline"
                  >
                    Edit
                  </button>
                </div>

                <div className="flex flex-col gap-2">
                  {selectedServices.map((s) => (
                    <div key={s.id} className="flex justify-between items-center text-sm">
                      <span className="text-foreground">{s.name}</span>
                      <span className="font-mono text-gold">{s.price}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-xs font-mono text-muted uppercase block">Date & Time</span>
                    <span className="text-foreground font-semibold">
                      {selectedDate} at {selectedTime} WIB
                    </span>
                  </div>
                  <div>
                    <span className="text-xs font-mono text-muted uppercase block">Specialist</span>
                    <span className="text-foreground font-semibold">{selectedBarber}</span>
                  </div>
                  <div>
                    <span className="text-xs font-mono text-muted uppercase block">Client Name</span>
                    <span className="text-foreground font-semibold">{clientName}</span>
                  </div>
                  <div>
                    <span className="text-xs font-mono text-muted uppercase block">Contact</span>
                    <span className="text-foreground font-semibold">
                      {clientPhone} ({clientEmail})
                    </span>
                  </div>
                </div>
              </div>

              {/* What Happens Next Card */}
              <div className="p-5 rounded-2xl bg-gold/10 border border-gold/30 mb-6 flex items-start gap-3.5">
                <Sparkles className="w-5 h-5 text-gold shrink-0 mt-0.5" />
                <div className="text-xs leading-relaxed text-foreground/90">
                  <span className="font-bold text-gold block text-sm mb-1">
                    What Happens Next?
                  </span>
                  1. You will receive an immediate automated confirmation email with your unique{" "}
                  <strong>#XXXXXXXX</strong> booking code.
                  <br />
                  2. You can track your status live, add the appointment to Google or Apple Calendar with
                  alarms, and chat directly with our concierge on WhatsApp.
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
            <div className="flex items-center justify-between pt-2">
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

        {/* RIGHT COLUMN: Sticky Live Summary Sidebar (4 Cols) */}
        <aside className="lg:col-span-4 sticky top-28 w-full flex flex-col gap-4">
          <div className="glass-card p-6 border border-white/10 shadow-2xl relative overflow-hidden">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/10">
              <h3 className="font-display font-bold text-lg text-gold flex items-center gap-2">
                <Scissors className="w-4 h-4" />
                <span>Live Reservation Summary</span>
              </h3>
              <span className="text-[10px] font-mono text-muted uppercase bg-white/5 border border-white/10 px-2 py-0.5 rounded-full">
                Step {currentStep} of 4
              </span>
            </div>

            {/* Selected Items List */}
            <div className="flex flex-col gap-3 mb-5 max-h-60 overflow-y-auto pr-1">
              {selectedServices.map((service) => (
                <div
                  key={service.id}
                  className="p-3 rounded-xl bg-white/5 border border-white/5 flex items-start justify-between gap-2 text-xs"
                >
                  <div className="flex flex-col gap-0.5">
                    <span className="font-semibold text-foreground">{service.name}</span>
                    <span className="text-[11px] font-mono text-muted">{service.duration}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono text-gold font-bold">{service.price}</span>
                    <button
                      type="button"
                      onClick={() => removeService(service.id)}
                      className="text-muted hover:text-red-400 transition p-1"
                      title="Remove service"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Live Tally Totals */}
            <div className="pt-4 border-t border-white/10 flex flex-col gap-2">
              <div className="flex justify-between items-center text-xs text-muted font-mono">
                <span>Est. Duration:</span>
                <span className="text-foreground font-medium flex items-center gap-1">
                  <Clock className="w-3 h-3 text-gold" />
                  <span>{totalDuration} mins</span>
                </span>
              </div>

              <div className="flex justify-between items-center pt-2 border-t border-dashed border-white/10">
                <span className="font-display text-sm text-foreground">Total Price:</span>
                <span className="font-display text-2xl font-bold text-gold">
                  {formatIDR(totalPrice)}
                </span>
              </div>
            </div>

            {/* Schedule Recap */}
            <div className="mt-5 pt-4 border-t border-white/10 bg-white/[0.02] -mx-6 -mb-6 p-6 flex flex-col gap-2 text-xs text-muted">
              <div className="flex items-center gap-2">
                <CalendarIcon className="w-3.5 h-3.5 text-gold" />
                <span className="text-foreground font-medium">
                  {selectedDate} at {selectedTime} WIB
                </span>
              </div>
              <div className="flex items-center gap-2">
                <User className="w-3.5 h-3.5 text-gold" />
                <span className="text-foreground font-medium">{selectedBarber}</span>
              </div>
            </div>
          </div>

          {/* Trust Guarantees */}
          <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 flex items-center gap-3 text-xs text-muted">
            <ShieldCheck className="w-5 h-5 text-gold shrink-0" />
            <span>
              Free cancellation up to 2 hours before appointment. No upfront payment required.
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default BookingFlow;

