import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import AddToCartButton from "@/components/cart/AddToCartButton";
import type { Watch } from "@/types/product";
import { formatINR } from "@/lib/utils";

export default function ProductCard({
  watch,
  priority = false,
  sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, (max-width: 1320px) 33vw, 25vw",
}: {
  watch: Watch;
  priority?: boolean;
  sizes?: string;
}) {
  return (
    <article className="product-card">
      <div className="product-card__inner">
        <Link href={`/watches/${watch.slug}`} className="product-card__main">
          <div className="product-card__media">
            <Image
              src={watch.images[0].src}
              alt={watch.images[0].alt}
              fill
              sizes={sizes}
              className="product-card__img"
              priority={priority}
            />
            {watch.isNew ? <span className="product-card__tag">New arrival</span> : null}
            <span className="product-card__view" aria-hidden="true">
              <ArrowUpRight size={17} strokeWidth={1.4} />
            </span>
          </div>

          <div className="product-card__body">
            <p className="product-card__brand">{watch.brand}</p>
            <h3 className="product-card__model">{watch.model}</h3>
            <p className="product-card__meta">
              {watch.category} · {watch.movement}
            </p>

            <div className="product-card__foot">
              <span className="product-card__price">
                {formatINR(watch.price)}
                <span className="product-card__price-note">Sample price</span>
              </span>
              <span className="product-card__link">
                View details
                <ArrowUpRight size={13} strokeWidth={1.5} aria-hidden="true" />
              </span>
            </div>
          </div>
        </Link>

        <AddToCartButton slug={watch.slug} className="product-card__add" />
      </div>
    </article>
  );
}
