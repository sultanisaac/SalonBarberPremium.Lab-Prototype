import { NextResponse } from 'next/server';
import { getBookings, updateBookingStatus } from '@/actions/kv';
import { sendConfirmationEmail, sendDeclinedEmail } from '@/lib/email';
import { revalidatePath } from 'next/cache';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  const action = searchParams.get('action');

  if (!id || !action) {
    return new NextResponse('Missing id or action', { status: 400 });
  }

  if (action !== 'confirm' && action !== 'decline') {
    return new NextResponse('Invalid action. Must be "confirm" or "decline".', { status: 400 });
  }

  try {
    // 1. Find the booking
    const allBookings = await getBookings();
    const booking = allBookings.find(b => b.id === id);

    if (!booking) {
      return new NextResponse('Booking not found', { status: 404 });
    }

    // If it's already been processed, just redirect to dashboard
    if (booking.status !== 'pending') {
      return NextResponse.redirect(new URL('/admin', request.url));
    }

    const newStatus = action === 'confirm' ? 'confirmed' : 'declined';
    
    // 2. Update the booking status in the database (KV store)
    await updateBookingStatus(id, newStatus);
    
    // 3. Send the automated follow-up email to the client
    // Update the local object so the email template gets the correct status
    booking.status = newStatus; 
    
    if (newStatus === 'confirmed') {
      await sendConfirmationEmail(booking);
    } else {
      await sendDeclinedEmail(booking);
    }
    
    // 4. Revalidate cache so the dashboard reflects the changes
    revalidatePath('/admin');
    revalidatePath('/admin/appointments');
    
    // 5. Redirect the admin to the dashboard
    return NextResponse.redirect(new URL('/admin', request.url));
    
  } catch (error) {
    console.error('Failed to process booking action from email:', error);
    return new NextResponse('Internal server error while processing your request.', { status: 500 });
  }
}
