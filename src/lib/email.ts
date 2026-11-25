// src/lib/email.ts
import nodemailer from "nodemailer";
import { BRAND_CONFIG } from "@/config/brand";
import { type Booking } from "@/actions/kv";
import { templates } from "./emailTemplates";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: process.env.SMTP_PORT === "465",
  auth: {
    user: process.env.SMTP_USER || process.env.EMAIL_USER,
    pass: process.env.SMTP_PASSWORD || process.env.EMAIL_PASS,
  },
});

const FROM_EMAIL =
  process.env.SMTP_FROM || process.env.EMAIL_USER || "noreply@salonbarberpremium.com";
const ADMIN_EMAIL =
  process.env.ADMIN_EMAIL || BRAND_CONFIG.adminEmail || process.env.EMAIL_USER;

export async function sendMail(to: string, subject: string, html: string) {
  if (
    !(process.env.SMTP_USER || process.env.EMAIL_USER) ||
    !(process.env.SMTP_PASSWORD || process.env.EMAIL_PASS)
  ) {
    console.warn(
      "SMTP credentials not configured. Email preview logged for:",
      to,
      "Subject:",
      subject
    );
    return;
  }

  try {
    await transporter.sendMail({
      from: `"${BRAND_CONFIG.name}" <${FROM_EMAIL}>`,
      to,
      subject,
      html,
    });
  } catch (error) {
    console.error("Failed to send email:", error);
  }
}

/**
 * Sends luxury branded receipt to customer with their unique #XXXXXXXX code and live tracker button
 */
