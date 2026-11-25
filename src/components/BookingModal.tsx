// src/components/BookingModal.tsx
"use client";
import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { type Booking } from "@/actions/kv";
import {
  updateStatusAction,
  deleteBookingAction,
  rescheduleBookingAction,
  updateAdminNotesAction,
} from "@/actions/booking";
import {
  X,
  MessageSquare,
  Calendar as CalendarIcon,
  ExternalLink,
  CalendarPlus,
  Download,
  Clock,
  User,
  Phone,
  Mail,
  Scissors,
  ChevronRight,
  Edit3,
  Check,
  Loader2,
  FileText,
} from "lucide-react";
import { getWhatsAppAppointmentUrl } from "@/lib/whatsapp";
import { getGoogleCalendarUrl, downloadIcsCalendar } from "@/lib/calendarSync";
import { AVAILABLE_BARBERS, TIME_SLOTS, formatIDR } from "@/data/servicesData";
import { toast } from "sonner";
import { BRAND_CONFIG } from "@/config/brand";

export function BookingModal({
  booking,
  onClose,
  onUpdated,
}: {
  booking: Booking | null;
  onClose: () => void;
  onUpdated?: (updated: Booking) => void;
}) {
  const [reason, setReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSyncMenu, setShowSyncMenu] = useState(false);

  // Admin Edit / Reschedule state
  const [isEditingSchedule, setIsEditingSchedule] = useState(false);
  const [editDate, setEditDate] = useState(booking?.date || "");
  const [editTime, setEditTime] = useState(booking?.time || "10:00");
  const [editBarber, setEditBarber] = useState(booking?.barber || AVAILABLE_BARBERS[0]);

  // Internal Staff / Barber Notes state
  const [staffNotes, setStaffNotes] = useState(booking?.adminNotes || "");
  const [isSavingNote, setIsSavingNote] = useState(false);

  if (!booking) return null;

  const code = `#${booking.id.slice(0, 8).toUpperCase()}`;

  const handleSaveStaffNote = async () => {
    setIsSavingNote(true);
    try {
      const res = await updateAdminNotesAction({
        id: booking.id,
        adminNotes: staffNotes,
      });
      if (res.success) {
        if (res.booking && onUpdated) {
          onUpdated(res.booking);
        }
        toast.success("Internal staff note saved!");
      } else {
        toast.error(res.error || "Failed to save note");
      }
    } finally {
      setIsSavingNote(false);
    }
  };

  const handleSaveReschedule = async () => {
    setIsSubmitting(true);
    try {
      const res = await rescheduleBookingAction({
        id: booking.id,
        date: editDate,
        time: editTime,
        barber: editBarber,
        enforceTwoHourWindow: false,
      });

      if (!res.success) {
        toast.error(res.error || "Failed to reschedule appointment");
        setIsSubmitting(false);
        return;
      }

      if (res.booking && onUpdated) {
        onUpdated(res.booking);
      }

      toast.success(`Rescheduled to ${editDate} at ${editTime} WIB (${editBarber})`);
      setIsEditingSchedule(false);
    } catch {
      toast.error("Failed to reschedule appointment");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStatusChange = async (status: Booking["status"]) => {
    setIsSubmitting(true);
    try {
      await updateStatusAction(
        booking.id,
        status,
        status === "declined" || status === "cancelled" ? reason : undefined
      );

      // Trigger email notification API
      fetch("/api/notify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "status_update",
          data: { ...booking, status, cancelReason: reason },
        }),
      }).catch(() => {});

      toast.success(`Appointment marked as ${status.toUpperCase()}`);
      onClose();
    } catch (error) {
      console.error(error);
      toast.error("Failed to update status");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (confirm("Are you sure you want to completely delete this booking record?")) {
      setIsSubmitting(true);
      try {
        await deleteBookingAction(booking.id);
        toast.info("Booking record deleted");
        onClose();
      } catch (error) {
        console.error(error);
        toast.error("Failed to delete booking");
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handleDownloadIcs = () => {
    downloadIcsCalendar({
      title: `${BRAND_CONFIG.name}: ${booking.service || booking.treatment}`,
      treatment: booking.service || booking.treatment || "Service",
      patientName: booking.name,
      date: booking.date,
      time: booking.time,
      bookingId: booking.id,
      durationMinutes: booking.durationMinutes || 60,
    });
    toast.success("Downloaded Apple / Outlook .ics calendar file!");
    setShowSyncMenu(false);
  };

  const googleUrl = getGoogleCalendarUrl({
    treatment: booking.service || booking.treatment || "Service",
    patientName: booking.name,
    date: booking.date,
    time: booking.time,
    bookingId: booking.id,
    durationMinutes: booking.durationMinutes || 60,
  });

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/75 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
      >
        <div className="absolute inset-0 cursor-pointer" onClick={onClose} />
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="relative w-full max-w-md bg-[#121214] border border-gold/30 shadow-[0_20px_60px_rgba(0,0,0,0.9)] rounded-2xl max-h-[88vh] overflow-y-auto p-5 flex flex-col"
        >
          {/* Header */}
          <div className="flex justify-between items-center pb-3 mb-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <h2 className="font-display text-xl text-gold font-bold">Booking Details</h2>
              <span className="font-mono text-xs text-muted font-bold">{code}</span>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-muted hover:text-white bg-white/5 hover:bg-white/10 rounded-full transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-col gap-3.5 flex-grow text-xs">
            {/* Status & Timing Bar */}
            <div className="p-3 rounded-xl bg-white/5 border border-white/5 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono text-muted uppercase block">Status</span>
                <span
                  className={`inline-block px-2 py-0.5 mt-0.5 text-[11px] font-semibold uppercase tracking-wider rounded ${
                    booking.status === "confirmed"
                      ? "bg-green-500/20 text-green-400 border border-green-500/30"
                      : booking.status === "pending"
                      ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                      : "bg-red-500/20 text-red-400 border border-red-500/30"
                  }`}
                >
                  {booking.status}
                </span>
              </div>

              <div className="text-right">
                <div className="flex items-center justify-end gap-1.5">
                  <span className="text-[10px] font-mono text-muted uppercase">
                    Schedule ({booking.durationMinutes || 60}m)
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setEditDate(booking.date);
                      setEditTime(booking.time);
                      setEditBarber(booking.barber || AVAILABLE_BARBERS[0]);
                      setIsEditingSchedule(!isEditingSchedule);
                    }}
                    className="text-[10px] font-mono text-gold hover:underline flex items-center gap-0.5 cursor-pointer"
                    title="Reschedule or reassign barber"
                  >
                    <Edit3 className="w-2.5 h-2.5" />
                    <span>{isEditingSchedule ? "Close" : "Reschedule"}</span>
                  </button>
                </div>
                <span className="font-mono text-foreground font-medium text-xs">
                  {booking.date} at {booking.time} WIB
                </span>
              </div>
            </div>

            {/* Inline Admin Reschedule & Barber Reassignment Drawer */}
            {isEditingSchedule && (
              <div className="p-3.5 rounded-xl bg-gold/10 border border-gold/30 space-y-2.5 animate-in fade-in duration-150">
                <span className="text-[10px] font-mono uppercase tracking-wider text-gold font-bold block">
                  Reschedule & Reassign Specialist
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] font-mono text-muted block mb-1">New Date</label>
                    <input
                      type="date"
                      value={editDate}
                      onChange={(e) => setEditDate(e.target.value)}
                      className="w-full bg-background border border-white/15 rounded-lg px-2.5 py-1.5 text-xs font-mono text-foreground focus:outline-none focus:border-gold"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-mono text-muted block mb-1">New Time (WIB)</label>
                    <select
                      value={editTime}
                      onChange={(e) => setEditTime(e.target.value)}
                      className="w-full bg-background border border-white/15 rounded-lg px-2.5 py-1.5 text-xs font-mono text-foreground focus:outline-none focus:border-gold cursor-pointer"
                    >
                      {TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot} className="bg-[#121214]">
                          {slot} WIB
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-[10px] font-mono text-muted block mb-1">Assigned Specialist / Barber</label>
                  <select
                    value={editBarber}
                    onChange={(e) => setEditBarber(e.target.value)}
                    className="w-full bg-background border border-white/15 rounded-lg px-2.5 py-1.5 text-xs text-foreground focus:outline-none focus:border-gold cursor-pointer"
                  >
                    {AVAILABLE_BARBERS.map((barber) => (
                      <option key={barber} value={barber} className="bg-[#121214]">
                        {barber}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setIsEditingSchedule(false)}
                    className="px-3 py-1.5 rounded-lg border border-white/10 text-muted hover:text-foreground text-xs cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={handleSaveReschedule}
                    className="px-3.5 py-1.5 rounded-lg bg-gold text-background font-bold text-xs hover:bg-gold/90 flex items-center gap-1 cursor-pointer disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Check className="w-3 h-3" />
                    )}
                    <span>Save Changes</span>
                  </button>
                </div>
              </div>
            )}

            {/* Client Info Grid */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-2.5 rounded-lg bg-white/5 border border-white/5">
                <span className="text-[10px] font-mono text-muted uppercase block mb-0.5">Client</span>
                <span className="text-foreground font-semibold text-sm truncate block">{booking.name}</span>
              </div>

              <div className="p-2.5 rounded-lg bg-white/5 border border-white/5">
                <span className="text-[10px] font-mono text-muted uppercase block mb-0.5">Barber</span>
                <span className="text-foreground font-medium text-xs truncate block">{booking.barber || "Any"}</span>
              </div>
            </div>

            {/* Service & Fee */}
            <div className="p-2.5 rounded-lg bg-white/5 border border-white/5 flex items-center justify-between gap-2">
              <div>
                <span className="text-[10px] font-mono text-muted uppercase block mb-0.5">
                  Service ({booking.durationMinutes || 60} mins)
                </span>
                <span className="text-foreground font-semibold text-xs leading-snug block">
                  {booking.service || booking.treatment}
                </span>
              </div>
              <div className="text-right shrink-0">
                <span className="text-[10px] font-mono text-muted uppercase block mb-0.5">
                  Fee
                </span>
                <span className="font-mono font-bold text-gold text-sm">
                  {booking.totalPrice ? formatIDR(booking.totalPrice) : "FREE"}
                </span>
              </div>
            </div>

            {/* Contact Row */}
            <div className="p-2.5 rounded-lg bg-white/5 border border-white/5 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono text-muted uppercase block mb-0.5">Contact</span>
                <span className="text-foreground font-mono text-xs block">{booking.phone}</span>
                <span className="text-muted text-[11px] truncate block max-w-[200px]">{booking.email}</span>
              </div>

              <a
                href={getWhatsAppAppointmentUrl(
                  booking.phone,
                  booking.name,
                  booking.service || booking.treatment || "Service",
                  booking.date,
                  booking.time,
                  booking.status,
                  booking.id
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-green-500/15 hover:bg-green-500/25 text-green-400 border border-green-500/30 text-xs font-semibold transition shrink-0"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>
            </div>

            {/* Notes or Reason */}
            {booking.moreInfo && (
              <div className="p-2.5 rounded-lg bg-white/5 border border-white/5">
                <span className="text-[10px] font-mono text-muted uppercase block mb-0.5">Client Notes</span>
                <p className="text-foreground/80 text-xs">{booking.moreInfo}</p>
              </div>
            )}

            {booking.cancelReason && (
              <div className="p-2.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400">
                <span className="text-[10px] font-mono uppercase block mb-0.5">
                  Reason for {booking.status}
                </span>
                <p className="text-xs">{booking.cancelReason}</p>
              </div>
            )}

            {/* Internal Staff / Barber Notes */}
            <div className="p-2.5 rounded-lg bg-white/[0.03] border border-white/10">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-mono text-gold uppercase flex items-center gap-1">
                  <FileText className="w-3 h-3" />
                  <span>Internal Staff / Barber Notes</span>
                </span>
                <button
                  type="button"
                  disabled={isSavingNote}
                  onClick={handleSaveStaffNote}
                  className="text-[10px] font-mono text-gold hover:underline cursor-pointer disabled:opacity-50"
                >
                  {isSavingNote ? "Saving..." : "Save Note"}
                </button>
              </div>
              <input
                type="text"
                value={staffNotes}
                onChange={(e) => setStaffNotes(e.target.value)}
                placeholder="e.g. Fade guard #2, prefers hot towel..."
                className="w-full bg-background/60 border border-white/10 rounded px-2.5 py-1.5 text-xs text-foreground focus:outline-none focus:border-gold"
              />
            </div>

            {/* QUICK ACTIONS ROW: View Live Page, Admin Calendar, Sync Calendar */}
            <div className="pt-2 border-t border-white/10">
              <span className="text-[10px] font-mono text-muted uppercase tracking-wider block mb-2">
                Quick Actions
              </span>
              <div className="grid grid-cols-3 gap-2">
                {/* 1. View Live Page */}
                <a
                  href={`/appointment/${booking.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-lg bg-white/5 hover:bg-gold/15 border border-white/10 hover:border-gold/30 text-center flex flex-col items-center justify-center gap-1 text-[11px] text-foreground transition group"
                  title="Open customer live tracking page"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-gold group-hover:scale-110 transition-transform" />
                  <span>Live Page</span>
                </a>

                {/* 2. Admin Calendar */}
                <Link
                  href={`/admin/calendar?date=${booking.date}&id=${booking.id}`}
                  onClick={onClose}
                  className="p-2 rounded-lg bg-white/5 hover:bg-gold/15 border border-white/10 hover:border-gold/30 text-center flex flex-col items-center justify-center gap-1 text-[11px] text-foreground transition group"
                  title="Open calendar for this date"
                >
                  <CalendarIcon className="w-3.5 h-3.5 text-gold group-hover:scale-110 transition-transform" />
                  <span>Admin Cal</span>
                </Link>

                {/* 3. Sync Calendar */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowSyncMenu(!showSyncMenu)}
                    className="w-full h-full p-2 rounded-lg bg-white/5 hover:bg-gold/15 border border-white/10 hover:border-gold/30 text-center flex flex-col items-center justify-center gap-1 text-[11px] text-foreground transition group cursor-pointer"
                    title="Export / sync to calendar"
                  >
                    <CalendarPlus className="w-3.5 h-3.5 text-gold group-hover:scale-110 transition-transform" />
                    <span>Sync Cal</span>
                  </button>

                  {showSyncMenu && (
                    <div className="absolute bottom-full right-0 mb-2 w-44 bg-[#1a1a1e] border border-white/15 rounded-xl shadow-2xl p-1.5 z-50 flex flex-col gap-1 text-xs">
                      <a
                        href={googleUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setShowSyncMenu(false)}
                        className="px-2.5 py-1.5 rounded-lg hover:bg-white/10 text-foreground flex items-center gap-2 transition"
                      >
                        <CalendarIcon className="w-3.5 h-3.5 text-gold" />
                        <span>Google Calendar</span>
                      </a>
                      <button
                        type="button"
                        onClick={handleDownloadIcs}
                        className="px-2.5 py-1.5 rounded-lg hover:bg-white/10 text-foreground flex items-center gap-2 transition text-left cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5 text-gold" />
                        <span>Download .ICS</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Status Controls */}
          <div className="pt-3.5 mt-3.5 border-t border-white/10 flex flex-col gap-2">
            {booking.status === "pending" && (
              <>
                <button
                  disabled={isSubmitting}
                  onClick={() => handleStatusChange("confirmed")}
                  className="w-full py-2.5 bg-gold text-background rounded-lg font-bold text-xs hover:bg-gold/90 transition-colors shadow cursor-pointer"
                >
                  Confirm Appointment
                </button>

                <div className="space-y-1.5">
                  <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    placeholder="Reason for declining (optional)"
                    className="w-full bg-background/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-foreground focus:outline-none focus:border-gold transition-colors resize-none"
                    rows={2}
                  />
                  <button
                    disabled={isSubmitting}
                    onClick={() => handleStatusChange("declined")}
                    className="w-full py-2 border border-red-500/50 rounded-lg text-red-400 text-xs font-semibold hover:bg-red-500/10 transition-colors cursor-pointer"
                  >
                    Decline Request
                  </button>
                </div>
              </>
            )}

            {booking.status === "confirmed" && (
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => handleStatusChange("completed")}
                    className="py-2 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 text-xs font-bold transition cursor-pointer"
                  >
                    ✓ Mark Completed
                  </button>
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => handleStatusChange("no-show")}
                    className="py-2 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs font-semibold transition cursor-pointer"
                  >
                    Mark No-Show
                  </button>
                </div>

                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Reason for cancellation (optional)"
                  className="w-full bg-background/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-foreground focus:outline-none focus:border-gold transition-colors resize-none"
                  rows={2}
                />
                <button
                  disabled={isSubmitting}
                  onClick={() => handleStatusChange("cancelled")}
                  className="w-full py-2 border border-red-500/50 rounded-lg text-red-400 text-xs font-semibold hover:bg-red-500/10 transition-colors cursor-pointer"
                >
                  Cancel Appointment
                </button>
              </div>
            )}

            <button
              disabled={isSubmitting}
              onClick={handleDelete}
              className="w-full py-1.5 text-muted text-xs hover:text-red-400 transition-colors text-center cursor-pointer"
            >
              Delete record completely
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
