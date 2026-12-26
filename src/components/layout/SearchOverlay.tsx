"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowUpRight, Search, X } from "lucide-react";
import { watches, getFeaturedWatches } from "@/data/watches";
import { collections } from "@/data/collections";
import { formatINR } from "@/lib/utils";
import { useDialogFocus } from "@/hooks/useDialogFocus";

const SUGGESTIONS = ["Rolex", "Automatic", "Diver", "Blue", "Leather", "Gold"];

const featured = getFeaturedWatches().slice(0, 4);

export default function SearchOverlay({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const deferredQuery = useDeferredValue(query);
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useDialogFocus(open, panelRef, onClose, inputRef);

  useEffect(() => {
    if (open) setQuery("");
  }, [open]);

  const { matches, shown } = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    if (!q) return { matches: featured, shown: featured, isFallback: true };
    const terms = q.split(/\s+/);
    const found = watches.filter((watch) => {
      const collection = collections.find((c) => c.slug === watch.collection);
      const haystack = [
        watch.brand,
        watch.model,
        watch.category,
        watch.movement,
        watch.dialColour,
        watch.strapMaterial,
        watch.caseMaterial,
        watch.description,
        collection?.name ?? "",
      ]
        .join(" ")
        .toLowerCase();
      return terms.every((term) => haystack.includes(term));
    });
    return { matches: found, shown: found.slice(0, 8), isFallback: false };
  }, [deferredQuery]);

  if (!open) return null;

  const hasQuery = query.trim().length > 0;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (matches.length > 0) {
      router.push(`/watches/${matches[0].slug}`);
      onClose();
    }
  };

  return (
    <div
      ref={panelRef}
      className="search-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="search-title"
    >
      <div className="search-overlay__bar">
        <div className="container search-overlay__bar-inner">
          <p id="search-title" className="label-meta">
            Search HOROLOG
          </p>
          <button
            type="button"
            className="search-overlay__close"
            onClick={onClose}
            aria-label="Close search"
          >
            <span>Close</span>
            <X size={18} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="search-overlay__scroll">
        <div className="container search-overlay__inner">
          <form role="search" className="search-form" onSubmit={handleSubmit}>
            <Search
              className="search-form__icon"
              size={28}
              strokeWidth={1.2}
              aria-hidden="true"
            />
            <label htmlFor="site-search" className="sr-only">
              Search watches, brands and collections
            </label>
            <input
              ref={inputRef}
              id="site-search"
              type="search"
              className="search-form__input"
              placeholder="Search a watch, a house, a detail…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              autoComplete="off"
              spellCheck={false}
            />
            {hasQuery ? (
              <button
                type="button"
                className="search-form__clear"
                onClick={() => {
                  setQuery("");
                  inputRef.current?.focus();
                }}
                aria-label="Clear search"
              >
                <X size={20} strokeWidth={1.4} aria-hidden="true" />
              </button>
            ) : null}
          </form>

          <div className="search-suggestions" aria-label="Suggested searches">
            <span className="label-meta">Try</span>
            <div className="search-suggestions__list">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  className="search-chip"
                  aria-pressed={query === suggestion}
                  onClick={() => {
                    setQuery(suggestion);
                    inputRef.current?.focus();
                  }}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>

          <div className="search-results">
            <div className="search-results__head">
              <p className="label-meta">
                {hasQuery
                  ? matches.length > 0
                    ? `${matches.length} ${matches.length === 1 ? "piece" : "pieces"} found`
                    : "No pieces found"
                  : "A place to begin"}
              </p>
              <p className="search-results__hint">
                {hasQuery ? "Press Enter to open the first result" : "Featured sample pieces"}
              </p>
            </div>

            {shown.length > 0 ? (
              <ul className="search-results__list">
                {shown.map((watch) => (
                  <li key={watch.id}>
                    <Link
                      href={`/watches/${watch.slug}`}
                      className="search-result"
                      onClick={onClose}
                    >
                      <span className="search-result__thumb">
                        <Image
                          src={watch.images[0].src}
                          alt=""
                          fill
                          sizes="72px"
                          className="search-result__img"
                        />
                      </span>
                      <span className="search-result__info">
                        <span className="search-result__brand">
                          {watch.brand} · {watch.category}
                        </span>
                        <span className="search-result__model">{watch.model}</span>
                      </span>
                      <span className="search-result__price">
                        {formatINR(watch.price)}
                        <span className="search-result__price-note">sample price</span>
                      </span>
                      <ArrowUpRight
                        className="search-result__arrow"
                        size={18}
                        strokeWidth={1.4}
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="search-empty">
                <p className="search-empty__title">
                  Nothing matches “{query.trim()}”.
                </p>
                <p>
                  Try a house such as Rolex, a style such as Diver, or a colour
                  such as Blue. Our sample catalogue holds 12 pieces.
                </p>
                <div className="search-empty__actions">
                  <button
                    type="button"
                    className="btn btn--outline-dark"
                    onClick={() => {
                      setQuery("");
                      inputRef.current?.focus();
                    }}
                  >
                    Clear search
                  </button>
                  <Link href="/watches" className="btn btn--dark" onClick={onClose}>
                    Browse all watches
                  </Link>
                </div>
              </div>
            )}
          </div>

          <p className="search-overlay__note">
            {matches.length > shown.length
              ? `Showing ${shown.length} of ${matches.length}. Refine your search to see more. `
              : ""}
            Searches only the illustrative HOROLOG sample catalogue. Press Esc to
            close.
          </p>
        </div>
      </div>
    </div>
  );
}
