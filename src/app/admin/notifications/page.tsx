export const dynamic = 'force-dynamic';

import { fetchAllBookings } from "@/actions/booking";
import NotificationsClient from "@/components/NotificationsClient";

export default async function NotificationsPage() {
  const bookings = await fetchAllBookings();
  
  const pendingCount = bookings.filter(b => b.status === "pending").length;
  const newRequestsCount = bookings.filter(b => new Date(b.date) >= new Date()).length; // Assuming future bookings as 'new' for proxy

  return (
    <div className="max-w-6xl mx-auto h-full flex flex-col">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4 shrink-0">
        <div>
          <h1 className="text-3xl font-display text-gold mb-2">Notifications</h1>
          <p className="text-muted">Recent booking activities and alerts.</p>
        </div>
        <div className="flex gap-4">
          <div className="glass-card px-4 py-2 flex flex-col items-center min-w-[100px]">
            <span className="text-2xl font-display text-amber-400">{pendingCount}</span>
            <span className="text-xs font-mono text-muted uppercase">Pending</span>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar">
        <NotificationsClient bookings={bookings} />
      </div>
    </div>
  );
}
