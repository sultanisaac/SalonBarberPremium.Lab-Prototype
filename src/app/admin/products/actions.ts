'use server';

import { kv } from '@vercel/kv';
import { revalidatePath } from 'next/cache';

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  category: string; // 'pomade' | 'beard-oil' | 'shampoo' | 'styling-kit' | 'serum' | 'wax'
  stock: number;
  weight: number; // grams, for shipping
  volume_ml?: number;
  images: string[]; // array of URLs
  badge?: 'NEW' | 'BESTSELLER' | 'OUT OF STOCK' | null;
  is_active: boolean;
  created_at: string;
}

const INITIAL_PRODUCTS: Product[] = [
  {
    id: '1',
    name: 'SBP Signature Pomade',
    slug: 'sbp-signature-pomade',
    description: 'Our flagship water-based pomade delivers a strong, flexible hold with a high-shine finish. Perfect for slick-backs, side parts, and any classic gentleman\'s style. Washes out easily with water.',
    price: 125000,
    category: 'pomade',
    stock: 80,
    weight: 120,
    volume_ml: 100,
    images: ['https://images.unsplash.com/photo-1585751119414-ef2636f8aede?q=80&w=600&auto=format&fit=crop'],
    badge: 'BESTSELLER',
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: '2',
    name: 'Premium Beard Oil — Oud & Sandalwood',
    slug: 'premium-beard-oil-oud-sandalwood',
    description: 'A luxurious blend of argan, jojoba, and sweet almond oils infused with oud and sandalwood. Softens beard hair, eliminates beard itch, and moisturizes the skin beneath. 30ml dropper bottle.',
    price: 165000,
    category: 'beard-oil',
    stock: 55,
    weight: 80,
    volume_ml: 30,
    images: ['https://images.unsplash.com/photo-1612817288484-6f916006741a?q=80&w=600&auto=format&fit=crop'],
    badge: 'BESTSELLER',
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: '3',
    name: 'Scalp Revive Shampoo',
    slug: 'scalp-revive-shampoo',
    description: 'A salon-grade clarifying shampoo formulated to remove build-up, balance scalp oil production, and promote healthy hair growth. Sulfate-free and safe for color-treated hair.',
    price: 145000,
    category: 'shampoo',
    stock: 40,
    weight: 250,
    volume_ml: 200,
    images: ['https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?q=80&w=600&auto=format&fit=crop'],
    badge: 'NEW',
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: '4',
    name: 'Matte Clay Wax',
    slug: 'matte-clay-wax',
    description: 'A professional-grade matte clay wax for a natural, textured look with strong hold and zero shine. Ideal for modern cuts, textured crops, and messy styles. Water-soluble formula.',
    price: 115000,
    category: 'wax',
    stock: 65,
    weight: 120,
    volume_ml: 80,
    images: ['https://images.unsplash.com/photo-1620916566398-39f1143ab7be?q=80&w=600&auto=format&fit=crop'],
    badge: null,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: '5',
    name: 'The Gentleman\'s Styling Kit',
    slug: 'the-gentlemans-styling-kit',
    description: 'The complete SBP grooming arsenal. Includes our Signature Pomade, Premium Beard Oil, and Scalp Revive Shampoo — everything a gentleman needs to look sharp every day. Beautifully packaged for gifting.',
    price: 395000,
    category: 'styling-kit',
    stock: 20,
    weight: 500,
    images: ['https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?q=80&w=600&auto=format&fit=crop'],
    badge: 'BESTSELLER',
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: '6',
    name: 'Nourishing Hair Serum',
    slug: 'nourishing-hair-serum',
    description: 'A lightweight, leave-in hair serum enriched with keratin and vitamin E to reduce frizz, add brilliant shine, and protect against heat styling. Apply a few drops to damp or dry hair.',
    price: 185000,
    category: 'serum',
    stock: 35,
    weight: 100,
    volume_ml: 50,
    images: ['https://images.unsplash.com/photo-1567721913486-6585f069b332?q=80&w=600&auto=format&fit=crop'],
    badge: 'NEW',
    is_active: true,
    created_at: new Date().toISOString(),
  },
];

async function seedInitialProductsIfNeeded() {
  try {
    const existingCount = await kv.scard('sbp:products:set');
    if (!existingCount || existingCount === 0) {
      for (const p of INITIAL_PRODUCTS) {
        await kv.sadd('sbp:products:set', p.id);
        await kv.set(`sbp:product:${p.id}`, p);
      }
    }
  } catch (error) {
    console.error('Error seeding products:', error);
  }
}

export async function getProducts(): Promise<Product[]> {
  try {
    await seedInitialProductsIfNeeded();
    const productIds = await kv.smembers('sbp:products:set');
    const products: Product[] = [];

    if (productIds && productIds.length > 0) {
      for (const id of productIds) {
        const product = await kv.get(`sbp:product:${id}`);
        if (product) products.push(product as Product);
      }
    }

    return products.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  } catch (error) {
    console.error('Error fetching products:', error);
    return [];
  }
}

export async function getProductById(id: string): Promise<Product | null> {
  try {
    const product = await kv.get(`sbp:product:${id}`);
    return product ? (product as Product) : null;
  } catch (error) {
    console.error('Error fetching product by id:', error);
    return null;
  }
}

export async function getActiveProducts(): Promise<Product[]> {
  const all = await getProducts();
  return all.filter((p) => p.is_active);
}

export async function saveProduct(product: Product) {
  try {
    if (!product.id || product.id === '') {
      product.id = Date.now().toString();
      product.created_at = new Date().toISOString();
    }
    if (!product.slug || product.slug === '') {
      product.slug = product.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
    }

    await kv.sadd('sbp:products:set', product.id);
    await kv.set(`sbp:product:${product.id}`, product);

    revalidatePath('/admin/products');
    revalidatePath('/store');

    return { success: true, product };
  } catch (error) {
    console.error('Error saving product:', error);
    return { success: false, error: 'Failed to save product' };
  }
}

export async function deleteProduct(id: string) {
  try {
    await kv.srem('sbp:products:set', id);
    await kv.del(`sbp:product:${id}`);

    revalidatePath('/admin/products');
    revalidatePath('/store');

    return { success: true };
  } catch (error) {
    console.error('Error deleting product:', error);
    return { success: false, error: 'Failed to delete product' };
  }
}

export async function deleteProducts(ids: string[]) {
  try {
    for (const id of ids) {
      await kv.srem('sbp:products:set', id);
      await kv.del(`sbp:product:${id}`);
    }
    revalidatePath('/admin/products');
    revalidatePath('/store');
    return { success: true };
  } catch (error) {
    console.error('Error deleting products:', error);
    return { success: false, error: 'Failed to delete products' };
  }
}
