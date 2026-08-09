"use client";

import { useState } from "react";
import { Search, Mail, Phone, Calendar, Clock, X } from "lucide-react";
import { FadeIn } from "@/components/Animations";

export type ClientData = {
  name: string;
  email: string;
  phone: string;
  totalBookings: number;
  lastVisit: string;
};

function formatDate(dateStr: string) {
  if (!dateStr) return "N/A";
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  
  const date = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
  const month = date.toLocaleDateString('en-US', { month: 'long' });
  const day = date.getDate();
  const year = date.getFullYear();
  
  const s = ["th", "st", "nd", "rd"];
  const v = day % 100;
  const ordinal = s[(v - 20) % 10] || s[v] || s[0];
  
  return `${month} ${day}${ordinal} ${year}`;
}

export function ClientsTable({ clients }: { clients: ClientData[] }) {
  const [search, setSearch] = useState("");
  const [selectedClient, setSelectedClient] = useState<ClientData | null>(null);

  const filteredClients = clients.filter(c => 
    (c.name || "").toLowerCase().includes(search.toLowerCase()) || 
    (c.email || "").toLowerCase().includes(search.toLowerCase()) ||
    (c.phone || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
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

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {filteredClients.length === 0 ? (
          <div className="col-span-full p-12 text-center text-muted glass-card">
            No clients found.
          </div>
        ) : (
          filteredClients.map((client, idx) => (
            <FadeIn key={client.email} delay={idx * 0.05} className="h-full">
              <div 
                onClick={() => setSelectedClient(client)}
                className="glass-card p-4 md:p-6 h-full flex flex-col justify-between cursor-pointer hover:-translate-y-1 hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:border-gold/30 transition-all group"
              >
                <div>
                  <h3 className="text-lg md:text-xl font-display text-gold group-hover:text-gold-light transition-colors mb-1 truncate">{client.name}</h3>
                  <div className="text-xs md:text-sm text-muted font-mono truncate">{client.email}</div>
                </div>
                
                <div className="mt-4 md:mt-6 pt-3 md:pt-4 border-t border-white/10 flex items-center justify-between">
                  <div className="text-[10px] md:text-xs text-muted uppercase tracking-wider font-mono">Bookings</div>
                  <div className="bg-white/5 text-gold font-bold px-2 py-0.5 md:px-3 md:py-1 rounded-full text-xs md:text-sm">
                    {client.totalBookings}
                  </div>
                </div>
              </div>
            </FadeIn>
          ))
        )}
      </div>

      {/* Modal Style Overlay */}
      {selectedClient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm" 
            onClick={() => setSelectedClient(null)} 
          />
          <FadeIn className="glass-card relative z-10 w-full max-w-md p-8 border border-gold/20 shadow-2xl">
            <button 
              onClick={() => setSelectedClient(null)}
              className="absolute top-4 right-4 p-2 text-muted hover:text-white bg-white/5 hover:bg-white/10 rounded-full transition-all"
            >
              <X className="w-4 h-4" />
            </button>
            
            <div className="w-16 h-16 bg-gradient-to-br from-gold/20 to-gold/5 border border-gold/30 rounded-full flex items-center justify-center mb-6">
              <span className="text-2xl font-display text-gold uppercase">
                {selectedClient.name.charAt(0)}
              </span>
            </div>
            
            <h2 className="text-2xl font-display text-white mb-6">{selectedClient.name}</h2>
            
            <div className="space-y-4">
              <div className="flex items-center gap-3 text-muted">
                <Mail className="w-5 h-5 text-gold/70 shrink-0" />
                <span className="text-sm">{selectedClient.email}</span>
              </div>
              <div className="flex items-center gap-3 text-muted">
                <Phone className="w-5 h-5 text-gold/70 shrink-0" />
                <span className="text-sm">{selectedClient.phone}</span>
              </div>
              <div className="flex items-center gap-3 text-muted">
                <Calendar className="w-5 h-5 text-gold/70 shrink-0" />
                <span className="text-sm">Total Bookings: <strong className="text-gold">{selectedClient.totalBookings}</strong></span>
              </div>
              <div className="flex items-center gap-3 text-muted">
                <Clock className="w-5 h-5 text-gold/70 shrink-0" />
                <span className="text-sm">Last Visit: <strong className="text-white">{formatDate(selectedClient.lastVisit)}</strong></span>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-white/10">
              <button 
                onClick={() => setSelectedClient(null)}
                className="w-full py-3 bg-white/5 hover:bg-white/10 text-white rounded-md transition-colors text-sm font-medium tracking-wide uppercase"
              >
                Close Profile
              </button>
            </div>
          </FadeIn>
        </div>
      )}
    </>
  );
}
