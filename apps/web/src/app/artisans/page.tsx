'use client';

import { useQuery } from '@apollo/client';
import { GET_ARTISANS } from '@/lib/graphql/queries';
import { ArtisanSummary } from '@/lib/types';

export default function ArtisansPage() {
  const { data, loading, error } = useQuery<{ artisans: ArtisanSummary[] }>(GET_ARTISANS);
  const artisans = data?.artisans ?? [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="border-b border-stone-200 pb-8">
        <h1 className="font-serif text-3xl font-semibold text-stone-900">
          Independent Artisans &amp; Studios
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-stone-600">
          Every workshop on CraftLoom is vetted for original craft, small-batch
          production, and transparent sourcing.
        </p>
      </div>

      {loading && (
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-72 animate-pulse rounded-2xl border border-stone-200 bg-stone-100"
            />
          ))}
        </div>
      )}

      {error && (
        <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
          Unable to load artisans (`{error.message}`).
        </div>
      )}

      {!loading && !error && (
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {artisans.map((artisan) => (
            <article
              key={artisan.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-stone-200/80 bg-white p-6"
            >
              <div className="flex items-center gap-4">
                <img
                  src={
                    artisan.avatarUrl ||
                    'https://images.unsplash.com/photo-1544967082-d9d25d867d66?auto=format&fit=crop&w=300&q=80'
                  }
                  alt={artisan.name}
                  className="h-14 w-14 rounded-full object-cover"
                />
                <div>
                  <h2 className="font-serif text-lg font-semibold text-stone-900">
                    {artisan.workshopName}
                  </h2>
                  <p className="text-xs text-stone-500">
                    {artisan.name} · {artisan.location}
                  </p>
                </div>
              </div>

              {artisan.specialty && (
                <p className="mt-4 text-xs font-medium uppercase tracking-wide text-[#B85D3B]">
                  {artisan.specialty}
                </p>
              )}

              {artisan.bio && (
                <p className="mt-2 text-sm leading-relaxed text-stone-600">
                  {artisan.bio}
                </p>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
