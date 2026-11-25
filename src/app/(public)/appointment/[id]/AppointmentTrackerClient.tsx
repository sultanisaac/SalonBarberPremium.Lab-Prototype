// src/app/(public)/appointment/[id]/AppointmentTrackerClient.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  CheckCircle2,
  Copy,
  Check,
  MessageSquare,
  CalendarPlus,
  Download,
  AlertTriangle,
  Scissors,
  User,
  ExternalLink,
  ChevronLeft,
  CalendarClock,
  XCircle,
  Loader2,
  ShieldAlert,
} from "lucide-react";
import {
  rescheduleBookingAction,
  customerCancelBookingAction,
  type Booking,
} from "@/actions/booking";
import { BRAND_CONFIG } from "@/config/brand";
import { getGoogleCalendarUrl, downloadIcsCalendar } from "@/lib/calendarSync";
import { getClinicWhatsAppUrl } from "@/lib/whatsapp";
import { formatIDR, TIME_SLOTS } from "@/data/servicesData";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface AppointmentTrackerClientProps {
  initialBooking: Booking;
}

export function AppointmentTrackerClient({ initialBooking }: AppointmentTrackerClientProps) {
  const [booking, setBooking] = useState<Booking>(initialBooking);
  const [copied, setCopied] = useState(false);

  // Self-service Reschedule & Cancel states
  const [activeAction, setActiveAction] = useState<"none" | "reschedule" | "cancel">("none");
  const [newDate, setNewDate] = useState<string>(initialBooking.date);
  const [newTime, setNewTime] = useState<string>(initialBooking.time);
  const [cancelReason, setCancelReason] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  // Check 2-hour policy window
  const appointmentDateTime = new Date(`${booking.date}T${booking.time}:00`);
  const hoursUntilAppointment = !isNaN(appointmentDateTime.getTime())
    ? (appointmentDateTime.getTime() - Date.now()) / (1000 * 60 * 60)
    : 24;
  const isWithinTwoHourLock = hoursUntilAppointment < 2;

  const handleCustomerReschedule = async () => {
    setIsProcessing(true);
    try {
      const res = await rescheduleBookingAction({
        id: booking.id,
        date: newDate,
        time: newTime,
        barber: booking.barber,
        enforceTwoHourWindow: true,
      });

      if (!res.success) {
        toast.error(res.error || "Unable to reschedule to that slot.");
        setIsProcessing(false);
        return;
      }

      if (res.booking) {
        setBooking(res.booking);
      } else {
        setBooking((prev) => ({ ...prev, date: newDate, time: newTime }));
      }
      toast.success(`Your appointment has been rescheduled to ${newDate} at ${newTime} WIB!`);
      setActiveAction("none");
    } catch {
      toast.error("Failed to reschedule appointment.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCustomerCancel = async () => {
    setIsProcessing(true);
    try {
      const res = await customerCancelBookingAction({
        id: booking.id,
        reason: cancelReason.trim() || "Cancelled by client online",
      });

      if (!res.success) {
        toast.error(res.error || "Unable to cancel appointment.");
        setIsProcessing(false);
        return;
      }

      setBooking((prev) => ({
        ...prev,
        status: "cancelled",
        cancelReason: cancelReason.trim() || "Cancelled by client online",
      }));
      toast.success("Your appointment has been cancelled and the slot has been released.");
      setActiveAction("none");
    } catch {
      toast.error("Failed to cancel appointment.");
    } finally {
      setIsProcessing(false);
    }
  };

  const code = `#${booking.id.slice(0, 8).toUpperCase()}`;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(code.replace("#", ""));
    setCopied(true);
    toast.success("Booking reference code copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadIcs = () => {
    downloadIcsCalendar({
      title: `${BRAND_CONFIG.name}: ${booking.service || booking.treatment}`,
      treatment: booking.service || booking.treatment || "Grooming Appointment",
      patientName: booking.name,
      date: booking.date,
      time: booking.time,
      bookingId: booking.id,
      durationMinutes: booking.durationMinutes || 60,
    });
    toast.success("Apple / Outlook .ics calendar file downloaded with reminder alarms!");
  };

  const googleCalendarUrl = getGoogleCalendarUrl({
    treatment: booking.service || booking.treatment || "Grooming Appointment",
    patientName: booking.name,
    date: booking.date,
    time: booking.time,
    bookingId: booking.id,
    durationMinutes: booking.durationMinutes || 60,
  });

  const clinicWhatsAppUrl = getClinicWhatsAppUrl(booking.id, booking.name);

  // Status mapping
  const isDeclinedOrCancelled = booking.status === "declined" || booking.status === "cancelled";
  const stepIndex =
    booking.status === "confirmed" ? 3 : booking.status === "pending" ? 2 : 1;

  const steps = [
    { number: 1, title: "Reservation Received", desc: "Request logged in booking registry" },
    { number: 2, title: "Staff Review", desc: "Verifying barber & station readiness" },
    { number: 3, title: "Slot Confirmed", desc: "Appointment locked in salon schedule" },
  ];

  return (
    <div className="flex flex-col gap-8 animate-in fade-in duration-400">
      {/* Top Navigation */}
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-gold transition font-mono uppercase"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </Link>
        <span className="text-xs font-mono text-muted uppercase">Live Tracking Portal</span>
      </div>

      {/* Header Banner */}
      <div className="glass-card p-6 md:p-8 border border-white/10 text-center relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-1 bg-gold shadow-[0_0_20px_#C9A96E]" />

        <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 px-3 py-1.5 rounded-full mb-4">
          <span className="text-xs font-mono text-muted uppercase">Booking Code:</span>
          <span className="font-mono text-gold font-bold tracking-wider">{code}</span>
          <button
            onClick={handleCopyCode}
            className="p-1 hover:text-gold text-muted transition"
            title="Copy code"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </div>

        <h1 className="text-3xl md:text-4xl font-display text-foreground font-bold mb-2">
          Appointment Status
        </h1>
        <p className="text-sm text-muted max-w-lg mx-auto">
          Thank you, <strong className="text-foreground">{booking.name}</strong>. Here is the live status
          of your reservation at {BRAND_CONFIG.name}.
        </p>

        {/* Status Stepper */}
        {!isDeclinedOrCancelled ? (
          <div className="mt-10 max-w-2xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
              {steps.map((st) => {
                const isPassed = stepIndex >= st.number;
                const isCurrent = stepIndex === st.number;

                return (
                  <div
                    key={st.number}
                    className="flex flex-col items-center text-center relative z-10"
                  >
                    <div
                      className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm mb-3 border transition-all duration-300",
                        isPassed
                          ? "bg-gold text-background border-gold shadow-[0_0_15px_rgba(201,169,110,0.5)]"
                          : "bg-white/5 text-muted border-white/10"
                      )}
                    >
                      {isPassed ? <CheckCircle2 className="w-5 h-5 stroke-[2.5]" /> : st.number}
                    </div>
                    <span
                      className={cn(
                        "text-sm font-display font-semibold mb-1",
                        isCurrent ? "text-gold" : isPassed ? "text-foreground" : "text-muted"
                      )}
                    >
                      {st.title}
                    </span>
                    <span className="text-xs text-muted max-w-[180px]">{st.desc}</span>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="mt-8 p-5 rounded-2xl bg-red-500/10 border border-red-500/30 text-left max-w-lg mx-auto">
            <div className="flex items-center gap-2 text-red-400 font-bold mb-1">
              <AlertTriangle className="w-5 h-5" />
              <span className="uppercase text-sm tracking-wide">
                Appointment {booking.status}
              </span>
            </div>
            <p className="text-xs text-foreground/80 leading-relaxed">
              {booking.cancelReason
                ? `Reason: ${booking.cancelReason}`
                : "This appointment has been cancelled or declined. Please contact our concierge or book a new slot."}
            </p>
          </div>
        )}
      </div>

      {/* Appointment Breakdown Card */}
      <div className="glass-card p-6 md:p-8 border border-white/10">
        <h2 className="text-xl font-display text-gold mb-6 pb-4 border-b border-white/10 flex items-center gap-2">
          <Scissors className="w-5 h-5" />
          <span>Appointment Details</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 text-sm">
          <div>
            <span className="text-xs font-mono text-muted uppercase block mb-1">Service / Treatments</span>
            <span className="text-foreground font-semibold text-base">
              {booking.service || booking.treatment}
            </span>
          </div>

          <div>
            <span className="text-xs font-mono text-muted uppercase block mb-1">Date & Time</span>
            <span className="text-foreground font-semibold text-base flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-gold" />
              <span>
                {booking.date} at {booking.time} WIB
              </span>
            </span>
          </div>

          <div>
            <span className="text-xs font-mono text-muted uppercase block mb-1">Specialist</span>
            <span className="text-foreground font-semibold text-base flex items-center gap-1.5">
              <User className="w-4 h-4 text-gold" />
              <span>{booking.barber || "Any Specialist"}</span>
            </span>
          </div>

          <div>
            <span className="text-xs font-mono text-muted uppercase block mb-1">Salon Location</span>
            <span className="text-foreground">{BRAND_CONFIG.clinicAddress}</span>
          </div>

          <div>
            <span className="text-xs font-mono text-muted uppercase block mb-1">Client Contact</span>
            <span className="text-foreground">
              {booking.name} ({booking.phone})
            </span>
          </div>

          <div>
            <span className="text-xs font-mono text-muted uppercase block mb-1">Total Fee</span>
            <span className="font-mono text-gold font-bold text-lg">
              {booking.totalPrice !== undefined ? formatIDR(booking.totalPrice) : "Complimentary Consultation"}
            </span>
          </div>
        </div>

        {booking.moreInfo && (
          <div className="mt-6 pt-4 border-t border-white/10">
            <span className="text-xs font-mono text-muted uppercase block mb-1">Special Notes</span>
            <p className="text-xs text-foreground/80 bg-white/5 p-3 rounded-xl border border-white/5">
              {booking.moreInfo}
            </p>
          </div>
        )}
      </div>

      {/* 1-Click Interactive Action Center */}
      <div className="glass-card p-6 md:p-8 border border-white/10">
        <h2 className="text-xl font-display text-gold mb-2">1-Click Actions & Calendar Sync</h2>
        <p className="text-xs text-muted mb-6">
          Add this event to your calendar with pre-configured 24h & 2h reminder alarms, or reach our concierge directly.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3.5">
          {/* 1. Google Calendar */}
          <a
            href={googleCalendarUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="p-4 rounded-xl bg-white/5 hover:bg-gold/15 border border-white/10 hover:border-gold/40 transition-all flex flex-col justify-between text-left group"
          >
            <div className="flex items-center justify-between mb-3">
              <CalendarPlus className="w-5 h-5 text-gold group-hover:scale-110 transition-transform" />
              <ExternalLink className="w-3.5 h-3.5 text-muted group-hover:text-gold" />
            </div>
            <div>
              <span className="font-semibold text-sm text-foreground block">Google Calendar</span>
              <span className="text-[11px] text-muted">1-Click web sync</span>
            </div>
          </a>

          {/* 2. Apple / Outlook .ics */}
          <button
            onClick={handleDownloadIcs}
            className="p-4 rounded-xl bg-white/5 hover:bg-gold/15 border border-white/10 hover:border-gold/40 transition-all flex flex-col justify-between text-left group cursor-pointer"
          >
            <div className="flex items-center justify-between mb-3">
              <Download className="w-5 h-5 text-gold group-hover:scale-110 transition-transform" />
              <span className="text-[10px] font-mono text-gold bg-gold/10 px-1.5 py-0.5 rounded">.ICS</span>
            </div>
            <div>
              <span className="font-semibold text-sm text-foreground block">Apple / Outlook</span>
              <span className="text-[11px] text-muted">Dual alarms (24h & 2h)</span>
            </div>
          </button>

          {/* 3. WhatsApp Direct Chat */}
          <a
            href={clinicWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="p-4 rounded-xl bg-green-500/10 hover:bg-green-500/20 border border-green-500/30 hover:border-green-500/50 transition-all flex flex-col justify-between text-left group"
          >
            <div className="flex items-center justify-between mb-3">
              <MessageSquare className="w-5 h-5 text-green-400 group-hover:scale-110 transition-transform" />
              <ExternalLink className="w-3.5 h-3.5 text-green-400/70" />
            </div>
            <div>
              <span className="font-semibold text-sm text-green-400 block">WhatsApp Concierge</span>
              <span className="text-[11px] text-green-400/70">Chat with salon</span>
            </div>
          </a>

          {/* 4. Google Maps Directions */}
          <a
            href={BRAND_CONFIG.googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="p-4 rounded-xl bg-white/5 hover:bg-gold/15 border border-white/10 hover:border-gold/40 transition-all flex flex-col justify-between text-left group"
          >
            <div className="flex items-center justify-between mb-3">
              <MapPin className="w-5 h-5 text-gold group-hover:scale-110 transition-transform" />
              <ExternalLink className="w-3.5 h-3.5 text-muted group-hover:text-gold" />
            </div>
            <div>
              <span className="font-semibold text-sm text-foreground block">Get Directions</span>
              <span className="text-[11px] text-muted">Open in Google Maps</span>
            </div>
          </a>
        </div>
      </div>

      {/* Customer Self-Service Reschedule & Cancellation Card (2-Hour Policy Guard) */}
      {!isDeclinedOrCancelled && (
        <div className="glass-card p-6 md:p-8 border border-white/10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-display text-gold mb-1">
                Manage Your Reservation
              </h2>
              <p className="text-xs text-muted">
                Free online rescheduling or cancellation is available up to 2 hours before your appointment time.
              </p>
            </div>

            {!isWithinTwoHourLock && (
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setNewDate(booking.date);
                    setNewTime(booking.time);
                    setActiveAction(activeAction === "reschedule" ? "none" : "reschedule");
                  }}
                  className={cn(
                    "px-4 py-2 rounded-xl text-xs font-semibold border transition flex items-center gap-1.5 cursor-pointer",
                    activeAction === "reschedule"
                      ? "bg-gold text-background border-gold font-bold"
                      : "bg-white/5 hover:bg-gold/15 text-foreground border-white/15 hover:border-gold/40"
                  )}
                >
                  <CalendarClock className="w-4 h-4 text-gold" />
                  <span>Reschedule Slot</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setActiveAction(activeAction === "cancel" ? "none" : "cancel")
                  }
                  className={cn(
                    "px-4 py-2 rounded-xl text-xs font-semibold border transition flex items-center gap-1.5 cursor-pointer",
                    activeAction === "cancel"
                      ? "bg-red-500/20 text-red-300 border-red-500/50"
                      : "bg-white/5 hover:bg-red-500/10 text-red-400 border-red-500/25"
                  )}
                >
                  <XCircle className="w-4 h-4" />
                  <span>Cancel Booking</span>
                </button>
              </div>
            )}
          </div>

          {isWithinTwoHourLock && (
            <div className="mt-4 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3 text-xs text-amber-300">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                Your appointment is within the 2-hour lock window (or has already started). For urgent changes, please chat directly with our concierge via WhatsApp above.
              </span>
            </div>
          )}

          {/* Inline Reschedule Panel */}
          {activeAction === "reschedule" && !isWithinTwoHourLock && (
            <div className="mt-5 pt-5 border-t border-white/10 space-y-4 animate-in fade-in duration-200">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-muted uppercase mb-1.5">
                    Select New Date
                  </label>
                  <input
                    type="date"
                    min={new Date().toISOString().split("T")[0]}
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                    className="w-full bg-background/80 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm font-mono text-foreground focus:outline-none focus:border-gold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-muted uppercase mb-1.5">
                    Select New Time (WIB)
                  </label>
                  <select
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    className="w-full bg-background/80 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm font-mono text-foreground focus:outline-none focus:border-gold cursor-pointer"
                  >
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot} className="bg-[#121214]">
                        {slot} WIB
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setActiveAction("none")}
                  className="px-4 py-2 rounded-xl border border-white/10 text-xs text-muted hover:text-foreground cursor-pointer"
                >
                  Keep Current Time
                </button>
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={handleCustomerReschedule}
                  className="px-5 py-2 rounded-xl bg-gold text-background font-bold text-xs hover:bg-gold/90 transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {isProcessing && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Confirm New Date & Time</span>
                </button>
              </div>
            </div>
          )}

          {/* Inline Cancel Panel */}
          {activeAction === "cancel" && !isWithinTwoHourLock && (
            <div className="mt-5 pt-5 border-t border-white/10 space-y-3 animate-in fade-in duration-200">
              <label className="block text-xs font-mono text-muted uppercase">
                Reason for Cancellation (Optional)
              </label>
              <input
                type="text"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="e.g. Schedule change, need to rebook later..."
                className="w-full bg-background/80 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs text-foreground focus:outline-none focus:border-red-400"
              />
              <div className="flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setActiveAction("none")}
                  className="px-4 py-2 rounded-xl border border-white/10 text-xs text-muted hover:text-foreground cursor-pointer"
                >
                  Keep Reservation
                </button>
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={handleCustomerCancel}
                  className="px-5 py-2 rounded-xl bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 text-red-300 font-bold text-xs transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {isProcessing && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Confirm Cancellation</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default AppointmentTrackerClient;

