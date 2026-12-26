"use client";

import { ShoppingBag } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { cn } from "@/lib/utils";

export default function CartButton({
  variant = "desktop",
  className,
}: {
  variant?: "desktop" | "icon";
  className?: string;
}) {
  const { count, openCart } = useCart();
  const label = count > 0 ? `Open bag, ${count} ${count === 1 ? "item" : "items"}` : "Open bag, empty";

  if (variant === "icon") {
    return (
      <button
        type="button"
        className={cn("nav__icon-button nav__bag", className)}
        onClick={openCart}
        aria-label={label}
        aria-haspopup="dialog"
      >
        <ShoppingBag size={19} strokeWidth={1.5} aria-hidden="true" />
        {count > 0 ? (
          <span className="cart-count" aria-hidden="true">
            {count > 99 ? "99+" : count}
          </span>
        ) : null}
      </button>
    );
  }

  return (
    <button
      type="button"
      className={cn("nav__action nav__bag", className)}
      onClick={openCart}
      aria-label={label}
      aria-haspopup="dialog"
    >
      <ShoppingBag size={15} strokeWidth={1.5} aria-hidden="true" />
      <span>Bag</span>
      {count > 0 ? (
        <span className="cart-count cart-count--inline" aria-hidden="true">
          {count > 99 ? "99+" : count}
        </span>
      ) : null}
    </button>
  );
}
