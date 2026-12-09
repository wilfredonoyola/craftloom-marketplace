'use client';

import { useQuery } from '@apollo/client';
import { CRAFT_CATEGORIES } from '@craftloom/shared';
import Link from 'next/link';
import { ProductCard } from '@/components/ProductCard';
import { GET_PRODUCTS } from '@/lib/graphql/queries';
import { ProductItem } from '@/lib/types';

export default function HomePage() {
  const { data, loading, error } = useQuery<{ products: ProductItem[] }>(GET_PRODUCTS, {
    variables: { filter: { featuredOnly: true } },
  });

  const featuredProducts = data?.products ?? [];

  return (
    <div>
      {/* Hero Section */}
      <section className="border-b border-stone-200/70 bg-gradient-to-b from-[#F4ECE0] to-[#FAF6F0]">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-24">
          <div className="lg:col-span-7">
            <span className="inline-block rounded-full border border-[#B85D3B]/30 bg-[#B85D3B]/10 px-3.5 py-1 text-xs font-medium uppercase tracking-wider text-[#B85D3B]">
              Small-Batch &amp; Handmade
            </span>
            <h1 className="mt-4 font-serif text-4xl font-semibold leading-tight tracking-tight text-stone-900 sm:text-5xl">
              Objects shaped by hand, made to outlast trends.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-stone-600">
              CraftLoom connects you directly with independent ceramicists, weavers, and
              woodworkers. Every piece is crafted in small studio runs using honest,
              natural materials.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/explore"
                className="rounded-full bg-[#B85D3B] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#9D4C2E]"
              >
                Explore the Collection
              </Link>
              <Link
                href="/artisans"
                className="rounded-full border border-stone-300 bg-white px-6 py-3 text-sm font-medium text-stone-800 transition hover:border-stone-500"
              >
                Meet the Artisans
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-stone-200 bg-white p-2 shadow-sm">
              <img
                src="https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1000&q=80"
                alt="Artisan shaping stoneware pottery on a wheel"
                className="aspect-[4/3] w-full rounded-2xl object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-stone-900">
              Browse by Craft
            </h2>
            <p className="mt-1 text-sm text-stone-500">
              Explore traditional mediums reimagined by modern studio makers.
            </p>
          </div>
          <Link
            href="/explore"
            className="text-sm font-medium text-[#B85D3B] hover:underline"
          >
            View all →
          </Link>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CRAFT_CATEGORIES.slice(0, 4).map((category) => (
            <Link
              key={category.id}
              href={`/explore?category=${category.id}`}
              className="rounded-2xl border border-stone-200/80 bg-white p-5 transition hover:border-[#B85D3B]/60 hover:shadow-sm"
            >
              <h3 className="font-serif text-base font-semibold text-stone-900">
                {category.label}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-stone-500">
                {category.description}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Creations */}
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-stone-900">
              Featured Studio Pieces
            </h2>
            <p className="mt-1 text-sm text-stone-500">
              Hand-picked creations ready to ship from our makers&apos; studios.
            </p>
          </div>
        </div>

        {loading && (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-80 animate-pulse rounded-2xl border border-stone-200 bg-stone-100"
              />
            ))}
          </div>
        )}

        {error && (
          <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
            Unable to load featured pieces from the GraphQL API right now. Make sure the
            NestJS API and MongoDB are running (`npm run db:up && npm run dev`).
          </div>
        )}

        {!loading && !error && featuredProducts.length > 0 && (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
