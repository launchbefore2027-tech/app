import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import ResponsiveLayout from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { BadgeCheck, Loader2, ShoppingCart, Truck, Eye } from "lucide-react";
import { useStoreState, useStoreActions } from "easy-peasy";
import { useToast } from "@/hooks/use-toast";
import { useMetalPrices } from "@/hooks/useAppMetadata";
import { ErrorState } from "@/components/common/StateViews";
import { PriceDisplay } from "@/components/common/PriceDisplay";
import { ProductImage } from "@/components/products/ProductCard";
import { TournamentBanner } from "@/components/tournament/TournamentCTA";
import { GOLD_WEIGHTS, METAL_META, SILVER_WEIGHTS, getProductImage, type MetalType } from "@/lib/catalog";
import { formatPrice } from "@/utils/GeneralUtils";
import { cn } from "@/lib/utils";

interface WeightVariant {
  weight: number;
  price: number;
  available: boolean;
}

interface Product {
  id: string;
  name: string;
  type: MetalType;
  description: string;
  pricePerGram: number;
  variants: WeightVariant[];
}

const buildProduct = (id: string, type: MetalType, pricePerGram: number, weights: number[]): Product => ({
  id,
  name: METAL_META[type].label,
  type,
  description: METAL_META[type].description,
  pricePerGram,
  variants: weights.map((weight) => ({ weight, price: pricePerGram * weight, available: true })),
});

interface ProductCardProps {
  product: Product;
  onAddToCart: (productId: string, weight: number, quantity: number) => Promise<void>;
}

