// Product catalog shared by the landing page and the store (HomePage), so the
// weights/images advertised on the landing page are exactly what can be bought.

export type MetalType = 'GOLD' | 'SILVER';

export const GOLD_WEIGHTS = [1, 2, 4, 8, 10];
export const SILVER_WEIGHTS = [10, 50, 100, 250, 500];

const OPTIMIZED = '/images/optimized';

// Weight-specific coin photography (Tanishra-minted coins)
const COIN_IMAGES: Record<MetalType, Record<number, string>> = {
  GOLD: {
    1: `${OPTIMIZED}/gold-coin-1g.webp`,
    2: `${OPTIMIZED}/gold-coin-2g.webp`,
    4: `${OPTIMIZED}/gold-coin-4g.webp`,
    8: `${OPTIMIZED}/gold-coin-8g.webp`,
    10: `${OPTIMIZED}/gold-coin-10g.webp`,
  },
  SILVER: {
    10: `${OPTIMIZED}/silver-coin-10g.webp`,
  },
};

export const COLLECTION_IMAGES: Record<MetalType, string> = {
  GOLD: `${OPTIMIZED}/gold-collection.webp`,
  SILVER: `${OPTIMIZED}/silver-collection.webp`,
};

export const METAL_META: Record<MetalType, { label: string; purity: string; description: string }> = {
  GOLD: {
    label: 'Gold',
    purity: '24K · 999.9',
    description: 'Premium quality 24K gold coins and bars',
  },
  SILVER: {
    label: 'Silver',
    purity: '999 Fine',
    description: 'Pure 999 silver coins and bars',
  },
};

export const getProductImage = (type: MetalType, weight?: number) =>
  (weight !== undefined && COIN_IMAGES[type][weight]) || COLLECTION_IMAGES[type];

export interface CatalogItem {
  id: string;
  type: MetalType;
  weight: number;
  name: string;
  purity: string;
  image: string;
}

export const toCatalogItem = (type: MetalType, weight: number): CatalogItem => ({
  id: `${type.toLowerCase()}-${weight}g`,
  type,
  weight,
  name: `${METAL_META[type].label} Coin`,
  purity: METAL_META[type].purity,
  image: getProductImage(type, weight),
});

// Featured on the landing page — every item has its own weight-specific photo
export const FEATURED_PRODUCTS: CatalogItem[] = [
  toCatalogItem('GOLD', 1),
  toCatalogItem('GOLD', 2),
  toCatalogItem('SILVER', 10),
  toCatalogItem('GOLD', 4),
  toCatalogItem('GOLD', 8),
  toCatalogItem('GOLD', 10),
];
