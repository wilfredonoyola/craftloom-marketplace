import Link from 'next/link';

export function Footer() {
  return (
    <footer className="border-t border-stone-200 bg-[#F3ECE1] py-10 text-sm text-stone-600">
      <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6">
        <div>
          <p className="font-serif text-base font-semibold text-stone-900">CraftLoom</p>
          <p className="mt-1 text-xs text-stone-500">
            Connecting independent studios and handmade collectors worldwide.
          </p>
        </div>
        <div className="flex gap-6 text-xs">
          <Link href="/explore" className="hover:text-stone-900">
            Browse Marketplace
          </Link>
          <Link href="/artisans" className="hover:text-stone-900">
            Meet the Makers
          </Link>
        </div>
      </div>
    </footer>
  );
}