export async function sendClientReceiptEmail(
  to: string,
  name: string,
  treatment: string,
  date: string,
  time: string,
  bookingId: string
) {
  const code = `#${bookingId.slice(0, 8).toUpperCase()}`;
  const trackingUrl = `${BRAND_CONFIG.appUrl}/appointment/${bookingId}`;

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Appointment Request Received - ${BRAND_CONFIG.name}</title>
</head>
<body style="font-family: 'Inter', Arial, sans-serif; background-color: #030001; color: #F5F0EB; margin: 0; padding: 40px 20px;">
  <div style="max-width: 600px; margin: 0 auto; background-color: #111111; border: 1px solid #333333; border-radius: 8px; padding: 36px;">
    <div style="text-align: center; margin-bottom: 24px;">
      <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: 26px; font-weight: bold; color: #C9A96E; margin: 0; letter-spacing: 2px;">
        ${BRAND_CONFIG.name}
      </h1>
      <p style="color: #796F76; font-size: 13px; margin-top: 6px; letter-spacing: 1px;">
        ${BRAND_CONFIG.tagline}
      </p>
    </div>

    <div style="border-top: 1px solid #333333; padding-top: 24px; line-height: 1.6; color: #DDDDDD; font-size: 15px;">
      <p>Dear <strong>${name}</strong>,</p>
      <p>Thank you for choosing ${BRAND_CONFIG.name}. We have received your reservation request and our concierge team is currently preparing your booking.</p>

      <div style="background-color: #1a1a1a; border: 1px solid #333333; padding: 20px; border-radius: 6px; margin: 24px 0;">
        <div style="margin-bottom: 10px;">
          <span style="color: #796F76; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; display: block; margin-bottom: 2px;">Booking Code</span>
          <span style="color: #C9A96E; font-size: 18px; font-weight: bold; font-family: monospace;">${code}</span>
        </div>
        <div style="margin-bottom: 10px;">
          <span style="color: #796F76; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; display: block; margin-bottom: 2px;">Service</span>
          <span style="color: #F5F0EB; font-size: 15px; font-weight: 500;">${treatment}</span>
        </div>
        <div style="margin-bottom: 10px;">
          <span style="color: #796F76; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; display: block; margin-bottom: 2px;">Scheduled Date & Time</span>
          <span style="color: #F5F0EB; font-size: 15px; font-weight: 500;">${date} at ${time} WIB</span>
        </div>
        <div>
          <span style="color: #796F76; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; display: block; margin-bottom: 2px;">Location</span>
          <span style="color: #F5F0EB; font-size: 15px;">${BRAND_CONFIG.clinicAddress}</span>
        </div>
      </div>

      <p style="text-align: center; margin: 32px 0 20px 0;">
        <a href="${trackingUrl}" style="display: inline-block; background-color: #C9A96E; color: #030001; padding: 14px 28px; border-radius: 6px; text-decoration: none; font-weight: bold; font-size: 14px; letter-spacing: 0.5px; text-transform: uppercase;">
          View Live Appointment Status →
        </a>
      </p>

      <p style="font-size: 13px; color: #796F76; text-align: center;">
        Need to adjust your time or request a specific stylist? Chat directly with us on WhatsApp at 
        <a href="https://wa.me/${BRAND_CONFIG.supportWhatsApp.replace(/[^\d]/g, "")}" style="color: #C9A96E;">${BRAND_CONFIG.supportWhatsApp}</a>.
      </p>
    </div>

    <div style="margin-top: 32px; padding-top: 20px; border-top: 1px solid #333333; text-align: center; font-size: 12px; color: #796F76; line-height: 1.5;">
      © ${new Date().getFullYear()} ${BRAND_CONFIG.name}. All rights reserved.<br>
      ${BRAND_CONFIG.clinicAddress}
    </div>
  </div>
</body>
</html>
  `;

  return sendMail(
    to,
    `[${code}] Appointment Request Received - ${BRAND_CONFIG.name}`,
    html
  );
}

/**
 * Sends notification alert to salon owner / manager
 */
export async function sendOwnerAlertEmail(
  name: string,
  email: string,
  phone: string,
  treatment: string,
  date: string,
  time: string,
  bookingId: string
) {
  if (!ADMIN_EMAIL) return;
  const code = `#${bookingId.slice(0, 8).toUpperCase()}`;
  const adminUrl = `${BRAND_CONFIG.appUrl}/admin/appointments`;

  const html = `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"></head>
<body style="font-family: 'Inter', Arial, sans-serif; background-color: #030001; color: #F5F0EB; margin: 0; padding: 30px 15px;">
  <div style="max-width: 600px; margin: 0 auto; background-color: #111111; border: 1px solid #333333; border-radius: 8px; padding: 30px;">
    <h2 style="font-family: 'Playfair Display', Georgia, serif; color: #C9A96E; margin-top: 0;">🚨 New Appointment Request (${code})</h2>
    <div style="background-color: #1a1a1a; padding: 20px; border-radius: 6px; margin: 20px 0; border: 1px solid #333333;">
      <p style="margin: 6px 0;"><strong>Client:</strong> ${name}</p>
      <p style="margin: 6px 0;"><strong>Email:</strong> ${email}</p>
      <p style="margin: 6px 0;"><strong>Phone:</strong> ${phone}</p>
      <p style="margin: 6px 0;"><strong>Service:</strong> ${treatment}</p>
      <p style="margin: 6px 0;"><strong>Scheduled:</strong> ${date} at ${time} WIB</p>
    </div>
    <p style="text-align: center; margin-top: 25px;">
      <a href="${adminUrl}" style="display: inline-block; background-color: #C9A96E; color: #030001; padding: 12px 24px; border-radius: 4px; text-decoration: none; font-weight: bold;">
        Open Admin Portal →
      </a>
    </p>
  </div>
</body>
</html>
  `;

  return sendMail(
    ADMIN_EMAIL,
    `🚨 New Booking: ${name} - ${treatment} (${date} at ${time})`,
    html
  );
}

export async function notifyAdminNewBooking(booking: Booking) {
  if (!ADMIN_EMAIL) return;
  await sendMail(
    ADMIN_EMAIL,
    `New Booking Request: ${booking.name} - ${booking.date} at ${booking.time}`,
    templates.newBookingAdmin(booking)
  );
}

export async function sendPendingEmail(booking: Booking) {
  await sendClientReceiptEmail(
    booking.email,
    booking.name,
    booking.service || booking.treatment || "Service",
    booking.date,
    booking.time,
    booking.id
  );
}

