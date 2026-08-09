"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { type Booking } from "@/actions/kv";
import { updateStatusAction, deleteBookingAction } from "@/actions/booking";
import { X } from "lucide-react";

export function BookingModal({ booking, onClose }: { booking: Booking | null; onClose: () => void }) {
  const [reason, setReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!booking) return null;

  const handleStatusChange = async (status: Booking["status"]) => {
    setIsSubmitting(true);
    try {
      await updateStatusAction(booking.id, status, status === "declined" || status === "cancelled" ? reason : undefined);
      
      // trigger email notification API
      fetch("/api/notify", { 
        method: "POST", 
        body: JSON.stringify({ type: "status_update", data: { ...booking, status, cancelReason: reason } }) 
      }).catch(() => {});
      
      onClose();
    } catch (error) {
      console.error(error);
      alert("Failed to update status");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (confirm("Are you sure you want to completely delete this booking?")) {
      setIsSubmitting(true);
      try {
        await deleteBookingAction(booking.id);
        onClose();
      } catch (error) {
        console.error(error);
        alert("Failed to delete booking");
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
      >
        <div className="absolute inset-0 cursor-pointer" onClick={onClose} />
        <motion.div 
          initial={{ scale: 0.95, opacity: 0 }} 
          animate={{ scale: 1, opacity: 1 }} 
          exit={{ scale: 0.95, opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-md glass-card border border-gold/20 shadow-2xl max-h-[90vh] overflow-y-auto p-5 md:p-6 flex flex-col"
        >
          <div className="flex justify-between items-start mb-4">
            <h2 className="font-display text-2xl text-gold">Booking Details</h2>
            <button 
              onClick={onClose}
              className="p-2 text-muted hover:text-white bg-white/5 hover:bg-white/10 rounded-full transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex flex-col gap-4 flex-grow">
            <div>
              <p className="text-xs font-mono text-muted uppercase mb-1">Status</p>
              <span className={`inline-block px-3 py-1 text-xs font-medium uppercase tracking-wider rounded-sm ${
                booking.status === 'confirmed' ? 'bg-green-500/20 text-green-400' :
                booking.status === 'pending' ? 'bg-amber-500/20 text-amber-400' :
                'bg-red-500/20 text-red-400'
              }`}>
                {booking.status}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-xs font-mono text-muted uppercase mb-1">Date</p>
                <p className="text-foreground">{booking.date}</p>
              </div>
              <div>
                <p className="text-xs font-mono text-muted uppercase mb-1">Time</p>
                <p className="text-foreground">{booking.time}</p>
              </div>
            </div>

            <div>
              <p className="text-xs font-mono text-muted uppercase mb-1">Client Name</p>
              <p className="text-foreground">{booking.name}</p>
            </div>

            <div className="grid grid-cols-1 gap-3">
              <div>
                <p className="text-xs font-mono text-muted uppercase mb-1">Phone</p>
                <p className="text-foreground">{booking.phone}</p>
              </div>
              <div>
                <p className="text-xs font-mono text-muted uppercase mb-1">Email</p>
                <p className="text-foreground break-all">{booking.email}</p>
              </div>
            </div>

            <div>
              <p className="text-xs font-mono text-muted uppercase mb-1">Service</p>
              <p className="text-foreground font-medium">{booking.service}</p>
            </div>
            
            <div>
              <p className="text-xs font-mono text-muted uppercase mb-1">Preferred Barber</p>
              <p className="text-foreground">{booking.barber || 'Any'}</p>
            </div>

            {booking.moreInfo && (
              <div>
                <p className="text-xs font-mono text-muted uppercase mb-1">Notes</p>
                <p className="text-foreground/80 text-sm bg-white/5 p-3 rounded-md">{booking.moreInfo}</p>
              </div>
            )}
            
            {booking.cancelReason && (
              <div>
                <p className="text-xs font-mono text-red-400/80 uppercase mb-1">Reason for {booking.status}</p>
                <p className="text-red-400 text-sm bg-red-400/10 p-3 rounded-md">{booking.cancelReason}</p>
              </div>
            )}
          </div>

          <div className="pt-6 mt-6 border-t border-white/10 flex flex-col gap-3">
            {booking.status === "pending" && (
              <>
                <button 
                  disabled={isSubmitting}
                  onClick={() => handleStatusChange("confirmed")} 
                  className="w-full py-2.5 bg-gold text-background font-medium hover:bg-gold/90 transition-colors"
                >
                  Confirm Appointment
                </button>
                
                <div className="space-y-2">
                  <textarea 
                    value={reason} onChange={e => setReason(e.target.value)}
                    placeholder="Reason for declining (optional)"
                    className="w-full bg-background/50 border border-white/10 px-3 py-2 text-sm text-foreground focus:outline-none focus:border-gold transition-colors resize-none"
                    rows={2}
                  />
                  <button 
                    disabled={isSubmitting}
                    onClick={() => handleStatusChange("declined")} 
                    className="w-full py-2.5 border border-red-500/50 text-red-400 font-medium hover:bg-red-500/10 transition-colors"
                  >
                    Decline Request
                  </button>
                </div>
              </>
            )}
            
            {booking.status === "confirmed" && (
              <div className="space-y-2">
                <textarea 
                  value={reason} onChange={e => setReason(e.target.value)}
                  placeholder="Reason for cancellation (optional)"
                  className="w-full bg-background/50 border border-white/10 px-3 py-2 text-sm text-foreground focus:outline-none focus:border-gold transition-colors resize-none"
                  rows={2}
                />
                <button 
                  disabled={isSubmitting}
                  onClick={() => handleStatusChange("cancelled")} 
                  className="w-full py-2.5 border border-red-500/50 text-red-400 font-medium hover:bg-red-500/10 transition-colors"
                >
                  Cancel Appointment
                </button>
              </div>
            )}
            
            <button 
              disabled={isSubmitting}
              onClick={handleDelete}
              className="w-full py-2.5 text-muted text-sm hover:text-red-400 underline transition-colors mt-2"
            >
              Delete record completely
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
