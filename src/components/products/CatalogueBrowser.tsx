"use client";

import { useDeferredValue, useId, useMemo, useState } from "react";
import {
  Check,
  ChevronDown,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import ProductGrid from "@/components/products/ProductGrid";
import {
  priceBands,
  type PriceBandId,
} from "@/data/watches";
import type {
  MovementType,
  StrapMaterial,
  Watch,
  WatchCategory,
} from "@/types/product";
import { storeConfig } from "@/config/store";
import { cn } from "@/lib/utils";

type SortKey = "featured" | "price-asc" | "price-desc" | "newest";

const SORT_OPTIONS: Array<{ value: SortKey; label: string }> = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "newest", label: "Newest" },
];

const CATEGORY_ORDER: WatchCategory[] = [
  "Dress",
  "Sports",
  "Chronograph",
  "Everyday",
];
const MOVEMENT_ORDER: MovementType[] = ["Automatic", "Quartz"];
const STRAP_ORDER: StrapMaterial[] = [
  "Leather",
  "Steel",
  "Rubber",
  "Ceramic",
  "Resin",
];

function toggleValue<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

function matchesSearch(watch: Watch, query: string): boolean {
  if (!query) return true;
  const terms = query.split(/\s+/);
  const haystack = [
    watch.brand,
    watch.model,
    watch.category,
    watch.movement,
    watch.dialColour,
    watch.strapMaterial,
    watch.caseMaterial,
    watch.description,
  ]
    .join(" ")
    .toLowerCase();
  return terms.every((term) => haystack.includes(term));
}

