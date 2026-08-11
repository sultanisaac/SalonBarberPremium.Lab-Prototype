export const dynamic = 'force-dynamic';

import { fetchAllBookings } from "@/actions/booking";
import { ClientsTable } from "@/components/ClientsTable";

export default async function ClientsPage() {
  const bookings = await fetchAllBookings();
  
  // Deduplicate clients by email, using the most recently created booking for profile info
  const clientsMap = new Map();
  
  for (const b of bookings) {
    // Extract creation timestamp from id (which starts with Date.now())
    const createdAt = parseInt(b.id.substring(0, 13)) || 0;
    const appointmentTime = new Date(b.date).getTime();

    if (!clientsMap.has(b.email)) {
      clientsMap.set(b.email, {
        name: b.name,
        email: b.email,
        phone: b.phone,
        totalBookings: 1,
        lastVisit: b.date,
        _latestCreatedAt: createdAt,
        _latestAppointmentTime: appointmentTime
      });
    } else {
      const client = clientsMap.get(b.email);
      client.totalBookings += 1;
      
      // If this booking is newer (created later), update name and phone
      if (createdAt > client._latestCreatedAt) {
        client.name = b.name;
        client.phone = b.phone;
        client._latestCreatedAt = createdAt;
      }

      // If this booking's appointment date is further in the future/more recent, update lastVisit
      if (appointmentTime > client._latestAppointmentTime) {
        client.lastVisit = b.date;
        client._latestAppointmentTime = appointmentTime;
      }
    }
  }
  
  const clients = Array.from(clientsMap.values()).map(c => ({
    name: c.name,
    email: c.email,
    phone: c.phone,
    totalBookings: c.totalBookings,
    lastVisit: c.lastVisit
  }));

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
