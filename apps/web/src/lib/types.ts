export interface ArtisanSummary {
  id: string;
  name: string;
  slug: string;
  workshopName: string;
  location: string;
  specialty?: string;
  bio?: string;
  avatarUrl?: string | null;
  verified: boolean;
}

export interface ProductItem {
  id: string;
  title: string;
  slug: string;
  description: string;
  price: number;
  currency: string;
  category: string;
  materials: string[];
  images: string[];
  stock: number;
  featured: boolean;
  artisan?: ArtisanSummary | null;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'BUYER' | 'ARTISAN';
  artisanId?: string | null;
  isDemo: boolean;
}

export interface AuthPayload {
  accessToken: string;
  user: AuthUser;
}
