import { getProducts } from './actions';
import ProductsAdminClient from './ProductsAdminClient';

export const revalidate = 0;

export default async function AdminProductsPage() {
  const products = await getProducts();

  return <ProductsAdminClient initialProducts={products} />;
}
