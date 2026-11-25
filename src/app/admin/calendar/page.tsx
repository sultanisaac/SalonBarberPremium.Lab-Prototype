export const dynamic = 'force-dynamic';

import { fetchAllBookings, fetchScheduleOverridesAction } from "@/actions/booking";
import Calendar from "@/components/Calendar";

export default async function CalendarPage() {
  const [bookings, scheduleOverrides] = await Promise.all([
    fetchAllBookings(),
    fetchScheduleOverridesAction(),
  ]);
  
  const pendingCount = bookings.filter(b => b.status === "pending").length;
  const confirmedCount = bookings.filter(b => b.status === "confirmed").length;

  return (
    <div className="max-w-6xl mx-auto h-full flex flex-col">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4 shrink-0">
        <div>
          <h1 className="text-3xl font-display text-gold mb-2">Calendar</h1>
          <p className="text-muted">Visual overview of the barbershop schedule & custom operating hours.</p>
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

      <div className="flex-1 overflow-hidden flex flex-col">
        <Calendar initialBookings={bookings} initialOverrides={scheduleOverrides} />
      </div>
    </div>
  );
}
