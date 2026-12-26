"use client";

import { useMemo, useState } from "react";
import ProductGrid from "@/components/products/ProductGrid";
import type { Watch, WatchCategory } from "@/types/product";
import { cn } from "@/lib/utils";

const CATEGORY_ORDER: WatchCategory[] = [
  "Dress",
  "Sports",
  "Chronograph",
  "Everyday",
];

export default function BrandWatches({ watches }: { watches: Watch[] }) {
  const [activeCategory, setActiveCategory] = useState<"All" | WatchCategory>("All");

  const categories = useMemo(
    () => CATEGORY_ORDER.filter((category) => watches.some((watch) => watch.category === category)),
    [watches]
  );

  const filtered =
    activeCategory === "All"
      ? watches
      : watches.filter((watch) => watch.category === activeCategory);

  return (
    <div className="brand-watches">
      {categories.length > 1 ? (
        <div className="chip-filter" role="group" aria-label="Filter pieces by category">
          {(["All", ...categories] as Array<"All" | WatchCategory>).map((category) => (
            <button
              key={category}
              type="button"
              className={cn("chip-filter__button", activeCategory === category && "is-active")}
              aria-pressed={activeCategory === category}
              onClick={() => setActiveCategory(category)}
            >
              {category === "All" ? "All pieces" : category}
            </button>
          ))}
        </div>
      ) : null}

      {filtered.length > 0 ? (
        <ProductGrid watches={filtered} columns={2} />
      ) : (
        <div className="catalogue__empty catalogue__empty--compact">
          <h3>No pieces in this category.</h3>
          <button
            type="button"
            className="btn btn--outline-dark"
            onClick={() => setActiveCategory("All")}
          >
            Show all pieces
          </button>
        </div>
      )}
    </div>
  );
}
