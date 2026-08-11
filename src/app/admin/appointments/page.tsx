export const dynamic = 'force-dynamic';

import { fetchAllBookings } from "@/actions/booking";
import { AppointmentsTable } from "@/components/AppointmentsTable";

export default async function AppointmentsPage() {
  const bookings = await fetchAllBookings();
  
  const pendingCount = bookings.filter(b => b.status === "pending").length;
  const confirmedCount = bookings.filter(b => b.status === "confirmed").length;

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-display text-gold mb-2">Appointments</h1>
          <p className="text-muted">Manage all booking requests and schedules.</p>
        </div>
        <div className="flex gap-4">
          <div className="glass-card px-4 py-2 flex flex-col items-center min-w-[100px]">
            <span className="text-2xl font-display text-amber-400">{pendingCount}</span>
            <span className="text-xs font-mono text-muted uppercase">Pending</span>
          </div>
          <div className="glass-card px-4 py-2 flex flex-col items-center min-w-[100px]">
            <span className="text-2xl font-display text-green-400">{confirmedCount}</span>
            <span className="text-xs font-mono text-muted uppercase">Confirmed</span>
          </div>
        </div>
      </div>

      <AppointmentsTable bookings={bookings} />
    </div>
  );
}
