"use client";

import { useCartStore } from '@/store/cartStore';
import { ShoppingBag } from 'lucide-react';
import { useEffect, useState } from 'react';

export function CartIcon() {
  const { getCartCount, setIsOpen } = useCartStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const count = mounted ? getCartCount() : 0;

  return (
    <button
      onClick={() => setIsOpen(true)}
      className="relative p-2 text-foreground hover:text-gold transition-colors flex items-center justify-center"
      aria-label="Open Cart"
    >
      <ShoppingBag className="w-5 h-5" />
      {count > 0 && (
        <span className="absolute top-0 right-0 w-4 h-4 bg-gold text-background text-[10px] font-bold rounded-full flex items-center justify-center">
          {count > 99 ? '99+' : count}
        </span>
      )}
    </button>
  );
}
