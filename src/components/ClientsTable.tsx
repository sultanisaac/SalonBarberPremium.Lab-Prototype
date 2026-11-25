// src/components/ClientsTable.tsx
"use client";

import { useState, useMemo } from "react";
import {
  Search,
  Mail,
  Phone,
  Clock,
  X,
  Scissors,
  MessageSquare,
  ChevronRight,
  Plus,
  Crown,
} from "lucide-react";
import { FadeIn } from "@/components/Animations";
import { type Booking } from "@/actions/kv";
import { BookingModal } from "@/components/BookingModal";
import { CreateAppointmentModal } from "@/components/CreateAppointmentModal";
import { getWhatsAppAppointmentUrl } from "@/lib/whatsapp";
import { formatIDR } from "@/data/servicesData";

export type ClientData = {
  name: string;
  email: string;
  phone: string;
  totalBookings: number;
  lastVisit: string;
  bookings: Booking[];
};

function formatDate(dateStr: string) {
  if (!dateStr) return "N/A";
  const parts = dateStr.split("-");
  if (parts.length !== 3) return dateStr;

  const date = new Date(
    parseInt(parts[0]),
    parseInt(parts[1]) - 1,
    parseInt(parts[2])
  );
  const month = date.toLocaleDateString("en-US", { month: "long" });
  const day = date.getDate();
  const year = date.getFullYear();

  const s = ["th", "st", "nd", "rd"];
  const v = day % 100;
  const ordinal = s[(v - 20) % 10] || s[v] || s[0];

  return `${month} ${day}${ordinal} ${year}`;
}

