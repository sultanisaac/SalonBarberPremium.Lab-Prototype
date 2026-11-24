// src/app/admin/clients/page.tsx
export const dynamic = "force-dynamic";

import { fetchAllBookings, type Booking } from "@/actions/booking";
import { ClientsTable, type ClientData } from "@/components/ClientsTable";

export default async function ClientsPage() {
  const bookings = await fetchAllBookings();

  type ClientEntry = {
    name: string;
    email: string;
    phone: string;
    totalBookings: number;
    lastVisit: string;
    _latestCreatedAt: number;
    _latestAppointmentTime: number;
    bookings: Booking[];
  };

  const clientsMap = new Map<string, ClientEntry>();

  for (const b of bookings) {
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
        _latestAppointmentTime: appointmentTime,
        bookings: [b],
      });
    } else {
      const client = clientsMap.get(b.email)!;
      client.totalBookings += 1;
      client.bookings.push(b);

      if (createdAt > client._latestCreatedAt) {
        client.name = b.name;
        client.phone = b.phone;
        client._latestCreatedAt = createdAt;
      }

      if (appointmentTime > client._latestAppointmentTime) {
        client.lastVisit = b.date;
        client._latestAppointmentTime = appointmentTime;
      }
    }
  }

  // Sort each client's bookings by newest date first
  const clients: ClientData[] = Array.from(clientsMap.values()).map((c) => ({
    name: c.name,
    email: c.email,
    phone: c.phone,
    totalBookings: c.totalBookings,
    lastVisit: c.lastVisit,
    bookings: c.bookings.sort(
      (a, b) => new Date(`${b.date}T${b.time}`).getTime() - new Date(`${a.date}T${a.time}`).getTime()
    ),
  }));

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-display text-gold mb-2">Clients Directory</h1>
        <p className="text-muted text-sm">
          Browse customer profiles and access their complete appointment records.
        </p>
      </div>

      <ClientsTable clients={clients} />
    </div>
  );
}
