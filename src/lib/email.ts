import nodemailer from "nodemailer";
import { templates } from "./emailTemplates";
import { type Booking } from "@/actions/kv";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: process.env.SMTP_PORT === "465",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

const FROM_EMAIL = process.env.SMTP_FROM || "noreply@sbplab.com";
const ADMIN_EMAIL = process.env.ADMIN_EMAIL;

async function sendMail(to: string, subject: string, html: string) {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASSWORD) {
    console.warn("SMTP credentials not configured. Email would have been sent to:", to, "Subject:", subject);
    return;
  }

  try {
    await transporter.sendMail({
      from: `"SBPlab" <${FROM_EMAIL}>`,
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
    `New Booking Request - ${booking.name}`,
    templates.newBookingAdmin(booking)
  );
}

export async function sendConfirmationEmail(booking: Booking) {
  await sendMail(
    booking.email,
    "Your Appointment is Confirmed - SBPlab",
    templates.bookingConfirmed(booking)
  );
}

export async function sendDeclinedEmail(booking: Booking) {
  await sendMail(
    booking.email,
    "Update on Your Appointment Request - SBPlab",
    templates.bookingDeclined(booking)
  );
}

export async function sendCancelledEmail(booking: Booking) {
  await sendMail(
    booking.email,
    "Appointment Cancelled - SBPlab",
    templates.bookingCancelled(booking)
  );
}