export async function sendConfirmationEmail(booking: Booking) {
  await sendMail(
    booking.email,
    `Your Appointment is Confirmed - ${BRAND_CONFIG.name}`,
    templates.bookingConfirmed(booking)
  );
}

export async function sendDeclinedEmail(booking: Booking) {
  await sendMail(
    booking.email,
    `Update on Your Appointment Request - ${BRAND_CONFIG.name}`,
    templates.bookingDeclined(booking)
  );
}

export async function sendCancelledEmail(booking: Booking) {
  await sendMail(
    booking.email,
    `Appointment Cancelled - ${BRAND_CONFIG.name}`,
    templates.bookingCancelled(booking)
  );
}

/**
 * Sends branded reschedule confirmation email to the customer
 */
export async function sendRescheduledClientEmail(booking: Booking) {
  const code = `#${booking.id.slice(0, 8).toUpperCase()}`;
  const trackingUrl = `${BRAND_CONFIG.appUrl}/appointment/${booking.id}`;
  const treatment = booking.service || booking.treatment || "Appointment";

  const html = `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"></head>
<body style="font-family: 'Inter', Arial, sans-serif; background-color: #030001; color: #F5F0EB; margin: 0; padding: 40px 20px;">
  <div style="max-width: 600px; margin: 0 auto; background-color: #111111; border: 1px solid #333333; border-radius: 8px; padding: 36px;">
    <div style="text-align: center; margin-bottom: 24px;">
      <h1 style="font-family: 'Playfair Display', Georgia, serif; font-size: 26px; font-weight: bold; color: #C9A96E; margin: 0; letter-spacing: 2px;">
        ${BRAND_CONFIG.name}
      </h1>
      <p style="color: #796F76; font-size: 13px; margin-top: 6px; letter-spacing: 1px;">
        Appointment Rescheduled
      </p>
    </div>
    <div style="border-top: 1px solid #333333; padding-top: 24px; line-height: 1.6; color: #DDDDDD; font-size: 15px;">
      <p>Dear <strong>${booking.name}</strong>,</p>
      <p>Your appointment at <strong>${BRAND_CONFIG.name}</strong> has been rescheduled to your new preferred date and time:</p>
      <div style="background-color: #1a1a1a; border: 1px solid #333333; padding: 20px; border-radius: 6px; margin: 24px 0;">
        <p style="margin: 6px 0;"><strong>Booking Code:</strong> <span style="color: #C9A96E; font-family: monospace;">${code}</span></p>
        <p style="margin: 6px 0;"><strong>Service:</strong> ${treatment}</p>
        <p style="margin: 6px 0;"><strong>New Date & Time:</strong> ${booking.date} at ${booking.time} WIB</p>
        <p style="margin: 6px 0;"><strong>Specialist:</strong> ${booking.barber || "Any Specialist"}</p>
      </div>
      <p style="text-align: center; margin: 28px 0;">
        <a href="${trackingUrl}" style="display: inline-block; background-color: #C9A96E; color: #030001; padding: 14px 28px; border-radius: 6px; text-decoration: none; font-weight: bold; font-size: 14px; text-transform: uppercase;">
          View Live Appointment Status →
        </a>
      </p>
    </div>
  </div>
</body>
</html>
  `;

  return sendMail(
    booking.email,
    `[${code}] Appointment Rescheduled (${booking.date} at ${booking.time} WIB) - ${BRAND_CONFIG.name}`,
    html
  );
}

/**
 * Sends owner alert email when a customer reschedules an appointment
 */
