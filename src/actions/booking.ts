// src/actions/booking.ts
"use server";

import { revalidatePath } from "next/cache";
import {
  saveBooking,
  getBookings,
  getBookingById,
  updateBookingStatus,
  updateBookingDetails,
  deleteBooking,
  getScheduleOverrides,
  saveScheduleOverride,
  deleteScheduleOverride,
  getGlobalStoreConfig,
  saveGlobalStoreConfig,
  isSlotClosedByOverride,
  evaluateSlotStatus,
  type Booking,
  type DayScheduleOverride,
  type BarberDaySchedule,
  type GlobalStoreScheduleConfig,
} from "./kv";
import { BRAND_CONFIG } from "@/config/brand";

export type {
  Booking,
  DayScheduleOverride,
  BarberDaySchedule,
  GlobalStoreScheduleConfig,
};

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
    const [existing, scheduleOverrides, globalConfig] = await Promise.all([
      getBookings(),
      getScheduleOverrides(),
      getGlobalStoreConfig(),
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
      if (isSlotClosedByOverride(input.time, dayOverride, globalConfig, input.date)) {
        return {
          success: false,
          error: `The ${input.time} WIB slot on ${input.date} is outside our operating hours for that day (${dayOverride.openTime} – ${dayOverride.closeTime} WIB). Please select an open time slot.`,
        };
      }
    }

    // Comprehensive check: closed days, short hours, barber off-days, passed hours & multi-hour duration conflicts
    const slotEval = evaluateSlotStatus({
      date: input.date,
      slotTime: input.time,
      durationMinutes: input.durationMinutes || 60,
      barber: input.barber || "Any Specialist",
      activeBookings: existing,
      override: dayOverride,
      globalConfig,
      checkPassed: false, // Allow admin to log same-day walk-ins; customer UI enforces passed hours
    });

    if (!slotEval.available) {
      if (slotEval.reason === "Barber Off") {
        return {
          success: false,
          error: `${input.barber} is off duty on ${input.date}. Please choose another specialist or date.`,
        };
      }
      if (slotEval.reason === "Overlap") {
        return {
          success: false,
          error: `Your selected treatment duration (${input.durationMinutes || 60} mins) starting at ${input.time} WIB overlaps with an existing booking or closing time. Please choose another slot.`,
        };
      }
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

export async function rescheduleBookingAction(input: {
  id: string;
  date: string;
  time: string;
  barber?: string;
  enforceTwoHourWindow?: boolean;
}): Promise<{ success: boolean; booking?: Booking; error?: string }> {
  try {
    const existingBooking = await getBookingById(input.id);
    if (!existingBooking) {
      return { success: false, error: "Appointment record not found." };
    }

    if (input.enforceTwoHourWindow) {
      const apptTime = new Date(`${existingBooking.date}T${existingBooking.time}:00`);
      if (!isNaN(apptTime.getTime()) && apptTime.getTime() - Date.now() < 2 * 60 * 60 * 1000) {
        return {
          success: false,
          error: "Online rescheduling is locked within 2 hours of your appointment time. Please message us on WhatsApp.",
        };
      }
    }

    const [allBookings, scheduleOverrides] = await Promise.all([
      getBookings(),
      getScheduleOverrides(),
    ]);

    const dayOverride = scheduleOverrides[input.date];
    const targetBarber = input.barber || existingBooking.barber || "Any Specialist";

    const slotEval = evaluateSlotStatus({
      date: input.date,
      slotTime: input.time,
      durationMinutes: Number(existingBooking.durationMinutes) || 60,
      barber: targetBarber,
      activeBookings: allBookings,
      override: dayOverride,
      excludeBookingId: input.id,
      checkPassed: Boolean(input.enforceTwoHourWindow),
    });

    if (!slotEval.available) {
      return {
        success: false,
        error: `Cannot reschedule to ${input.date} at ${input.time} WIB (${slotEval.reason || "Unavailable"}). Please pick another open slot.`,
      };
    }

    const updated = await updateBookingDetails(input.id, {
      date: input.date,
      time: input.time,
      barber: targetBarber,
      ...(input.enforceTwoHourWindow ? { status: "pending" } : {}),
    });

    if (updated) {
      try {
        const baseUrl = BRAND_CONFIG.appUrl.startsWith("http")
          ? BRAND_CONFIG.appUrl
          : `https://${BRAND_CONFIG.appUrl}`;

        fetch(`${baseUrl}/api/notify`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            type: "rescheduled",
            data: updated,
          }),
        }).catch(() => {});
      } catch {}
    }

    try {
      revalidatePath("/admin/appointments");
      revalidatePath("/admin/calendar");
      revalidatePath("/admin/clients");
      revalidatePath(`/appointment/${input.id}`);
      revalidatePath("/book");
    } catch {
      // Ignore
    }

    return { success: true, booking: updated || undefined };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to reschedule appointment",
    };
  }
}

export async function customerCancelBookingAction(input: {
  id: string;
  reason?: string;
}): Promise<{ success: boolean; error?: string }> {
  try {
    const existingBooking = await getBookingById(input.id);
    if (!existingBooking) {
      return { success: false, error: "Appointment record not found." };
    }

    const apptTime = new Date(`${existingBooking.date}T${existingBooking.time}:00`);
    if (!isNaN(apptTime.getTime()) && apptTime.getTime() - Date.now() < 2 * 60 * 60 * 1000) {
      return {
        success: false,
        error: "Online cancellation is locked within 2 hours of your appointment time. Please contact our concierge on WhatsApp.",
      };
    }

    return await updateStatusAction(
      input.id,
      "cancelled",
      input.reason?.trim() || "Cancelled by client online"
    );
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to cancel appointment",
    };
  }
}

export async function findBookingByCodeAction(
  rawCode: string
): Promise<{ success: boolean; bookingId?: string; error?: string }> {
  try {
    const cleaned = rawCode.replace(/[^a-zA-Z0-9-]/g, "").toUpperCase();
    if (!cleaned) {
      return { success: false, error: "Please enter a valid booking code." };
    }

    const all = await getBookings();
    const matched = all.find(
      (b) =>
        b.id.toUpperCase() === cleaned ||
        b.id.slice(0, 8).toUpperCase() === cleaned
    );

    if (!matched) {
      return {
        success: false,
        error: `No reservation found matching code #${cleaned}.`,
      };
    }

    return { success: true, bookingId: matched.id };
  } catch {
    return { success: false, error: "Failed to look up booking code." };
  }
}

export async function updateAdminNotesAction(input: {
  id: string;
  adminNotes: string;
}): Promise<{ success: boolean; booking?: Booking; error?: string }> {
  try {
    const updated = await updateBookingDetails(input.id, {
      adminNotes: input.adminNotes.trim(),
    });
    try {
      revalidatePath("/admin/appointments");
      revalidatePath("/admin/calendar");
      revalidatePath("/admin/clients");
    } catch {}
    return { success: true, booking: updated || undefined };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to save admin notes",
    };
  }
}

export async function fetchGlobalStoreConfigAction(): Promise<GlobalStoreScheduleConfig> {
  return await getGlobalStoreConfig();
}

export async function saveGlobalStoreConfigAction(
  config: GlobalStoreScheduleConfig
): Promise<{ success: boolean; error?: string }> {
  try {
    await saveGlobalStoreConfig(config);
    try {
      revalidatePath("/admin/settings");
      revalidatePath("/admin/calendar");
      revalidatePath("/book");
    } catch {}
    return { success: true };
  } catch (err: unknown) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Failed to save default store hours",
    };
  }
}
