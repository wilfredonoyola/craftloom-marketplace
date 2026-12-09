'use client';

import { useQuery } from '@apollo/client';
import { CRAFT_CATEGORIES } from '@craftloom/shared';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { GET_PRODUCT_BY_SLUG } from '@/lib/graphql/queries';
import { ProductItem } from '@/lib/types';

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;

  const { data, loading, error } = useQuery<{ product: ProductItem }>(
    GET_PRODUCT_BY_SLUG,
    {
      variables: { slug },
      skip: !slug,
    },
  );

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
        <div className="h-96 animate-pulse rounded-3xl bg-stone-100" />
      </div>
    );
  }

  if (error || !data?.product) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6">
        <h1 className="font-serif text-2xl font-semibold text-stone-900">
          Piece not found
        </h1>
        <p className="mt-2 text-sm text-stone-500">
          This handcrafted item may have sold out or moved to another collection.
        </p>
        <Link
          href="/explore"
          className="mt-6 inline-block rounded-full bg-stone-900 px-6 py-2.5 text-sm font-medium text-white"
        >
          Back to Marketplace
        </Link>
      </div>
    );
  }

  const product = data.product;
  const categoryLabel =
    CRAFT_CATEGORIES.find((c) => c.id === product.category)?.label ?? product.category;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <Link
        href="/explore"
        className="text-xs font-medium text-stone-500 hover:text-stone-900"
      >
        ← Back to all crafts
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-3xl border border-stone-200 bg-white">
            <img
              src={
                product.images[0] ||
                'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=900&q=80'
              }
              alt={product.title}
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
        </div>

        <div className="flex flex-col justify-between lg:col-span-5">
          <div>
            <span className="inline-block rounded-full bg-[#B85D3B]/10 px-3 py-1 text-xs font-medium text-[#B85D3B]">
              {categoryLabel}
            </span>
            <h1 className="mt-3 font-serif text-3xl font-semibold text-stone-900">
              {product.title}
            </h1>
            <p className="mt-3 text-2xl font-semibold text-stone-900">
              ${product.price.toFixed(2)}{' '}
              <span className="text-sm font-normal text-stone-500">
                {product.currency}
              </span>
            </p>
            <p className="mt-5 text-sm leading-relaxed text-stone-600">
              {product.description}
            </p>

            {product.materials.length > 0 && (
              <div className="mt-6">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                  Materials
                </h2>
                <div className="mt-2 flex flex-wrap gap-2">
                  {product.materials.map((material) => (
                    <span
                      key={material}
                      className="rounded-full border border-stone-200 bg-white px-3 py-1 text-xs text-stone-700"
                    >
                      {material}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {product.artisan && (
              <div className="mt-8 rounded-2xl border border-stone-200 bg-white p-4">
                <p className="text-xs uppercase tracking-wider text-stone-400">
                  Crafted By
                </p>
                <p className="mt-1 font-serif text-base font-semibold text-stone-900">
                  {product.artisan.workshopName}
                </p>
                <p className="text-xs text-stone-500">
                  {product.artisan.name} · {product.artisan.location}
                </p>
              </div>
            )}
          </div>

          <div className="mt-8">
            <button
              type="button"
              className="w-full rounded-full bg-stone-900 px-6 py-3.5 text-sm font-medium text-white transition hover:bg-[#B85D3B]"
            >
              Add to Bag · {product.stock > 0 ? `${product.stock} available` : 'Made to Order'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
