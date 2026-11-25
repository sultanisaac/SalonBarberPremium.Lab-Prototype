// src/actions/kv.ts
export type Booking = {
  id: string;
  name: string;
  email: string;
  service: string; // Used interchangeably with treatment
  treatment?: string;
  barber?: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  phone: string;
  moreInfo?: string;
  status: "pending" | "confirmed" | "declined" | "cancelled";
  cancelReason?: string;
  totalPrice?: number;
  durationMinutes?: number;
  createdAt?: string;
};

// Fallback mock data in case KV is not configured
let mockBookings: Booking[] = [
  {
    id: "mock-1",
    name: "Budi Santoso",
    email: "budi@example.com",
    service: "Classic Gentlemen's Cut",
    treatment: "Classic Gentlemen's Cut",
    barber: "Arif Rahman (Master Barber)",
    date: "2026-11-25",
    time: "10:00",
    phone: "08123456789",
    status: "pending",
    totalPrice: 85000,
    durationMinutes: 45,
    createdAt: new Date().toISOString(),
  },
  {
    id: "mock-2",
    name: "Andi Wijaya",
    email: "andi@example.com",
    service: "Fade / Skin Fade",
    treatment: "Fade / Skin Fade",
    barber: "Any Specialist",
    date: "2026-11-26",
    time: "14:00",
    phone: "08987654321",
    status: "confirmed",
    totalPrice: 95000,
    durationMinutes: 60,
    createdAt: new Date().toISOString(),
  },
];

const KV_REST_API_URL = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const KV_REST_API_TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

async function kvRequest(method: string, params: any[]) {
  if (!KV_REST_API_URL || !KV_REST_API_TOKEN) {
    return null;
  }

  try {
    const res = await fetch(KV_REST_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${KV_REST_API_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([method, ...params]),
      cache: "no-store",
    });

    if (!res.ok) {
      console.warn(`KV Request Failed: ${res.statusText}`);
      return null;
    }

    const json = await res.json();
    if (json.error) {
      console.warn(`KV Error: ${json.error}`);
      return null;
    }

    return json.result;
  } catch (error) {
    console.warn(`KV Network/Fetch Error:`, error);
    return null;
  }
}

export async function saveBooking(booking: Booking): Promise<void> {
  const normalized: Booking = {
    ...booking,
    service: booking.service || booking.treatment || "Consultation",
    treatment: booking.treatment || booking.service || "Consultation",
    createdAt: booking.createdAt || new Date().toISOString(),
  };

  if (!KV_REST_API_URL || !KV_REST_API_TOKEN) {
    const existingIdx = mockBookings.findIndex((b) => b.id === normalized.id);
    if (existingIdx > -1) {
      mockBookings[existingIdx] = normalized;
    } else {
      mockBookings.push(normalized);
    }
    return;
  }

  // 1. Add ID to set of IDs
  await kvRequest("SADD", ["bookings:ids", normalized.id]);

  // 2. Save individual hash
  const hashParams: string[] = [`booking:${normalized.id}`];
  for (const [key, value] of Object.entries(normalized)) {
    if (value !== undefined && value !== null) {
      hashParams.push(key);
      hashParams.push(typeof value === "object" ? JSON.stringify(value) : String(value));
    }
  }
  await kvRequest("HSET", hashParams);
}

