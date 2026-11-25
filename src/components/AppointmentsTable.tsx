// src/components/AppointmentsTable.tsx
"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { type Booking } from "@/actions/kv";
import { updateStatusAction } from "@/actions/booking";
import { BookingModal } from "./BookingModal";
import { CreateAppointmentModal } from "./CreateAppointmentModal";
import {
  AVAILABLE_BARBERS,
  formatIDR,
} from "@/data/servicesData";
import { getWhatsAppAppointmentUrl } from "@/lib/whatsapp";
import {
  MoreHorizontal,
  Search,
  Plus,
  Download,
  Check,
  MessageSquare,
  Calendar as CalendarIcon,
  Clock,
  User,
  TrendingUp,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

type QuickFilterTab =
  | "all"
  | "today"
  | "upcoming"
  | "pending"
  | "confirmed"
  | "completed"
  | "cancelled";

export function AppointmentsTable({ bookings: initialBookings }: { bookings: Booking[] }) {
  const searchParams = useSearchParams();
  const [bookings, setBookings] = useState<Booking[]>(initialBookings);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<QuickFilterTab>("all");
  const [barberFilter, setBarberFilter] = useState<string>("all");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);

  // Sync bookings when server prop updates
  useEffect(() => {
    setBookings(initialBookings);
  }, [initialBookings]);

  // Deep-link handler: auto-open BookingModal when ?id=BOOKING_ID is present (e.g. from Notification Bell)
  useEffect(() => {
    const idParam = searchParams.get("id");
    if (idParam) {
      const target = bookings.find((b) => b.id === idParam);
      if (target) {
        setSelectedBooking(target);
      }
    }
  }, [searchParams, bookings]);

  const todayStr = useMemo(() => new Date().toISOString().split("T")[0], []);

  // KPI summary metrics
  const metrics = useMemo(() => {
    const todayBookings = bookings.filter(
      (b) => b.date === todayStr && b.status !== "cancelled" && b.status !== "declined"
    );
    const pendingCount = bookings.filter((b) => b.status === "pending").length;
    const confirmedRevenue = bookings
      .filter((b) => b.status === "confirmed" || b.status === "completed")
      .reduce((sum, b) => sum + (Number(b.totalPrice) || 0), 0);

    return {
      todayCount: todayBookings.length,
      pendingCount,
      confirmedRevenue,
    };
  }, [bookings, todayStr]);

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      // Tab filter
      if (activeTab === "today" && b.date !== todayStr) return false;
      if (activeTab === "upcoming" && b.date < todayStr) return false;
      if (activeTab === "pending" && b.status !== "pending") return false;
      if (activeTab === "confirmed" && b.status !== "confirmed") return false;
      if (activeTab === "completed" && b.status !== "completed") return false;
      if (
        activeTab === "cancelled" &&
        b.status !== "cancelled" &&
        b.status !== "declined" &&
        b.status !== "no-show"
      ) {
        return false;
      }

      // Barber filter
      if (barberFilter !== "all" && (b.barber || "Any Specialist") !== barberFilter) {
        return false;
      }

      // Search query
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchesName = (b.name || "").toLowerCase().includes(q);
        const matchesPhone = (b.phone || "").toLowerCase().includes(q);
        const matchesService = (b.service || b.treatment || "").toLowerCase().includes(q);
        const matchesId = (b.id || "").toLowerCase().includes(q);
        if (!matchesName && !matchesPhone && !matchesService && !matchesId) {
          return false;
        }
      }

      return true;
    });
  }, [bookings, activeTab, barberFilter, search, todayStr]);

  const handleQuickConfirm = async (booking: Booking, e: React.MouseEvent) => {
    e.stopPropagation();
    setProcessingId(booking.id);
    try {
      const res = await updateStatusAction(booking.id, "confirmed");
      if (res.success) {
        setBookings((prev) =>
          prev.map((item) =>
            item.id === booking.id ? { ...item, status: "confirmed" } : item
          )
        );
        toast.success(`Confirmed appointment for ${booking.name}!`);
      } else {
        toast.error(res.error || "Failed to confirm appointment");
      }
    } finally {
      setProcessingId(null);
    }
  };

  const handleExportCsv = () => {
    const headers = [
      "Code",
      "Date",
      "Time",
      "Client Name",
      "Phone",
      "Email",
      "Service",
      "Specialist",
      "Duration (Mins)",
      "Price (IDR)",
      "Status",
      "Client Notes",
      "Staff Notes",
    ];
    const rows = filteredBookings.map((b) => [
      `#${b.id.slice(0, 8).toUpperCase()}`,
      b.date,
      b.time,
      `"${(b.name || "").replace(/"/g, '""')}"`,
      `"${(b.phone || "").replace(/"/g, '""')}"`,
      `"${(b.email || "").replace(/"/g, '""')}"`,
      `"${(b.service || b.treatment || "").replace(/"/g, '""')}"`,
      `"${(b.barber || "Any Specialist").replace(/"/g, '""')}"`,
      b.durationMinutes || 60,
      b.totalPrice || 0,
      b.status,
      `"${(b.moreInfo || "").replace(/"/g, '""')}"`,
      `"${(b.adminNotes || "").replace(/"/g, '""')}"`,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `salon-appointments-${todayStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(`Exported ${filteredBookings.length} appointment(s) to CSV!`);
  };

  return (
    <>
      {/* KPI Overview Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="glass-card p-4 border border-white/10 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-mono uppercase text-muted block">
              Today&apos;s Active Schedule
            </span>
            <span className="text-2xl font-display font-bold text-foreground">
              {metrics.todayCount} Appointments
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-gold/15 border border-gold/30 flex items-center justify-center text-gold">
            <CalendarIcon className="w-5 h-5" />
          </div>
        </div>

        <div className="glass-card p-4 border border-white/10 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-mono uppercase text-muted block">
              Awaiting Approval
            </span>
            <span className="text-2xl font-display font-bold text-amber-400">
              {metrics.pendingCount} Pending
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="glass-card p-4 border border-white/10 flex items-center justify-between">
          <div>
            <span className="text-[11px] font-mono uppercase text-muted block">
              Confirmed & Completed Revenue
            </span>
            <span className="text-2xl font-display font-bold text-gold">
              {formatIDR(metrics.confirmedRevenue)}
            </span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Controls Bar: Quick Filter Tabs + Barber Filter + Walk-In & CSV Buttons */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: "all", label: "All" },
              { id: "today", label: "Today" },
              { id: "upcoming", label: "Upcoming" },
              { id: "pending", label: "Pending" },
              { id: "confirmed", label: "Confirmed" },
              { id: "completed", label: "Completed" },
              { id: "cancelled", label: "Cancelled" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-mono transition cursor-pointer border",
                activeTab === tab.id
                  ? "bg-gold text-background border-gold font-bold shadow"
                  : "bg-white/5 text-muted hover:text-foreground border-white/10"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportCsv}
            className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-foreground flex items-center gap-1.5 transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-gold" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="px-4 py-2 rounded-xl bg-gold text-background hover:bg-gold/90 text-xs font-bold flex items-center gap-1.5 transition shadow cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Walk-In / Appointment</span>
          </button>
        </div>
      </div>

      {/* Search & Barber Dropdown Bar */}
      <div className="mb-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="flex items-center gap-2 glass-card px-3.5 py-2.5 flex-1 transition-all focus-within:ring-1 focus-within:ring-gold/50">
          <Search className="w-4 h-4 text-muted shrink-0" />
          <input
            type="text"
            placeholder="Search by client name, phone, service, or #CODE..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="text-sm outline-none bg-transparent w-full placeholder:text-muted/70 text-foreground"
          />
        </div>

        <div className="flex items-center gap-2 glass-card px-3.5 py-2.5 sm:w-64">
          <User className="w-4 h-4 text-gold shrink-0" />
          <select
            value={barberFilter}
            onChange={(e) => setBarberFilter(e.target.value)}
            className="text-xs font-medium bg-transparent text-foreground focus:outline-none w-full cursor-pointer"
          >
            <option value="all" className="bg-[#121214]">
              All Specialists / Barbers
            </option>
            {AVAILABLE_BARBERS.map((barber) => (
              <option key={barber} value={barber} className="bg-[#121214]">
                {barber}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden flex flex-col gap-4">
        {filteredBookings.length === 0 ? (
          <div className="glass-card p-8 text-center text-muted">
            No appointments match the current filter.
          </div>
        ) : (
          filteredBookings.map((booking) => (
            <div
              key={booking.id}
              onClick={() => setSelectedBooking(booking)}
              className="glass-card p-4 flex flex-col gap-3 active:scale-[0.98] transition-transform cursor-pointer"
            >
              <div className="flex justify-between items-start">
                <div>
                  <span className="font-display text-gold">{booking.date}</span>
                  <span className="text-sm text-muted ml-2">
                    {booking.time} ({booking.durationMinutes || 60}m)
                  </span>
                </div>
                <span
                  className={cn(
                    "inline-block px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded border",
                    booking.status === "confirmed" || booking.status === "completed"
                      ? "bg-green-500/10 text-green-400 border-green-500/20"
                      : booking.status === "pending"
                      ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                      : "bg-red-500/10 text-red-400 border-red-500/20"
                  )}
                >
                  {booking.status}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <div className="text-foreground font-medium">{booking.name}</div>
                  <div className="text-xs text-muted">{booking.phone}</div>
                </div>
                <div className="text-right font-mono text-sm font-bold text-gold">
                  {booking.totalPrice ? formatIDR(booking.totalPrice) : "FREE"}
                </div>
              </div>

              <div className="flex justify-between items-center text-xs pt-2 border-t border-white/5">
                <span className="text-foreground/80 truncate pr-4">
                  {booking.service || booking.treatment}
                </span>
                <span className="text-muted shrink-0">
                  {(booking.barber || "Any").split(" (")[0]}
                </span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Desktop Table View */}
      <div className="hidden md:block glass-card overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/10 text-xs font-mono text-muted uppercase tracking-wider">
              <th className="p-4 font-normal">Date & Time</th>
              <th className="p-4 font-normal">Client</th>
              <th className="p-4 font-normal hidden lg:table-cell">Service & Fee</th>
              <th className="p-4 font-normal hidden xl:table-cell">Specialist</th>
              <th className="p-4 font-normal">Status</th>
              <th className="p-4 font-normal text-right">Quick Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {filteredBookings.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-muted">
                  No appointments match the current filter.
                </td>
              </tr>
            ) : (
              filteredBookings.map((booking) => (
                <tr
                  key={booking.id}
                  onClick={() => setSelectedBooking(booking)}
                  className="hover:bg-white/5 transition-colors group cursor-pointer"
                >
                  <td className="p-4">
                    <div className="font-medium text-foreground">{booking.date}</div>
                    <div className="text-xs font-mono text-muted">
                      {booking.time} WIB • {booking.durationMinutes || 60}m
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="text-foreground font-medium">{booking.name}</div>
                    <div className="text-xs font-mono text-muted">{booking.phone}</div>
                  </td>
                  <td className="p-4 hidden lg:table-cell">
                    <div className="text-foreground/90 text-sm line-clamp-1">
                      {booking.service || booking.treatment}
                    </div>
                    <div className="text-xs font-mono text-gold font-semibold">
                      {booking.totalPrice ? formatIDR(booking.totalPrice) : "FREE"}
                    </div>
                  </td>
                  <td className="p-4 text-foreground/80 text-xs hidden xl:table-cell">
                    {booking.barber || "Any Specialist"}
                  </td>
                  <td className="p-4">
                    <span
                      className={cn(
                        "inline-block px-2 py-0.5 text-[11px] font-mono font-bold uppercase tracking-wider rounded border",
                        booking.status === "confirmed"
                          ? "bg-green-500/10 text-green-400 border-green-500/20"
                          : booking.status === "completed"
                          ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                          : booking.status === "pending"
                          ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                          : "bg-red-500/10 text-red-400 border-red-500/20"
                      )}
                    >
                      {booking.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <div
                      className="inline-flex items-center justify-end gap-1.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {booking.status === "pending" && (
                        <button
                          type="button"
                          disabled={processingId === booking.id}
                          onClick={(e) => handleQuickConfirm(booking, e)}
                          className="px-2.5 py-1 rounded-lg bg-gold text-background hover:bg-gold/90 text-[11px] font-bold transition flex items-center gap-1 cursor-pointer"
                          title="1-Click Confirm Appointment"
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
                        title="Chat with client on WhatsApp"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                      </a>

                      <Link
                        href={`/admin/calendar?date=${booking.date}&id=${booking.id}`}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-gold/15 text-muted hover:text-gold border border-white/10 transition"
                        title="Jump to this date on Admin Calendar"
                      >
                        <CalendarIcon className="w-3.5 h-3.5" />
                      </Link>

                      <button
                        type="button"
                        onClick={() => setSelectedBooking(booking)}
                        className="p-1.5 text-muted hover:text-gold transition-colors inline-flex items-center justify-center cursor-pointer"
                        title="Open full booking details"
                      >
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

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

      <CreateAppointmentModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onCreated={(newB) => {
          setBookings((prev) => [newB, ...prev]);
        }}
      />
    </>
  );
}
