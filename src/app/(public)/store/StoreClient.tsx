"use client";

import { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { ShoppingBag, SlidersHorizontal, ArrowLeft, Star, Package, Sparkles, Badge, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import type { Product } from '@/app/admin/products/actions';
import { useCartStore } from '@/store/cartStore';

const CATEGORIES = [
  { value: 'all', label: 'All Products' },
  { value: 'pomade', label: 'Pomade' },
  { value: 'beard-oil', label: 'Beard Oil' },
  { value: 'shampoo', label: 'Shampoo' },
  { value: 'wax', label: 'Clay Wax' },
  { value: 'styling-kit', label: 'Styling Kits' },
  { value: 'serum', label: 'Hair Serum' },
];

const BADGE_STYLES: Record<string, string> = {
  BESTSELLER: 'bg-gold/20 text-gold border border-gold/30',
  NEW: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30',
  'OUT OF STOCK': 'bg-red-500/10 text-red-400 border border-red-500/20',
};

interface StoreClientProps {
  initialProducts: Product[];
}

export default function StoreClient({ initialProducts }: StoreClientProps) {
  const router = useRouter();
  const [activeCategory, setActiveCategory] = useState('all');
  const [direction, setDirection] = useState(0);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const { addItem } = useCartStore();
  const categoryScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (categoryScrollRef.current) {
      const activeButton = categoryScrollRef.current.querySelector(`[data-active="true"]`);
      if (activeButton) {
        activeButton.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    }
  }, [activeCategory]);

  const handleCategoryChange = (newCategory: string) => {
    const newIndex = CATEGORIES.findIndex(c => c.value === newCategory);
    const oldIndex = CATEGORIES.findIndex(c => c.value === activeCategory);
    setDirection(newIndex > oldIndex ? 1 : -1);
    setActiveCategory(newCategory);
  };

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(price);

  const filteredProducts =
    activeCategory === 'all'
      ? initialProducts
      : initialProducts.filter((p) => p.category === activeCategory);

  return (
    <div className="min-h-screen bg-background pt-28 pb-32 md:pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">



        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gold/10 border border-gold/20 text-gold text-xs font-mono uppercase tracking-widest mb-4">
            <Sparkles className="w-3 h-3" />
            Premium Grooming
          </div>
          <h1 className="text-4xl md:text-6xl font-display font-bold text-foreground mb-4">
            The <span className="text-gold italic">SBP</span> Store
          </h1>
          <p className="text-muted text-lg max-w-xl mx-auto">
            Salon-grade grooming products, crafted for the modern gentleman. Take the premium experience home.
          </p>
        </div>

        {/* Category Filter */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-10">
          <div 
            ref={categoryScrollRef}
            className="flex items-center gap-2 overflow-x-auto w-full pb-1 scrollbar-hide snap-x"
          >
            <SlidersHorizontal className="w-4 h-4 text-muted shrink-0 mr-1" />
            {CATEGORIES.map((cat) => (
              <button
                key={cat.value}
                data-active={activeCategory === cat.value}
                onClick={() => handleCategoryChange(cat.value)}
                className={`snap-center px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-200 shrink-0
                  ${activeCategory === cat.value
                    ? 'bg-gold text-background shadow-[0_0_15px_rgba(201,169,110,0.3)]'
                    : 'bg-white/5 text-muted border border-white/10 hover:border-gold/40 hover:text-gold'
                  }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
          <p className="text-xs text-muted font-mono whitespace-nowrap shrink-0">
            {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''}
          </p>
        </div>

        {/* Product Grid with Swipe */}
        <div className="relative overflow-hidden w-full min-h-[400px]">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={activeCategory}
              custom={direction}
              variants={{
                enter: (dir: number) => ({
                  x: dir > 0 ? 50 : -50,
                  opacity: 0,
                }),
                center: {
                  x: 0,
                  opacity: 1,
                },
                exit: (dir: number) => ({
                  x: dir < 0 ? 50 : -50,
                  opacity: 0,
                }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.25, ease: "easeInOut" }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.2}
              onDragEnd={(e, { offset }) => {
                const swipe = offset.x;
                const swipeThreshold = 50;
                const currentIndex = CATEGORIES.findIndex(c => c.value === activeCategory);
                if (swipe < -swipeThreshold && currentIndex < CATEGORIES.length - 1) {
                  handleCategoryChange(CATEGORIES[currentIndex + 1].value);
                } else if (swipe > swipeThreshold && currentIndex > 0) {
                  handleCategoryChange(CATEGORIES[currentIndex - 1].value);
                }
              }}
              className="w-full"
            >
              {filteredProducts.length === 0 ? (
                <div className="text-center py-24">
                  <Package className="w-12 h-12 text-muted mx-auto mb-4 opacity-50" />
                  <p className="text-muted">No products in this category yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                  {filteredProducts.map((product) => {
                    const outOfStock = product.stock !== undefined && product.stock <= 0;
                    const displayBadge = outOfStock ? 'OUT OF STOCK' : product.badge;
                    const primaryImage = product.images?.[0];

                    return (
                      <div
                        key={product.id}
                        onClick={() => setSelectedProduct(product)}
                        className="group bg-white/3 border border-white/8 rounded-2xl overflow-hidden hover:border-gold/30 hover:bg-white/5 transition-all duration-300 flex flex-col cursor-pointer pointer-events-auto"
                      >
                        {/* Image */}
                        <div className="relative aspect-square overflow-hidden bg-white/5">
                          {primaryImage ? (
                            <Image
                              src={primaryImage}
                              alt={product.name}
                              fill
                              className="object-cover group-hover:scale-105 transition-transform duration-500 pointer-events-none"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-muted/40 pointer-events-none">
                              <Package className="w-10 h-10" />
                            </div>
                          )}
                          {displayBadge && (
                            <div className={`absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] md:text-xs font-bold uppercase tracking-wider backdrop-blur-sm ${BADGE_STYLES[displayBadge] || ''}`}>
                              {displayBadge}
                            </div>
                          )}
                          {product.volume_ml && (
                            <div className="absolute top-2 right-2 bg-background/70 backdrop-blur-sm px-2 py-0.5 rounded-full text-[10px] md:text-xs font-medium text-foreground/70">
                              {product.volume_ml}ml
                            </div>
                          )}
                        </div>

                        {/* Details */}
                        <div className="p-3 flex flex-col flex-1">
                          <div className="flex items-center gap-1 mb-1.5">
                            <Star className="w-3 h-3 text-gold fill-gold" />
                            <span className="text-[11px] font-medium text-foreground/70">5.0</span>
                            <span className="text-[10px] text-muted ml-1 capitalize">{product.category}</span>
                          </div>

                          <h3 className="font-display font-bold text-foreground text-sm leading-tight mb-auto line-clamp-2">
                            {product.name}
                          </h3>

                          <div className="flex items-center justify-between gap-2 mt-4 pt-3 border-t border-white/8">
                            <span className="font-bold text-gold text-sm md:text-base">
                              {formatPrice(product.price)}
                            </span>

                            {outOfStock ? (
                              <div className="flex items-center justify-center px-3 py-1.5 rounded-xl text-xs font-semibold text-muted bg-white/5 border border-white/10 cursor-not-allowed">
                                Sold Out
                              </div>
                            ) : (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  addItem({
                                    id: product.id,
                                    name: product.name,
                                    price: product.price,
                                    image: primaryImage,
                                    weight: product.weight || 150, // default weight if missing
                                  });
                                }}
                                className="flex items-center gap-1.5 px-3 py-1.5 bg-gold text-background rounded-xl text-xs md:text-sm font-semibold hover:bg-gold/90 active:scale-95 transition-all"
                              >
                                <ShoppingBag className="w-3.5 h-3.5" />
                                <span className="hidden sm:inline">Add</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom CTA */}
        <div className="mt-20 text-center py-12 border-t border-white/5">
          <p className="text-muted text-sm mb-2">Want the full salon experience?</p>
          <a href="/book" className="inline-flex items-center gap-2 text-gold hover:underline font-medium">
            Book an Appointment →
          </a>
        </div>
      </div>

      {/* Product Detail Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedProduct(null)} />
          <div className="relative bg-[#111] border border-white/10 rounded-2xl w-full max-w-sm overflow-y-auto shadow-2xl z-10 max-h-[90vh]">
            <button onClick={() => setSelectedProduct(null)} className="absolute top-3 right-3 z-20 p-1.5 bg-black/50 text-white rounded-full hover:bg-black/70 backdrop-blur-md transition-colors">
              <X className="w-4 h-4" />
            </button>
            <div className="relative aspect-square w-full bg-white/5">
              {selectedProduct.images?.[0] ? (
                <Image src={selectedProduct.images[0]} alt={selectedProduct.name} fill className="object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted/40">
                  <Package className="w-12 h-12" />
                </div>
              )}
            </div>
            <div className="p-5 flex flex-col gap-3">
              <div>
                <p className="text-xs text-muted capitalize mb-1">{selectedProduct.category}</p>
                <h2 className="text-xl font-display font-bold text-foreground leading-tight">{selectedProduct.name}</h2>
              </div>
              
              <div className="flex items-center gap-2 flex-wrap text-xs font-mono">
                <span className="px-2 py-1 bg-white/5 rounded-md text-muted border border-white/10">Stock: {selectedProduct.stock}</span>
                {selectedProduct.weight && <span className="px-2 py-1 bg-white/5 rounded-md text-muted border border-white/10">{selectedProduct.weight}g</span>}
                {selectedProduct.volume_ml && <span className="px-2 py-1 bg-white/5 rounded-md text-muted border border-white/10">{selectedProduct.volume_ml}ml</span>}
              </div>

              {selectedProduct.description ? (
                <p className="text-sm text-muted leading-relaxed mt-1">
                  {selectedProduct.description}
                </p>
              ) : (
                <p className="text-sm text-muted italic mt-1">No description available.</p>
              )}

              <div className="flex items-center justify-between mt-4 pt-4 border-t border-white/10">
                <span className="text-xl font-bold text-gold">{formatPrice(selectedProduct.price)}</span>
                
                {selectedProduct.stock !== undefined && selectedProduct.stock <= 0 ? (
                  <div className="px-4 py-2 rounded-xl text-sm font-semibold text-muted bg-white/5 border border-white/10 cursor-not-allowed">
                    Sold Out
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      addItem({
                        id: selectedProduct.id,
                        name: selectedProduct.name,
                        price: selectedProduct.price,
                        image: selectedProduct.images?.[0],
                        weight: selectedProduct.weight || 150,
                      });
                      setSelectedProduct(null);
                    }}
                    className="flex items-center gap-2 px-5 py-2 bg-gold text-background rounded-xl text-sm font-semibold hover:bg-gold/90 active:scale-95 transition-all"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    Add to Cart
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
