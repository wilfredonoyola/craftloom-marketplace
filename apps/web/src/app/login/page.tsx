'use client';

import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import { useAuth } from '@/components/AuthProvider';

export default function LoginPage() {
  const router = useRouter();
  const { user, login, register, loginDemo } = useAuth();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleDemoLogin() {
    setError(null);
    setSubmitting(true);
    try {
      await loginDemo();
      router.push('/create');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register(name, email, password);
      }
      router.push('/create');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-14 sm:px-6">
      <div className="rounded-3xl border border-[#B85D3B]/30 bg-gradient-to-br from-[#F4ECE0] to-white p-6 shadow-sm">
        <span className="inline-block rounded-full bg-[#B85D3B]/10 px-3 py-1 text-xs font-medium text-[#B85D3B]">
          Instant Access
        </span>
        <h1 className="mt-3 font-serif text-2xl font-semibold text-stone-900">
          {user ? `Signed in as ${user.name}` : 'Sign in to CraftLoom'}
        </h1>
        <p className="mt-1 text-sm text-stone-600">
          Jump straight into the marketplace as a verified demo artisan workshop with
          one click—no password needed.
        </p>

        <button
          type="button"
          data-testid="demo-login-btn"
          disabled={submitting}
          onClick={handleDemoLogin}
          className="mt-5 w-full rounded-full bg-[#B85D3B] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#9D4C2E] disabled:opacity-60"
        >
          {submitting ? 'Signing in...' : 'Enter Demo Mode (Elena Vance · Hearthstone Ceramics)'}
        </button>
      </div>

      <div className="mt-8 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
        <div className="flex gap-2 border-b border-stone-200 pb-4">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`rounded-full px-4 py-1.5 text-xs font-medium ${
              mode === 'login'
                ? 'bg-stone-900 text-white'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`rounded-full px-4 py-1.5 text-xs font-medium ${
              mode === 'register'
                ? 'bg-stone-900 text-white'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {mode === 'register' && (
            <div>
              <label className="block text-xs font-medium text-stone-700">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Clara Lindqvist"
                className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#B85D3B]"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-stone-700">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="elena@hearthstone.craft"
              className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#B85D3B]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-stone-700">
              Password
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#B85D3B]"
            />
          </div>

          {error && (
            <p className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-stone-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-stone-800 disabled:opacity-60"
          >
            {mode === 'login' ? 'Sign In with Email' : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  );
}
