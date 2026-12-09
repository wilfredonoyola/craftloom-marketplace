'use client';

import { CRAFT_CATEGORIES, CraftCategory } from '@craftloom/shared';

interface CategoryPillsProps {
  selected?: CraftCategory | null;
  onSelect: (category: CraftCategory | null) => void;
}

export function CategoryPills({ selected, onSelect }: CategoryPillsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        onClick={() => onSelect(null)}
        className={`rounded-full px-4 py-2 text-xs font-medium transition ${
          !selected
            ? 'bg-stone-900 text-white'
            : 'border border-stone-300 bg-white text-stone-700 hover:border-stone-500'
        }`}
      >
        All Crafts
      </button>

      {CRAFT_CATEGORIES.map((category) => {
        const active = selected === category.id;
        return (
          <button
            key={category.id}
            type="button"
            onClick={() => onSelect(category.id)}
            className={`rounded-full px-4 py-2 text-xs font-medium transition ${
              active
                ? 'bg-[#B85D3B] text-white'
                : 'border border-stone-300 bg-white text-stone-700 hover:border-[#B85D3B] hover:text-[#B85D3B]'
            }`}
          >
            {category.label}
          </button>
        );
      })}
    </div>
  );
}
