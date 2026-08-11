import { getOrders } from './actions';
import OrdersAdminClient from './OrdersAdminClient';

export const revalidate = 0;

export default async function AdminOrdersPage() {
  const orders = await getOrders();

  return <OrdersAdminClient initialOrders={orders} />;
}