export function ClientsTable({ clients: initialClients }: { clients: ClientData[] }) {
  const [clients, setClients] = useState<ClientData[]>(initialClients);
  const [search, setSearch] = useState("");
  const [selectedClient, setSelectedClient] = useState<ClientData | null>(null);
  const [inspectBooking, setInspectBooking] = useState<Booking | null>(null);
  const [bookAgainClient, setBookAgainClient] = useState<ClientData | null>(null);

  const filteredClients = useMemo(() => {
    return clients.filter(
      (c) =>
        (c.name || "").toLowerCase().includes(search.toLowerCase()) ||
        (c.email || "").toLowerCase().includes(search.toLowerCase()) ||
        (c.phone || "").toLowerCase().includes(search.toLowerCase())
    );
  }, [clients, search]);

  const getClientSpend = (client: ClientData) => {
    return (client.bookings || [])
      .filter((b) => b.status === "confirmed" || b.status === "completed")
      .reduce((sum, b) => sum + (Number(b.totalPrice) || 0), 0);
  };

  const getPreferredBarber = (client: ClientData) => {
    const firstWithBarber = (client.bookings || []).find(
      (b) => b.barber && b.barber !== "Any Specialist"
    );
    return firstWithBarber?.barber || "Any Specialist";
  };

  return (
    <>
      {/* Search Bar */}
      <div className="mb-8 flex items-center gap-2 glass-card px-4 py-3 w-full md:w-96 transition-all focus-within:ring-1 focus-within:ring-gold/50 shadow-lg">
        <Search className="w-5 h-5 text-gold shrink-0" />
        <input
          type="text"
          placeholder="Search by name, email, or phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="text-sm outline-none bg-transparent w-full placeholder:text-muted/70 text-foreground"
        />
      </div>

      {/* Clients Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {filteredClients.length === 0 ? (
          <div className="col-span-full p-12 text-center text-muted glass-card">
            No clients found.
          </div>
        ) : (
          filteredClients.map((client, idx) => {
            const totalSpend = getClientSpend(client);
            const isVip = client.totalBookings >= 3 || totalSpend >= 300000;

            return (
              <FadeIn key={client.email} delay={idx * 0.05} className="h-full">
                <div
                  onClick={() => setSelectedClient(client)}
                  className="glass-card p-4 md:p-6 h-full flex flex-col justify-between cursor-pointer hover:-translate-y-1 hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:border-gold/30 transition-all group"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <h3 className="text-lg md:text-xl font-display text-gold group-hover:text-gold-light transition-colors truncate">
                        {client.name}
                      </h3>
                      {isVip && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gold/15 border border-gold/40 text-gold text-[10px] font-mono font-bold uppercase shrink-0">
                          <Crown className="w-2.5 h-2.5" />
                          <span>VIP</span>
                        </span>
                      )}
                    </div>
                    <div className="text-xs md:text-sm text-muted font-mono truncate">
                      {client.email}
                    </div>
                    {client.phone && (
                      <div className="text-xs text-muted/70 font-mono mt-0.5 truncate">
                        {client.phone}
                      </div>
                    )}
                  </div>

                  <div className="mt-4 md:mt-6 pt-3 md:pt-4 border-t border-white/10 flex items-center justify-between">
                    <div>
                      <div className="text-[10px] text-muted uppercase tracking-wider font-mono">
                        Total Spend
                      </div>
                      <div className="text-xs md:text-sm font-mono font-bold text-gold">
                        {formatIDR(totalSpend)}
                      </div>
                    </div>
                    <div className="bg-white/5 text-foreground font-mono font-bold px-2.5 py-1 rounded-full text-xs border border-white/10">
                      {client.totalBookings} {client.totalBookings === 1 ? "Visit" : "Visits"}
                    </div>
                  </div>
                </div>
              </FadeIn>
            );
          })
        )}
      </div>

      {/* Client Profile Modal with FULL Appointment Records + 1-Click Book Again */}
      {selectedClient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setSelectedClient(null)}
          />

          <div className="relative z-10 w-full max-w-xl bg-[#121214] border border-gold/30 shadow-[0_20px_60px_rgba(0,0,0,0.95)] rounded-2xl p-6 md:p-7 max-h-[90vh] overflow-y-auto flex flex-col animate-in fade-in zoom-in-95 duration-200">
            {/* Close Button */}
            <button
              onClick={() => setSelectedClient(null)}
              className="absolute top-4 right-4 p-2 text-muted hover:text-white bg-white/5 hover:bg-white/10 rounded-full transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Profile Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-5 border-b border-white/10 pr-8">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-gradient-to-br from-gold/25 to-gold/5 border border-gold/40 rounded-full flex items-center justify-center shrink-0">
                  <span className="text-2xl font-display text-gold font-bold uppercase">
                    {selectedClient.name.charAt(0)}
                  </span>
                </div>
                <div className="flex flex-col">
                  <div className="flex items-center gap-2">
                    <h2 className="text-2xl font-display text-white font-bold">
                      {selectedClient.name}
                    </h2>
                    {(selectedClient.totalBookings >= 3 ||
                      getClientSpend(selectedClient) >= 300000) && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gold/15 border border-gold/40 text-gold text-[10px] font-mono font-bold uppercase">
                        <Crown className="w-3 h-3" />
                        <span>VIP Client</span>
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted mt-1 font-mono">
                    <span className="flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-gold/70" />
                      <span>{selectedClient.email}</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-gold/70" />
                      <span>{selectedClient.phone}</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* 1-Click Book Again Button */}
              <button
                type="button"
                onClick={() => setBookAgainClient(selectedClient)}
                className="px-3.5 py-2 rounded-xl bg-gold text-background hover:bg-gold/90 text-xs font-bold flex items-center gap-1.5 transition shadow cursor-pointer self-start sm:self-auto shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Book Again</span>
              </button>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-3 gap-3 mb-6">
              <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                <span className="text-[10px] font-mono text-muted uppercase block">
                  Total Visits
                </span>
                <span className="text-base font-display text-gold font-bold">
                  {selectedClient.totalBookings}{" "}
                  {selectedClient.totalBookings === 1 ? "Visit" : "Visits"}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                <span className="text-[10px] font-mono text-muted uppercase block">
                  Lifetime Spend
                </span>
                <span className="text-base font-mono text-gold font-bold">
                  {formatIDR(getClientSpend(selectedClient))}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                <span className="text-[10px] font-mono text-muted uppercase block">
                  Last Visit
                </span>
                <span className="text-xs text-foreground font-medium block mt-1">
                  {formatDate(selectedClient.lastVisit)}
                </span>
              </div>
            </div>

            {/* FULL APPOINTMENT HISTORY RECORDS SECTION */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-display font-bold text-gold uppercase tracking-wider flex items-center gap-2">
                  <Scissors className="w-4 h-4" />
                  <span>
                    All Appointment Records ({selectedClient.bookings?.length || 0})
                  </span>
                </h3>
                <span className="text-[11px] font-mono text-muted">Newest First</span>
              </div>

              <div className="flex flex-col gap-2.5 max-h-72 overflow-y-auto pr-1">
                {!selectedClient.bookings || selectedClient.bookings.length === 0 ? (
                  <p className="text-xs text-muted text-center py-6">
                    No historical records available.
                  </p>
                ) : (
                  selectedClient.bookings.map((b) => (
                    <div
                      key={b.id}
                      className="p-3.5 rounded-xl bg-[#1a1a1e] border border-white/10 hover:border-gold/30 transition flex flex-col gap-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="font-semibold text-foreground text-sm block">
                            {b.service || b.treatment || "Service"}
                          </span>
                          <span className="text-[11px] font-mono text-muted flex items-center gap-1.5 mt-0.5">
                            <Clock className="w-3 h-3 text-gold/70" />
                            <span>
                              {b.date} at {b.time} WIB ({b.durationMinutes || 60}m)
                            </span>
                            {b.barber && <span>• {b.barber}</span>}
                          </span>
                        </div>

                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-wider shrink-0 ${
                            b.status === "confirmed" || b.status === "completed"
                              ? "bg-green-500/15 text-green-400 border border-green-500/30"
                              : b.status === "pending"
                              ? "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                              : "bg-red-500/15 text-red-400 border border-red-500/30"
                          }`}
                        >
                          {b.status}
                        </span>
                      </div>

                      {b.moreInfo && (
                        <p className="text-[11px] text-foreground/80 bg-white/5 p-2 rounded-lg border border-white/5 italic">
                          Client Notes: {b.moreInfo}
                        </p>
                      )}

                      {b.adminNotes && (
                        <p className="text-[11px] text-gold bg-gold/10 p-2 rounded-lg border border-gold/25">
                          Staff Notes: {b.adminNotes}
                        </p>
                      )}

                      {b.cancelReason && (
                        <p className="text-[11px] text-red-400 bg-red-500/10 p-2 rounded-lg border border-red-500/20">
                          Cancellation note: {b.cancelReason}
                        </p>
                      )}

                      <div className="flex items-center justify-between pt-2 border-t border-white/5 text-xs">
                        <span className="font-mono text-gold text-xs">
                          {b.totalPrice
                            ? formatIDR(b.totalPrice)
                            : `#${b.id.slice(0, 8).toUpperCase()}`}
                        </span>

                        <div className="flex items-center gap-2">
                          <a
                            href={getWhatsAppAppointmentUrl(
                              b.phone,
                              b.name,
                              b.service || b.treatment || "Service",
                              b.date,
                              b.time,
                              b.status,
                              b.id
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-green-500/15 hover:bg-green-500/25 text-green-400 text-[11px] font-semibold transition"
                          >
                            <MessageSquare className="w-3 h-3" />
                            <span>WhatsApp</span>
                          </a>

                          <button
                            type="button"
                            onClick={() => setInspectBooking(b)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-white/5 hover:bg-gold/15 text-foreground hover:text-gold border border-white/10 text-[11px] font-medium transition cursor-pointer"
                          >
                            <span>Inspect</span>
                            <ChevronRight className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Close Button Footer */}
            <div className="mt-6 pt-4 border-t border-white/10">
              <button
                onClick={() => setSelectedClient(null)}
                className="w-full py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-lg transition-colors text-xs font-semibold tracking-wider uppercase cursor-pointer"
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Embedded Booking Modal when inspecting an individual record */}
      {inspectBooking && (
        <BookingModal
          booking={inspectBooking}
          onClose={() => setInspectBooking(null)}
          onUpdated={(updated) => {
            setInspectBooking(updated);
            if (selectedClient) {
              const nextBookings = selectedClient.bookings.map((b) =>
                b.id === updated.id ? updated : b
              );
              const nextClient = { ...selectedClient, bookings: nextBookings };
              setSelectedClient(nextClient);
              setClients((prev) =>
                prev.map((c) => (c.email === nextClient.email ? nextClient : c))
              );
            }
          }}
        />
      )}

      {/* Pre-filled CreateAppointmentModal for "Book Again" */}
      <CreateAppointmentModal
        isOpen={Boolean(bookAgainClient)}
        onClose={() => setBookAgainClient(null)}
        initialClient={
          bookAgainClient
            ? {
                name: bookAgainClient.name,
                email: bookAgainClient.email,
                phone: bookAgainClient.phone,
                barber: getPreferredBarber(bookAgainClient),
              }
            : undefined
        }
        onCreated={(newBooking) => {
          if (selectedClient && selectedClient.email === newBooking.email) {
            const nextClient: ClientData = {
              ...selectedClient,
              totalBookings: selectedClient.totalBookings + 1,
              lastVisit: newBooking.date,
              bookings: [newBooking, ...selectedClient.bookings],
            };
            setSelectedClient(nextClient);
            setClients((prev) =>
              prev.map((c) => (c.email === nextClient.email ? nextClient : c))
            );
          }
          setBookAgainClient(null);
        }}
      />
    </>
  );
}
