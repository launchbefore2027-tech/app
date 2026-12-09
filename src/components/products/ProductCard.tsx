import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import { staggerContainer, staggerItem } from '@/components/common/Reveal';
import { formatPrice } from '@/utils/GeneralUtils';
import type { CatalogItem } from '@/lib/catalog';

/** Image that shows a shimmer skeleton until loaded, then fades in. */
export function ProductImage({ src, alt, className }: { src: string; alt: string; className?: string }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  return (
    <div className={cn('relative overflow-hidden bg-muted', className)}>
      {!loaded && !failed && <Skeleton className="absolute inset-0 rounded-none" />}
      {!failed ? (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={cn(
            'h-full w-full object-cover transition-[opacity,transform] duration-700 ease-out group-hover:scale-[1.06]',
            loaded ? 'opacity-100' : 'opacity-0'
          )}
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center text-xs text-muted-foreground">Image unavailable</div>
      )}
    </div>
  );
}

interface ProductCardProps {
  product: CatalogItem;
  pricePerGram: number | null;
  priceLoading?: boolean;
  onSelect?: (product: CatalogItem) => void;
}

export function ProductCard({ product, pricePerGram, priceLoading, onSelect }: ProductCardProps) {
  const isGold = product.type === 'GOLD';
  const price = pricePerGram !== null ? pricePerGram * product.weight : null;

  return (
    <motion.button
      type="button"
      variants={staggerItem}
      whileHover={{ y: -6 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => onSelect?.(product)}
      className="group relative flex w-full flex-col overflow-hidden rounded-2xl border border-border bg-card p-0 text-left shadow-card transition-[border-color,box-shadow] duration-300 hover:border-primary/40 hover:shadow-gold focus-visible:ring-2 focus-visible:ring-ring"
      aria-label={`${product.name} ${product.weight} grams`}
    >
      <ProductImage src={product.image} alt={`${product.weight} gram ${product.name}`} className="aspect-square w-full" />

      <span
        className={cn(
          'absolute left-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] shadow-sm',
          isGold ? 'bg-gold-metal text-[#2a1a05]' : 'bg-silver-metal text-[#1f2329]'
        )}
      >
        {product.purity}
      </span>
      <span className="absolute right-3 top-3 flex h-8 w-8 translate-y-1 items-center justify-center rounded-full bg-black/45 text-white opacity-0 backdrop-blur transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
        <ArrowUpRight className="h-4 w-4" />
      </span>

      <div className="flex flex-1 flex-col gap-1 p-3.5 sm:p-4">
        <span className="text-xs font-medium text-muted-foreground">{product.name}</span>
        <div className="flex items-end justify-between gap-2">
          <span className="font-display text-lg font-semibold leading-none text-foreground sm:text-xl">{product.weight} g</span>
          {priceLoading ? (
            <Skeleton className="h-5 w-16 sm:w-20" />
          ) : (
            <span className={cn('text-sm font-bold tabular-nums sm:text-base', isGold ? 'text-gold-metal' : 'text-silver-metal')}>
              {price !== null ? formatPrice(price) : 'Price soon'}
            </span>
          )}
        </div>
      </div>
    </motion.button>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-card" aria-hidden>
      <Skeleton className="aspect-square w-full rounded-none" />
      <div className="flex flex-col gap-2 p-3.5 sm:p-4">
        <Skeleton className="h-3 w-16" />
        <div className="flex items-end justify-between">
          <Skeleton className="h-5 w-12" />
          <Skeleton className="h-5 w-16 sm:w-20" />
        </div>
      </div>
    </div>
  );
}

interface ProductGridProps {
  products: CatalogItem[];
  prices: { gold: number | null; silver: number | null };
  priceLoading?: boolean;
  onSelect?: (product: CatalogItem) => void;
  className?: string;
}

export function ProductGrid({ products, prices, priceLoading, onSelect, className }: ProductGridProps) {
  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-40px' }}
      className={cn('grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-6', className)}
    >
      {products.map((p) => (
        <ProductCard
          key={p.id}
          product={p}
          pricePerGram={p.type === 'GOLD' ? prices.gold : prices.silver}
          priceLoading={priceLoading}
          onSelect={onSelect}
        />
      ))}
    </motion.div>
  );
}