function ProductCard({ product, onAddToCart }: ProductCardProps) {
  const [selectedWeight, setSelectedWeight] = useState<number>(product.variants[0]?.weight || 1);
  const [quantity, setQuantity] = useState<number>(1);
  const [adding, setAdding] = useState(false);
  const isGold = product.type === 'GOLD';

  const selectedVariant = product.variants.find(v => v.weight === selectedWeight);
  // Calculate total price using current product price per gram for real-time updates
  const totalPrice = selectedVariant ? selectedVariant.price * quantity : 0;

  const handleAddToCart = async () => {
    if (!selectedVariant?.available || adding) return;
    setAdding(true);
    try {
      await onAddToCart(product.id, selectedWeight, quantity);
    } finally {
      setAdding(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="group flex flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-card"
    >
      {/* Image follows the selected weight where a weight-specific photo exists */}
      <div className="relative aspect-[16/10] overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={getProductImage(product.type, selectedWeight)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0"
          >
            <ProductImage src={getProductImage(product.type, selectedWeight)} alt={`${selectedWeight}g ${product.name}`} className="h-full w-full" />
          </motion.div>
        </AnimatePresence>
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/60 to-transparent" />
        <span className={cn(
          'absolute left-4 top-4 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] shadow',
          isGold ? 'bg-gold-metal text-[#2a1a05]' : 'bg-silver-metal text-[#1f2329]'
        )}>
          {METAL_META[product.type].purity}
        </span>
        <div className="absolute bottom-4 left-4 text-white">
          <h2 className="font-display text-2xl font-semibold">{product.name}</h2>
          <p className="text-xs text-white/75">{product.description}</p>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-5 p-5 sm:p-6">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Weight</label>
            <Select value={selectedWeight.toString()} onValueChange={(value) => setSelectedWeight(Number(value))}>
              <SelectTrigger className="h-11 rounded-xl bg-background">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {product.variants.map((variant) => (
                  <SelectItem key={variant.weight} value={variant.weight.toString()} disabled={!variant.available}>
                    {variant.weight}g · {formatPrice(variant.price)}
                    {!variant.available && " (Out of Stock)"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Quantity</label>
            <Select value={quantity.toString()} onValueChange={(value) => setQuantity(Number(value))}>
              <SelectTrigger className="h-11 rounded-xl bg-background">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[1, 2, 3, 4, 5, 10].map((qty) => (
                  <SelectItem key={qty} value={qty.toString()}>
                    {qty} {qty === 1 ? 'piece' : 'pieces'}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2 rounded-2xl bg-secondary/60 p-4 text-sm">
          <div className="flex justify-between text-muted-foreground">
            <span>Price per gram</span>
            <span className="font-semibold tabular-nums text-foreground">{formatPrice(product.pricePerGram)}</span>
          </div>
          <div className="flex justify-between text-muted-foreground">
            <span>Selection</span>
            <span className="tabular-nums text-foreground">{selectedWeight}g × {quantity}</span>
          </div>
          <div className="flex items-baseline justify-between border-t border-border pt-2">
            <span className="font-semibold text-foreground">Total</span>
            <span className={cn('font-display text-2xl font-semibold tabular-nums', isGold ? 'text-gold-metal' : 'text-silver-metal')}>
              {formatPrice(totalPrice)}
            </span>
          </div>
        </div>

        <Button
          className="mt-auto h-12 w-full rounded-xl text-base font-semibold"
          onClick={handleAddToCart}
          disabled={!selectedVariant?.available || adding}
        >
          {adding ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShoppingCart className="h-4 w-4" strokeWidth={1.75} />}
          {adding ? 'Adding…' : 'Add to cart'}
        </Button>
      </div>
    </motion.div>
  );
}

function StoreProductSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-card" aria-hidden>
      <Skeleton className="aspect-[16/10] w-full rounded-none" />
      <div className="space-y-5 p-5 sm:p-6">
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5"><Skeleton className="h-3 w-14" /><Skeleton className="h-11 w-full rounded-xl" /></div>
          <div className="space-y-1.5"><Skeleton className="h-3 w-16" /><Skeleton className="h-11 w-full rounded-xl" /></div>
        </div>
        <Skeleton className="h-[108px] w-full rounded-2xl" />
        <Skeleton className="h-12 w-full rounded-xl" />
      </div>
    </div>
  );
}

const ASSURANCES = [
  { icon: BadgeCheck, title: 'Certified purity', text: '24K 999.9 gold · 999 fine silver' },
  { icon: Truck, title: 'Insured delivery', text: 'Tamper-evident, fully insured shipping' },
  { icon: Eye, title: 'Transparent pricing', text: 'Current per-gram rate, no hidden mark-ups' },
];

export function HomePage() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const userInfo = useStoreState((state: any) => state.userInfo);

  const userId = useMemo(() => {
    if (!userInfo) {
      return null;
    }
    return userInfo._id;
  }, [userInfo])

  // Current per-gram prices; null until loaded (never a made-up fallback)
  const { gold, silver, isLoading, isError, retry } = useMetalPrices();

  // Store actions - use async thunk for backend sync
  const addToCartAsync = useStoreActions((actions: any) => actions.addToCartAsync);

  const products = useMemo(() => {
    const list: Product[] = [];
    if (gold !== null) list.push(buildProduct('1', 'GOLD', gold, GOLD_WEIGHTS));
    if (silver !== null) list.push(buildProduct('2', 'SILVER', silver, SILVER_WEIGHTS));
    return list;
  }, [gold, silver]);

  const handleAddToCart = async (productId: string, weight: number, quantity: number) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    if (!userId) {
      toast({
        title: "Login Required",
        description: "Please login to purchase items or add to your cart.",
        variant: "destructive",
      });
      navigate('/login', { state: { from: '/home', reason: 'login_required' } });
      return;
    }

    try {
      await addToCartAsync({
        userId: userId,
        cartItem: {
          productType: product.type,
          weight,
          quantity,
          pricePerGram: product.pricePerGram
        }
      });

      toast({
        title: "Added to Cart",
        description: `${quantity} × ${weight}g ${product.name} added to cart!`,
      });

    } catch (error) {
      console.error('Error adding to cart:', error);
      toast({
        title: "Error",
        description: "Failed to add item to cart. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <ResponsiveLayout contentHeight='max-h-[calc(100dvh-150px)]'>
      <div className="mx-auto w-full max-w-6xl space-y-8">
        {/* Header Section */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-primary">Tanishra store</p>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-foreground md:text-4xl">Gold &amp; Silver</h1>
            <p className="mt-2 text-sm text-muted-foreground md:text-base">Invest in premium gold and silver with guaranteed purity.</p>
          </div>
          <div className="flex flex-col gap-1.5 md:items-end">
            <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">Current rates</span>
            <PriceDisplay />
          </div>
        </div>

        {/* Products Grid */}
        {isError && products.length === 0 ? (
          <div className="rounded-3xl border border-border bg-card">
            <ErrorState
              title="Prices are unavailable right now"
              description="We can't show products without a confirmed rate. Please try again in a moment."
              onRetry={retry}
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {isLoading
              ? [0, 1].map((i) => <StoreProductSkeleton key={i} />)
              : products.map((product) => (
                <ProductCard key={product.id} product={product} onAddToCart={handleAddToCart} />
              ))}
          </div>
        )}

        {/* Assurances */}
        <div className="grid gap-3 sm:grid-cols-3">
          {ASSURANCES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
                <Icon className="h-5 w-5" strokeWidth={1.75} />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-foreground">{title}</h3>
                <p className="text-xs text-muted-foreground">{text}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Cross-promote tournaments */}
        <TournamentBanner
          title={<>Prefer to win it? <span className="text-gold-bright">Try Lucky Scratch.</span></>}
          description="Join a live tournament and scratch for gold and silver that lands straight in your wallet."
          ctaLabel="Go to tournaments"
        />
      </div>
    </ResponsiveLayout>
  );
}
