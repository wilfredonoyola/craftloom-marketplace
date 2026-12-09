'use client';

import { useQuery } from '@apollo/client';
import { CraftCategory } from '@craftloom/shared';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { CategoryPills } from '@/components/CategoryPills';
import { ProductCard } from '@/components/ProductCard';
import { GET_PRODUCTS } from '@/lib/graphql/queries';
import { ProductItem } from '@/lib/types';

function ExploreCatalog() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get('category') as CraftCategory | null;

  const [selectedCategory, setSelectedCategory] = useState<CraftCategory | null>(
    initialCategory,
  );
  const [search, setSearch] = useState('');

  useEffect(() => {
    const param = searchParams.get('category') as CraftCategory | null;
    if (param) {
      setSelectedCategory(param);
    }
  }, [searchParams]);

  const { data, loading, error } = useQuery<{ products: ProductItem[] }>(GET_PRODUCTS, {
    variables: {
      filter: {
        ...(selectedCategory ? { category: selectedCategory } : {}),
        ...(search.trim() ? { search: search.trim() } : {}),
      },
    },
  });

  const products = data?.products ?? [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="flex flex-col gap-6 border-b border-stone-200 pb-8 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-stone-900">
            Explore Handcrafted Goods
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            Filter by craft discipline or search by material, title, or story.
          </p>
        </div>

        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search walnut, linen, ceramic..."
          className="w-full rounded-full border border-stone-300 bg-white px-4 py-2.5 text-sm text-stone-800 outline-none focus:border-[#B85D3B] md:w-72"
        />
      </div>

      <div className="mt-6">
        <CategoryPills selected={selectedCategory} onSelect={setSelectedCategory} />
      </div>

      {loading && (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-80 animate-pulse rounded-2xl border border-stone-200 bg-stone-100"
            />
          ))}
        </div>
      )}

      {error && (
        <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
          Failed to connect to the CraftLoom GraphQL API (`{error.message}`).
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <div className="mt-12 rounded-2xl border border-stone-200 bg-white p-10 text-center">
          <p className="font-serif text-lg text-stone-800">
            No handcrafted pieces matched your filter.
          </p>
          <p className="mt-1 text-sm text-stone-500">
            Try clearing your search or selecting another craft category.
          </p>
        </div>
      )}

      {!loading && !error && products.length > 0 && (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ExplorePage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-12 text-sm text-stone-500">Loading catalog...</div>}>
      <ExploreCatalog />
    </Suspense>
  );
}
