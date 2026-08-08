import { fetchAllBookings } from "@/actions/booking";
import { ClientsTable } from "@/components/ClientsTable";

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

      <ClientsTable clients={clients} />
    </div>
  );
}
