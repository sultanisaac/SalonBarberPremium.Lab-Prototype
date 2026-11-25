// src/app/api/booking/availability/route.ts
export const dynamic = "force-dynamic";
export const revalidate = 0;

import { NextResponse } from "next/server";
import {
  getBookings,
  getScheduleOverrides,
  getGlobalStoreConfig,
  isSlotClosedByOverride,
  type DayScheduleOverride,
} from "@/actions/kv";
import { TIME_SLOTS } from "@/data/servicesData";

/**
 * Real-time endpoint to check booked slots, custom store hours, per-barber schedules,
 * global default hours, and closed dates.
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const targetDate = searchParams.get("date"); // e.g. "2026-11-25"

    const [allBookings, scheduleOverrides, globalConfig] = await Promise.all([
      getBookings(),
      getScheduleOverrides(),
      getGlobalStoreConfig(),
    ]);

    const activeBookings = allBookings.filter(
      (b) => b.status === "confirmed" || b.status === "pending"
    );

    let bookedSlots: string[] = [];
    let closedSlots: string[] = [];
    let dayOverride: DayScheduleOverride | null = null;

    if (targetDate) {
      bookedSlots = activeBookings
        .filter((b) => b.date === targetDate)
        .map((b) => {
          const hour = parseInt(b.time.split(":")[0], 10);
          return `${hour < 10 ? "0" : ""}${hour}:00`;
        });

      dayOverride = scheduleOverrides[targetDate] || null;
      closedSlots = TIME_SLOTS.filter((slot) =>
        isSlotClosedByOverride(slot, dayOverride, globalConfig, targetDate)
      );
    }

    // Identify dates marked Closed All Day (or where all slots are closed by schedule override)
    const closedDates: string[] = [];
    for (const [dateKey, override] of Object.entries(scheduleOverrides)) {
      if (override.isClosed) {
        closedDates.push(dateKey);
      } else {
        const openSlotsCount = TIME_SLOTS.filter(
          (slot) => !isSlotClosedByOverride(slot, override, globalConfig, dateKey)
        ).length;
        if (openSlotsCount === 0) {
          closedDates.push(dateKey);
        }
      }
    }

    // Group active bookings + closed schedule slots by date to find fully booked dates
    const dateUnavailableHours: Record<string, Set<number>> = {};

    for (const [dateKey, override] of Object.entries(scheduleOverrides)) {
      if (override.isClosed) continue;
      if (!dateUnavailableHours[dateKey]) {
        dateUnavailableHours[dateKey] = new Set<number>();
      }
      TIME_SLOTS.forEach((slot) => {
        if (isSlotClosedByOverride(slot, override, globalConfig, dateKey)) {
          const h = parseInt(slot.split(":")[0], 10);
          if (!isNaN(h)) dateUnavailableHours[dateKey].add(h);
        }
      });
    }

    activeBookings.forEach((b) => {
      if (!dateUnavailableHours[b.date]) {
        dateUnavailableHours[b.date] = new Set<number>();
      }
      const hour = parseInt(b.time.split(":")[0], 10);
      if (!isNaN(hour)) {
        dateUnavailableHours[b.date].add(hour);
      }
    });

    const fullyBookedDates = Object.entries(dateUnavailableHours)
      .filter(
        ([dateKey, hoursSet]) =>
          !closedDates.includes(dateKey) && hoursSet.size >= TIME_SLOTS.length
      )
      .map(([date]) => date);

    return NextResponse.json({
      success: true,
      targetDate: targetDate || null,
      bookedSlots,
      closedSlots,
      dayOverride,
      closedDates,
      fullyBookedDates,
      scheduleOverrides,
      globalConfig,
      totalActiveBookings: activeBookings.length,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Failed to fetch availability";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
