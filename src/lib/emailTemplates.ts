import { Booking } from "@/actions/kv";
import { format, parseISO } from "date-fns";

const formatDate = (dateString: string) => {
  try {
    return format(parseISO(dateString), "MMMM do yyyy");
  } catch (e) {
    return dateString;
  }
};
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
    <div class="details-row"><span class="details-label">Date & Time</span><span class="details-value">${formatDate(b.date)} at ${b.time}</span></div>
    <div class="details-row"><span class="details-label">Service</span><span class="details-value">${b.service}</span></div>
    <div class="details-row"><span class="details-label">Stylist</span><span class="details-value">${b.barber || 'Any available'}</span></div>
  </div>
`;

export const templates = {
  newBookingAdmin: (b: Booking) => {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://salonbarberpremiumlab-prototype.vercel.app';
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>New Appointment Request - Salon Barber Premium</title>
    <style>
        /* Base styles */
        body { font-family: 'Inter', Arial, sans-serif; background-color: #030001; color: #F5F0EB; margin: 0; padding: 40px 20px; -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; }
        /* Container styles */
        .container { max-width: 600px; margin: 0 auto; background-color: #111111; border: 1px solid #333333; border-radius: 8px; padding: 40px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3); }
        /* Typography */
        h1, h2, h3, h4 { font-family: 'Playfair Display', Georgia, serif; font-weight: normal; margin-top: 0; }
        .logo { font-family: 'Playfair Display', Georgia, serif; font-size: 28px; font-weight: bold; color: #C9A96E; text-align: center; margin-bottom: 30px; letter-spacing: 2px; text-transform: uppercase; }
        .header-title { text-align: center; font-size: 20px; color: #F5F0EB; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 1px solid #333333; }
        .content { line-height: 1.6; color: #DDDDDD; font-size: 15px; }
        .section-title { color: #C9A96E; font-size: 18px; margin-top: 0; margin-bottom: 15px; border-bottom: 1px solid #333333; padding-bottom: 8px; }
        /* Details Box */
        .details-box { background-color: #1a1a1a; border: 1px solid #333333; padding: 25px; border-radius: 6px; margin: 25px 0; }
        .details-group { margin-bottom: 20px; }
        .details-group:last-child { margin-bottom: 0; }
        .details-row { margin-bottom: 12px; display: table; width: 100%; }
        .details-row:last-child { margin-bottom: 0; }
        .details-cell { display: table-cell; vertical-align: top; }
        .details-label { color: #796F76; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; width: 35%; padding-right: 15px; }
        .details-value { color: #F5F0EB; font-size: 15px; font-weight: 500; }
        .details-value.notes { font-style: italic; color: #DDDDDD; }
        /* Action Buttons */
        .actions-container { text-align: center; margin: 35px 0; }
        .action-text { color: #DDDDDD; margin-bottom: 20px; font-size: 16px; }
        .btn-group { display: block; margin-bottom: 25px; }
        .btn { display: inline-block; padding: 12px 24px; text-decoration: none; font-weight: bold; border-radius: 4px; font-size: 14px; letter-spacing: 0.5px; text-transform: uppercase; margin: 0 10px 10px 10px; transition: opacity 0.2s; }
        .btn-confirm { background-color: #4ADE80; color: #030001; border: 1px solid #4ADE80; }
        .btn-decline { background-color: transparent; color: #F87171; border: 1px solid #F87171; }
        .btn-primary { background-color: transparent; color: #C9A96E; border: 1px solid #C9A96E; display: block; width: fit-content; margin: 0 auto; }
        /* Footer */
        .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #333333; text-align: center; font-size: 12px; color: #796F76; line-height: 1.5; }
        .footer a { color: #C9A96E; text-decoration: none; }
        .highlight { color: #C9A96E; font-weight: bold; }
        /* Responsive */
        @media only screen and (max-width: 600px) {
            body { padding: 20px 10px; }
            .container { padding: 20px; }
            .details-label { display: block; width: 100%; margin-bottom: 4px; }
            .details-cell { display: block; width: 100%; }
            .details-row { margin-bottom: 15px; }
            .btn { display: block; margin: 0 0 15px 0; width: auto; }
        }
    </style>
    <!-- Import web fonts for clients that support them -->
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700&family=Playfair+Display:wght@400;700&display=swap" rel="stylesheet">
</head>
<body>
    <div class="container">
        <!-- Header -->
        <div class="logo">Salon Barber Premium</div>
        <h1 class="header-title">New Appointment Request</h1>
        <div class="content">
            <p>A new appointment request has been submitted for Salon Barber Premium. Please review the details below.</p>
            <!-- Details Box -->
            <div class="details-box">
                <!-- Client Details -->
                <div class="details-group">
                    <h2 class="section-title">Client Details</h2>
                    <div class="details-row"><div class="details-cell details-label">Name</div><div class="details-cell details-value">${b.name}</div></div>
                    <div class="details-row"><div class="details-cell details-label">Phone</div><div class="details-cell details-value">${b.phone}</div></div>
                    <div class="details-row"><div class="details-cell details-label">Email</div><div class="details-cell details-value"><a href="mailto:${b.email}" style="color: #F5F0EB; text-decoration: none;">${b.email}</a></div></div>
                </div>
                <!-- Service Requested -->
                <div class="details-group">
                    <h2 class="section-title">Service Requested</h2>
                    <div class="details-row"><div class="details-cell details-label">Service</div><div class="details-cell details-value">${b.service}</div></div>
                    <div class="details-row"><div class="details-cell details-label">Preferred Barber</div><div class="details-cell details-value highlight">${b.barber || 'Any available'}</div></div>
                </div>
                <!-- Date & Time -->
                <div class="details-group">
                    <h2 class="section-title">Date & Time</h2>
                    <div class="details-row"><div class="details-cell details-label">Date</div><div class="details-cell details-value">${formatDate(b.date)}</div></div>
                    <div class="details-row"><div class="details-cell details-label">Time</div><div class="details-cell details-value">${b.time}</div></div>
                </div>
                <!-- Additional Notes -->
                <div class="details-group">
                    <h2 class="section-title">Additional Notes</h2>
                    <div class="details-row"><div class="details-cell details-value notes">${b.moreInfo || "None provided"}</div></div>
                </div>
            </div>
            <!-- Actions -->
            <div class="actions-container">
                <p style="font-size: 15px; color: #DDDDDD; margin-bottom: 20px;">Manage this request directly in your dashboard:</p>
                <a href="${baseUrl}/admin" class="btn btn-primary">Access Admin Dashboard</a>
            </div>
        </div>
        <!-- Footer -->
        <div class="footer">
            <p>This is an automated message from Salon Barber Premium.<br>Please do not reply directly to this email.</p>
            <p>&copy; ${new Date().getFullYear()} Salon Barber Premium. All rights reserved.</p>
        </div>
    </div>
</body>
</html>
    `;
  },

  bookingPending: (b: Booking) => {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://salonbarberpremiumlab-prototype.vercel.app';
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Appointment Request Received - Salon Barber Premium</title>
    <style>
        /* Base styles */
        body { font-family: 'Inter', Arial, sans-serif; background-color: #030001; color: #F5F0EB; margin: 0; padding: 40px 20px; -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; }
        /* Container styles */
        .container { max-width: 600px; margin: 0 auto; background-color: #111111; border: 1px solid #333333; border-radius: 8px; padding: 40px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3); }
        /* Typography */
        h1, h2, h3, h4 { font-family: 'Playfair Display', Georgia, serif; font-weight: normal; margin-top: 0; }
        .logo { font-family: 'Playfair Display', Georgia, serif; font-size: 28px; font-weight: bold; color: #C9A96E; text-align: center; margin-bottom: 30px; letter-spacing: 2px; text-transform: uppercase; }
        .content { line-height: 1.6; color: #DDDDDD; font-size: 15px; }
        p { margin-bottom: 20px; }
        /* Details Box */
        .details-box { background-color: #1a1a1a; border: 1px solid #333333; padding: 25px; border-radius: 6px; margin: 30px 0; }
        .details-row { margin-bottom: 15px; display: table; width: 100%; }
        .details-row:last-child { margin-bottom: 0; }
        .details-cell { display: table-cell; vertical-align: top; }
        .details-label { color: #796F76; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; width: 30%; padding-right: 15px; }
        .details-value { color: #F5F0EB; font-size: 16px; font-weight: 500; }
        .highlight { color: #C9A96E; font-weight: bold; text-decoration: none; }
        .notice-box { border-left: 3px solid #C9A96E; padding-left: 15px; margin: 25px 0; color: #F5F0EB; font-style: italic; }
        .btn-primary { display: inline-block; padding: 12px 24px; text-decoration: none; font-weight: bold; border-radius: 4px; font-size: 14px; letter-spacing: 0.5px; text-transform: uppercase; background-color: transparent; color: #C9A96E; border: 1px solid #C9A96E; margin-top: 20px; transition: opacity 0.2s; }
        /* Footer */
        .footer { margin-top: 40px; padding-top: 30px; border-top: 1px solid #333333; text-align: center; font-size: 12px; color: #796F76; line-height: 1.5; }
        /* Responsive */
        @media only screen and (max-width: 600px) {
            body { padding: 20px 10px; }
            .container { padding: 25px 20px; }
            .details-label { display: block; width: 100%; margin-bottom: 4px; }
            .details-cell { display: block; width: 100%; }
            .details-row { margin-bottom: 20px; }
        }
    </style>
    <!-- Import web fonts for clients that support them -->
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700&family=Playfair+Display:wght@400;700&display=swap" rel="stylesheet">
</head>
<body>
    <div class="container">
        <!-- Header -->
        <div class="logo">Salon Barber Premium</div>
        <div class="content">
            <p>Dear ${b.name},</p>
            <p>Thank you for requesting an appointment at <a href="${baseUrl}" class="highlight">Salon Barber Premium</a>. We have successfully received your booking request for:</p>
            <!-- Details Box -->
            <div class="details-box">
                <div class="details-row"><div class="details-cell details-label">Service</div><div class="details-cell details-value">${b.service}</div></div>
                <div class="details-row"><div class="details-cell details-label">Date</div><div class="details-cell details-value">${formatDate(b.date)}</div></div>
                <div class="details-row"><div class="details-cell details-label">Time</div><div class="details-cell details-value">${b.time}</div></div>
            </div>
            <!-- Important Notice -->
            <div class="notice-box">Please note: This is currently a request and your appointment is not yet confirmed.</div>
            <p>Our team is reviewing the schedule and will send you a final confirmation email shortly. If you need to make immediate changes, please reply directly to this email.</p>
            <p style="margin-top: 30px;">Stay sharp,<br><strong style="color: #F5F0EB; font-size: 16px;">The Salon Barber Premium Team</strong></p>
        </div>
        <!-- Footer -->
        <div class="footer">
            <a href="${baseUrl}" class="btn-primary">Visit Salon Barber Premium</a>
            <p style="margin-top: 30px;">This is an automated message. Please do not reply directly to this email.</p>
            <p>&copy; ${new Date().getFullYear()} Salon Barber Premium. All rights reserved.</p>
        </div>
    </div>
</body>
</html>
    `;
  },
  
  bookingConfirmed: (b: Booking) => {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://salonbarberpremiumlab-prototype.vercel.app';
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Appointment Confirmed - Salon Barber Premium</title>
    <style>
        /* Base styles */
        body { font-family: 'Inter', Arial, sans-serif; background-color: #030001; color: #F5F0EB; margin: 0; padding: 40px 20px; -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; }
        /* Container styles */
        .container { max-width: 600px; margin: 0 auto; background-color: #111111; border: 1px solid #333333; border-radius: 8px; padding: 40px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3); }
        /* Typography */
        h1, h2, h3, h4 { font-family: 'Playfair Display', Georgia, serif; font-weight: normal; margin-top: 0; }
        .logo { font-family: 'Playfair Display', Georgia, serif; font-size: 28px; font-weight: bold; color: #C9A96E; text-align: center; margin-bottom: 30px; letter-spacing: 2px; text-transform: uppercase; }
        .content { line-height: 1.6; color: #DDDDDD; font-size: 15px; }
        p { margin-bottom: 20px; }
        .section-title { color: #4ADE80; font-size: 18px; margin-top: 0; margin-bottom: 20px; border-bottom: 1px solid #333333; padding-bottom: 10px; }
        /* Details Box */
        .details-box { background-color: #1a1a1a; border: 1px solid #333333; padding: 25px; border-radius: 6px; margin: 30px 0; }
        .details-row { margin-bottom: 15px; display: table; width: 100%; }
        .details-row:last-child { margin-bottom: 0; }
        .details-cell { display: table-cell; vertical-align: top; }
        .details-label { color: #796F76; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; width: 35%; padding-right: 15px; }
        .details-value { color: #F5F0EB; font-size: 16px; font-weight: 500; }
        .highlight { color: #C9A96E; font-weight: bold; text-decoration: none; }
        .btn-primary { display: inline-block; padding: 12px 24px; text-decoration: none; font-weight: bold; border-radius: 4px; font-size: 14px; letter-spacing: 0.5px; text-transform: uppercase; background-color: transparent; color: #C9A96E; border: 1px solid #C9A96E; margin-top: 10px; transition: opacity 0.2s; text-align: center; }
        /* Footer */
        .footer { margin-top: 40px; padding-top: 30px; border-top: 1px solid #333333; text-align: center; font-size: 12px; color: #796F76; line-height: 1.5; }
        /* Responsive */
        @media only screen and (max-width: 600px) {
            body { padding: 20px 10px; }
            .container { padding: 25px 20px; }
            .details-label { display: block; width: 100%; margin-bottom: 4px; }
            .details-cell { display: block; width: 100%; }
            .details-row { margin-bottom: 20px; }
        }
    </style>
    <!-- Import web fonts for clients that support them -->
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700&family=Playfair+Display:wght@400;700&display=swap" rel="stylesheet">
</head>
<body>
    <div class="container">
        <!-- Header -->
        <div class="logo">Salon Barber Premium</div>
        <div class="content">
            <p>Dear ${b.name},</p>
            <p>Your transformation awaits. We are pleased to confirm your upcoming appointment at <strong class="highlight">Salon Barber Premium</strong>.</p>
            <!-- Details Box -->
            <div class="details-box">
                <h2 class="section-title">Your Booking Details</h2>
                <div class="details-row"><div class="details-cell details-label">Service</div><div class="details-cell details-value">${b.service}</div></div>
                <div class="details-row"><div class="details-cell details-label">Professional</div><div class="details-cell details-value">${b.barber || 'Any available'}</div></div>
                <div class="details-row"><div class="details-cell details-label">Date</div><div class="details-cell details-value">${formatDate(b.date)}</div></div>
                <div class="details-row"><div class="details-cell details-label">Time</div><div class="details-cell details-value">${b.time}</div></div>
            </div>
            <p>We look forward to welcoming you. If you need to reschedule or cancel your appointment, please contact us at least 24 hours in advance.</p>
            <p style="margin-top: 30px;">See you soon,<br><strong style="color: #F5F0EB; font-size: 16px;">The Salon Barber Premium Team</strong></p>
        </div>
        <!-- Footer -->
        <div class="footer">
            <a href="${baseUrl}" class="btn-primary">Visit Salon Barber Premium</a>
            <p style="margin-top: 30px;">This is an automated message. Please do not reply directly to this email.</p>
            <p>&copy; ${new Date().getFullYear()} Salon Barber Premium. All rights reserved.</p>
        </div>
    </div>
</body>
</html>
    `;
  },
  
  bookingDeclined: (b: Booking) => {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://salonbarberpremiumlab-prototype.vercel.app';
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Appointment Request Update - Salon Barber Premium</title>
    <style>
        /* Base styles */
        body { font-family: 'Inter', Arial, sans-serif; background-color: #030001; color: #F5F0EB; margin: 0; padding: 40px 20px; -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; }
        /* Container styles */
        .container { max-width: 600px; margin: 0 auto; background-color: #111111; border: 1px solid #333333; border-radius: 8px; padding: 40px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3); }
        /* Typography */
        h1, h2, h3, h4 { font-family: 'Playfair Display', Georgia, serif; font-weight: normal; margin-top: 0; }
        .logo { font-family: 'Playfair Display', Georgia, serif; font-size: 28px; font-weight: bold; color: #C9A96E; text-align: center; margin-bottom: 30px; letter-spacing: 2px; text-transform: uppercase; }
        .content { line-height: 1.6; color: #DDDDDD; font-size: 15px; }
        p { margin-bottom: 20px; }
        .section-title { color: #F87171; font-size: 18px; margin-top: 0; margin-bottom: 20px; border-bottom: 1px solid #333333; padding-bottom: 10px; }
        /* Details Box */
        .details-box { background-color: #1a1a1a; border: 1px solid #333333; padding: 25px; border-radius: 6px; margin: 30px 0; }
        .details-row { margin-bottom: 15px; display: table; width: 100%; }
        .details-row:last-child { margin-bottom: 0; }
        .details-cell { display: table-cell; vertical-align: top; }
        .details-label { color: #796F76; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; width: 35%; padding-right: 15px; }
        .details-value { color: #F5F0EB; font-size: 16px; font-weight: 500; text-decoration: line-through; opacity: 0.7; }
        .highlight { color: #C9A96E; font-weight: bold; text-decoration: none; }
        .btn-primary { display: inline-block; padding: 12px 24px; text-decoration: none; font-weight: bold; border-radius: 4px; font-size: 14px; letter-spacing: 0.5px; text-transform: uppercase; background-color: transparent; color: #C9A96E; border: 1px solid #C9A96E; margin-top: 10px; transition: opacity 0.2s; text-align: center; }
        .footer { margin-top: 40px; padding-top: 30px; border-top: 1px solid #333333; text-align: center; font-size: 12px; color: #796F76; line-height: 1.5; }
        /* Responsive */
        @media only screen and (max-width: 600px) {
            body { padding: 20px 10px; }
            .container { padding: 25px 20px; }
            .details-label { display: block; width: 100%; margin-bottom: 4px; }
            .details-cell { display: block; width: 100%; }
            .details-row { margin-bottom: 20px; }
        }
    </style>
    <!-- Import web fonts for clients that support them -->
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700&family=Playfair+Display:wght@400;700&display=swap" rel="stylesheet">
</head>
<body>
    <div class="container">
        <!-- Header -->
        <div class="logo">Salon Barber Premium</div>
        <div class="content">
            <p>Dear ${b.name},</p>
            <p>Thank you for your interest in Salon Barber Premium.</p>
            <!-- Details Box -->
            <div class="details-box">
                <h2 class="section-title">Request Update</h2>
                <p style="margin-bottom: 20px;">Unfortunately, we are unable to accommodate your appointment request for:</p>
                <div class="details-row"><div class="details-cell details-label">Service</div><div class="details-cell details-value">${b.service}</div></div>
                <div class="details-row"><div class="details-cell details-label">Date</div><div class="details-cell details-value">${formatDate(b.date)}</div></div>
                <div class="details-row"><div class="details-cell details-label">Time</div><div class="details-cell details-value">${b.time}</div></div>
                ${b.cancelReason ? `<div class="details-row" style="margin-top: 20px;"><div class="details-cell details-label" style="color: #F87171;">Reason for Decline</div><div class="details-cell details-value" style="text-decoration: none; font-style: italic; opacity: 1;">${b.cancelReason}</div></div>` : ''}
                <div style="text-align: center; margin-top: 30px;">
                     <a href="${baseUrl}/book" class="btn-primary">Change booking</a>
                </div>
            </div>
            <p>We would still love to have you in the chair. Please visit our website to select an alternative date or time, or reply to this email and we will personally assist you in finding a slot that works.</p>
            <p style="margin-top: 30px;">Best regards,<br><strong style="color: #F5F0EB; font-size: 16px;">The Salon Barber Premium Team</strong></p>
        </div>
        <!-- Footer -->
        <div class="footer">
            <a href="${baseUrl}" class="btn-primary">Visit Salon Barber Premium</a>
            <p style="margin-top: 30px;">This is an automated message. Please do not reply directly to this email.</p>
            <p>&copy; ${new Date().getFullYear()} Salon Barber Premium. All rights reserved.</p>
        </div>
    </div>
</body>
</html>
    `;
  },
  
  bookingCancelled: (b: Booking) => {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://salonbarberpremiumlab-prototype.vercel.app';
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Appointment Cancelled - Salon Barber Premium</title>
    <style>
        /* Base styles */
        body { font-family: 'Inter', Arial, sans-serif; background-color: #030001; color: #F5F0EB; margin: 0; padding: 40px 20px; -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; }
        /* Container styles */
        .container { max-width: 600px; margin: 0 auto; background-color: #111111; border: 1px solid #333333; border-radius: 8px; padding: 40px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3); }
        /* Typography */
        h1, h2, h3, h4 { font-family: 'Playfair Display', Georgia, serif; font-weight: normal; margin-top: 0; }
        .logo { font-family: 'Playfair Display', Georgia, serif; font-size: 28px; font-weight: bold; color: #C9A96E; text-align: center; margin-bottom: 30px; letter-spacing: 2px; text-transform: uppercase; }
        .content { line-height: 1.6; color: #DDDDDD; font-size: 15px; }
        p { margin-bottom: 20px; }
        .section-title { color: #F87171; font-size: 18px; margin-top: 0; margin-bottom: 20px; border-bottom: 1px solid #333333; padding-bottom: 10px; }
        /* Details Box */
        .details-box { background-color: #1a1a1a; border: 1px solid #333333; padding: 25px; border-radius: 6px; margin: 30px 0; }
        .details-row { margin-bottom: 15px; display: table; width: 100%; }
        .details-row:last-child { margin-bottom: 0; }
        .details-cell { display: table-cell; vertical-align: top; }
        .details-label { color: #796F76; font-size: 12px; text-transform: uppercase; letter-spacing: 1px; width: 35%; padding-right: 15px; }
        .details-value { color: #F5F0EB; font-size: 16px; font-weight: 500; text-decoration: line-through; opacity: 0.7; }
        .highlight { color: #C9A96E; font-weight: bold; text-decoration: none; }
        .btn-primary { display: inline-block; padding: 12px 24px; text-decoration: none; font-weight: bold; border-radius: 4px; font-size: 14px; letter-spacing: 0.5px; text-transform: uppercase; background-color: transparent; color: #C9A96E; border: 1px solid #C9A96E; margin-top: 10px; transition: opacity 0.2s; text-align: center; }
        .btn-container { text-align: center; margin-top: 30px; margin-bottom: 30px; }
        .footer { margin-top: 40px; padding-top: 30px; border-top: 1px solid #333333; text-align: center; font-size: 12px; color: #796F76; line-height: 1.5; }
        /* Responsive */
        @media only screen and (max-width: 600px) {
            body { padding: 20px 10px; }
            .container { padding: 25px 20px; }
            .details-label { display: block; width: 100%; margin-bottom: 4px; }
            .details-cell { display: block; width: 100%; }
            .details-row { margin-bottom: 20px; }
        }
    </style>
    <!-- Import web fonts for clients that support them -->
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700&family=Playfair+Display:wght@400;700&display=swap" rel="stylesheet">
</head>
<body>
    <div class="container">
        <!-- Header -->
        <div class="logo">Salon Barber Premium</div>
        <div class="content">
            <p>Dear ${b.name},</p>
            <p>This email is to confirm that your appointment has been successfully cancelled.</p>
            <!-- Details Box -->
            <div class="details-box">
                <h2 class="section-title">Cancelled Appointment</h2>
                <div class="details-row"><div class="details-cell details-label">Service</div><div class="details-cell details-value">${b.service}</div></div>
                <div class="details-row"><div class="details-cell details-label">Date</div><div class="details-cell details-value">${formatDate(b.date)}</div></div>
                <div class="details-row"><div class="details-cell details-label">Time</div><div class="details-cell details-value">${b.time}</div></div>
                ${b.cancelReason ? `<div class="details-row" style="margin-top: 20px;"><div class="details-cell details-label" style="color: #F87171;">Reason for Cancellation</div><div class="details-cell details-value" style="text-decoration: none; font-style: italic; opacity: 1;">${b.cancelReason}</div></div>` : ''}
            </div>
            <p>We hope to see you again in the future. Whenever you are ready for your next cut, simply visit our website to book your spot.</p>
            <div class="btn-container">
                 <a href="${baseUrl}/book" class="btn-primary">Book Appointment</a>
            </div>
            <p style="margin-top: 30px;">Best regards,<br><strong style="color: #F5F0EB; font-size: 16px;">The Salon Barber Premium Team</strong></p>
        </div>
        <!-- Footer -->
        <div class="footer">
            <a href="${baseUrl}" class="btn-primary" style="margin-bottom: 30px; font-size: 12px; padding: 10px 20px;">Visit Salon Barber Premium</a>
            <p style="margin-top: 30px;">This is an automated message. Please do not reply directly to this email.</p>
            <p>&copy; ${new Date().getFullYear()} Salon Barber Premium. All rights reserved.</p>
        </div>
    </div>
</body>
</html>
    `;
  }
};
