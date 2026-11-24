// src/lib/calendarSync.ts
import { BRAND_CONFIG } from "@/config/brand";

export interface CalendarEventInfo {
  title?: string;
  treatment: string;
  patientName: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  bookingId?: string;
  durationMinutes?: number;
}

function parseDateTime(dateStr: string, timeStr: string, durationMinutes = 60): { start: Date; end: Date } {
  const [year, month, day] = dateStr.split("-").map(Number);
  const [hour, minute] = timeStr.split(":").map(Number);
  const start = new Date(year, (month || 1) - 1, day || 1, hour || 0, minute || 0);
  const end = new Date(start.getTime() + (durationMinutes || 60) * 60 * 1000);
  return { start, end };
}

function formatGoogleDate(date: Date): string {
  return date.toISOString().replace(/-|:|\.\d\d\d/g, "");
}

/**
 * Generates 1-click Google Calendar web event URL
 */
export function getGoogleCalendarUrl(info: CalendarEventInfo): string {
  const { start, end } = parseDateTime(info.date, info.time, info.durationMinutes);
  const trackingUrl = info.bookingId ? `${BRAND_CONFIG.appUrl}/appointment/${info.bookingId}` : BRAND_CONFIG.appUrl;
  const eventTitle = `${BRAND_CONFIG.name}: ${info.treatment}`;
  const description = [
    `Grooming Appointment at ${BRAND_CONFIG.name}`,
    `Client: ${info.patientName}`,
    `Service: ${info.treatment}`,
    `Date & Time: ${info.date} at ${info.time} WIB`,
    `Location: ${BRAND_CONFIG.clinicAddress}`,
    `Live Tracking: ${trackingUrl}`,
  ].join("\n");

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: eventTitle,
    dates: `${formatGoogleDate(start)}/${formatGoogleDate(end)}`,
    details: description,
    location: BRAND_CONFIG.clinicAddress,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/**
 * Creates and triggers download of Apple / Outlook / standard RFC 5545 `.ics` calendar file
 * with automated 24-hour and 2-hour reminder alarms.
 */
export function downloadIcsCalendar(info: CalendarEventInfo): void {
  const { start, end } = parseDateTime(info.date, info.time, info.durationMinutes);
  const formatDate = (d: Date) => d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  const trackingUrl = info.bookingId ? `${BRAND_CONFIG.appUrl}/appointment/${info.bookingId}` : BRAND_CONFIG.appUrl;

  const icsContent = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Salon Barber Premium//Calendar Engine 1.0//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:sbp-${info.bookingId || Date.now()}@salonbarberpremium.com`,
    `DTSTAMP:${formatDate(new Date())}`,
    `DTSTART:${formatDate(start)}`,
    `DTEND:${formatDate(end)}`,
    `SUMMARY:${BRAND_CONFIG.name}: ${info.treatment}`,
    `DESCRIPTION:Grooming appointment for ${info.patientName}. Service: ${info.treatment}. Live Tracking: ${trackingUrl}`,
    `LOCATION:${BRAND_CONFIG.clinicAddress}`,
    "STATUS:CONFIRMED",
    // 24-hour advance alarm
    "BEGIN:VALARM",
    "TRIGGER:-P1D",
    "ACTION:DISPLAY",
    `DESCRIPTION:Reminder: Appointment tomorrow at ${BRAND_CONFIG.name} (${info.time} WIB)`,
    "END:VALARM",
    // 2-hour advance alarm
    "BEGIN:VALARM",
    "TRIGGER:-PT2H",
    "ACTION:DISPLAY",
    `DESCRIPTION:Reminder: Appointment in 2 hours at ${BRAND_CONFIG.name} (${info.time} WIB)`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `appointment-${info.date}-${(info.bookingId || "sbp").slice(0, 8)}.ics`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}

