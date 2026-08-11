'use server';

import { kv } from '@vercel/kv';
import { revalidatePath } from 'next/cache';

export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled';

export interface OrderItem {
  product_id: string;
  product_name: string;
  product_price: number;
  quantity: number;
  subtotal: number;
  image?: string;
}

export interface Order {
  id: string;
  order_number: string;
  status: OrderStatus;

  // Customer Info
  customer_name: string;
  customer_email: string;
  customer_phone: string;

  // Shipping Address
  address_line: string;
  city: string;
  province: string;
  postal_code: string;
  area_id?: string;

  // Line Items
  items: OrderItem[];

  // Pricing
  subtotal: number;
  shipping_cost: number;
  total: number;

  // Logistics
  courier_name?: string;
  courier_service?: string;
  biteship_order_id?: string;
  tracking_id?: string;

  // Payment
  xendit_invoice_id?: string;
  xendit_invoice_url?: string;
  paid_at?: string;

  created_at: string;
  updated_at: string;
}

export async function getOrders(): Promise<Order[]> {
  try {
    const orderIds = await kv.zrange('sbp:orders:list', 0, -1, { rev: true });
    const orders: Order[] = [];

    if (orderIds && orderIds.length > 0) {
      for (const id of orderIds) {
        const order = await kv.get(`sbp:order:${id}`);
        if (order) orders.push(order as Order);
      }
    }

    return orders;
  } catch (error) {
    console.error('Error fetching orders:', error);
    return [];
  }
}

export async function getOrderById(id: string): Promise<Order | null> {
  try {
    const order = await kv.get(`sbp:order:${id}`);
    return order ? (order as Order) : null;
  } catch (error) {
    console.error('Error fetching order:', error);
    return null;
  }
}

export async function updateOrderStatus(id: string, status: OrderStatus) {
  try {
    const order = await kv.get(`sbp:order:${id}`) as Order | null;
    if (!order) return { success: false, error: 'Order not found' };

    const updated: Order = {
      ...order,
      status,
      updated_at: new Date().toISOString(),
      ...(status === 'paid' && !order.paid_at ? { paid_at: new Date().toISOString() } : {}),
    };

    await kv.set(`sbp:order:${id}`, updated);
    revalidatePath('/admin/orders');

    return { success: true, order: updated };
  } catch (error) {
    console.error('Error updating order status:', error);
    return { success: false, error: 'Failed to update order status' };
  }
}
