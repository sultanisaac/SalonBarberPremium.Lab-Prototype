// src/components/NotificationsClient.tsx
"use client";

import { type Booking } from "@/actions/kv";
import {
  deleteBookingAction,
  updateStatusAction,
} from "@/actions/booking";
import { format, parseISO } from "date-fns";
import { useState, useMemo } from "react";
import { BookingModal } from "./BookingModal";
import { AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import {
  Trash2,
  CheckCircle2,
  Clock,
  XCircle,
  AlertCircle,
  Calendar,
  Search,
  Check,
  MessageSquare,
} from "lucide-react";
import { getWhatsAppAppointmentUrl } from "@/lib/whatsapp";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function NotificationsClient({
  bookings: initialBookings,
}: {
  bookings: Booking[];
}) {
  const [bookings, setBookings] = useState<Booking[]>(initialBookings);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isProcessing, setIsProcessing] = useState(false);
  const router = useRouter();

  // Filter States
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState<string>("");

  const sortedBookings = useMemo(() => {
    return [...bookings].sort((a, b) => {
      const dateA = new Date(`${a.date}T${a.time}`).getTime();
      const dateB = new Date(`${b.date}T${b.time}`).getTime();
      return dateB - dateA;
    });
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    return sortedBookings.filter((b) => {
      if (filterStatus !== "all" && b.status !== filterStatus) return false;
      if (
        searchTerm &&
        !(b.name || "").toLowerCase().includes(searchTerm.toLowerCase())
      )
        return false;
      return true;
    });
  }, [sortedBookings, filterStatus, searchTerm]);

  const toggleSelectAll = () => {
    if (
      selectedIds.size === filteredBookings.length &&
      filteredBookings.length > 0
    ) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredBookings.map((b) => b.id)));
    }
  };

  const toggleSelect = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedIds(newSet);
  };

  const handleBulkConfirmSelected = async () => {
    if (selectedIds.size === 0) return;
    setIsProcessing(true);
    try {
      const ids = Array.from(selectedIds);
      for (const id of ids) {
        await updateStatusAction(id, "confirmed");
      }
      setBookings((prev) =>
        prev.map((b) =>
          selectedIds.has(b.id) ? { ...b, status: "confirmed" } : b
        )
      );
      toast.success(`Confirmed ${ids.length} selected appointment(s)!`);
      setSelectedIds(new Set());
      router.refresh();
    } finally {
      setIsProcessing(false);
    }
  };

  const handleQuickConfirmOne = async (booking: Booking, e: React.MouseEvent) => {
    e.stopPropagation();
    setIsProcessing(true);
    try {
      const res = await updateStatusAction(booking.id, "confirmed");
      if (res.success) {
        setBookings((prev) =>
          prev.map((b) =>
            b.id === booking.id ? { ...b, status: "confirmed" } : b
          )
        );
        toast.success(`Confirmed appointment for ${booking.name}!`);
        router.refresh();
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDeleteSelected = async () => {
    if (selectedIds.size === 0) return;
    if (
      !confirm(
        `Are you sure you want to delete ${selectedIds.size} notification(s)? This will also remove the appointment(s).`
      )
    )
      return;

    setIsProcessing(true);
    for (const id of Array.from(selectedIds)) {
      await deleteBookingAction(id);
    }
    setBookings((prev) => prev.filter((b) => !selectedIds.has(b.id)));
    setSelectedIds(new Set());
    setIsProcessing(false);
    toast.info("Deleted selected notification records");
    router.refresh();
  };

  return (
    <>
      <div className="mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <div className="flex items-center gap-2 glass-card px-3 py-2.5 w-full md:w-64 transition-all focus-within:ring-1 focus-within:ring-gold/50">
            <Search className="w-4 h-4 text-muted shrink-0" />
            <input
              type="text"
              placeholder="Search by client name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="text-sm outline-none bg-transparent w-full placeholder:text-muted/70 text-foreground"
            />
          </div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="glass-card px-4 py-2.5 text-sm outline-none focus:ring-1 focus:ring-gold/50 cursor-pointer w-full sm:w-48 transition text-foreground"
          >
            <option value="all" className="bg-background">
              All Notifications
            </option>
            <option value="pending" className="bg-background">
              Pending Requests
            </option>
            <option value="confirmed" className="bg-background">
              Confirmed
            </option>
            <option value="completed" className="bg-background">
              Completed
            </option>
            <option value="declined" className="bg-background">
              Declined
            </option>
            <option value="cancelled" className="bg-background">
              Cancelled
            </option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto justify-between md:justify-end">
          <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-muted glass-card px-4 py-2.5 hover:text-foreground transition-colors">
            <input
              type="checkbox"
              checked={
                selectedIds.size === filteredBookings.length &&
                filteredBookings.length > 0
              }
              onChange={toggleSelectAll}
              className="w-4 h-4 rounded text-gold focus:ring-gold border-white/20 bg-background"
            />
            Select All
          </label>

          {selectedIds.size > 0 && (
            <>
              <button
                type="button"
                onClick={handleBulkConfirmSelected}
                disabled={isProcessing}
                className="flex items-center gap-1.5 bg-gold text-background hover:bg-gold/90 px-4 py-2.5 rounded-lg text-xs font-bold transition shadow whitespace-nowrap cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>Confirm Selected ({selectedIds.size})</span>
              </button>

              <button
                type="button"
                onClick={handleDeleteSelected}
                disabled={isProcessing}
                className="flex items-center gap-1.5 bg-red-500/10 text-red-400 hover:bg-red-500/20 px-4 py-2.5 rounded-lg text-xs font-bold transition border border-red-500/20 whitespace-nowrap cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete ({selectedIds.size})</span>
              </button>
            </>
          )}
        </div>
      </div>

      <div className="space-y-3.5 pb-12 animate-in fade-in slide-in-from-bottom-6 duration-700">
        {filteredBookings.map((booking) => {
          const isSelected = selectedIds.has(booking.id);

          let icon = <Clock className="w-5 h-5 text-amber-400" />;
          let bgClass = "bg-amber-500/10";
          let borderClass = "border-amber-500/20";

          if (booking.status === "confirmed" || booking.status === "completed") {
            icon = <CheckCircle2 className="w-5 h-5 text-green-400" />;
            bgClass = "bg-green-500/10";
            borderClass = "border-green-500/20";
          } else if (booking.status === "declined") {
            icon = <XCircle className="w-5 h-5 text-red-400" />;
            bgClass = "bg-red-500/10";
            borderClass = "border-red-500/20";
          } else if (booking.status === "cancelled" || booking.status === "no-show") {
            icon = <AlertCircle className="w-5 h-5 text-muted" />;
            bgClass = "bg-white/5";
            borderClass = "border-white/10";
          }

          return (
            <div
              key={booking.id}
              onClick={() => setSelectedBooking(booking)}
              className={cn(
                "flex flex-row gap-3 p-3.5 md:p-4 rounded-xl border transition-all cursor-pointer group glass-card items-center",
                isSelected
                  ? "border-gold shadow-md bg-gold/5 ring-1 ring-gold/20"
                  : "hover:border-gold/30 hover:bg-white/5"
              )}
            >
              <div
                onClick={(e) => toggleSelect(booking.id, e)}
                className="flex-shrink-0 cursor-pointer p-1"
              >
                <input
                  type="checkbox"
                  checked={isSelected}
                  readOnly
                  className="w-4 h-4 rounded text-gold focus:ring-gold border-white/20 bg-background pointer-events-none"
                />
              </div>

              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${bgClass} ${borderClass} border hidden sm:flex`}
              >
                {icon}
              </div>

              <div className="flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-2 w-full">
                <div className="flex flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-base text-foreground">
                      {booking.name}
                    </h3>
                    <span className="text-muted/50 hidden sm:inline">•</span>
                    <span className="text-sm font-medium text-gold">
                      {booking.service || booking.treatment}
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-muted">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      {format(parseISO(booking.date), "MMM d, yyyy")}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      {booking.time} WIB ({booking.durationMinutes || 60}m)
                    </span>
                    {booking.barber && (
                      <span className="text-foreground/70">
                        • {booking.barber}
                      </span>
                    )}
                  </div>
                </div>

                <div
                  className="flex items-center gap-2 self-start sm:self-auto shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  {booking.status === "pending" && (
                    <button
                      type="button"
                      disabled={isProcessing}
                      onClick={(e) => handleQuickConfirmOne(booking, e)}
                      className="px-2.5 py-1 rounded-lg bg-gold text-background hover:bg-gold/90 text-[11px] font-bold transition flex items-center gap-1 cursor-pointer"
                    >
                      <Check className="w-3 h-3" />
                      <span>Confirm</span>
                    </button>
                  )}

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
                    className="p-1.5 rounded-lg bg-green-500/15 hover:bg-green-500/25 text-green-400 border border-green-500/25 transition"
                    title="WhatsApp client"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                  </a>

                  <span
                    className={cn(
                      "text-[10px] font-bold uppercase tracking-wider shrink-0 px-2 py-0.5 rounded border",
                      booking.status === "pending"
                        ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                        : booking.status === "confirmed" ||
                          booking.status === "completed"
                        ? "bg-green-500/10 text-green-400 border-green-500/20"
                        : booking.status === "declined"
                        ? "bg-red-500/10 text-red-400 border-red-500/20"
                        : "bg-white/5 text-muted border-white/10"
                    )}
                  >
                    {booking.status}
                  </span>
                </div>
              </div>
            </div>
          );
        })}

        {filteredBookings.length === 0 && (
          <div className="py-16 text-center text-muted">
            <AlertCircle className="w-12 h-12 mx-auto mb-4 opacity-20" />
            <p className="text-lg">No notifications found.</p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {selectedBooking && (
          <BookingModal
            booking={selectedBooking}
            onClose={() => setSelectedBooking(null)}
            onUpdated={(updated) => {
              setBookings((prev) =>
                prev.map((b) => (b.id === updated.id ? updated : b))
              );
              setSelectedBooking(updated);
            }}
          />
        )}
      </AnimatePresence>
    </>
  );
}
