"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, ShoppingBag } from "lucide-react";
import QuantityStepper from "@/components/cart/QuantityStepper";
import { getWatch } from "@/data/watches";
import { useCart } from "@/context/CartContext";
import { cn } from "@/lib/utils";

export default function AddToCartButton({
  slug,
  label = "Add to bag",
  className,
}: {
  slug: string;
  label?: string;
  className?: string;
}) {
  const { addItem } = useCart();
  const watch = getWatch(slug);
  if (!watch) return null;
  const name = `${watch.brand} ${watch.model}`;

  return (
    <button
      type="button"
      className={cn("add-to-bag", className)}
      onClick={() => addItem(slug, 1, { open: true })}
      aria-label={`Add ${name} to bag`}
    >
      <ShoppingBag size={13} strokeWidth={1.5} aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}

/** Product-page purchase controls: quantity, add to bag and a demo "Buy now". */
export function ProductPurchasePanel({ slug }: { slug: string }) {
  const { addItem } = useCart();
  const router = useRouter();
  const [quantity, setQuantity] = useState(1);
  const watch = getWatch(slug);
  if (!watch) return null;
  const name = `${watch.brand} ${watch.model}`;

  return (
    <div className="buy-panel">
      <div className="buy-panel__row">
        <QuantityStepper quantity={quantity} onChange={setQuantity} label={name} />
        <button
          type="button"
          className="btn btn--dark buy-panel__add"
          onClick={() => addItem(slug, quantity, { open: true })}
          aria-label={`Add ${quantity} × ${name} to bag`}
        >
          <ShoppingBag size={15} strokeWidth={1.5} aria-hidden="true" />
          <span>Add to bag</span>
        </button>
      </div>
      <button
        type="button"
        className="btn btn--outline-dark buy-panel__buy"
        onClick={() => {
          addItem(slug, quantity, { open: false });
          router.push("/checkout");
        }}
      >
        <span>Buy now</span>
        <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
      </button>
      <p className="buy-panel__note">
        Demo checkout · sample price · no payment is taken.
      </p>
    </div>
  );
}
