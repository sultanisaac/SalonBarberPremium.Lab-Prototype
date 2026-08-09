"use client";

import { type Booking, deleteBooking } from "@/actions/kv";
import { deleteBookingAction } from "@/actions/booking";
import { format, parseISO } from "date-fns";
import { useState, useMemo } from "react";
import { BookingModal } from "./BookingModal";
import { AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { Trash2, CheckCircle2, Clock, XCircle, AlertCircle, Calendar, Search } from "lucide-react";
import { cn } from "@/lib/utils";

export default function NotificationsClient({ bookings }: { bookings: Booking[] }) {
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();

  // Filter States
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState<string>("");

  const sortedBookings = useMemo(() => {
    // Sort by newest created first. If createdAt is missing, fallback to date parsing.
    return [...bookings].sort((a, b) => {
      const dateA = new Date(`${a.date}T${a.time}`).getTime();
      const dateB = new Date(`${b.date}T${b.time}`).getTime();
      return dateB - dateA;
    });
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    return sortedBookings.filter(b => {
      if (filterStatus !== "all" && b.status !== filterStatus) return false;
      if (searchTerm && !(b.name || "").toLowerCase().includes(searchTerm.toLowerCase())) return false;
      return true;
    });
  }, [sortedBookings, filterStatus, searchTerm]);

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredBookings.length && filteredBookings.length > 0) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredBookings.map(b => b.id)));
    }
  };

  const toggleSelect = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedIds(newSet);
  };

  const handleDeleteSelected = async () => {
    if (selectedIds.size === 0) return;
    if (!confirm(`Are you sure you want to delete ${selectedIds.size} notification(s)? This will also remove the appointment(s).`)) return;
    
    setIsDeleting(true);
    // Since we don't have deleteBookings (plural) in this project, we'll do it sequentially
    for (const id of Array.from(selectedIds)) {
      await deleteBookingAction(id);
    }
    setSelectedIds(new Set());
    setIsDeleting(false);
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
            <option value="all" className="bg-background">All Notifications</option>
            <option value="pending" className="bg-background">Pending Requests</option>
            <option value="confirmed" className="bg-background">Confirmed</option>
            <option value="declined" className="bg-background">Declined</option>
            <option value="cancelled" className="bg-background">Cancelled</option>
          </select>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end">
          <label className="flex items-center gap-2 cursor-pointer text-sm font-medium text-muted glass-card px-4 py-2.5 hover:text-foreground transition-colors">
            <input 
              type="checkbox" 
              checked={selectedIds.size === filteredBookings.length && filteredBookings.length > 0}
              onChange={toggleSelectAll}
              className="w-4 h-4 rounded text-gold focus:ring-gold border-white/20 bg-background"
            />
            Select All
          </label>

          {selectedIds.size > 0 && (
            <button 
              onClick={handleDeleteSelected}
              disabled={isDeleting}
              className="flex items-center gap-2 bg-red-500/10 text-red-400 hover:bg-red-500/20 px-4 py-2.5 rounded-lg text-sm font-bold transition border border-red-500/20 whitespace-nowrap"
            >
              <Trash2 className="w-4 h-4" />
              {isDeleting ? "Deleting..." : `Delete (${selectedIds.size})`}
            </button>
          )}
        </div>
      </div>

      <div className="space-y-4 pb-12 animate-in fade-in slide-in-from-bottom-6 duration-700">
        {filteredBookings.map((booking) => {
          const isSelected = selectedIds.has(booking.id);
          
          let icon = <Clock className="w-5 h-5 text-amber-400" />;
          let bgClass = "bg-amber-500/10";
          let borderClass = "border-amber-500/20";
          
          if (booking.status === "confirmed") {
            icon = <CheckCircle2 className="w-5 h-5 text-green-400" />;
            bgClass = "bg-green-500/10";
            borderClass = "border-green-500/20";
          } else if (booking.status === "declined") {
            icon = <XCircle className="w-5 h-5 text-red-400" />;
            bgClass = "bg-red-500/10";
            borderClass = "border-red-500/20";
          } else if (booking.status === "cancelled") {
            icon = <AlertCircle className="w-5 h-5 text-muted" />;
            bgClass = "bg-white/5";
            borderClass = "border-white/10";
          }

          return (
            <div 
              key={booking.id}
              onClick={() => setSelectedBooking(booking)}
              className={cn(
                "flex flex-col sm:flex-row gap-4 p-4 md:p-5 rounded-lg border transition-all cursor-pointer group glass-card",
                isSelected ? 'border-gold shadow-md bg-gold/5 ring-1 ring-gold/20' : 'hover:border-gold/30 hover:bg-white/5'
              )}
            >
              <div className="flex items-start gap-4 flex-1">
                <div onClick={(e) => toggleSelect(booking.id, e)} className="mt-1 flex-shrink-0 cursor-pointer p-1">
                  <input 
                    type="checkbox" 
                    checked={isSelected}
                    readOnly
                    className="w-4 h-4 rounded text-gold focus:ring-gold border-white/20 bg-background pointer-events-none"
                  />
                </div>
                
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${bgClass} ${borderClass} border`}>
                  {icon}
                </div>
                
                <div className="flex-1">
                  <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2 mb-1">
                    <h3 className="font-bold text-foreground">
                      {booking.status === 'pending' ? 'New Booking Request' : 
                       booking.status === 'confirmed' ? 'Appointment Confirmed' : 
                       booking.status === 'declined' ? 'Request Declined' : 'Appointment Cancelled'}
                    </h3>
                    <span className={cn(
                      "text-xs font-mono uppercase tracking-wider shrink-0 px-2.5 py-1 rounded-sm border",
                      booking.status === "pending" ? "bg-amber-500/10 text-amber-400 border-amber-500/20" :
                      booking.status === "confirmed" ? "bg-green-500/10 text-green-400 border-green-500/20" :
                      booking.status === "declined" ? "bg-red-500/10 text-red-400 border-red-500/20" :
                      "bg-white/5 text-muted border-white/10"
                    )}>
                      {booking.status}
                    </span>
                  </div>
                  
                  <p className="text-sm text-muted leading-relaxed mb-3">
                    <span className="font-semibold text-foreground">{booking.name}</span> has an appointment status of <span className="lowercase font-semibold">{booking.status}</span> for <span className="font-medium text-gold">{booking.service}</span>.
                  </p>

                  <div className="flex flex-wrap gap-2 text-xs font-mono text-muted">
                    <span className="flex items-center gap-1.5 bg-white/5 border border-white/10 px-2.5 py-1 rounded-sm">
                      <Calendar className="w-3.5 h-3.5" />
                      {format(parseISO(booking.date), "MMM d, yyyy")}
                    </span>
                    <span className="flex items-center gap-1.5 bg-white/5 border border-white/10 px-2.5 py-1 rounded-sm">
                      <Clock className="w-3.5 h-3.5" />
                      {booking.time}
                    </span>
                  </div>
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
          />
        )}
      </AnimatePresence>
    </>
  );
}
