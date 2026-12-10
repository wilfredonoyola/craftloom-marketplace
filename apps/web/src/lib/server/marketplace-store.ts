import { CraftCategory } from '@craftloom/shared';
import { hashPassword, signToken, verifyPassword } from './jwt';
import { ArtisanSummary, AuthPayload, AuthUser, ProductItem } from '../types';

interface StoredUser extends AuthUser {
  passwordHash: string;
}

interface StoredProduct extends Omit<ProductItem, 'artisan'> {
  artisanId: string;
  createdAt: number;
}

interface MarketplaceState {
  artisans: ArtisanSummary[];
  products: StoredProduct[];
  users: StoredUser[];
}

export interface ProductFilterArgs {
  category?: CraftCategory;
  search?: string;
  featuredOnly?: boolean;
  maxPrice?: number;
  artisanId?: string;
}

export interface CreateProductArgs {
  title: string;
  description: string;
  price: number;
  currency?: string;
  category: CraftCategory;
  materials?: string[];
  images?: string[];
  stock?: number;
  featured?: boolean;
  artisanId?: string;
}

const DEMO_USER_EMAIL = 'elena@hearthstone.craft';

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function createInitialState(): MarketplaceState {
  const artisans: ArtisanSummary[] = [
    {
      id: 'artisan-1',
      name: 'Elena Vance',
      slug: 'hearthstone-ceramics',
      workshopName: 'Hearthstone Ceramics',
      location: 'Portland, Oregon',
      specialty: 'Wood-fired stoneware & tableware',
      bio: 'Elena throws small-batch stoneware using wild Oregon clay and mineral ash glazes fired in a reduction kiln.',
      avatarUrl:
        'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=400&q=80',
      verified: true,
    },
    {
      id: 'artisan-2',
      name: 'Mateo Rivera',
      slug: 'sierra-loom-co',
      workshopName: 'Sierra Loom Co.',
      location: 'Santa Fe, New Mexico',
      specialty: 'Hand-loomed wool & botanical dyes',
      bio: 'Third-generation weaver crafting heirloom throws and table runners dyed with indigo, cochineal, and marigold.',
      avatarUrl:
        'https://images.unsplash.com/photo-1544967082-d9d25d867d66?auto=format&fit=crop&w=400&q=80',
      verified: true,
    },
    {
      id: 'artisan-3',
      name: 'Clara Lindqvist',
      slug: 'alder-and-grain',
      workshopName: 'Alder & Grain Studio',
      location: 'Burlington, Vermont',
      specialty: 'Hand-turned walnut & cherry woodwork',
      bio: 'Working exclusively with sustainably salvaged New England hardwoods, finished with raw beeswax and walnut oil.',
      avatarUrl:
        'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=400&q=80',
      verified: true,
    },
  ];

  const now = Date.now();
  const products: StoredProduct[] = [
    {
      id: 'prod-1',
      title: 'Speckled Stoneware Pour-Over Carafe',
      slug: 'speckled-stoneware-pour-over-carafe',
      description:
        'Hand-thrown stoneware coffee dripper and matching server finished in a satin oatmeal ash glaze. Designed for slow morning rituals.',
      price: 78,
      currency: 'USD',
      category: CraftCategory.CERAMICS,
      materials: ['Stoneware Clay', 'Mineral Ash Glaze'],
      images: [
        'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=900&q=80',
      ],
      stock: 6,
      featured: true,
      artisanId: 'artisan-1',
      createdAt: now - 6000,
    },
    {
      id: 'prod-2',
      title: 'Indigo & Natural Wool Loomed Throw',
      slug: 'indigo-natural-wool-loomed-throw',
      description:
        'Woven over four days on a traditional floor loom using unbleached highland wool and fermented botanical indigo yarn.',
      price: 165,
      currency: 'USD',
      category: CraftCategory.TEXTILES,
      materials: ['Highland Wool', 'Natural Indigo Dye'],
      images: [
        'https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a?auto=format&fit=crop&w=900&q=80',
      ],
      stock: 3,
      featured: true,
      artisanId: 'artisan-2',
      createdAt: now - 5000,
    },
    {
      id: 'prod-3',
      title: 'Hand-Turned Black Walnut Serving Bowl',
      slug: 'hand-turned-black-walnut-serving-bowl',
      description:
        'Lathe-turned from a single block of sustainably felled black walnut, showcasing rich natural heartwood grain and a food-safe beeswax finish.',
      price: 112,
      currency: 'USD',
      category: CraftCategory.WOODWORK,
      materials: ['Black Walnut', 'Organic Beeswax'],
      images: [
        'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=900&q=80',
      ],
      stock: 4,
      featured: true,
      artisanId: 'artisan-3',
      createdAt: now - 4000,
    },
    {
      id: 'prod-4',
      title: 'Terracotta Bud Vase Trio',
      slug: 'terracotta-bud-vase-trio',
      description:
        'Set of three wheel-thrown minimalist bud vases with raw unglazed bases and warm matte interiors for dried botanicals.',
      price: 54,
      currency: 'USD',
      category: CraftCategory.HOME_DECOR,
      materials: ['Red Terracotta', 'Matte Slip'],
      images: [
        'https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?auto=format&fit=crop&w=900&q=80',
      ],
      stock: 9,
      featured: false,
      artisanId: 'artisan-1',
      createdAt: now - 3000,
    },
    {
      id: 'prod-5',
      title: 'Hand-Carved Cherry Espresso Spoons',
      slug: 'hand-carved-cherry-espresso-spoons',
      description:
        'Pair of delicate whittled coffee spoons carved with traditional gouges and burnished smooth by hand.',
      price: 36,
      currency: 'USD',
      category: CraftCategory.WOODWORK,
      materials: ['American Cherry', 'Walnut Oil'],
      images: [
        'https://images.unsplash.com/photo-1590422749897-47036da0b0ff?auto=format&fit=crop&w=900&q=80',
      ],
      stock: 12,
      featured: false,
      artisanId: 'artisan-3',
      createdAt: now - 2000,
    },
    {
      id: 'prod-6',
      title: 'Ochre Botanical Table Runner',
      slug: 'ochre-botanical-table-runner',
      description:
        'Textured cotton-linen table runner dyed with marigold petals and finished with hand-knotted fringe.',
      price: 88,
      currency: 'USD',
      category: CraftCategory.TEXTILES,
      materials: ['Organic Cotton', 'Belgian Linen', 'Marigold Dye'],
      images: [
        'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=900&q=80',
      ],
      stock: 5,
      featured: false,
      artisanId: 'artisan-2',
      createdAt: now - 1000,
    },
  ];

  const users: StoredUser[] = [
    {
      id: 'user-demo-1',
      name: 'Elena Vance (Demo)',
      email: DEMO_USER_EMAIL,
      passwordHash: hashPassword('demo1234'),
      role: 'ARTISAN',
      artisanId: 'artisan-1',
      isDemo: true,
    },
  ];

  return { artisans, products, users };
}

