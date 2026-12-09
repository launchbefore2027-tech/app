import { motion } from 'framer-motion';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { Container, Section } from '@/components/common/Container';
import { SectionHeader } from '@/components/common/SectionHeader';
import { staggerContainer, staggerItem } from '@/components/common/Reveal';
import { ProductGrid, ProductImage } from '@/components/products/ProductCard';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { useMetalPrices } from '@/hooks/useAppMetadata';
import { STORE_PATH, useAuthAwareNavigate } from '@/hooks/useAuth';
import { COLLECTION_IMAGES, FEATURED_PRODUCTS, GOLD_WEIGHTS, METAL_META, SILVER_WEIGHTS, type MetalType } from '@/lib/catalog';
import { formatPrice } from '@/utils/GeneralUtils';
import { PriceDisplay } from '@/components/common/PriceDisplay';

/** Auth-aware "shop" navigation: store for members, login (returning to store) for guests. */
function useShopNavigation() {
  const go = useAuthAwareNavigate();
  return () => go(STORE_PATH);
}

export function FeaturedProducts() {
  const { gold, silver, isLoading } = useMetalPrices();
  const goToStore = useShopNavigation();

  return (
    <Section id="products" className="bg-secondary/40">
      <Container>
        <SectionHeader
          align="left"
          eyebrow="Featured"
          title={
            <>
              Minted coins, <span className="text-gold-metal">priced live by weight</span>
            </>
          }
          description="Every Tanishra coin is struck in certified 24K gold or 999 fine silver. Prices update with the current per-gram rate."
          action={
            <Button variant="outline" onClick={goToStore} className="group h-11 rounded-full px-5">
              View all products
              <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Button>
          }
        />

        <ProductGrid products={FEATURED_PRODUCTS} prices={{ gold, silver }} priceLoading={isLoading} onSelect={goToStore} />

        <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-border bg-card/70 p-4 sm:flex-row sm:px-6">
          <p className="text-sm text-muted-foreground">Prices shown use the current per-gram rate and may change.</p>
          <PriceDisplay />
        </div>
      </Container>
    </Section>
  );
}

const COLLECTIONS: { type: MetalType; title: string; range: string; weights: number[] }[] = [
  { type: 'GOLD', title: '24K Gold Coins', range: `${GOLD_WEIGHTS[0]}g – ${GOLD_WEIGHTS[GOLD_WEIGHTS.length - 1]}g`, weights: GOLD_WEIGHTS },
  { type: 'SILVER', title: '999 Silver Coins & Bars', range: `${SILVER_WEIGHTS[0]}g – ${SILVER_WEIGHTS[SILVER_WEIGHTS.length - 1]}g`, weights: SILVER_WEIGHTS },
];

export function ProductShowcase() {
  const { gold, silver, isLoading } = useMetalPrices();
  const goToStore = useShopNavigation();

  return (
    <Section>
      <Container>
        <SectionHeader
          eyebrow="The collection"
          title="Build your precious-metal holding"
          description="Buy outright from the store, or win your way there through Lucky Scratch tournaments."
        />
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-60px' }}
          className="grid gap-5 md:grid-cols-2 lg:gap-8"
        >
          {COLLECTIONS.map((c) => {
            const perGram = c.type === 'GOLD' ? gold : silver;
            const fromPrice = perGram !== null ? perGram * c.weights[0] : null;
            return (
              <motion.button
                key={c.type}
                type="button"
                variants={staggerItem}
                onClick={goToStore}
                whileHover={{ y: -6 }}
                className="group relative flex aspect-[4/3] w-full flex-col justify-end overflow-hidden rounded-[28px] border border-border p-0 text-left shadow-card sm:aspect-[16/10]"
              >
                <ProductImage src={COLLECTION_IMAGES[c.type]} alt={`${METAL_META[c.type].label} collection`} className="absolute inset-0 h-full w-full" />
                <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
                <div className="relative z-10 flex items-end justify-between gap-4 p-6 sm:p-8">
                  <div>
                    <span
                      className={
                        'inline-block rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] ' +
                        (c.type === 'GOLD' ? 'bg-gold-metal text-[#2a1a05]' : 'bg-silver-metal text-[#1f2329]')
                      }
                    >
                      {METAL_META[c.type].purity}
                    </span>
                    <h3 className="mt-3 font-display text-2xl font-semibold text-white sm:text-3xl">{c.title}</h3>
                    <div className="mt-1 text-sm text-white/70">
                      {c.range} ·{' '}
                      {isLoading ? (
                        <Skeleton className="inline-block h-3.5 w-20 translate-y-0.5 bg-white/15 align-baseline" />
                      ) : fromPrice !== null ? (
                        <>from {formatPrice(fromPrice)}</>
                      ) : (
                        'live pricing'
                      )}
                    </div>
                  </div>
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition-colors group-hover:bg-white group-hover:text-black">
                    <ArrowRight className="h-5 w-5" />
                  </span>
                </div>
              </motion.button>
            );
          })}
        </motion.div>
      </Container>
    </Section>
  );
}
