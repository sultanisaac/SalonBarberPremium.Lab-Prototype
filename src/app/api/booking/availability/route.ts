// src/app/api/booking/availability/route.ts
export const dynamic = "force-dynamic";
export const revalidate = 0;

import { NextResponse } from "next/server";
import { getBookings } from "@/actions/kv";
import { TIME_SLOTS } from "@/data/servicesData";

/**
 * Real-time endpoint to check booked slots for a given date and identify fully booked dates.
 * Always reads live data directly from Upstash Redis on the Vercel backend.
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const targetDate = searchParams.get("date"); // e.g. "2026-11-25"

    const allBookings = await getBookings();
    const activeBookings = allBookings.filter(
      (b) => b.status === "confirmed" || b.status === "pending"
    );

    // Calculate booked slots for targetDate if provided
    let bookedSlots: string[] = [];
    if (targetDate) {
      bookedSlots = activeBookings
        .filter((b) => b.date === targetDate)
        .map((b) => {
          // Normalize to "HH:00" format with leading zero
          const hour = parseInt(b.time.split(":")[0], 10);
          return `${hour < 10 ? "0" : ""}${hour}:00`;
        });
    }

    // Group active bookings by date to find fully booked dates
    const dateCounts: Record<string, Set<number>> = {};
    activeBookings.forEach((b) => {
      if (!dateCounts[b.date]) {
        dateCounts[b.date] = new Set<number>();
      }
      const hour = parseInt(b.time.split(":")[0], 10);
      if (!isNaN(hour)) {
        dateCounts[b.date].add(hour);
      }
    });

    const fullyBookedDates = Object.entries(dateCounts)
      .filter(([_, hoursSet]) => hoursSet.size >= TIME_SLOTS.length)
      .map(([date]) => date);

    return NextResponse.json({
      success: true,
      targetDate: targetDate || null,
      bookedSlots,
      fullyBookedDates,
      totalActiveBookings: activeBookings.length,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch availability";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}

