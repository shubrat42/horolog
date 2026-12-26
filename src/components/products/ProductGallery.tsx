"use client";

import { useState, type CSSProperties, type KeyboardEvent, type MouseEvent } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { WatchImage } from "@/types/product";
import { cn } from "@/lib/utils";

export default function ProductGallery({
  images,
  title,
}: {
  images: WatchImage[];
  title: string;
}) {
  const [active, setActive] = useState(0);
  const [zooming, setZooming] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });

  if (images.length === 0) return null;

  const count = images.length;
  const safeIndex = Math.min(active, count - 1);
  const current = images[safeIndex];

  const go = (direction: 1 | -1) => {
    setActive((index) => (index + direction + count) % count);
    setZooming(false);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      go(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      go(-1);
    }
  };

  const handleMove = (event: MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.matchMedia("(hover: none)").matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    setOrigin({
      x: Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100)),
      y: Math.max(0, Math.min(100, ((event.clientY - rect.top) / rect.height) * 100)),
    });
    setZooming(true);
  };

  return (
    <div
      className="gallery"
      role="group"
      aria-roledescription="carousel"
      aria-label={`${title} images. Use the left and right arrow keys to change image.`}
      tabIndex={0}
      onKeyDown={handleKeyDown}
    >
      <div
        className={cn("gallery__main", zooming && "is-zooming")}
        onMouseMove={handleMove}
        onMouseLeave={() => setZooming(false)}
      >
        <Image
          key={current.src}
          src={current.src}
          alt={current.alt}
          fill
          priority={safeIndex === 0}
          sizes="(max-width: 960px) 100vw, 56vw"
          className="gallery__img"
          style={{ transformOrigin: `${origin.x}% ${origin.y}%` } as CSSProperties}
        />

        <span className="gallery__counter" aria-live="polite">
          {String(safeIndex + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
        </span>

        <button
          type="button"
          className="gallery__arrow gallery__arrow--prev"
          onClick={() => go(-1)}
          aria-label="Previous image"
        >
          <ChevronLeft size={20} strokeWidth={1.4} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="gallery__arrow gallery__arrow--next"
          onClick={() => go(1)}
          aria-label="Next image"
        >
          <ChevronRight size={20} strokeWidth={1.4} aria-hidden="true" />
        </button>

        <span className="gallery__zoom-hint" aria-hidden="true">
          Hover to inspect
        </span>
      </div>

      <div className="gallery__thumbs" role="tablist" aria-label="Choose an image">
        {images.map((image, index) => {
          const selected = index === safeIndex;
          return (
            <button
              key={image.src}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-label={`Image ${index + 1}: ${image.label ?? image.alt}`}
              className={cn("gallery__thumb", selected && "is-active")}
              onClick={() => {
                setActive(index);
                setZooming(false);
              }}
            >
              <span className="gallery__thumb-img-wrap">
                <Image
                  src={image.src}
                  alt=""
                  fill
                  sizes="120px"
                  className="gallery__thumb-img"
                />
              </span>
              <span className="gallery__thumb-label">
                {String(index + 1).padStart(2, "0")} · {image.label ?? "View"}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