export async function getBookings(): Promise<Booking[]> {
  if (!KV_REST_API_URL || !KV_REST_API_TOKEN) {
    return [...mockBookings].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }

  const ids = await kvRequest("SMEMBERS", ["bookings:ids"]);
  if (!ids || !Array.isArray(ids) || ids.length === 0) {
    return [];
  }

  const bookings: Booking[] = [];
  for (const id of ids) {
    const data = await kvRequest("HGETALL", [`booking:${id}`]);
    if (data) {
      const booking: any = {};
      if (Array.isArray(data)) {
        for (let i = 0; i < data.length; i += 2) {
          try {
            booking[data[i]] =
              typeof data[i + 1] === "string" && (data[i + 1].startsWith("{") || data[i + 1].startsWith("["))
                ? JSON.parse(data[i + 1])
                : data[i + 1];
          } catch {
            booking[data[i]] = data[i + 1];
          }
        }
      } else if (typeof data === "object") {
        Object.assign(booking, data);
      }

      if (booking.id && booking.date && booking.name) {
        if (!booking.service && booking.treatment) booking.service = booking.treatment;
        if (!booking.treatment && booking.service) booking.treatment = booking.service;
        bookings.push(booking as Booking);
      }
    }
  }

  return bookings.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export async function getBookingById(id: string): Promise<Booking | null> {
  if (!KV_REST_API_URL || !KV_REST_API_TOKEN) {
    return mockBookings.find((b) => b.id === id) || null;
  }

  const data = await kvRequest("HGETALL", [`booking:${id}`]);
  if (!data) return null;

  const booking: any = {};
  if (Array.isArray(data)) {
    for (let i = 0; i < data.length; i += 2) {
      try {
        booking[data[i]] =
          typeof data[i + 1] === "string" && (data[i + 1].startsWith("{") || data[i + 1].startsWith("["))
            ? JSON.parse(data[i + 1])
            : data[i + 1];
      } catch {
        booking[data[i]] = data[i + 1];
      }
    }
  } else if (typeof data === "object") {
    Object.assign(booking, data);
  }

  if (!booking.id) return null;
  if (!booking.service && booking.treatment) booking.service = booking.treatment;
  if (!booking.treatment && booking.service) booking.treatment = booking.service;

  return booking as Booking;
}

export async function updateBookingStatus(
  id: string,
  status: Booking["status"],
  reason?: string
): Promise<void> {
  if (!KV_REST_API_URL || !KV_REST_API_TOKEN) {
    const idx = mockBookings.findIndex((b) => b.id === id);
    if (idx > -1) {
      mockBookings[idx].status = status;
      if (reason) mockBookings[idx].cancelReason = reason;
    }
    return;
  }

  await kvRequest("HSET", [`booking:${id}`, "status", status]);
  if (reason) {
    await kvRequest("HSET", [`booking:${id}`, "cancelReason", reason]);
  }
}

export async function deleteBooking(id: string): Promise<void> {
  if (!KV_REST_API_URL || !KV_REST_API_TOKEN) {
    mockBookings = mockBookings.filter((b) => b.id !== id);
    return;
  }

  await kvRequest("SREM", ["bookings:ids", id]);
  await kvRequest("DEL", [`booking:${id}`]);
}

// ============================================================================
// Store Schedule Overrides (Closed Days & Short / Custom Operating Hours)
// ============================================================================

export type DayScheduleOverride = {
  date: string; // YYYY-MM-DD
  isClosed: boolean; // true = shop closed all day
  openTime: string; // e.g. "10:00" (default "09:00")
  closeTime: string; // e.g. "15:00" (default "21:00", last bookable slot)
  closedSlots?: string[]; // optional specific closed hours e.g. ["13:00"]
  note?: string; // optional label e.g. "Public Holiday" or "Short Day"
  updatedAt?: string;
};

let mockScheduleOverrides: Record<string, DayScheduleOverride> = {};

/**
 * Pure helper to determine whether a specific time slot (e.g. "09:00" or "9:00")
 * is closed according to a DayScheduleOverride rule.
 */
export function isSlotClosedByOverride(
  slotTime: string,
  override?: DayScheduleOverride | null
): boolean {
  if (!override) return false;
  if (override.isClosed) return true;

  const slotHour = parseInt(slotTime.split(":")[0], 10);
  const openHour = parseInt((override.openTime || "09:00").split(":")[0], 10);
  const closeHour = parseInt((override.closeTime || "21:00").split(":")[0], 10);

  if (!isNaN(slotHour) && !isNaN(openHour) && slotHour < openHour) return true;
  if (!isNaN(slotHour) && !isNaN(closeHour) && slotHour > closeHour) return true;

  if (Array.isArray(override.closedSlots) && override.closedSlots.length > 0) {
    const isExplicitlyClosed = override.closedSlots.some(
      (cs) => parseInt(cs.split(":")[0], 10) === slotHour
    );
    if (isExplicitlyClosed) return true;
  }

  return false;
}

export async function getScheduleOverrides(): Promise<Record<string, DayScheduleOverride>> {
  if (!KV_REST_API_URL || !KV_REST_API_TOKEN) {
    return { ...mockScheduleOverrides };
  }

  const data = await kvRequest("HGETALL", ["schedule:overrides"]);
  if (!data) return {};

  const result: Record<string, DayScheduleOverride> = {};

  if (Array.isArray(data)) {
    for (let i = 0; i < data.length; i += 2) {
      const dateKey = String(data[i]);
      const rawVal = data[i + 1];
      try {
        const parsed = typeof rawVal === "string" ? JSON.parse(rawVal) : rawVal;
        if (parsed && parsed.date) {
          result[dateKey] = parsed as DayScheduleOverride;
        }
      } catch {
        // Ignore malformed entry
      }
    }
  } else if (typeof data === "object") {
    for (const [dateKey, rawVal] of Object.entries(data)) {
      try {
        const parsed = typeof rawVal === "string" ? JSON.parse(rawVal) : rawVal;
        if (parsed && (parsed as DayScheduleOverride).date) {
          result[dateKey] = parsed as DayScheduleOverride;
        }
      } catch {
        // Ignore
      }
    }
  }

  return result;
}

export async function saveScheduleOverride(override: DayScheduleOverride): Promise<void> {
  const normalized: DayScheduleOverride = {
    date: override.date,
    isClosed: Boolean(override.isClosed),
    openTime: override.openTime || "09:00",
    closeTime: override.closeTime || "21:00",
    closedSlots: Array.isArray(override.closedSlots) ? override.closedSlots : [],
    note: override.note?.trim() || "",
    updatedAt: new Date().toISOString(),
  };

  if (!KV_REST_API_URL || !KV_REST_API_TOKEN) {
    mockScheduleOverrides[normalized.date] = normalized;
    return;
  }

  await kvRequest("HSET", [
    "schedule:overrides",
    normalized.date,
    JSON.stringify(normalized),
  ]);
}

export async function deleteScheduleOverride(date: string): Promise<void> {
  if (!KV_REST_API_URL || !KV_REST_API_TOKEN) {
    delete mockScheduleOverrides[date];
    return;
  }

  await kvRequest("HDEL", ["schedule:overrides", date]);
}
