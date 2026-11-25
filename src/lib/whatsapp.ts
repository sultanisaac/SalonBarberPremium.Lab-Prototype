// src/lib/whatsapp.ts
import { BRAND_CONFIG } from "@/config/brand";

/**
 * Normalizes user-provided phone numbers to international standard format without plus.
 * E.g., '08123456789' -> '628123456789'
 * '+62 812-3456-789' -> '628123456789'
 */
export function sanitizePhoneNumber(phone: string): string {
  if (!phone) return "";
  let clean = phone.replace(/[^\d+]/g, "");
  if (clean.startsWith("+")) clean = clean.substring(1);
  if (clean.startsWith("0")) clean = "62" + clean.substring(1);
  return clean;
}

/**
 * Builds 1-click WhatsApp message link to client with booking status and live tracking URL.
 */
export function getWhatsAppAppointmentUrl(
  phone: string,
  patientName: string,
  treatment: string,
  date: string,
  time: string,
  status:
    | "pending"
    | "confirmed"
    | "declined"
    | "cancelled"
    | "completed"
    | "no-show" = "confirmed",
  bookingId?: string
): string {
  const recipient = sanitizePhoneNumber(phone);
  const code = bookingId ? `#${bookingId.slice(0, 8).toUpperCase()}` : "";
  const trackingUrl = bookingId ? `${BRAND_CONFIG.appUrl}/appointment/${bookingId}` : BRAND_CONFIG.appUrl;

  const statusLabel =
    status === "confirmed"
      ? "CONFIRMED ✅"
      : status === "completed"
      ? "COMPLETED ✨"
      : status === "pending"
      ? "PENDING REVIEW ⏳"
      : status === "declined"
      ? "DECLINED ❌"
      : status === "no-show"
      ? "NO-SHOW ⚠️"
      : "CANCELLED 🚫";

  const text = [
    `Hello *${patientName}*,`,
    ``,
    `Greetings from *${BRAND_CONFIG.name}*!`,
    `Your appointment has been registered with the following details:`,
    ``,
    `📋 *Booking ID:* ${code}`,
    `✂️ *Service:* ${treatment}`,
    `📅 *Date:* ${date}`,
    `⏰ *Time:* ${time} WIB`,
    `📍 *Location:* ${BRAND_CONFIG.clinicAddress}`,
    `📌 *Status:* ${statusLabel}`,
    ``,
    `🔗 *Track live status:* ${trackingUrl}`,
    ``,
    `For any questions or changes, please reply directly to this message.`,
    `Thank you!`
  ].join("\n");

  return `https://wa.me/${recipient}?text=${encodeURIComponent(text)}`;
}

/**
 * Builds 1-click WhatsApp message link for the client to contact the salon staff directly.
 */
export function getClinicWhatsAppUrl(bookingId?: string, patientName?: string): string {
  const clinicNumber = sanitizePhoneNumber(BRAND_CONFIG.supportWhatsApp);
  const code = bookingId ? `#${bookingId.slice(0, 8).toUpperCase()}` : "";
  const clientName = patientName || "a client";

  const text = [
    `Hello ${BRAND_CONFIG.name},`,
    `I am ${clientName} inquiring about my reservation ${code}.`,
    `Could you please help assist me? Thank you!`
  ].join("\n");

  return `https://wa.me/${clinicNumber}?text=${encodeURIComponent(text)}`;
}

