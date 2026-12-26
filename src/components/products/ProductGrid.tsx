import ProductCard from "@/components/products/ProductCard";
import type { Watch } from "@/types/product";
import { cn } from "@/lib/utils";

export default function ProductGrid({
  watches,
  columns = 4,
  priorityCount = 0,
  className,
}: {
  watches: Watch[];
  columns?: 2 | 3 | 4;
  priorityCount?: number;
  className?: string;
}) {
  const sizes =
    columns === 4
      ? "(max-width: 560px) 100vw, (max-width: 900px) 50vw, (max-width: 1320px) 33vw, 25vw"
      : columns === 3
        ? "(max-width: 560px) 100vw, (max-width: 900px) 50vw, (max-width: 1400px) 30vw, 25vw"
        : "(max-width: 640px) 100vw, 50vw";

  return (
    <div className={cn("product-grid", `product-grid--${columns}`, className)}>
      {watches.map((watch, index) => (
        <ProductCard
          key={watch.id}
          watch={watch}
          priority={index < priorityCount}
          sizes={sizes}
        />
      ))}
    </div>
  );
}
