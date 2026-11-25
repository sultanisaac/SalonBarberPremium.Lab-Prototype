// src/components/CreateAppointmentModal.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  X,
  Calendar as CalendarIcon,
  Clock,
  User,
  Phone,
  Mail,
  Scissors,
  FileText,
  ShieldCheck,
  Loader2,
  Plus,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  SERVICES_DATA,
  AVAILABLE_BARBERS,
  TIME_SLOTS,
  formatIDR,
} from "@/data/servicesData";
import { submitBooking, updateStatusAction, type Booking } from "@/actions/booking";
import { toast } from "sonner";

interface CreateAppointmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: (booking: Booking) => void;
  initialDate?: string;
  initialTime?: string;
  initialClient?: {
    name?: string;
    email?: string;
    phone?: string;
    barber?: string;
  };
}

export function CreateAppointmentModal({
  isOpen,
  onClose,
  onCreated,
  initialDate,
  initialTime,
  initialClient,
}: CreateAppointmentModalProps) {
  const router = useRouter();
  const todayStr = new Date().toISOString().split("T")[0];

  const [name, setName] = useState(initialClient?.name || "");
  const [email, setEmail] = useState(initialClient?.email || "");
  const [phone, setPhone] = useState(initialClient?.phone || "");
  const [serviceId, setServiceId] = useState(SERVICES_DATA[1].id); // default to Fade
  const [barber, setBarber] = useState(
    initialClient?.barber || AVAILABLE_BARBERS[0]
  );
  const [date, setDate] = useState(initialDate || todayStr);
  const [time, setTime] = useState(initialTime || "10:00");
  const [status, setStatus] = useState<"confirmed" | "pending">("confirmed");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      if (initialDate) setDate(initialDate);
      if (initialTime) setTime(initialTime);
      if (initialClient) {
        if (initialClient.name) setName(initialClient.name);
        if (initialClient.email) setEmail(initialClient.email);
        if (initialClient.phone) setPhone(initialClient.phone);
        if (initialClient.barber) setBarber(initialClient.barber);
      }
    }
  }, [isOpen, initialDate, initialTime, initialClient]);

  if (!isOpen) return null;

  const selectedService = SERVICES_DATA.find((s) => s.id === serviceId) || SERVICES_DATA[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!name.trim()) {
      setErrorMessage("Client name is required.");
      return;
    }

    if (!phone.trim()) {
      setErrorMessage("Client phone number is required.");
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await submitBooking({
        fullName: name,
        email: email || `${name.toLowerCase().replace(/\s+/g, "")}@client.local`,
        phone,
        treatment: selectedService.name,
        barber,
        date,
        time,
        moreInfo: notes,
        totalPrice: selectedService.numericPrice,
        durationMinutes: selectedService.numericMinutes,
      });

      if (!res.success || !res.booking) {
        setErrorMessage(res.error || "Failed to schedule appointment.");
        setIsSubmitting(false);
        return;
      }

      let finalBooking = res.booking;

      // If admin selected "confirmed", update it immediately
      if (status === "confirmed" && finalBooking.status !== "confirmed") {
        await updateStatusAction(finalBooking.id, "confirmed");
        finalBooking = { ...finalBooking, status: "confirmed" };
      }

      toast.success(`Appointment scheduled for ${name} on ${date} at ${time}!`);
      onCreated(finalBooking);
      router.refresh();
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to create appointment.";
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-[110] flex items-center justify-center p-4">
        <div className="absolute inset-0 cursor-pointer" onClick={onClose} />
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="relative w-full max-w-lg bg-[#121214] border border-gold/30 shadow-[0_20px_60px_rgba(0,0,0,0.95)] rounded-2xl max-h-[90vh] overflow-y-auto p-6 z-10 flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/10">
            <div>
              <h2 className="font-display text-xl text-gold font-bold flex items-center gap-2">
                <Plus className="w-5 h-5" />
                <span>New Calendar Appointment</span>
              </h2>
              <p className="text-xs text-muted mt-0.5">
                Schedule a client reservation directly on the calendar.
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-muted hover:text-white bg-white/5 hover:bg-white/10 rounded-full transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4 text-xs">
            {/* Client Name & Phone */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-muted font-mono uppercase text-[10px] mb-1 flex items-center gap-1">
                  <User className="w-3 h-3 text-gold" />
                  <span>Client Name *</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Budi Santoso"
                  className="w-full bg-background/60 border border-white/10 rounded-xl px-3 py-2 text-foreground text-xs focus:outline-none focus:border-gold transition"
                />
              </div>

              <div>
                <label className="block text-muted font-mono uppercase text-[10px] mb-1 flex items-center gap-1">
                  <Phone className="w-3 h-3 text-gold" />
                  <span>Phone / WhatsApp *</span>
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0812-3456-7890"
                  className="w-full bg-background/60 border border-white/10 rounded-xl px-3 py-2 text-foreground text-xs focus:outline-none focus:border-gold transition"
                />
              </div>
            </div>

            {/* Email Address */}
            <div>
              <label className="block text-muted font-mono uppercase text-[10px] mb-1 flex items-center gap-1">
                <Mail className="w-3 h-3 text-gold" />
                <span>Email Address</span>
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="client@example.com (optional)"
                className="w-full bg-background/60 border border-white/10 rounded-xl px-3 py-2 text-foreground text-xs focus:outline-none focus:border-gold transition"
              />
            </div>

            {/* Service / Treatment & Barber */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-muted font-mono uppercase text-[10px] mb-1 flex items-center gap-1">
                  <Scissors className="w-3 h-3 text-gold" />
                  <span>Service / Treatment *</span>
                </label>
                <select
                  value={serviceId}
                  onChange={(e) => setServiceId(e.target.value)}
                  className="w-full bg-background/60 border border-white/10 rounded-xl px-3 py-2 text-foreground text-xs focus:outline-none focus:border-gold transition cursor-pointer"
                >
                  {SERVICES_DATA.map((s) => (
                    <option key={s.id} value={s.id} className="bg-background text-foreground">
                      {s.name} ({s.price})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-muted font-mono uppercase text-[10px] mb-1 flex items-center gap-1">
                  <User className="w-3 h-3 text-gold" />
                  <span>Barber / Specialist</span>
                </label>
                <select
                  value={barber}
                  onChange={(e) => setBarber(e.target.value)}
                  className="w-full bg-background/60 border border-white/10 rounded-xl px-3 py-2 text-foreground text-xs focus:outline-none focus:border-gold transition cursor-pointer"
                >
                  {AVAILABLE_BARBERS.map((b) => (
                    <option key={b} value={b} className="bg-background text-foreground">
                      {b}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Date & Time */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-muted font-mono uppercase text-[10px] mb-1 flex items-center gap-1">
                  <CalendarIcon className="w-3 h-3 text-gold" />
                  <span>Date *</span>
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-background/60 border border-white/10 rounded-xl px-3 py-2 text-foreground text-xs font-mono focus:outline-none focus:border-gold transition"
                />
              </div>

              <div>
                <label className="block text-muted font-mono uppercase text-[10px] mb-1 flex items-center gap-1">
                  <Clock className="w-3 h-3 text-gold" />
                  <span>Time Slot (WIB) *</span>
                </label>
                <select
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full bg-background/60 border border-white/10 rounded-xl px-3 py-2 text-foreground text-xs font-mono focus:outline-none focus:border-gold transition cursor-pointer"
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot} className="bg-background text-foreground">
                      {slot} WIB
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Initial Status Selector */}
            <div>
              <label className="block text-muted font-mono uppercase text-[10px] mb-1.5 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3 text-gold" />
                <span>Initial Status</span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setStatus("confirmed")}
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    status === "confirmed"
                      ? "bg-green-500/20 text-green-400 border-green-500/50 shadow-sm"
                      : "bg-white/5 text-muted border-white/10 hover:border-white/20"
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-green-400" />
                  <span>Confirmed (Default)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setStatus("pending")}
                  className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    status === "pending"
                      ? "bg-amber-500/20 text-amber-400 border-amber-500/50 shadow-sm"
                      : "bg-white/5 text-muted border-white/10 hover:border-white/20"
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-amber-400" />
                  <span>Pending Review</span>
                </button>
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-muted font-mono uppercase text-[10px] mb-1 flex items-center gap-1">
                <FileText className="w-3 h-3 text-gold" />
                <span>Admin Notes (Optional)</span>
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Walk-in, phone reservation, special instructions..."
                rows={2}
                className="w-full bg-background/60 border border-white/10 rounded-xl px-3 py-2 text-foreground text-xs focus:outline-none focus:border-gold transition resize-none"
              />
            </div>

            {/* Selected Service Price Tally */}
            <div className="p-3 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between">
              <span className="text-muted">Estimated Fee & Duration:</span>
              <span className="text-gold font-bold font-mono">
                {formatIDR(selectedService.numericPrice)} ({selectedService.duration})
              </span>
            </div>

            {errorMessage && (
              <p className="text-xs text-red-400 font-semibold bg-red-500/10 p-2.5 rounded-lg border border-red-500/20">
                {errorMessage}
              </p>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 bg-gold text-background rounded-xl font-bold text-sm hover:bg-gold/90 transition shadow-lg cursor-pointer flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Scheduling Appointment...</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>Schedule Appointment</span>
                </>
              )}
            </button>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}

