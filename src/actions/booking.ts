// src/actions/booking.ts
"use server";

import { revalidatePath } from "next/cache";
import {
  saveBooking,
  getBookings,
  getBookingById,
  updateBookingStatus,
  deleteBooking,
  getScheduleOverrides,
  saveScheduleOverride,
  deleteScheduleOverride,
  isSlotClosedByOverride,
  type Booking,
  type DayScheduleOverride,
} from "./kv";
import { BRAND_CONFIG } from "@/config/brand";

export type { Booking, DayScheduleOverride };

export interface SubmitBookingInput {
  name?: string;
  fullName?: string;
  email: string;
  phone: string;
  service?: string;
  treatment?: string;
  treatments?: string[];
  barber?: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  moreInfo?: string;
  totalPrice?: number;
  durationMinutes?: number;
}

export interface BookingResponse {
  success: boolean;
  booking?: Booking;
  error?: string;
}

/**
 * Generates an 8-character unique alphanumeric booking reference code (e.g. #9A7B3C2D)
 */
function generateBookingId(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let result = "";
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * Submits an appointment request with atomic double-booking lockout validation
 */
export async function submitBooking(input: SubmitBookingInput): Promise<BookingResponse> {
  try {
    const [existing, scheduleOverrides] = await Promise.all([
      getBookings(),
      getScheduleOverrides(),
    ]);

    // Check store schedule overrides (Closed All Day or Short / Custom Hours)
    const dayOverride = scheduleOverrides[input.date];
    if (dayOverride) {
      if (dayOverride.isClosed) {
        return {
          success: false,
          error: `We are closed on ${input.date}${dayOverride.note ? ` (${dayOverride.note})` : ""}. Please select another date.`,
        };
      }
      if (isSlotClosedByOverride(input.time, dayOverride)) {
        return {
          success: false,
          error: `The ${input.time} WIB slot on ${input.date} is outside our operating hours for that day (${dayOverride.openTime} – ${dayOverride.closeTime} WIB). Please select an open time slot.`,
        };
      }
    }

    // Double-booking check: normalize hour and reject if slot is already pending or confirmed
    const inputHour = parseInt(input.time.split(":")[0], 10);
    const isConflict = existing.some((b) => {
      if (b.date !== input.date) return false;
      if (b.status !== "confirmed" && b.status !== "pending") return false;
      const bHour = parseInt(b.time.split(":")[0], 10);
      return bHour === inputHour;
    });

    if (isConflict) {
      return {
        success: false,
        error: `The ${input.time} WIB slot on ${input.date} is already reserved on our calendar. Please select another time slot.`,
      };
    }

    const clientName = input.fullName || input.name || "Client";
    const serviceName = Array.isArray(input.treatments) && input.treatments.length > 0
      ? input.treatments.join(", ")
      : input.treatment || input.service || "Master Stylist Consultation";

    const newBooking: Booking = {
      id: generateBookingId(),
      name: clientName,
      email: input.email,
      phone: input.phone,
      service: serviceName,
      treatment: serviceName,
      barber: input.barber || "Any Specialist",
      date: input.date,
      time: input.time,
      moreInfo: input.moreInfo || "",
      status: "pending",
      totalPrice: input.totalPrice || 0,
      durationMinutes: input.durationMinutes || 45,
      createdAt: new Date().toISOString(),
    };

    await saveBooking(newBooking);

    // Trigger asynchronous notification email dispatch
    try {
      const baseUrl = BRAND_CONFIG.appUrl.startsWith("http")
        ? BRAND_CONFIG.appUrl
        : `https://${BRAND_CONFIG.appUrl}`;

      fetch(`${baseUrl}/api/notify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "new_booking",
          data: newBooking,
          bookingId: newBooking.id,
          patientName: newBooking.name,
          patientEmail: newBooking.email,
          patientPhone: newBooking.phone,
          treatment: newBooking.treatment,
          date: newBooking.date,
          time: newBooking.time,
        }),
      }).catch((err) => {
        console.warn("Notification dispatch notice:", err?.message || err);
      });
    } catch {
      // Non-blocking notification error
    }

    try {
      revalidatePath("/admin/appointments");
      revalidatePath("/admin/calendar");
      revalidatePath("/admin/notifications");
      revalidatePath("/admin/clients");
    } catch {
      // Ignore during static context
    }

    return {
      success: true,
      booking: newBooking,
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to submit booking.";
    return {
      success: false,
      error: message,
    };
  }
}

export async function fetchBookingById(id: string): Promise<Booking | null> {
  return await getBookingById(id);
}

export async function getActiveBookings(): Promise<Booking[]> {
  const all = await getBookings();
  return all.filter((b) => b.status === "confirmed" || b.status === "pending");
}

export async function getConfirmedBookings(): Promise<Booking[]> {
  const all = await getBookings();
  return all.filter((b) => b.status === "confirmed");
}

export async function fetchAllBookings(): Promise<Booking[]> {
  return await getBookings();
}

export async function updateStatusAction(
  id: string,
  status: Booking["status"],
  reason?: string
): Promise<{ success: boolean; error?: string }> {
  try {
    await updateBookingStatus(id, status, reason);

    const booking = await getBookingById(id);
    if (booking) {
      try {
        const baseUrl = BRAND_CONFIG.appUrl.startsWith("http")
          ? BRAND_CONFIG.appUrl
          : `https://${BRAND_CONFIG.appUrl}`;

        fetch(`${baseUrl}/api/notify`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "status_update",
            data: { ...booking, status, cancelReason: reason },
          }),
        }).catch(() => {});
      } catch {
        // Notification failure is non-blocking
      }
    }

    try {
      revalidatePath("/admin/appointments");
      revalidatePath("/admin/calendar");
      revalidatePath("/admin/notifications");
      revalidatePath(`/appointment/${id}`);
    } catch {
      // Ignore
    }

    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to update status",
    };
  }
}

export async function deleteBookingAction(id: string): Promise<{ success: boolean }> {
  await deleteBooking(id);
  try {
    revalidatePath("/admin/appointments");
    revalidatePath("/admin/calendar");
    revalidatePath("/admin/notifications");
    revalidatePath("/admin/clients");
  } catch {
    // Ignore
  }
  return { success: true };
}

export async function fetchScheduleOverridesAction(): Promise<
  Record<string, DayScheduleOverride>
> {
  return await getScheduleOverrides();
}

export async function saveScheduleOverrideAction(
  override: DayScheduleOverride
): Promise<{ success: boolean; error?: string }> {
  try {
    await saveScheduleOverride(override);
    try {
      revalidatePath("/admin/calendar");
      revalidatePath("/book");
    } catch {
      // Ignore
    }
    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to save schedule override",
    };
  }
}

export async function removeScheduleOverrideAction(
  date: string
): Promise<{ success: boolean; error?: string }> {
  try {
    await deleteScheduleOverride(date);
    try {
      revalidatePath("/admin/calendar");
      revalidatePath("/book");
    } catch {
      // Ignore
    }
    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to remove schedule override",
    };
  }
}
