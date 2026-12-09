export enum CraftCategory {
  CERAMICS = 'CERAMICS',
  TEXTILES = 'TEXTILES',
  WOODWORK = 'WOODWORK',
  JEWELRY = 'JEWELRY',
  LEATHERCRAFT = 'LEATHERCRAFT',
  GLASSWARE = 'GLASSWARE',
  HOME_DECOR = 'HOME_DECOR',
}

export interface CategoryMeta {
  id: CraftCategory;
  label: string;
  description: string;
}

export const CRAFT_CATEGORIES: CategoryMeta[] = [
  {
    id: CraftCategory.CERAMICS,
    label: 'Ceramics & Pottery',
    description: 'Wheel-thrown stoneware, porcelain vessels, and hand-glazed tableware.',
  },
  {
    id: CraftCategory.TEXTILES,
    label: 'Woven Textiles',
    description: 'Hand-loomed throws, natural-dyed linens, and artisanal tapestries.',
  },
  {
    id: CraftCategory.WOODWORK,
    label: 'Woodwork & Carving',
    description: 'Turned bowls, carved serving boards, and small-batch joinery.',
  },
  {
    id: CraftCategory.JEWELRY,
    label: 'Handmade Jewelry',
    description: 'Forged silver rings, brass earrings, and natural gemstone pieces.',
  },
  {
    id: CraftCategory.LEATHERCRAFT,
    label: 'Leathercraft',
    description: 'Vegetable-tanned satchels, stitched journals, and everyday carry.',
  },
  {
    id: CraftCategory.GLASSWARE,
    label: 'Blown Glass',
    description: 'Mouth-blown carafes, tumblers, and luminous studio accents.',
  },
  {
    id: CraftCategory.HOME_DECOR,
    label: 'Home Decor',
    description: 'Beeswax candles, woven baskets, and sculptural studio objects.',
  },
];

export const CURRENCIES = ['USD', 'EUR', 'GBP'] as const;
export type Currency = (typeof CURRENCIES)[number];
