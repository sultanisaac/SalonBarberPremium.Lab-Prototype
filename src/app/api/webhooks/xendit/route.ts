import { NextResponse } from 'next/server';
import { kv } from '@vercel/kv';
import { sendMail } from '@/lib/email';
import { orderConfirmationTemplate, adminNewOrderNotification } from '@/lib/ecommerceEmailTemplates';
import type { Order } from '@/app/admin/orders/actions';

export async function POST(request: Request) {
  try {
    const xenditToken = request.headers.get('x-callback-token');
    if (xenditToken !== process.env.XENDIT_CALLBACK_TOKEN) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const payload = await request.json();
    const { external_id, status, paid_at } = payload;

    // external_id is our orderId
    if (!external_id || status !== 'PAID') {
      return NextResponse.json({ received: true });
    }

    const orderRecord = await kv.get(`sbp:order:${external_id}`) as Order | null;
    
    if (!orderRecord) {
      console.error(`Order not found for webhook: ${external_id}`);
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    if (orderRecord.status !== 'pending') {
      // Already processed
      return NextResponse.json({ received: true });
    }

    // Mark as paid
    orderRecord.status = 'paid';
    orderRecord.paid_at = paid_at || new Date().toISOString();
    orderRecord.updated_at = new Date().toISOString();

    // Create Biteship Order
    const biteshipKey = process.env.BITESHIP_API_KEY;
    if (biteshipKey) {
      try {
        const biteshipPayload = {
          origin_area_id: process.env.WAREHOUSE_AREA_ID || 'IDNP32IDNC88IDND6981IDZ26111',
          origin_contact_name: 'Salon Barber Premium',
          origin_contact_phone: process.env.WAREHOUSE_PHONE || '+6281234567890',
          origin_address: process.env.WAREHOUSE_ADDRESS || 'Jl. Sudirman No. 12, Jakarta',
          destination_area_id: orderRecord.area_id || '', // Provided by Checkout form
          destination_contact_name: orderRecord.customer_name,
          destination_contact_phone: orderRecord.customer_phone,
          destination_contact_email: orderRecord.customer_email,
          destination_address: orderRecord.address_line,
          destination_postal_code: orderRecord.postal_code,
          courier_company: orderRecord.courier_name,
          courier_type: orderRecord.courier_service,
          delivery_type: 'now', // standard format
          items: orderRecord.items.map(i => ({
            name: i.product_name,
            value: i.product_price,
            quantity: i.quantity,
            weight: 150 // default weight
          }))
        };

        const biteshipRes = await fetch('https://api.biteship.com/v1/orders', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${biteshipKey}`
          },
          body: JSON.stringify(biteshipPayload)
        });

        if (biteshipRes.ok) {
          const biteshipData = await biteshipRes.json();
          orderRecord.biteship_order_id = biteshipData.id;
          orderRecord.tracking_id = biteshipData.courier?.tracking_id || 'Pending Tracking';
        } else {
          console.error('Biteship order creation failed:', await biteshipRes.json());
        }
      } catch (err) {
        console.error('Failed to call Biteship API:', err);
      }
    }

    // Save updated order
    await kv.set(`sbp:order:${external_id}`, orderRecord);

    // Send Emails
    try {
      await sendMail(
        orderRecord.customer_email,
        `Payment Received - Order ${orderRecord.order_number}`,
        orderConfirmationTemplate(orderRecord)
      );

      const adminEmail = process.env.ADMIN_EMAIL || process.env.EMAIL_USER;
      if (adminEmail) {
        await sendMail(
          adminEmail,
          `New Paid Order: ${orderRecord.order_number}`,
          adminNewOrderNotification(orderRecord)
        );
      }
    } catch (err) {
      console.error('Failed to send confirmation emails:', err);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
