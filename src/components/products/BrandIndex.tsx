"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Brand } from "@/types/brand";
import { cn } from "@/lib/utils";

export default function BrandIndex({ brands }: { brands: Brand[] }) {
  const [activeSlug, setActiveSlug] = useState(brands[0]?.slug ?? "");
  const active = brands.find((brand) => brand.slug === activeSlug) ?? brands[0];

  if (!active) return null;

  return (
    <div className="brand-index">
      <ol className="brand-list" aria-label="Watch brands in this concept portfolio">
        {brands.map((brand, index) => {
          const isActive = brand.slug === activeSlug;
          return (
            <li key={brand.slug}>
              <Link
                href={`/brands/${brand.slug}`}
                className={cn("brand-row", isActive && "is-active")}
                onMouseEnter={() => setActiveSlug(brand.slug)}
                onFocus={() => setActiveSlug(brand.slug)}
              >
                <span className="brand-row__index" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="brand-row__name">{brand.name}</span>
                <span className="brand-row__meta">
                  <span>{brand.origin}</span>
                  <span>{brand.discipline}</span>
                </span>
                <ArrowUpRight
                  className="brand-row__arrow"
                  size={20}
                  strokeWidth={1.2}
                  aria-hidden="true"
                />
              </Link>
            </li>
          );
        })}
      </ol>

      <div className="brand-preview" aria-hidden="true">
        <div className="brand-preview__stack">
          {brands.map((brand) => (
            <Image
              key={brand.slug}
              src={brand.image}
              alt=""
              fill
              sizes="(max-width: 1023px) 0px, (max-width: 1400px) 36vw, 540px"
              className={cn(
                "brand-preview__img",
                brand.slug === activeSlug && "is-active"
              )}
            />
          ))}
          <span className="brand-preview__shade" />
          <div className="brand-preview__caption" key={active.slug}>
            <span className="brand-preview__origin">
              {active.origin} · {active.discipline}
            </span>
            <span className="brand-preview__name">{active.name}</span>
            <span className="brand-preview__text">{active.intro}</span>
          </div>
        </div>
        <p className="brand-preview__hint">Hover or focus a house to preview</p>
      </div>
    </div>
  );
}
