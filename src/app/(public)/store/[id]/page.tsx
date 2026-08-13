import { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ArrowLeft, Package, Star, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { getProductById } from '@/app/admin/products/actions';
import { FadeIn } from '@/components/Animations';
import { AddToCartButton } from './AddToCartButton';

export const revalidate = 0;

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) return { title: 'Product Not Found' };
  
  return {
    title: `${product.name} | The SBP Store`,
    description: product.description,
  };
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product || !product.is_active) {
    notFound();
  }

  const formatPrice = (price: number) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(price);

  const outOfStock = product.stock !== undefined && product.stock <= 0;
  const primaryImage = product.images?.[0];

  return (
    <div className="min-h-screen bg-background pt-32 pb-24 px-6">
      <div className="max-w-6xl mx-auto">
        <Link href="/store" className="inline-flex items-center gap-2 text-muted hover:text-gold transition-colors mb-10">
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm font-medium">Back to Store</span>
        </Link>

        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-start">
          {/* Image Gallery */}
          <FadeIn>
            <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-white/5 border border-white/10">
              {primaryImage ? (
                <Image
                  src={primaryImage}
                  alt={product.name}
                  fill
                  className="object-cover"
                  priority
                  unoptimized
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted/40">
                  <Package className="w-20 h-20" />
                </div>
              )}
              {product.badge && !outOfStock && (
                <div className="absolute top-4 left-4 px-3 py-1 bg-gold/20 text-gold border border-gold/30 rounded-full text-xs font-bold uppercase tracking-wider backdrop-blur-md">
                  {product.badge}
                </div>
              )}
              {outOfStock && (
                <div className="absolute top-4 left-4 px-3 py-1 bg-red-500/20 text-red-400 border border-red-500/30 rounded-full text-xs font-bold uppercase tracking-wider backdrop-blur-md">
                  OUT OF STOCK
                </div>
              )}
            </div>
          </FadeIn>

          {/* Product Details */}
          <FadeIn className="flex flex-col h-full justify-center">
            <div className="mb-2">
              <span className="text-gold text-sm font-mono tracking-widest uppercase">{product.category}</span>
            </div>
            
            <h1 className="text-4xl md:text-5xl font-display font-bold text-foreground mb-4 leading-tight">
              {product.name}
            </h1>
            
            <div className="flex items-center gap-4 mb-8">
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 text-gold fill-gold" />
                <Star className="w-4 h-4 text-gold fill-gold" />
                <Star className="w-4 h-4 text-gold fill-gold" />
                <Star className="w-4 h-4 text-gold fill-gold" />
                <Star className="w-4 h-4 text-gold fill-gold" />
                <span className="text-sm text-foreground/70 ml-1">5.0 (120+ reviews)</span>
              </div>
            </div>

            <div className="text-3xl font-bold text-gold mb-8">
              {formatPrice(product.price)}
            </div>

            <div className="prose prose-invert prose-p:text-muted prose-p:leading-relaxed mb-10">
              <p>{product.description}</p>
            </div>

            <div className="flex items-center gap-4 text-sm text-muted font-mono mb-10">
              <div className="flex flex-col gap-1 px-4 py-3 bg-white/5 border border-white/10 rounded-lg">
                <span className="text-xs text-foreground/50">Stock</span>
                <span className="text-foreground">{product.stock} units</span>
              </div>
              {product.weight && (
                <div className="flex flex-col gap-1 px-4 py-3 bg-white/5 border border-white/10 rounded-lg">
                  <span className="text-xs text-foreground/50">Weight</span>
                  <span className="text-foreground">{product.weight}g</span>
                </div>
              )}
              {product.volume_ml && (
                <div className="flex flex-col gap-1 px-4 py-3 bg-white/5 border border-white/10 rounded-lg">
                  <span className="text-xs text-foreground/50">Volume</span>
                  <span className="text-foreground">{product.volume_ml}ml</span>
                </div>
              )}
            </div>

            <div className="mt-auto">
              {outOfStock ? (
                <div className="w-full py-4 bg-white/5 text-muted border border-white/10 rounded-md text-center font-bold uppercase tracking-wider cursor-not-allowed">
                  Currently Sold Out
                </div>
              ) : (
                <AddToCartButton 
                  product={{
                    id: product.id,
                    name: product.name,
                    price: product.price,
                    image: primaryImage,
                    weight: product.weight || 150,
                  }} 
                />
              )}
              <div className="flex items-center justify-center gap-2 mt-6 text-xs text-muted">
                <ShieldCheck className="w-4 h-4" />
                Secure checkout via Xendit. Fast shipping via Biteship.
              </div>
            </div>
          </FadeIn>
        </div>
      </div>
    </div>
  );
}
