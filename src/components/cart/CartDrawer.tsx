"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ShoppingBag, X } from "lucide-react";
import QuantityStepper from "@/components/cart/QuantityStepper";
import { useCart } from "@/context/CartContext";
import { useDialogFocus } from "@/hooks/useDialogFocus";
import { formatINR } from "@/lib/utils";

export default function CartDrawer() {
  const {
    items,
    count,
    subtotal,
    isOpen,
    closeCart,
    removeItem,
    setQuantity,
  } = useCart();
  const panelRef = useRef<HTMLElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useDialogFocus(isOpen, panelRef, closeCart, closeRef);

  // Lock page scroll while the bag is open.
  useEffect(() => {
    if (!isOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="cart-overlay" onClick={closeCart}>
      <aside
        ref={panelRef}
        className="cart-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="bag-title"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="cart-drawer__head">
          <div>
            <p className="eyebrow">Your selection</p>
            <h2 id="bag-title" className="cart-drawer__title display">
              YOUR BAG <span aria-hidden="true">({count})</span>
              <span className="sr-only">, {count} {count === 1 ? "item" : "items"}</span>
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            className="cart-drawer__close"
            onClick={closeCart}
            aria-label="Close bag"
          >
            <X size={20} strokeWidth={1.4} aria-hidden="true" />
          </button>
        </header>

        {items.length === 0 ? (
          <div className="cart-drawer__empty">
            <ShoppingBag size={30} strokeWidth={1.1} aria-hidden="true" />
            <p className="cart-drawer__empty-title">Your bag is empty.</p>
            <p className="cart-drawer__empty-copy">
              Add a piece to your bag and it will wait for you here.
            </p>
            <Link href="/watches" className="btn btn--dark" onClick={closeCart}>
              Explore watches
            </Link>
          </div>
        ) : (
          <>
            <ul className="cart-drawer__list">
              {items.map(({ watch, quantity, lineTotal }) => (
                <li key={watch.slug} className="cart-item">
                  <Link
                    href={`/watches/${watch.slug}`}
                    className="cart-item__media"
                    onClick={closeCart}
                    tabIndex={-1}
                    aria-hidden="true"
                  >
                    <Image
                      src={watch.images[0].src}
                      alt=""
                      fill
                      sizes="80px"
                      className="cart-item__img"
                    />
                  </Link>

                  <div className="cart-item__body">
                    <p className="cart-item__brand">{watch.brand}</p>
                    <Link
                      href={`/watches/${watch.slug}`}
                      className="cart-item__name"
                      onClick={closeCart}
                    >
                      {watch.model}
                    </Link>
                    <p className="cart-item__price">
                      {formatINR(watch.price)}
                      <span className="cart-item__price-note">sample price</span>
                    </p>

                    <div className="cart-item__row">
                      <QuantityStepper
                        compact
                        quantity={quantity}
                        onChange={(next) => setQuantity(watch.slug, next)}
                        label={`${watch.brand} ${watch.model}`}
                      />
                      <button
                        type="button"
                        className="cart-item__remove"
                        onClick={() => removeItem(watch.slug)}
                        aria-label={`Remove ${watch.brand} ${watch.model} from bag`}
                      >
                        Remove
                      </button>
                    </div>
                  </div>

                  <p className="cart-item__total" aria-label={`Line total ${formatINR(lineTotal)}`}>
                    {formatINR(lineTotal)}
                  </p>
                </li>
              ))}
            </ul>

            <footer className="cart-drawer__foot">
              <div className="cart-drawer__subtotal">
                <span>Subtotal</span>
                <strong>{formatINR(subtotal)}</strong>
              </div>
              <p className="cart-drawer__note">
                Sample prices · demo checkout only. No payment is taken and no
                order is shipped.
              </p>
              <Link
                href="/checkout"
                className="btn btn--dark cart-drawer__checkout"
                onClick={closeCart}
              >
                <span>Proceed to checkout</span>
                <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
              </Link>
              <button type="button" className="link-line cart-drawer__continue" onClick={closeCart}>
                Continue shopping
              </button>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}
