import { fetchAllBookings } from "@/actions/booking";

export default async function ClientsPage() {
  const bookings = await fetchAllBookings();
  
  // Deduplicate clients by email
  const clientsMap = new Map();
  
  for (const b of bookings) {
    if (!clientsMap.has(b.email)) {
      clientsMap.set(b.email, {
        name: b.name,
        email: b.email,
        phone: b.phone,
        totalBookings: 1,
        lastVisit: b.date
      });
    } else {
      const client = clientsMap.get(b.email);
      client.totalBookings += 1;
      // assuming bookings are sorted newest first, so lastVisit is already the newest
    }
  }
  
  const clients = Array.from(clientsMap.values());

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-display text-gold mb-2">Clients</h1>
        <p className="text-muted">Client directory and history.</p>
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
            {clients.length === 0 ? (
              <tr>
                <td colSpan={4} className="p-8 text-center text-muted">No clients found.</td>
              </tr>
            ) : clients.map(client => (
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
    </div>
  );
}
