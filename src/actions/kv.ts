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
  adminNotes?: string;
  status: "pending" | "confirmed" | "declined" | "cancelled" | "completed" | "no-show";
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
  } catch (error: unknown) {
    // Do not log Next.js DYNAMIC_SERVER_USAGE bailout exceptions or expose KV URLs in build logs
    if (
      error &&
      typeof error === "object" &&
      "digest" in error &&
      (error as { digest?: string }).digest === "DYNAMIC_SERVER_USAGE"
    ) {
      return null;
    }
    console.warn("KV Network/Fetch notice: unable to reach KV endpoint.");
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

export async function updateBookingDetails(
  id: string,
  updates: Partial<
    Pick<
      Booking,
      "date" | "time" | "barber" | "status" | "cancelReason" | "moreInfo" | "adminNotes"
    >
  >
): Promise<Booking | null> {
  const existing = await getBookingById(id);
  if (!existing) return null;

  const updated: Booking = {
    ...existing,
    ...updates,
  };

  await saveBooking(updated);
  return updated;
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
// Store Schedule Overrides (Closed Days, Short Hours & Per-Barber Schedules)
// ============================================================================

export type BarberDaySchedule = {
  isOff?: boolean;
  openTime?: string; // e.g. "10:00"
  closeTime?: string; // e.g. "16:00"
  closedSlots?: string[]; // specific blocked hours for this barber
};

export type DayScheduleOverride = {
  date: string; // YYYY-MM-DD
  isClosed: boolean; // true = shop closed all day
  openTime: string; // e.g. "10:00" (default "09:00")
  closeTime: string; // e.g. "15:00" (default "21:00", last bookable slot)
  closedSlots?: string[]; // optional specific closed hours e.g. ["13:00"]
  offBarbers?: string[]; // optional barbers off duty on this date
  barberSchedules?: Record<string, BarberDaySchedule>; // per-barber custom hours
  note?: string; // optional label e.g. "Public Holiday" or "Short Day"
  updatedAt?: string;
};

export type GlobalStoreScheduleConfig = {
  defaultOpenTime: string; // default "09:00"
  defaultCloseTime: string; // default "21:00"
  weeklyClosedDays: number[]; // 0 = Sun, 1 = Mon, ... 6 = Sat
  updatedAt?: string;
};

let mockScheduleOverrides: Record<string, DayScheduleOverride> = {};
let mockGlobalStoreConfig: GlobalStoreScheduleConfig = {
  defaultOpenTime: "09:00",
  defaultCloseTime: "21:00",
  weeklyClosedDays: [],
};

export async function getGlobalStoreConfig(): Promise<GlobalStoreScheduleConfig> {
  if (!KV_REST_API_URL || !KV_REST_API_TOKEN) {
    return { ...mockGlobalStoreConfig };
  }

  const raw = await kvRequest("GET", ["schedule:global_config"]);
  if (!raw) {
    return { ...mockGlobalStoreConfig };
  }

  try {
    const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
    return {
      defaultOpenTime: parsed.defaultOpenTime || "09:00",
      defaultCloseTime: parsed.defaultCloseTime || "21:00",
      weeklyClosedDays: Array.isArray(parsed.weeklyClosedDays)
        ? parsed.weeklyClosedDays.map(Number)
        : [],
      updatedAt: parsed.updatedAt,
    };
  } catch {
    return { ...mockGlobalStoreConfig };
  }
}

export async function saveGlobalStoreConfig(
  config: GlobalStoreScheduleConfig
): Promise<void> {
  const normalized: GlobalStoreScheduleConfig = {
    defaultOpenTime: config.defaultOpenTime || "09:00",
    defaultCloseTime: config.defaultCloseTime || "21:00",
    weeklyClosedDays: Array.isArray(config.weeklyClosedDays)
      ? config.weeklyClosedDays.map(Number)
      : [],
    updatedAt: new Date().toISOString(),
  };

  if (!KV_REST_API_URL || !KV_REST_API_TOKEN) {
    mockGlobalStoreConfig = normalized;
    return;
  }

  await kvRequest("SET", ["schedule:global_config", JSON.stringify(normalized)]);
}

/**
 * Checks if a date (YYYY-MM-DD) falls on a weekly recurring closed weekday
 * (unless explicitly overridden by a non-closed DayScheduleOverride).
 */
export function isDateClosedByGlobalConfig(
  dateStr: string,
  override?: DayScheduleOverride | null,
  globalConfig?: GlobalStoreScheduleConfig | null
): boolean {
  if (override) {
    return Boolean(override.isClosed);
  }
  if (!globalConfig || !Array.isArray(globalConfig.weeklyClosedDays)) {
    return false;
  }
  const parts = dateStr.split("-");
  if (parts.length !== 3) return false;
  const d = new Date(
    parseInt(parts[0], 10),
    parseInt(parts[1], 10) - 1,
    parseInt(parts[2], 10)
  );
  if (isNaN(d.getTime())) return false;
  return globalConfig.weeklyClosedDays.includes(d.getDay());
}

/**
 * Returns all integer hours occupied by a booking based on its start time and durationMinutes.
 * e.g. "14:00" with 120 mins -> [14, 15]
 */
export function getBookingOccupiedHours(
  timeStr: string,
  durationMinutes?: number
): number[] {
  const startHour = parseInt((timeStr || "09:00").split(":")[0], 10);
  if (isNaN(startHour)) return [];
  const hoursSpan = Math.max(1, Math.ceil((Number(durationMinutes) || 60) / 60));
  const hours: number[] = [];
  for (let i = 0; i < hoursSpan; i++) {
    hours.push(startHour + i);
  }
  return hours;
}

/**
 * Checks if a given date (YYYY-MM-DD) and slot time (HH:00) has already passed
 * on the current day (with a 30-minute lead buffer).
 */
export function isSlotPassedForDate(dateStr: string, slotTime: string): boolean {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const todayStr = `${year}-${month}-${day}`;

  if (dateStr < todayStr) return true;
  if (dateStr > todayStr) return false;

  const slotHour = parseInt(slotTime.split(":")[0], 10);
  if (isNaN(slotHour)) return false;

  const currentHourWithBuffer = now.getHours() + (now.getMinutes() >= 30 ? 1 : 0);
  return slotHour <= currentHourWithBuffer;
}

/**
 * Pure helper to determine whether a specific time slot (e.g. "09:00" or "9:00")
 * is closed according to a DayScheduleOverride rule and/or GlobalStoreScheduleConfig.
 */
export function isSlotClosedByOverride(
  slotTime: string,
  override?: DayScheduleOverride | null,
  globalConfig?: GlobalStoreScheduleConfig | null,
  dateStr?: string
): boolean {
  if (override?.isClosed) return true;
  if (!override && dateStr && isDateClosedByGlobalConfig(dateStr, override, globalConfig)) {
    return true;
  }

  const slotHour = parseInt(slotTime.split(":")[0], 10);
  const effectiveOpen = override?.openTime || globalConfig?.defaultOpenTime || "09:00";
  const effectiveClose = override?.closeTime || globalConfig?.defaultCloseTime || "21:00";

  const openHour = parseInt(effectiveOpen.split(":")[0], 10);
  const closeHour = parseInt(effectiveClose.split(":")[0], 10);

  if (!isNaN(slotHour) && !isNaN(openHour) && slotHour < openHour) return true;
  if (!isNaN(slotHour) && !isNaN(closeHour) && slotHour > closeHour) return true;

  if (override && Array.isArray(override.closedSlots) && override.closedSlots.length > 0) {
    const isExplicitlyClosed = override.closedSlots.some(
      (cs) => parseInt(cs.split(":")[0], 10) === slotHour
    );
    if (isExplicitlyClosed) return true;
  }

  return false;
}

/**
 * Checks whether a specific barber is off or closed at a given slot hour on a date.
 */
export function isSlotClosedForBarber(
  slotTime: string,
  barber: string | undefined,
  override?: DayScheduleOverride | null,
  globalConfig?: GlobalStoreScheduleConfig | null,
  dateStr?: string
): { closed: boolean; reason?: "Closed" | "Barber Off" } {
  if (isSlotClosedByOverride(slotTime, override, globalConfig, dateStr)) {
    return { closed: true, reason: "Closed" };
  }

  if (!barber || barber === "Any Specialist" || !override) {
    return { closed: false };
  }

  if (Array.isArray(override.offBarbers) && override.offBarbers.includes(barber)) {
    return { closed: true, reason: "Barber Off" };
  }

  const bSched = override.barberSchedules?.[barber];
  if (!bSched) return { closed: false };

  if (bSched.isOff) {
    return { closed: true, reason: "Barber Off" };
  }

  const slotHour = parseInt(slotTime.split(":")[0], 10);
  if (bSched.openTime) {
    const bOpen = parseInt(bSched.openTime.split(":")[0], 10);
    if (!isNaN(slotHour) && !isNaN(bOpen) && slotHour < bOpen) {
      return { closed: true, reason: "Barber Off" };
    }
  }
  if (bSched.closeTime) {
    const bClose = parseInt(bSched.closeTime.split(":")[0], 10);
    if (!isNaN(slotHour) && !isNaN(bClose) && slotHour > bClose) {
      return { closed: true, reason: "Barber Off" };
    }
  }
  if (Array.isArray(bSched.closedSlots) && bSched.closedSlots.length > 0) {
    const blocked = bSched.closedSlots.some(
      (cs) => parseInt(cs.split(":")[0], 10) === slotHour
    );
    if (blocked) {
      return { closed: true, reason: "Barber Off" };
    }
  }

  return { closed: false };
}

/**
 * Checks whether a booking conflicts with a target barber selection.
 * - If customer chose a specific barber (e.g. "Dina Kusuma"), ONLY bookings with
 *   "Dina Kusuma" or general "Any Specialist" locks conflict with Dina — so if
 *   "Arif Rahman" is booked at 13:00, 13:00 remains OPEN for Dina Kusuma!
 * - If customer chose "Any Specialist", any booking with "Any Specialist" conflicts,
 *   OR if a specific barber was booked, we check if the customer picked that barber.
 */
export function doesBookingConflictWithBarber(
  existingBarber: string | undefined,
  requestedBarber: string | undefined
): boolean {
  const existing = (existingBarber || "Any Specialist").trim();
  const requested = (requestedBarber || "Any Specialist").trim();

  if (requested === "Any Specialist" || existing === "Any Specialist") {
    return true;
  }
  return existing === requested;
}

/**
 * Comprehensive slot evaluator supporting:
 * 1. Passed same-day hours
 * 2. Store schedule overrides & Global default hours / weekly closed days
 * 3. Per-Barber custom working hours & Barber Day-Offs
 * 4. Multi-hour treatment duration blocking & Per-Barber conflict detection
 */
export function evaluateSlotStatus(params: {
  date: string;
  slotTime: string;
  durationMinutes?: number;
  barber?: string;
  activeBookings: Booking[];
  override?: DayScheduleOverride | null;
  globalConfig?: GlobalStoreScheduleConfig | null;
  excludeBookingId?: string;
  checkPassed?: boolean;
}): {
  available: boolean;
  reason?: "Passed" | "Closed" | "Barber Off" | "Booked" | "Overlap";
  busyBarbers?: string[];
} {
  const {
    date,
    slotTime,
    durationMinutes = 60,
    barber = "Any Specialist",
    activeBookings,
    override,
    globalConfig,
    excludeBookingId,
    checkPassed = true,
  } = params;

  // 1. Check store & barber operating hours at starting slot
  const startClosedCheck = isSlotClosedForBarber(
    slotTime,
    barber,
    override,
    globalConfig,
    date
  );
  if (startClosedCheck.closed) {
    return { available: false, reason: startClosedCheck.reason || "Closed" };
  }

  // 2. Check if the slot has already passed today
  if (checkPassed && isSlotPassedForDate(date, slotTime)) {
    return { available: false, reason: "Passed" };
  }

  // 3. Multi-hour duration check across all required consecutive hours
  const requiredHours = getBookingOccupiedHours(slotTime, durationMinutes);
  const dayBookings = activeBookings.filter(
    (b) =>
      b.date === date &&
      b.id !== excludeBookingId &&
      (b.status === "confirmed" || b.status === "pending")
  );

  // Collect busy barbers at the starting hour for UI hints
  const startHour = requiredHours[0];
  const busyBarbers = Array.from(
    new Set(
      dayBookings
        .filter((b) =>
          getBookingOccupiedHours(b.time, Number(b.durationMinutes) || 60).includes(
            startHour
          )
        )
        .map((b) => b.barber || "Any Specialist")
    )
  );

  for (let idx = 0; idx < requiredHours.length; idx++) {
    const h = requiredHours[idx];
    const hStr = `${h < 10 ? "0" : ""}${h}:00`;

    const hourClosedCheck = isSlotClosedForBarber(
      hStr,
      barber,
      override,
      globalConfig,
      date
    );
    if (h > 21 || hourClosedCheck.closed) {
      return {
        available: false,
        reason: idx === 0 ? hourClosedCheck.reason || "Closed" : "Overlap",
        busyBarbers,
      };
    }

    // Check if any existing booking occupies hour `h` for this barber
    const hasConflict = dayBookings.some((b) => {
      const occupied = getBookingOccupiedHours(b.time, Number(b.durationMinutes) || 60);
      if (!occupied.includes(h)) return false;
      return doesBookingConflictWithBarber(b.barber, barber);
    });

    if (hasConflict) {
      return {
        available: false,
        reason: idx === 0 ? "Booked" : "Overlap",
        busyBarbers,
      };
    }
  }

  return { available: true, busyBarbers };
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
    offBarbers: Array.isArray(override.offBarbers) ? override.offBarbers : [],
    barberSchedules:
      override.barberSchedules && typeof override.barberSchedules === "object"
        ? override.barberSchedules
        : {},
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
