import { Metadata } from 'next';
import { getActiveProducts } from '@/app/admin/products/actions';
import StoreClient from './StoreClient';

export const revalidate = 0;

export const metadata: Metadata = {
  title: 'The SBP Store — Premium Grooming Products',
  description:
    'Shop salon-grade pomades, beard oils, shampoos, and grooming kits from Salon Barber Premium. Fast shipping across Indonesia.',
  openGraph: {
    title: 'The SBP Store — Premium Grooming Products',
    description: 'Salon-grade grooming products for the modern gentleman.',
    type: 'website',
  },
};

export default async function StorePage() {
  const products = await getActiveProducts();

  return <StoreClient initialProducts={products} />;
}
