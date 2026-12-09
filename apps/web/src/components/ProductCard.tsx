import { CRAFT_CATEGORIES } from '@craftloom/shared';
import Link from 'next/link';
import { ProductItem } from '@/lib/types';

function formatCategory(categoryId: string): string {
  return CRAFT_CATEGORIES.find((item) => item.id === categoryId)?.label ?? categoryId;
}

export function ProductCard({ product }: { product: ProductItem }) {
  const imageUrl =
    product.images[0] ||
    'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=800&q=80';

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200/80 bg-white transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-100">
        <img
          src={imageUrl}
          alt={product.title}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[11px] font-medium text-stone-700 backdrop-blur">
          {formatCategory(product.category)}
        </span>
      </div>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <h3 className="font-serif text-lg font-medium text-stone-900 group-hover:text-[#B85D3B]">
            {product.title}
          </h3>
          {product.artisan && (
            <p className="mt-1 text-xs text-stone-500">
              by {product.artisan.workshopName} · {product.artisan.location}
            </p>
          )}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3">
          <span className="text-base font-semibold text-stone-900">
            ${product.price.toFixed(2)}{' '}
            <span className="text-xs font-normal text-stone-400">{product.currency}</span>
          </span>
          <span className="text-xs font-medium text-[#B85D3B]">
            {product.stock > 0 ? `${product.stock} in studio` : 'Made to order'}
          </span>
        </div>
      </div>
    </Link>
  );
}
