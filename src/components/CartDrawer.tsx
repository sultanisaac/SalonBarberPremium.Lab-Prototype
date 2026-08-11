"use client";

import { useEffect, useState } from 'react';
import { useCartStore } from '@/store/cartStore';
import { X, Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';

export function CartDrawer() {
  const { items, isOpen, setIsOpen, updateQuantity, removeItem, getCartTotal } = useCartStore();
  const [mounted, setMounted] = useState(false);
  const router = useRouter();

  // Prevent hydration errors with persist
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const total = getCartTotal();

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(price);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100]"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-y-0 right-0 w-full max-w-md bg-background border-l border-white/10 z-[101] flex flex-col shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-white/10">
              <h2 className="font-display text-2xl font-bold text-foreground flex items-center gap-3">
                <ShoppingBag className="w-6 h-6 text-gold" />
                Your Cart
              </h2>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 text-muted hover:text-foreground hover:bg-white/5 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center opacity-60">
                  <ShoppingBag className="w-16 h-16 text-muted mb-4" />
                  <p className="text-lg text-foreground font-medium mb-2">Your cart is empty</p>
                  <p className="text-muted text-sm">Looks like you haven't added any products yet.</p>
                  <button
                    onClick={() => {
                      setIsOpen(false);
                      router.push('/store');
                    }}
                    className="mt-6 text-gold hover:underline text-sm"
                  >
                    Continue Shopping
                  </button>
                </div>
              ) : (
                items.map((item) => (
                  <div key={item.id} className="flex gap-4 bg-white/5 border border-white/10 p-3 rounded-xl">
                    <div className="relative w-20 h-24 bg-white/5 rounded-lg overflow-hidden shrink-0">
                      {item.image ? (
                        <Image src={item.image} alt={item.name} fill className="object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-muted">
                          <ShoppingBag className="w-6 h-6 opacity-30" />
                        </div>
                      )}
                    </div>

                    <div className="flex-1 flex flex-col">
                      <div className="flex justify-between items-start gap-2">
                        <h3 className="font-semibold text-sm text-foreground leading-tight line-clamp-2">
                          {item.name}
                        </h3>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="text-muted hover:text-red-400 p-1 shrink-0 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="text-gold font-bold text-sm mt-1 mb-auto">
                        {formatPrice(item.price)}
                      </div>

                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center gap-3 bg-black/40 rounded-lg px-2 py-1 border border-white/10">
                          <button
                            onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                            className="text-muted hover:text-foreground transition-colors disabled:opacity-30"
                            disabled={item.quantity <= 1}
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-xs font-medium w-4 text-center text-foreground">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="text-muted hover:text-foreground transition-colors"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer / Checkout */}
            {items.length > 0 && (
              <div className="border-t border-white/10 p-6 bg-black/40 backdrop-blur-md">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-muted font-medium">Subtotal</span>
                  <span className="text-xl font-bold text-gold">{formatPrice(total)}</span>
                </div>
                <p className="text-xs text-muted mb-6 text-center">Shipping & taxes calculated at checkout</p>
                <button
                  onClick={() => {
                    setIsOpen(false);
                    router.push('/store/checkout');
                  }}
                  className="w-full py-4 bg-gold text-background rounded-xl font-bold text-lg hover:bg-gold/90 transition-all active:scale-[0.98] shadow-[0_0_20px_rgba(201,169,110,0.2)]"
                >
                  Checkout Now
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
