import { NextResponse } from 'next/server';
import { notifyAdminNewBooking, sendConfirmationEmail, sendDeclinedEmail, sendCancelledEmail, sendPendingEmail } from '@/lib/email';
import { type Booking } from '@/actions/kv';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { type, data } = body as { type: string, data: Booking };

    switch (type) {
      case 'new_booking':
        await notifyAdminNewBooking(data);
        await sendPendingEmail(data);
        break;
      case 'status_update':
        if (data.status === 'confirmed') await sendConfirmationEmail(data);
        else if (data.status === 'declined') await sendDeclinedEmail(data);
        else if (data.status === 'cancelled') await sendCancelledEmail(data);
        break;
      default:
        return NextResponse.json({ error: 'Invalid notification type' }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Notify API Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
