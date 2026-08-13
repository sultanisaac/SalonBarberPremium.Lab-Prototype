"use client";

import { ShoppingBag } from 'lucide-react';
import { useCartStore } from '@/store/cartStore';

interface AddToCartButtonProps {
  product: {
    id: string;
    name: string;
    price: number;
    image?: string;
    weight: number;
  };
}

export function AddToCartButton({ product }: AddToCartButtonProps) {
  const { addItem } = useCartStore();

  return (
    <button
      onClick={() => addItem(product)}
      className="flex items-center justify-center w-full gap-2 px-8 py-4 bg-gold text-background rounded-md text-lg font-bold hover:bg-gold/90 active:scale-95 transition-all shadow-[0_0_20px_rgba(201,169,110,0.2)] hover:shadow-[0_0_30px_rgba(201,169,110,0.4)]"
    >
      <ShoppingBag className="w-5 h-5" />
      Add to Cart
    </button>
  );
}