declare global {
  var __craftloomStore: MarketplaceState | undefined;
}

function getStore(): MarketplaceState {
  if (!globalThis.__craftloomStore) {
    globalThis.__craftloomStore = createInitialState();
  }
  return globalThis.__craftloomStore;
}

function toPublicUser(user: StoredUser): AuthUser {
  const { passwordHash: _ignored, ...publicUser } = user;
  return publicUser;
}

function buildAuthPayload(user: StoredUser): AuthPayload {
  const accessToken = signToken({
    sub: user.id,
    email: user.email,
    role: user.role,
    artisanId: user.artisanId ?? undefined,
    isDemo: user.isDemo,
  });
  return { accessToken, user: toPublicUser(user) };
}

function hydrateProduct(product: StoredProduct): ProductItem {
  const store = getStore();
  const artisan = store.artisans.find((a) => a.id === product.artisanId) ?? null;
  return {
    ...product,
    artisan,
  };
}

export function listArtisans(): ArtisanSummary[] {
  return [...getStore().artisans];
}

export function findArtisanBySlug(slug: string): ArtisanSummary {
  const found = getStore().artisans.find((a) => a.slug === slug);
  if (!found) {
    throw new Error(`Artisan "${slug}" not found`);
  }
  return found;
}

export function listProducts(filter?: ProductFilterArgs): ProductItem[] {
  const store = getStore();
  const term = filter?.search?.trim().toLowerCase();

  return store.products
    .filter((item) => {
      if (filter?.category && item.category !== filter.category) return false;
      if (filter?.featuredOnly && !item.featured) return false;
      if (filter?.maxPrice !== undefined && item.price > filter.maxPrice) return false;
      if (filter?.artisanId && item.artisanId !== filter.artisanId) return false;
      if (term) {
        const hay = `${item.title} ${item.description} ${item.materials.join(' ')}`.toLowerCase();
        if (!hay.includes(term)) return false;
      }
      return true;
    })
    .sort((a, b) => Number(b.featured) - Number(a.featured) || b.createdAt - a.createdAt)
    .map(hydrateProduct);
}

