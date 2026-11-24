import { getOrderById } from '@/app/admin/orders/actions';
import { CheckCircle, ShoppingBag, ArrowRight, Package } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';

export const revalidate = 0;

export default async function SuccessPage({ searchParams }: { searchParams: Promise<{ order_id?: string }> }) {
  const { order_id: orderId } = await searchParams;
  
  if (!orderId) {
    return notFound();
  }

  const order = await getOrderById(orderId);

  if (!order) {
    return notFound();
  }

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(price);

  return (
    <div className="min-h-screen bg-background pt-32 pb-16">
      <div className="max-w-2xl mx-auto px-6">
        
        <div className="text-center mb-10">
          <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-emerald-400" />
          </div>
          <h1 className="text-3xl font-display font-bold text-foreground mb-4">Order Received!</h1>
          <p className="text-muted text-lg">
            Thank you for your purchase, <span className="text-foreground">{order.customer_name}</span>.
          </p>
          <p className="text-muted mt-2">
            Your order number is <span className="font-mono font-bold text-gold">{order.order_number}</span>
          </p>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 md:p-8 backdrop-blur-md mb-8">
          <h2 className="text-xl font-display font-bold text-foreground mb-6 flex items-center gap-2">
            <Package className="w-5 h-5 text-gold" /> Order Details
          </h2>
          
          <div className="space-y-4 mb-6">
            {order.items.map((item, idx) => (
              <div key={idx} className="flex justify-between items-center pb-4 border-b border-white/5 last:border-0 last:pb-0">
                <div className="flex items-center gap-3">
                  <span className="text-muted text-sm">{item.quantity}x</span>
                  <span className="font-medium text-sm text-foreground">{item.product_name}</span>
                </div>
                <span className="text-sm font-medium">{formatPrice(item.subtotal)}</span>
              </div>
            ))}
          </div>

          <div className="border-t border-white/10 pt-4 space-y-3 text-sm">
            <div className="flex justify-between text-muted">
              <span>Subtotal</span>
              <span>{formatPrice(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-muted">
              <span>Shipping ({order.courier_name})</span>
              <span>{formatPrice(order.shipping_cost)}</span>
            </div>
            <div className="flex justify-between font-bold text-lg pt-4 border-t border-white/10 text-foreground">
              <span>Total Paid</span>
              <span className="text-gold">{formatPrice(order.total)}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/store" className="flex items-center justify-center gap-2 px-8 py-4 bg-white/5 border border-white/10 rounded-xl font-medium hover:bg-white/10 transition-colors">
            <ShoppingBag className="w-4 h-4" /> Continue Shopping
          </Link>
          <Link href="/book" className="flex items-center justify-center gap-2 px-8 py-4 bg-gold text-background rounded-xl font-medium hover:bg-gold/90 transition-colors">
            Book Appointment <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

      </div>
    </div>
  );
}