export async function sendOwnerRescheduleAlertEmail(booking: Booking) {
  if (!ADMIN_EMAIL) return;
  const code = `#${booking.id.slice(0, 8).toUpperCase()}`;
  const adminUrl = `${BRAND_CONFIG.appUrl}/admin/appointments?id=${booking.id}`;
  const treatment = booking.service || booking.treatment || "Appointment";

  const html = `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"></head>
<body style="font-family: 'Inter', Arial, sans-serif; background-color: #030001; color: #F5F0EB; margin: 0; padding: 30px 15px;">
  <div style="max-width: 600px; margin: 0 auto; background-color: #111111; border: 1px solid #333333; border-radius: 8px; padding: 30px;">
    <h2 style="font-family: 'Playfair Display', Georgia, serif; color: #C9A96E; margin-top: 0;">🔄 Appointment Rescheduled (${code})</h2>
    <div style="background-color: #1a1a1a; padding: 20px; border-radius: 6px; margin: 20px 0; border: 1px solid #333333;">
      <p style="margin: 6px 0;"><strong>Client:</strong> ${booking.name}</p>
      <p style="margin: 6px 0;"><strong>Email:</strong> ${booking.email}</p>
      <p style="margin: 6px 0;"><strong>Phone:</strong> ${booking.phone}</p>
      <p style="margin: 6px 0;"><strong>Service:</strong> ${treatment}</p>
      <p style="margin: 6px 0;"><strong>New Schedule:</strong> ${booking.date} at ${booking.time} WIB</p>
      <p style="margin: 6px 0;"><strong>Specialist:</strong> ${booking.barber || "Any Specialist"}</p>
    </div>
    <p style="text-align: center; margin-top: 25px;">
      <a href="${adminUrl}" style="display: inline-block; background-color: #C9A96E; color: #030001; padding: 12px 24px; border-radius: 4px; text-decoration: none; font-weight: bold;">
        Inspect in Admin Portal →
      </a>
    </p>
  </div>
</body>
</html>
  `;

  return sendMail(
    ADMIN_EMAIL,
    `🔄 Rescheduled: ${booking.name} - ${treatment} (${booking.date} at ${booking.time} WIB)`,
    html
  );
}

/**
 * Sends owner alert email when a booking is cancelled
 */
export async function sendOwnerCancelAlertEmail(booking: Booking) {
  if (!ADMIN_EMAIL) return;
  const code = `#${booking.id.slice(0, 8).toUpperCase()}`;
  const adminUrl = `${BRAND_CONFIG.appUrl}/admin/appointments?id=${booking.id}`;
  const treatment = booking.service || booking.treatment || "Appointment";

  const html = `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"></head>
<body style="font-family: 'Inter', Arial, sans-serif; background-color: #030001; color: #F5F0EB; margin: 0; padding: 30px 15px;">
  <div style="max-width: 600px; margin: 0 auto; background-color: #111111; border: 1px solid #333333; border-radius: 8px; padding: 30px;">
    <h2 style="font-family: 'Playfair Display', Georgia, serif; color: #ef4444; margin-top: 0;">🚫 Appointment Cancelled (${code})</h2>
    <div style="background-color: #1a1a1a; padding: 20px; border-radius: 6px; margin: 20px 0; border: 1px solid #333333;">
      <p style="margin: 6px 0;"><strong>Client:</strong> ${booking.name}</p>
      <p style="margin: 6px 0;"><strong>Email:</strong> ${booking.email}</p>
      <p style="margin: 6px 0;"><strong>Phone:</strong> ${booking.phone}</p>
      <p style="margin: 6px 0;"><strong>Service:</strong> ${treatment}</p>
      <p style="margin: 6px 0;"><strong>Released Slot:</strong> ${booking.date} at ${booking.time} WIB</p>
      ${booking.cancelReason ? `<p style="margin: 6px 0;"><strong>Reason:</strong> ${booking.cancelReason}</p>` : ""}
    </div>
    <p style="text-align: center; margin-top: 25px;">
      <a href="${adminUrl}" style="display: inline-block; background-color: #C9A96E; color: #030001; padding: 12px 24px; border-radius: 4px; text-decoration: none; font-weight: bold;">
        Open Admin Portal →
      </a>
    </p>
  </div>
</body>
</html>
  `;

  return sendMail(
    ADMIN_EMAIL,
    `🚫 Cancelled Booking: ${booking.name} (${booking.date} at ${booking.time} WIB)`,
    html
  );
}
