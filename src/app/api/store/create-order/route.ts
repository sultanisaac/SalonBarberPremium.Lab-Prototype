import { NextResponse } from 'next/server';
import { kv } from '@vercel/kv';
import { sendMail } from '@/lib/email';
import { orderCreatedTemplate } from '@/lib/ecommerceEmailTemplates';

function generateOrderNumber() {
  const date = new Date();
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const randomStr = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `SBP-${yyyy}${mm}${dd}-${randomStr}`;
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { contact, address, items, selectedRate, subtotal, shippingCost, total } = body;

    if (!contact || !address || !items || !items.length || !selectedRate) {
      return NextResponse.json({ error: 'Missing required checkout information' }, { status: 400 });
    }

    const xenditSecretKey = process.env.XENDIT_SECRET_KEY;
    if (!xenditSecretKey) {
      console.error('XENDIT_SECRET_KEY is not set');
      return NextResponse.json({ error: 'Payment gateway not configured' }, { status: 500 });
    }

    const orderNumber = generateOrderNumber();
    const orderId = crypto.randomUUID();
    const now = new Date().toISOString();

    const orderRecord: any = {
      id: orderId,
      order_number: orderNumber,
      status: 'pending',
      
      customer_name: contact.name,
      customer_email: contact.email,
      customer_phone: contact.phone,
      
      address_line: address.line,
      city: address.display_area, // Store the area name here for simplicity
      province: '', // Often included in the area name or we could pass separately
      postal_code: address.postal_code,
      area_id: address.area_id,
      
      items: items.map((i: any) => ({
        product_id: i.id,
        product_name: i.name,
        product_price: i.price,
        quantity: i.quantity,
        subtotal: i.price * i.quantity,
        image: i.image
      })),
      
      subtotal,
      shipping_cost: shippingCost,
      total,
      
      courier_name: selectedRate.company,
      courier_service: selectedRate.courier_service_name,
      
      created_at: now,
      updated_at: now,
    };

    // 1. Create Xendit Invoice
    const xenditPayload = {
      external_id: orderId,
      amount: total,
      payer_email: contact.email,
      description: `Order ${orderNumber} at SBP Store`,
      customer: {
        given_names: contact.name,
        email: contact.email,
        mobile_number: contact.phone,
        addresses: [
          {
            street_line1: address.line,
            city: address.display_area,
            postal_code: address.postal_code,
            country: 'ID'
          }
        ]
      },
      items: items.map((i: any) => ({
        name: i.name,
        quantity: i.quantity,
        price: i.price
      })),
      success_redirect_url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/store/success?order_id=${orderId}`,
      failure_redirect_url: `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/store/checkout`,
    };

    const xenditAuth = Buffer.from(xenditSecretKey + ':').toString('base64');

    const xenditRes = await fetch('https://api.xendit.co/v2/invoices', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Basic ${xenditAuth}`,
      },
      body: JSON.stringify(xenditPayload),
    });

    if (!xenditRes.ok) {
      const errorData = await xenditRes.json();
      console.error('Xendit Invoice Creation Error:', errorData);
      return NextResponse.json({ error: 'Failed to create payment invoice' }, { status: 500 });
    }

    const invoiceData = await xenditRes.json();
    
    // Update order record with Xendit details
    orderRecord.xendit_invoice_id = invoiceData.id;
    orderRecord.xendit_invoice_url = invoiceData.invoice_url;

    // Save Order to KV
    // Use ZADD for chronological sorting
    await kv.zadd('sbp:orders:list', { score: Date.now(), member: orderId });
    await kv.set(`sbp:order:${orderId}`, orderRecord);

    // Send the Order Created Email asynchronously (don't await it to avoid blocking the user)
    sendMail(
      contact.email,
      `Action Required: Complete your payment for Order #${orderNumber}`,
      orderCreatedTemplate(orderRecord)
    ).catch(e => console.error("Failed to send order creation email:", e));

    return NextResponse.json({ invoiceUrl: invoiceData.invoice_url });
  } catch (error) {
    console.error('Error creating order:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
