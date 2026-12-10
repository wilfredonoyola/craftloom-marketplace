'use client';

import { useMutation, useQuery } from '@apollo/client';
import { CRAFT_CATEGORIES, CraftCategory } from '@craftloom/shared';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ChangeEvent, FormEvent, useState } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { CREATE_PRODUCT, GET_ARTISANS, GET_PRODUCTS } from '@/lib/graphql/queries';
import { ArtisanSummary, ProductItem } from '@/lib/types';

const DEFAULT_CRAFT_IMAGE =
  'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=900&q=80';

export default function CreateCraftPage() {
  const router = useRouter();
  const { user, loading: authLoading, loginDemo } = useAuth();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('65');
  const [category, setCategory] = useState<CraftCategory>(CraftCategory.CERAMICS);
  const [materials, setMaterials] = useState('Stoneware Clay, Ash Glaze');
  const [imageUrl, setImageUrl] = useState(DEFAULT_CRAFT_IMAGE);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadedFilename, setUploadedFilename] = useState<string | null>(null);
  const [stock, setStock] = useState('4');
  const [featured, setFeatured] = useState(true);
  const [selectedArtisanId, setSelectedArtisanId] = useState('');
  const [error, setError] = useState<string | null>(null);

  const { data: artisansData } = useQuery<{ artisans: ArtisanSummary[] }>(GET_ARTISANS);
  const artisans = artisansData?.artisans ?? [];

  const [createProduct, { loading: creating }] = useMutation<{
    createProduct: ProductItem;
  }>(CREATE_PRODUCT, {
    refetchQueries: [{ query: GET_PRODUCTS }],
  });

  async function handleDemoActivate() {
    setError(null);
    try {
      await loginDemo();
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function handlePhotoUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);
    setUploadingPhoto(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const result = (await response.json()) as {
        url?: string;
        filename?: string;
        error?: string;
      };

      if (!response.ok || !result.url) {
        throw new Error(result.error ?? 'Failed to upload photo');
      }

      setImageUrl(result.url);
      setUploadedFilename(result.filename ?? file.name);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setUploadingPhoto(false);
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);

    const parsedMaterials = materials
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    const artisanId = user?.artisanId || selectedArtisanId || artisans[0]?.id;

    try {
      const { data } = await createProduct({
        variables: {
          input: {
            title: title.trim(),
            description: description.trim(),
            price: Number(price),
            currency: 'USD',
            category,
            materials: parsedMaterials,
            images: imageUrl.trim() ? [imageUrl.trim()] : [],
            stock: Number(stock),
            featured,
            ...(artisanId ? { artisanId } : {}),
          },
        },
      });

      const createdSlug = data?.createProduct?.slug;
      if (createdSlug) {
        router.push(`/products/${createdSlug}`);
      } else {
        router.push('/explore');
      }
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <div className="border-b border-stone-200 pb-6">
        <span className="inline-block rounded-full bg-[#B85D3B]/10 px-3 py-1 text-xs font-medium text-[#B85D3B]">
          Studio Listing
        </span>
        <h1 className="mt-3 font-serif text-3xl font-semibold text-stone-900">
          List a Handcrafted Piece
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Upload a studio photo and publish a small-batch creation directly inside CraftLoom.
        </p>
      </div>

      {!authLoading && !user && (
        <div className="mt-6 rounded-2xl border border-[#B85D3B]/30 bg-[#F4ECE0] p-6">
          <h2 className="font-serif text-lg font-semibold text-stone-900">
            Sign in required to publish
          </h2>
          <p className="mt-1 text-sm text-stone-600">
            Enter Demo Mode in one click to publish as{' '}
            <strong>Elena Vance (Hearthstone Ceramics)</strong>, or sign in with your
            account.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              data-testid="create-demo-btn"
              onClick={handleDemoActivate}
              className="rounded-full bg-[#B85D3B] px-5 py-2.5 text-xs font-medium text-white transition hover:bg-[#9D4C2E]"
            >
              Enter Demo Mode Now
            </button>
            <Link
              href="/login"
              className="rounded-full border border-stone-300 bg-white px-5 py-2.5 text-xs font-medium text-stone-800"
            >
              Go to Sign In
            </Link>
          </div>
        </div>
      )}

      {user && (
        <form
          onSubmit={handleSubmit}
          className="mt-8 space-y-5 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm"
        >
          <div className="flex items-center justify-between rounded-xl bg-stone-50 px-4 py-2.5 text-xs text-stone-600">
            <span>
              Publishing as <strong>{user.name}</strong>
            </span>
            {user.isDemo && (
              <span className="rounded-full bg-[#B85D3B]/15 px-2.5 py-0.5 font-medium text-[#B85D3B]">
                Demo Mode Active
              </span>
            )}
          </div>

          <div>
            <label htmlFor="craft-title" className="block text-xs font-medium text-stone-700">
              Piece Title
            </label>
            <input
              id="craft-title"
              type="text"
              required
              minLength={3}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Hand-Glazed Matcha Chawan Bowl"
              className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#B85D3B]"
            />
          </div>

          <div>
            <label htmlFor="craft-description" className="block text-xs font-medium text-stone-700">
              Description
            </label>
            <textarea
              id="craft-description"
              required
              minLength={10}
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Wheel-thrown stoneware tea bowl glazed with natural wood ash and fired at cone 10."
              className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#B85D3B]"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="craft-price" className="block text-xs font-medium text-stone-700">
                Price (USD)
              </label>
              <input
                id="craft-price"
                type="number"
                required
                min={1}
                step="0.5"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#B85D3B]"
              />
            </div>

            <div>
              <label htmlFor="craft-category" className="block text-xs font-medium text-stone-700">
                Category
              </label>
              <select
                id="craft-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as CraftCategory)}
                className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#B85D3B]"
              >
                {CRAFT_CATEGORIES.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="craft-stock" className="block text-xs font-medium text-stone-700">
                Studio Stock
              </label>
              <input
                id="craft-stock"
                type="number"
                required
                min={0}
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#B85D3B]"
              />
            </div>
          </div>

          {!user.artisanId && artisans.length > 0 && (
            <div>
              <label htmlFor="craft-artisan" className="block text-xs font-medium text-stone-700">
                Workshop
              </label>
              <select
                id="craft-artisan"
                value={selectedArtisanId || artisans[0]?.id || ''}
                onChange={(e) => setSelectedArtisanId(e.target.value)}
                className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#B85D3B]"
              >
                {artisans.map((artisan) => (
                  <option key={artisan.id} value={artisan.id}>
                    {artisan.workshopName} ({artisan.name})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label htmlFor="craft-materials" className="block text-xs font-medium text-stone-700">
              Materials (comma-separated)
            </label>
            <input
              id="craft-materials"
              type="text"
              value={materials}
              onChange={(e) => setMaterials(e.target.value)}
              placeholder="Stoneware Clay, Natural Indigo, Beeswax"
              className="mt-1 w-full rounded-xl border border-stone-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#B85D3B]"
            />
          </div>

          <div className="rounded-2xl border border-dashed border-stone-300 bg-stone-50/70 p-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <img
                src={imageUrl || DEFAULT_CRAFT_IMAGE}
                alt="Craft preview"
                className="h-20 w-24 rounded-xl border border-stone-200 object-cover"
              />
              <div className="flex-1 space-y-2">
                <label
                  htmlFor="craft-photo"
                  className="block text-xs font-medium text-stone-700"
                >
                  Upload Photo (saved locally via Next.js `/api/upload`)
                </label>
                <input
                  id="craft-photo"
                  data-testid="craft-photo-input"
                  type="file"
                  accept="image/*,.heic,.heif"
                  onChange={handlePhotoUpload}
                  className="block w-full text-xs text-stone-600 file:mr-3 file:rounded-full file:border-0 file:bg-[#B85D3B] file:px-4 file:py-1.5 file:text-xs file:font-medium file:text-white hover:file:bg-[#9D4C2E]"
                />
                {uploadingPhoto && (
                  <p className="text-xs text-[#B85D3B]">Uploading photo...</p>
                )}
                {uploadedFilename && !uploadingPhoto && (
                  <p data-testid="uploaded-photo-status" className="text-xs text-emerald-700">
                    Uploaded locally: {uploadedFilename}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-3">
              <label htmlFor="craft-image" className="block text-[11px] text-stone-500">
                Or provide an image URL / path
              </label>
              <input
                id="craft-image"
                type="text"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs text-stone-700 outline-none focus:border-[#B85D3B]"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-stone-700">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="h-4 w-4 accent-[#B85D3B]"
            />
            Feature this piece on the CraftLoom homepage
          </label>

          {error && (
            <p className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            data-testid="submit-craft-btn"
            disabled={creating || uploadingPhoto}
            className="w-full rounded-full bg-stone-900 px-6 py-3 text-sm font-medium text-white transition hover:bg-[#B85D3B] disabled:opacity-60"
          >
            {creating ? 'Publishing Listing...' : 'Publish Handcrafted Listing'}
          </button>
        </form>
      )}
    </div>
  );
}