export function findProductBySlug(slug: string): ProductItem {
  const found = getStore().products.find((p) => p.slug === slug);
  if (!found) {
    throw new Error(`Product "${slug}" not found`);
  }
  return hydrateProduct(found);
}

export function createProductListing(
  input: CreateProductArgs,
  fallbackArtisanId?: string,
): ProductItem {
  const store = getStore();
  const artisanId = input.artisanId || fallbackArtisanId || store.artisans[0]?.id;
  if (!artisanId || !store.artisans.some((a) => a.id === artisanId)) {
    throw new Error('A valid artisan workshop is required');
  }

  const baseSlug = slugify(input.title);
  const exists = store.products.some((p) => p.slug === baseSlug);
  const slug = exists ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

  const created: StoredProduct = {
    id: `prod-${Date.now()}`,
    title: input.title.trim(),
    slug,
    description: input.description.trim(),
    price: Number(input.price),
    currency: input.currency ?? 'USD',
    category: input.category,
    materials: input.materials ?? [],
    images: input.images ?? [],
    stock: input.stock ?? 1,
    featured: input.featured ?? false,
    artisanId,
    createdAt: Date.now(),
  };

  store.products.unshift(created);
  return hydrateProduct(created);
}

export function loginWithCredentials(email: string, password: string): AuthPayload {
  const normalized = email.toLowerCase().trim();
  const user = getStore().users.find((u) => u.email === normalized);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    throw new Error('Invalid email or password');
  }
  return buildAuthPayload(user);
}

export function registerAccount(name: string, email: string, password: string): AuthPayload {
  const store = getStore();
  const normalized = email.toLowerCase().trim();
  if (store.users.some((u) => u.email === normalized)) {
    throw new Error(`Account with email "${normalized}" already exists`);
  }

  const created: StoredUser = {
    id: `user-${Date.now()}`,
    name: name.trim(),
    email: normalized,
    passwordHash: hashPassword(password),
    role: 'BUYER',
    artisanId: null,
    isDemo: false,
  };
  store.users.push(created);
  return buildAuthPayload(created);
}

export function loginDemoAccount(): AuthPayload {
  const demoUser = getStore().users.find((u) => u.email === DEMO_USER_EMAIL);
  if (!demoUser) {
    throw new Error('Demo user not available');
  }
  return buildAuthPayload(demoUser);
}

export function findUserById(id: string): AuthUser {
  const user = getStore().users.find((u) => u.id === id);
  if (!user) {
    throw new Error('User not found');
  }
  return toPublicUser(user);
}