export default function CatalogueBrowser({
  items,
  showSearch = true,
  defaultSort = "featured",
  idPrefix,
  columns = 3,
}: {
  items: Watch[];
  showSearch?: boolean;
  defaultSort?: SortKey;
  idPrefix: string;
  columns?: 3 | 4;
}) {
  const panelId = `${idPrefix}-filters`;
  const uid = useId();

  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query.trim().toLowerCase());

  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<WatchCategory[]>([]);
  const [selectedMovements, setSelectedMovements] = useState<MovementType[]>([]);
  const [selectedStraps, setSelectedStraps] = useState<StrapMaterial[]>([]);
  const [priceBand, setPriceBand] = useState<PriceBandId | null>(null);
  const [sort, setSort] = useState<SortKey>(defaultSort);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const options = useMemo(() => {
    const byBrand = new Map<string, string>();
    items.forEach((watch) => byBrand.set(watch.brandSlug, watch.brand));

    const brandOptions = [
      ...storeConfig.brandList
        .filter((slug) => byBrand.has(slug))
        .map((slug) => ({ value: slug, label: byBrand.get(slug) ?? slug })),
      ...Array.from(byBrand.entries())
        .filter(([slug]) => !(storeConfig.brandList as readonly string[]).includes(slug))
        .map(([slug, name]) => ({ value: slug, label: name })),
    ];

    const categoryOptions = CATEGORY_ORDER.filter((category) =>
      items.some((watch) => watch.category === category)
    );
    const movementOptions = MOVEMENT_ORDER.filter((movement) =>
      items.some((watch) => watch.movement === movement)
    );
    const strapOptions = STRAP_ORDER.filter((strap) =>
      items.some((watch) => watch.strapMaterial === strap)
    );
    const bandOptions = priceBands.filter((band) =>
      items.some((watch) => watch.price >= band.min && watch.price < band.max)
    );

    return { brandOptions, categoryOptions, movementOptions, strapOptions, bandOptions };
  }, [items]);

  const sorted = useMemo(() => {
    const band = priceBands.find((option) => option.id === priceBand);

    const filtered = items.filter((watch) => {
      if (!matchesSearch(watch, deferredQuery)) return false;
      if (selectedBrands.length && !selectedBrands.includes(watch.brandSlug)) return false;
      if (selectedCategories.length && !selectedCategories.includes(watch.category)) return false;
      if (selectedMovements.length && !selectedMovements.includes(watch.movement)) return false;
      if (selectedStraps.length && !selectedStraps.includes(watch.strapMaterial)) return false;
      if (band && !(watch.price >= band.min && watch.price < band.max)) return false;
      return true;
    });

    const copy = [...filtered];
    switch (sort) {
      case "price-asc":
        copy.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        copy.sort((a, b) => b.price - a.price);
        break;
      case "newest":
        copy.sort(
          (a, b) => Number(b.isNew) - Number(a.isNew) || a.id.localeCompare(b.id)
        );
        break;
      case "featured":
      default:
        copy.sort(
          (a, b) =>
            Number(b.featured) - Number(a.featured) || a.id.localeCompare(b.id)
        );
    }
    return copy;
  }, [
    items,
    deferredQuery,
    selectedBrands,
    selectedCategories,
    selectedMovements,
    selectedStraps,
    priceBand,
    sort,
  ]);

  const activeFilterCount =
    selectedBrands.length +
    selectedCategories.length +
    selectedMovements.length +
    selectedStraps.length +
    (priceBand ? 1 : 0);

  const hasActiveState = activeFilterCount > 0 || query.trim().length > 0;

  const clearFilters = () => {
    setSelectedBrands([]);
    setSelectedCategories([]);
    setSelectedMovements([]);
    setSelectedStraps([]);
    setPriceBand(null);
    setQuery("");
  };

  const clearFiltersOnly = () => {
    setSelectedBrands([]);
    setSelectedCategories([]);
    setSelectedMovements([]);
    setSelectedStraps([]);
    setPriceBand(null);
  };

  const chips: Array<{ key: string; label: string; remove: () => void }> = [
    ...selectedBrands.map((slug) => ({
      key: `brand-${slug}`,
      label: options.brandOptions.find((brand) => brand.value === slug)?.label ?? slug,
      remove: () => setSelectedBrands((current) => toggleValue(current, slug)),
    })),
    ...selectedCategories.map((category) => ({
      key: `category-${category}`,
      label: category,
      remove: () => setSelectedCategories((current) => toggleValue(current, category)),
    })),
    ...selectedMovements.map((movement) => ({
      key: `movement-${movement}`,
      label: movement,
      remove: () => setSelectedMovements((current) => toggleValue(current, movement)),
    })),
    ...selectedStraps.map((strap) => ({
      key: `strap-${strap}`,
      label: `${strap} strap`,
      remove: () => setSelectedStraps((current) => toggleValue(current, strap)),
    })),
    ...(priceBand
      ? [
          {
            key: `price-${priceBand}`,
            label: priceBands.find((band) => band.id === priceBand)?.label ?? "Price",
            remove: () => setPriceBand(null),
          },
        ]
      : []),
    ...(query.trim()
      ? [
          {
            key: "query",
            label: `“${query.trim()}”`,
            remove: () => setQuery(""),
          },
        ]
      : []),
  ];

  return (
    <div className="catalogue">
      <div className="catalogue__toolbar">
        {showSearch ? (
          <div className="catalogue__search">
            <Search size={17} strokeWidth={1.4} aria-hidden="true" />
            <label htmlFor={`${idPrefix}-search`} className="sr-only">
              Search watches by brand, model or detail
            </label>
            <input
              id={`${idPrefix}-search`}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by brand, model or detail"
              autoComplete="off"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="catalogue__search-clear"
              >
                <X size={16} strokeWidth={1.5} aria-hidden="true" />
              </button>
            ) : null}
          </div>
        ) : (
          <div className="catalogue__toolbar-spacer" />
        )}

        <div className="catalogue__toolbar-right">
          <p className="catalogue__count" aria-live="polite">
            {sorted.length} {sorted.length === 1 ? "piece" : "pieces"}
            <span className="catalogue__count-total"> of {items.length}</span>
          </p>

          <div className="catalogue__sort">
            <label htmlFor={`${idPrefix}-sort`} className="label-meta">
              Sort
            </label>
            <div className="catalogue__select-wrap">
              <select
                id={`${idPrefix}-sort`}
                value={sort}
                onChange={(event) => setSort(event.target.value as SortKey)}
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <ChevronDown size={15} strokeWidth={1.4} aria-hidden="true" />
            </div>
          </div>

          <button
            type="button"
            className="catalogue__filter-toggle"
            onClick={() => setFiltersOpen((open) => !open)}
            aria-expanded={filtersOpen}
            aria-controls={panelId}
          >
            <SlidersHorizontal size={15} strokeWidth={1.4} aria-hidden="true" />
            <span>Filters</span>
            {activeFilterCount > 0 ? (
              <span className="catalogue__filter-badge">{activeFilterCount}</span>
            ) : null}
          </button>
        </div>
      </div>

      <div className="catalogue__layout">
        <aside
          id={panelId}
          className={cn("filters", filtersOpen && "is-open")}
          aria-label="Refine the selection"
        >
          <div className="filters__head">
            <p className="filters__title">Refine</p>
            <button
              type="button"
              className="filters__clear"
              onClick={clearFiltersOnly}
              disabled={activeFilterCount === 0}
            >
              Clear all
            </button>
            <button
              type="button"
              className="filters__close"
              onClick={() => setFiltersOpen(false)}
              aria-label="Close filters"
            >
              <X size={18} strokeWidth={1.4} aria-hidden="true" />
            </button>
          </div>

          <fieldset className="filter-group">
            <legend>Brand</legend>
            <div className="filter-group__options">
              {options.brandOptions.map((brand) => {
                const id = `${uid}-brand-${brand.value}`;
                const checked = selectedBrands.includes(brand.value);
                return (
                  <label key={brand.value} htmlFor={id} className="filter-option">
                    <input
                      id={id}
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setSelectedBrands((current) => toggleValue(current, brand.value))
                      }
                    />
                    <span className="filter-option__box" aria-hidden="true">
                      <Check size={11} strokeWidth={2.2} />
                    </span>
                    <span className="filter-option__label">{brand.label}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="filter-group">
            <legend>Price</legend>
            <div className="filter-group__options">
              <label htmlFor={`${uid}-price-any`} className="filter-option">
                <input
                  id={`${uid}-price-any`}
                  type="radio"
                  name={`${uid}-price`}
                  checked={priceBand === null}
                  onChange={() => setPriceBand(null)}
                />
                <span className="filter-option__radio" aria-hidden="true">
                  <span />
                </span>
                <span className="filter-option__label">Any price</span>
              </label>
              {options.bandOptions.map((band) => {
                const id = `${uid}-price-${band.id}`;
                return (
                  <label key={band.id} htmlFor={id} className="filter-option">
                    <input
                      id={id}
                      type="radio"
                      name={`${uid}-price`}
                      checked={priceBand === band.id}
                      onChange={() => setPriceBand(band.id)}
                    />
                    <span className="filter-option__radio" aria-hidden="true">
                      <span />
                    </span>
                    <span className="filter-option__label">{band.label}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="filter-group">
            <legend>Category</legend>
            <div className="filter-group__options">
              {options.categoryOptions.map((category) => {
                const id = `${uid}-category-${category}`;
                return (
                  <label key={category} htmlFor={id} className="filter-option">
                    <input
                      id={id}
                      type="checkbox"
                      checked={selectedCategories.includes(category)}
                      onChange={() =>
                        setSelectedCategories((current) => toggleValue(current, category))
                      }
                    />
                    <span className="filter-option__box" aria-hidden="true">
                      <Check size={11} strokeWidth={2.2} />
                    </span>
                    <span className="filter-option__label">{category}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="filter-group">
            <legend>Movement</legend>
            <div className="filter-group__options">
              {options.movementOptions.map((movement) => {
                const id = `${uid}-movement-${movement}`;
                return (
                  <label key={movement} htmlFor={id} className="filter-option">
                    <input
                      id={id}
                      type="checkbox"
                      checked={selectedMovements.includes(movement)}
                      onChange={() =>
                        setSelectedMovements((current) => toggleValue(current, movement))
                      }
                    />
                    <span className="filter-option__box" aria-hidden="true">
                      <Check size={11} strokeWidth={2.2} />
                    </span>
                    <span className="filter-option__label">{movement}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {options.strapOptions.length > 0 ? (
            <fieldset className="filter-group">
              <legend>Strap</legend>
              <div className="filter-group__options">
                {options.strapOptions.map((strap) => {
                  const id = `${uid}-strap-${strap}`;
                  return (
                    <label key={strap} htmlFor={id} className="filter-option">
                      <input
                        id={id}
                        type="checkbox"
                        checked={selectedStraps.includes(strap)}
                        onChange={() =>
                          setSelectedStraps((current) => toggleValue(current, strap))
                        }
                      />
                      <span className="filter-option__box" aria-hidden="true">
                        <Check size={11} strokeWidth={2.2} />
                      </span>
                      <span className="filter-option__label">{strap}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          ) : null}

          <p className="filters__note">
            Filters use the local sample catalogue and update instantly.
          </p>

          <button
            type="button"
            className="btn btn--dark filters__apply"
            onClick={() => setFiltersOpen(false)}
          >
            Show {sorted.length} {sorted.length === 1 ? "piece" : "pieces"}
          </button>
        </aside>

        <div className="catalogue__results">
          {chips.length > 0 ? (
            <div className="catalogue__chips" aria-label="Active filters">
              {chips.map((chip) => (
                <button
                  key={chip.key}
                  type="button"
                  className="filter-chip"
                  onClick={chip.remove}
                  aria-label={`Remove filter ${chip.label}`}
                >
                  {chip.label}
                  <X size={12} strokeWidth={1.6} aria-hidden="true" />
                </button>
              ))}
              <button
                type="button"
                className="catalogue__clear-link"
                onClick={clearFilters}
              >
                Clear all
              </button>
            </div>
          ) : null}

          {sorted.length > 0 ? (
            <ProductGrid watches={sorted} columns={columns} priorityCount={columns} />
          ) : (
            <div className="catalogue__empty">
              <p className="eyebrow">Nothing on this dial</p>
              <h3>No pieces match these filters.</h3>
              <p>
                Remove one or two filters, or clear everything and start again
                with the full sample catalogue.
              </p>
              <button
                type="button"
                className="btn btn--dark"
                onClick={hasActiveState ? clearFilters : clearFiltersOnly}
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
