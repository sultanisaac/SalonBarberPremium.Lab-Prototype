"use client";
import { useState } from "react";
import { type Booking } from "@/actions/kv";
import { BookingModal } from "./BookingModal";
import { MoreHorizontal, Search } from "lucide-react";

export function AppointmentsTable({ bookings }: { bookings: Booking[] }) {
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [search, setSearch] = useState("");

  const filteredBookings = bookings.filter(b => 
    (b.name || "").toLowerCase().includes(search.toLowerCase()) || 
    (b.phone || "").toLowerCase().includes(search.toLowerCase()) ||
    (b.service || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <div className="mb-4 flex items-center gap-2 glass-card px-3 py-2 w-full md:w-80 transition-all focus-within:ring-1 focus-within:ring-gold/50">
        <Search className="w-4 h-4 text-muted shrink-0" />
        <input 
          type="text" 
          placeholder="Search by name, phone, or service..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="text-sm outline-none bg-transparent w-full placeholder:text-muted/70 text-foreground"
        />
      </div>
      {/* Mobile Card View */}
      <div className="md:hidden flex flex-col gap-4">
        {filteredBookings.length === 0 ? (
          <div className="glass-card p-8 text-center text-muted">No appointments found.</div>
        ) : filteredBookings.map(booking => (
          <div 
            key={booking.id}
            onClick={() => setSelectedBooking(booking)}
            className="glass-card p-4 flex flex-col gap-3 active:scale-[0.98] transition-transform cursor-pointer"
          >
            <div className="flex justify-between items-start">
              <div>
                <span className="font-display text-gold">{booking.date}</span>
                <span className="text-sm text-muted ml-2">{booking.time}</span>
              </div>
              <span className={`inline-block px-2 py-1 text-[10px] font-medium uppercase tracking-wider rounded-sm ${
                booking.status === 'confirmed' ? 'bg-green-500/10 text-green-400 border border-green-500/20' :
                booking.status === 'pending' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                'bg-red-500/10 text-red-400 border border-red-500/20'
              }`}>
                {booking.status}
              </span>
            </div>
            
            <div>
              <div className="text-foreground font-medium">{booking.name}</div>
              <div className="text-sm text-muted">{booking.phone}</div>
            </div>
            
            <div className="flex justify-between items-center text-sm pt-2 border-t border-white/5">
              <span className="text-foreground/80 truncate pr-4">{booking.service}</span>
              <span className="text-muted shrink-0">{booking.barber || "Any"}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block glass-card overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/10 text-xs font-mono text-muted uppercase tracking-wider">
              <th className="p-4 font-normal">Date & Time</th>
              <th className="p-4 font-normal">Client</th>
              <th className="p-4 font-normal hidden lg:table-cell">Service</th>
              <th className="p-4 font-normal hidden xl:table-cell">Barber</th>
              <th className="p-4 font-normal">Status</th>
              <th className="p-4 font-normal text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {filteredBookings.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-muted">No appointments found.</td>
              </tr>
            ) : filteredBookings.map(booking => (
              <tr 
                key={booking.id} 
                onClick={() => setSelectedBooking(booking)}
                className="hover:bg-white/5 transition-colors group cursor-pointer"
              >
                <td className="p-4">
                  <div className="font-medium text-foreground">{booking.date}</div>
                  <div className="text-sm text-muted">{booking.time}</div>
                </td>
                <td className="p-4">
                  <div className="text-foreground">{booking.name}</div>
                  <div className="text-sm text-muted">{booking.phone}</div>
                </td>
                <td className="p-4 text-foreground/80 hidden lg:table-cell">
                  <span className="line-clamp-1">{booking.service}</span>
                </td>
                <td className="p-4 text-foreground/80 hidden xl:table-cell">{booking.barber || "Any"}</td>
                <td className="p-4">
                  <span className={`inline-block px-2 py-1 text-xs font-medium uppercase tracking-wider rounded-sm ${
                    booking.status === 'confirmed' ? 'bg-green-500/10 text-green-400 border border-green-500/20' :
                    booking.status === 'pending' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                    'bg-red-500/10 text-red-400 border border-red-500/20'
                  }`}>
                    {booking.status}
                  </span>
                </td>
                <td className="p-4 text-right">
                  <button 
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedBooking(booking);
                    }}
                    className="p-2 text-muted hover:text-gold transition-colors inline-flex items-center justify-center"
                  >
                    <MoreHorizontal className="w-5 h-5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedBooking && (
        <BookingModal 
          booking={selectedBooking} 
          onClose={() => setSelectedBooking(null)} 
        />
      )}
    </>
  );
}
