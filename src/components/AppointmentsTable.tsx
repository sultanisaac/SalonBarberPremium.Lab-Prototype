"use client";
import { useState } from "react";
import { type Booking } from "@/actions/kv";
import { BookingModal } from "./BookingModal";
import { MoreHorizontal } from "lucide-react";

export function AppointmentsTable({ bookings }: { bookings: Booking[] }) {
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  return (
    <>
      <div className="glass-card overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/10 text-xs font-mono text-muted uppercase tracking-wider">
              <th className="p-4 font-normal">Date & Time</th>
              <th className="p-4 font-normal">Client</th>
              <th className="p-4 font-normal">Service</th>
              <th className="p-4 font-normal">Barber</th>
              <th className="p-4 font-normal">Status</th>
              <th className="p-4 font-normal text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {bookings.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-muted">No appointments found.</td>
              </tr>
            ) : bookings.map(booking => (
              <tr key={booking.id} className="hover:bg-white/5 transition-colors group">
                <td className="p-4">
                  <div className="font-medium text-foreground">{booking.date}</div>
                  <div className="text-sm text-muted">{booking.time}</div>
                </td>
                <td className="p-4">
                  <div className="text-foreground">{booking.name}</div>
                  <div className="text-sm text-muted">{booking.phone}</div>
                </td>
                <td className="p-4 text-foreground/80">{booking.service}</td>
                <td className="p-4 text-foreground/80">{booking.barber || "Any"}</td>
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
                    onClick={() => setSelectedBooking(booking)}
                    className="p-2 text-muted hover:text-gold transition-colors"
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
