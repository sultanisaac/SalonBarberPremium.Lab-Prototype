import { Booking } from "@/actions/kv";

const baseTemplate = (content: string) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: 'Inter', sans-serif; background-color: #030001; color: #F5F0EB; margin: 0; padding: 40px 20px; }
    .container { max-width: 600px; margin: 0 auto; background-color: #111; border: 1px solid #333; border-radius: 8px; padding: 40px; }
    .logo { font-family: 'Playfair Display', serif; font-size: 28px; font-weight: bold; color: #C9A96E; text-align: center; margin-bottom: 30px; letter-spacing: 2px; }
    .content { line-height: 1.6; color: #ddd; }
    .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #333; text-align: center; font-size: 12px; color: #796F76; }
    .highlight { color: #C9A96E; font-weight: bold; }
    .details-box { background-color: #1a1a1a; border: 1px solid #333; padding: 20px; border-radius: 6px; margin: 20px 0; }
    .details-row { margin-bottom: 10px; }
    .details-label { color: #796F76; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; display: block; margin-bottom: 4px; }
    .details-value { color: #F5F0EB; font-size: 16px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="logo">SBPlab</div>
    <div class="content">
      ${content}
    </div>
    <div class="footer">
      © ${new Date().getFullYear()} Salon Barber Premium. All rights reserved.<br>
      Jl. Sudirman No. 12, Jakarta Pusat
    </div>
  </div>
</body>
</html>
`;

const getBookingDetailsHtml = (b: Booking) => `
  <div class="details-box">
    <div class="details-row"><span class="details-label">Date & Time</span><span class="details-value">${b.date} at ${b.time}</span></div>
    <div class="details-row"><span class="details-label">Service</span><span class="details-value">${b.service}</span></div>
    <div class="details-row"><span class="details-label">Stylist</span><span class="details-value">${b.barber || 'Any available'}</span></div>
  </div>
`;

export const templates = {
  newBookingAdmin: (b: Booking) => baseTemplate(`
    <p>New booking request received.</p>
    <div class="details-box">
      <div class="details-row"><span class="details-label">Client Name</span><span class="details-value">${b.name}</span></div>
      <div class="details-row"><span class="details-label">Phone</span><span class="details-value">${b.phone}</span></div>
      <div class="details-row"><span class="details-label">Email</span><span class="details-value">${b.email}</span></div>
      ${getBookingDetailsHtml(b)}
      ${b.moreInfo ? `<div class="details-row"><span class="details-label">Notes</span><span class="details-value">${b.moreInfo}</span></div>` : ''}
    </div>
    <p>Please log in to the admin panel to confirm or decline this request.</p>
  `),
  
  bookingConfirmed: (b: Booking) => baseTemplate(`
    <p>Hello ${b.name},</p>
    <p>Your appointment has been <span style="color: #4ade80">confirmed</span>. We look forward to seeing you.</p>
    ${getBookingDetailsHtml(b)}
    <p>If you need to reschedule, please contact us at least 24 hours in advance.</p>
  `),
  
  bookingDeclined: (b: Booking) => baseTemplate(`
    <p>Hello ${b.name},</p>
    <p>Unfortunately, we are <span style="color: #f87171">unable to accommodate</span> your requested appointment time.</p>
    ${b.cancelReason ? `<div class="details-box"><span class="details-label">Reason</span><span class="details-value">${b.cancelReason}</span></div>` : ''}
    <p>Please feel free to submit a new request for a different time or contact us directly to arrange an alternative slot.</p>
  `),
  
  bookingCancelled: (b: Booking) => baseTemplate(`
    <p>Hello ${b.name},</p>
    <p>Your appointment has been <span style="color: #f87171">cancelled</span>.</p>
    ${b.cancelReason ? `<div class="details-box"><span class="details-label">Reason</span><span class="details-value">${b.cancelReason}</span></div>` : ''}
    <p>We apologize for any inconvenience. Please contact us if you have any questions.</p>
  `)
};
