"use client";

import { useState } from "react";
import { Search } from "lucide-react";

export type ClientData = {
  name: string;
  email: string;
  phone: string;
  totalBookings: number;
  lastVisit: string;
};

export function ClientsTable({ clients }: { clients: ClientData[] }) {
  const [search, setSearch] = useState("");

  const filteredClients = clients.filter(c => 
    (c.name || "").toLowerCase().includes(search.toLowerCase()) || 
    (c.email || "").toLowerCase().includes(search.toLowerCase()) ||
    (c.phone || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <div className="mb-4 flex items-center gap-2 glass-card px-3 py-2 w-full md:w-80 transition-all focus-within:ring-1 focus-within:ring-gold/50">
        <Search className="w-4 h-4 text-muted shrink-0" />
        <input 
          type="text" 
          placeholder="Search by name, email, or phone..." 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="text-sm outline-none bg-transparent w-full placeholder:text-muted/70 text-foreground"
        />
      </div>
      <div className="glass-card overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-white/10 text-xs font-mono text-muted uppercase tracking-wider">
              <th className="p-4 font-normal">Name</th>
              <th className="p-4 font-normal">Contact</th>
              <th className="p-4 font-normal text-center">Total Bookings</th>
              <th className="p-4 font-normal text-right">Last Visit</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {filteredClients.length === 0 ? (
              <tr>
                <td colSpan={4} className="p-8 text-center text-muted">No clients found.</td>
              </tr>
            ) : filteredClients.map(client => (
              <tr key={client.email} className="hover:bg-white/5 transition-colors group">
                <td className="p-4">
                  <div className="font-medium text-foreground">{client.name}</div>
                </td>
                <td className="p-4">
                  <div className="text-sm text-foreground/80">{client.phone}</div>
                  <div className="text-xs text-muted">{client.email}</div>
                </td>
                <td className="p-4 text-center">
                  <span className="inline-block bg-white/5 px-3 py-1 rounded-full text-sm font-mono text-gold">
                    {client.totalBookings}
                  </span>
                </td>
                <td className="p-4 text-right text-muted text-sm">
                  {client.lastVisit}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
