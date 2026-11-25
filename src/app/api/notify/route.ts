// src/app/api/notify/route.ts
import { NextResponse } from "next/server";
import {
  sendClientReceiptEmail,
  sendOwnerAlertEmail,
  sendConfirmationEmail,
  sendDeclinedEmail,
  sendCancelledEmail,
  sendRescheduledClientEmail,
  sendOwnerRescheduleAlertEmail,
  sendOwnerCancelAlertEmail,
} from "@/lib/email";
import { type Booking } from "@/actions/kv";

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // Pattern 1: Typed event dispatch { type, data }
    if (body.type) {
      const { type, data } = body as { type: string; data: Booking };

      switch (type) {
        case "new_booking":
          await Promise.allSettled([
            sendClientReceiptEmail(
              data.email,
              data.name,
              data.service || data.treatment || "Appointment",
              data.date,
              data.time,
              data.id
            ),
            sendOwnerAlertEmail(
              data.name,
              data.email,
              data.phone,
              data.service || data.treatment || "Appointment",
              data.date,
              data.time,
              data.id
            ),
          ]);
          break;

        case "rescheduled":
          await Promise.allSettled([
            sendRescheduledClientEmail(data),
            sendOwnerRescheduleAlertEmail(data),
          ]);
          break;

        case "status_update":
          if (data.status === "confirmed") {
            await sendConfirmationEmail(data);
          } else if (data.status === "declined") {
            await sendDeclinedEmail(data);
          } else if (data.status === "cancelled") {
            await Promise.allSettled([
              sendCancelledEmail(data),
              sendOwnerCancelAlertEmail(data),
            ]);
          }
          break;

        default:
          return NextResponse.json({ error: "Invalid notification type" }, { status: 400 });
      }

      return NextResponse.json({ success: true });
    }

    // Pattern 2: Direct payload { bookingId, patientName, patientEmail, patientPhone, treatment, date, time }
    const {
      bookingId,
      patientName,
      patientEmail,
      patientPhone,
      treatment,
      date,
      time,
    } = body;

    if (patientEmail && bookingId) {
      await Promise.allSettled([
        sendClientReceiptEmail(patientEmail, patientName, treatment, date, time, bookingId),
        sendOwnerAlertEmail(patientName, patientEmail, patientPhone, treatment, date, time, bookingId),
      ]);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Notify API Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
