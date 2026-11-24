import { getOrderById } from "../../actions";
import { notFound } from "next/navigation";
import { format } from "date-fns";

export default async function PrintResiPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await getOrderById(id);

  if (!order) {
    notFound();
  }

  // Format price
  const formatPrice = (price: number) =>
    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(price);

  return (
    <div className="bg-white min-h-screen text-black p-8 font-sans">
      <div className="max-w-3xl mx-auto border-2 border-black p-8">
        
        {/* Header */}
        <div className="flex justify-between items-start border-b-2 border-black pb-6 mb-6">
          <div>
            <h1 className="text-3xl font-bold uppercase tracking-wider mb-1">Salon Barber Premium</h1>
            <p className="text-sm text-gray-600">Store & Merchandise</p>
          </div>
          <div className="text-right">
            <h2 className="text-2xl font-bold uppercase mb-1">Shipping Label</h2>
            <p className="font-mono text-lg font-semibold">{order.order_number}</p>
            <p className="text-sm text-gray-600">Date: {format(new Date(order.created_at), "dd MMM yyyy")}</p>
          </div>
        </div>

        {/* Addresses */}
        <div className="grid grid-cols-2 gap-8 mb-8">
          <div className="border border-gray-300 p-4 rounded-md">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">From (Sender)</h3>
            <p className="font-bold text-lg">Salon Barber Premium</p>
            <p>Jl. Sudirman No. 123</p>
            <p>Jakarta Selatan, 12190</p>
            <p className="mt-2">Phone: 08123456789</p>
          </div>
          
          <div className="border-2 border-black p-4 rounded-md bg-gray-50">
            <h3 className="text-xs font-bold text-black uppercase tracking-wider mb-3">To (Recipient)</h3>
            <p className="font-bold text-xl mb-1">{order.customer_name}</p>
            <p className="text-lg">{order.address_line}</p>
            <p className="text-lg">{order.city}, {order.province} {order.postal_code}</p>
            <p className="mt-3 font-medium text-lg">Phone: {order.customer_phone}</p>
          </div>
        </div>

        {/* Courier Details */}
        <div className="border-t-2 border-b-2 border-black py-4 mb-8 flex justify-between items-center">
          <div>
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Courier Service</h3>
            <p className="font-bold text-xl uppercase">
              {order.courier_name || 'N/A'} {order.courier_service ? `- ${order.courier_service}` : ''}
            </p>
          </div>
          <div className="text-right">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Payment Status</h3>
            <p className="font-bold text-xl uppercase">
              {order.status === 'pending' || order.status === 'cancelled' ? 'UNPAID / COD' : 'PAID (CASHLESS)'}
            </p>
          </div>
        </div>

        {/* Order Items */}
        <div>
          <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Order Items</h3>
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b-2 border-black">
                <th className="py-2 w-16 text-center">Qty</th>
                <th className="py-2">Item Description</th>
                <th className="py-2 text-right">Price</th>
                <th className="py-2 text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item, idx) => (
                <tr key={idx} className="border-b border-gray-200">
                  <td className="py-3 text-center font-medium">{item.quantity}x</td>
                  <td className="py-3 font-medium">{item.product_name}</td>
                  <td className="py-3 text-right">{formatPrice(item.product_price)}</td>
                  <td className="py-3 text-right">{formatPrice(item.subtotal)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={3} className="pt-4 pb-2 text-right text-gray-600">Subtotal:</td>
                <td className="pt-4 pb-2 text-right font-medium">{formatPrice(order.subtotal)}</td>
              </tr>
              <tr>
                <td colSpan={3} className="py-2 text-right text-gray-600">Shipping:</td>
                <td className="py-2 text-right font-medium">{formatPrice(order.shipping_cost)}</td>
              </tr>
              <tr>
                <td colSpan={3} className="py-2 text-right font-bold text-lg">Total:</td>
                <td className="py-2 text-right font-bold text-lg">{formatPrice(order.total)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
        
        {/* Print Script */}
        <script
          dangerouslySetInnerHTML={{
            __html: `window.onload = function() { window.print(); }`
          }}
        />
      </div>
    </div>
  );
}
