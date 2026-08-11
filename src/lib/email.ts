import nodemailer from "nodemailer";
import { templates } from "./emailTemplates";
import { type Booking } from "@/actions/kv";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: process.env.SMTP_PORT === "465",
  auth: {
    user: process.env.SMTP_USER || process.env.EMAIL_USER,
    pass: process.env.SMTP_PASSWORD || process.env.EMAIL_PASS,
  },
});

const FROM_EMAIL = process.env.SMTP_FROM || process.env.EMAIL_USER || "noreply@salonbarberpremium.com";
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || process.env.EMAIL_USER;

export async function sendMail(to: string, subject: string, html: string) {
  if (!(process.env.SMTP_USER || process.env.EMAIL_USER) || !(process.env.SMTP_PASSWORD || process.env.EMAIL_PASS)) {
    console.warn("SMTP credentials not configured. Email would have been sent to:", to, "Subject:", subject);
    return;
  }

  try {
    await transporter.sendMail({
      from: `"Salon Barber Premium" <${FROM_EMAIL}>`,
      to,
      subject,
      html,
    });
  } catch (error) {
    console.error("Failed to send email:", error);
  }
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
  await sendMail(
    booking.email,
    `Appointment Request Received - Salon Barber Premium`,
    templates.bookingPending(booking)
  );
}

export async function sendConfirmationEmail(booking: Booking) {
  await sendMail(
    booking.email,
    "Your Appointment is Confirmed - Salon Barber Premium",
    templates.bookingConfirmed(booking)
  );
}

export async function sendDeclinedEmail(booking: Booking) {
  await sendMail(
    booking.email,
    "Update on Your Appointment Request - Salon Barber Premium",
    templates.bookingDeclined(booking)
  );
}

export async function sendCancelledEmail(booking: Booking) {
  await sendMail(
    booking.email,
    "Appointment Cancelled - Salon Barber Premium",
    templates.bookingCancelled(booking)
  );
}
