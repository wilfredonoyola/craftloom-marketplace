'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useAuth } from '@/components/AuthProvider';

export function Navbar() {
  const { user, loading, loginDemo, logout } = useAuth();
  const [enteringDemo, setEnteringDemo] = useState(false);

  async function handleQuickDemo() {
    setEnteringDemo(true);
    try {
      await loginDemo();
    } finally {
      setEnteringDemo(false);
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-[#FAF6F0]/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#B85D3B] text-sm font-semibold text-white">
            CL
          </span>
          <div>
            <span className="block font-serif text-lg font-semibold tracking-tight text-stone-900">
              CraftLoom
            </span>
            <span className="block text-[11px] uppercase tracking-widest text-stone-500">
              Artisan Marketplace
            </span>
          </div>
        </Link>

        <nav className="flex flex-wrap items-center gap-4 text-sm font-medium text-stone-700 sm:gap-6">
          <Link href="/explore" className="transition hover:text-[#B85D3B]">
            Explore Crafts
          </Link>
          <Link href="/artisans" className="transition hover:text-[#B85D3B]">
            Artisans
          </Link>
          <Link href="/create" className="transition hover:text-[#B85D3B]">
            List a Craft
          </Link>

          {!loading && user ? (
            <div className="flex items-center gap-3">
              <span
                data-testid="nav-user-badge"
                className="rounded-full border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-800"
              >
                {user.isDemo ? 'Demo · ' : ''}
                {user.name}
              </span>
              <button
                type="button"
                data-testid="nav-logout"
                onClick={logout}
                className="rounded-full border border-stone-300 px-3 py-1.5 text-xs font-medium text-stone-600 transition hover:border-stone-500 hover:text-stone-900"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                data-testid="nav-demo-login"
                disabled={enteringDemo || loading}
                onClick={handleQuickDemo}
                className="rounded-full bg-[#B85D3B] px-4 py-2 text-xs font-medium text-white transition hover:bg-[#9D4C2E] disabled:opacity-60"
              >
                {enteringDemo ? 'Entering...' : 'Demo Mode'}
              </button>
              <Link
                href="/login"
                className="rounded-full border border-stone-300 bg-white px-4 py-2 text-xs font-medium text-stone-800 transition hover:border-stone-500"
              >
                Sign In
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
