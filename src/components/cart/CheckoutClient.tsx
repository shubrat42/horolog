"use client";

import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Info, ShoppingBag } from "lucide-react";
import QuantityStepper from "@/components/cart/QuantityStepper";
import ProductGrid from "@/components/products/ProductGrid";
import { ORDERS_STORAGE_KEY, useCart } from "@/context/CartContext";
import { getFeaturedWatches } from "@/data/watches";
import { formatINR } from "@/lib/utils";

const LAST_ORDER_KEY = "horolog-last-order-v1";

interface OrderLine {
  brand: string;
  model: string;
  quantity: number;
  lineTotal: number;
  image: string;
}

interface OrderSnapshot {
  code: string;
  placedAt: string;
  firstName: string;
  count: number;
  total: number;
  lines: OrderLine[];
}

interface FormFields {
  fullName: string;
  email: string;
  phone: string;
  address1: string;
  address2: string;
  city: string;
  state: string;
  pincode: string;
}

const EMPTY_FORM: FormFields = {
  fullName: "",
  email: "",
  phone: "",
  address1: "",
  address2: "",
  city: "",
  state: "",
  pincode: "",
};

type FieldName = keyof FormFields;
type FormErrors = Partial<Record<FieldName, string>>;

function validate(values: FormFields): FormErrors {
  const errors: FormErrors = {};
  if (values.fullName.trim().length < 2) errors.fullName = "Enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()))
    errors.email = "Enter a valid email address.";
  const digits = values.phone.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 12)
    errors.phone = "Enter a 10-digit phone number.";
  if (values.address1.trim().length < 4) errors.address1 = "Enter your street address.";
  if (values.city.trim().length < 2) errors.city = "Enter your city.";
  if (values.state.trim().length < 2) errors.state = "Enter your state.";
  if (!/^\d{6}$/.test(values.pincode.trim())) errors.pincode = "Enter a 6-digit PIN code.";
  return errors;
}

const FIELDS: Array<{
  name: FieldName;
  label: string;
  type?: string;
  autoComplete?: string;
  placeholder?: string;
  full?: boolean;
  inputMode?: "text" | "email" | "tel" | "numeric";
}> = [
  { name: "fullName", label: "Full name", autoComplete: "name", placeholder: "As it should appear on the order", full: true },
  { name: "email", label: "Email", type: "email", autoComplete: "email", placeholder: "you@example.com", inputMode: "email" },
  { name: "phone", label: "Phone", type: "tel", autoComplete: "tel", placeholder: "10-digit mobile number", inputMode: "tel" },
  { name: "address1", label: "Address", autoComplete: "address-line1", placeholder: "House, building, street", full: true },
  { name: "address2", label: "Address line 2 (optional)", autoComplete: "address-line2", placeholder: "Apartment, landmark", full: true },
  { name: "city", label: "City", autoComplete: "address-level2", placeholder: "City" },
  { name: "state", label: "State", autoComplete: "address-level1", placeholder: "State" },
  { name: "pincode", label: "PIN code", autoComplete: "postal-code", placeholder: "6-digit PIN", inputMode: "numeric" },
];

export default function CheckoutClient() {
  const {
    hydrated,
    items,
    count,
    subtotal,
    openCart,
    setQuantity,
    removeItem,
    clearCart,
  } = useCart();
  const [values, setValues] = useState<FormFields>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [order, setOrder] = useState<OrderSnapshot | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  // Restore the last order confirmation after a refresh (kept in this tab only).
  useEffect(() => {
    if (!hydrated || order) return;
    if (items.length > 0) return;
    try {
      const raw = window.sessionStorage.getItem(LAST_ORDER_KEY);
      if (raw) setOrder(JSON.parse(raw) as OrderSnapshot);
    } catch {
      /* ignore malformed data */
    }
  }, [hydrated, items.length, order]);

  const shipping = 0;
  const total = subtotal + shipping;

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    if (errors[name as FieldName]) {
      setErrors((current) => ({ ...current, [name]: undefined }));
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (items.length === 0) return;
    const nextErrors = validate(values);
    setErrors(nextErrors);
    const firstError = Object.keys(nextErrors)[0];
    if (firstError) {
      const field = formRef.current?.querySelector<HTMLInputElement>(`[name="${firstError}"]`);
      field?.focus();
      return;
    }
    const snapshot: OrderSnapshot = {
      code: `HOR-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      placedAt: new Date().toISOString(),
      firstName: values.fullName.trim().split(/\s+/)[0],
      count,
      total,
      lines: items.map(({ watch, quantity, lineTotal }) => ({
        brand: watch.brand,
        model: watch.model,
        quantity,
        lineTotal,
        image: watch.images[0].src,
      })),
    };
    try {
      window.sessionStorage.setItem(LAST_ORDER_KEY, JSON.stringify(snapshot));
      const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
      const records = raw ? (JSON.parse(raw) as unknown[]) : [];
      const list = Array.isArray(records) ? records : [];
      list.push({ code: snapshot.code, placedAt: snapshot.placedAt, total: snapshot.total, count: snapshot.count });
      window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(list.slice(-20)));
      window.localStorage.removeItem("horolog-cart-v1");
    } catch {
      /* storage may be blocked */
    }
    setOrder(snapshot);
    clearCart();
    setValues(EMPTY_FORM);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const placeAnother = () => {
    try {
      window.sessionStorage.removeItem(LAST_ORDER_KEY);
    } catch {
      /* ignore */
    }
    setOrder(null);
  };

  if (!hydrated) {
    return (
      <section className="checkout">
        <div className="container checkout__loading" aria-live="polite">
          <p className="eyebrow">Your bag</p>
          <p>Loading your bag…</p>
        </div>
      </section>
    );
  }

  if (order) {
    return (
      <section className="checkout" aria-labelledby="order-title">
        <div className="container checkout__confirm">
          <p className="eyebrow">Order confirmed</p>
          <h1 id="order-title" className="checkout__title display">
            THANK YOU,
            <br />
            {order.firstName.toUpperCase()}.
          </h1>
          <div className="checkout__order-code">
            <span className="label-meta">Order reference</span>
            <strong>{order.code}</strong>
          </div>
          <p className="checkout__confirm-copy">
            Your order is confirmed. Our concierge team will call you within one
            working day to arrange insured delivery and share a secure payment
            link.
          </p>

          <ul className="checkout__confirm-list">
            {order.lines.map((line) => (
              <li key={`${line.brand}-${line.model}`}>
                <span className="checkout__line-media">
                  <Image src={line.image} alt="" fill sizes="56px" className="checkout__line-img" />
                </span>
                <span className="checkout__line-info">
                  <span className="checkout__line-brand">{line.brand}</span>
                  <span className="checkout__line-name">{line.model}</span>
                  <span className="checkout__line-qty">Qty {line.quantity}</span>
                </span>
                <span className="checkout__line-total">{formatINR(line.lineTotal)}</span>
              </li>
            ))}
          </ul>
          <div className="checkout__confirm-total">
            <span>Total</span>
            <strong>{formatINR(order.total)}</strong>
          </div>

          <div className="checkout__confirm-actions">
            <Link href="/watches" className="btn btn--dark">
              <span>Continue browsing watches</span>
              <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
            </Link>
            <button type="button" className="link-line" onClick={placeAnother}>
              Back to bag
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="checkout" aria-labelledby="empty-title">
        <div className="container checkout__empty">
          <ShoppingBag size={34} strokeWidth={1.1} aria-hidden="true" />
          <p className="eyebrow">Your bag</p>
          <h1 id="empty-title" className="checkout__title display">
            YOUR BAG IS EMPTY.
          </h1>
          <p className="checkout__empty-copy">
            Explore the collection and add a piece to your bag. The bag is saved
            in this browser, so it stays when you come back.
          </p>
          <div className="checkout__empty-actions">
            <Link href="/watches" className="btn btn--dark">
              <span>Explore all watches</span>
              <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
            </Link>
            <Link href="/collections" className="btn btn--outline-dark">
              <span>Browse collections</span>
            </Link>
          </div>
        </div>
        <div className="container checkout__suggest">
          <p className="eyebrow">A place to begin</p>
          <ProductGrid watches={getFeaturedWatches().slice(0, 4)} columns={4} />
        </div>
      </section>
    );
  }

  return (
    <section className="checkout" aria-labelledby="checkout-title">
      <div className="container">
        <nav aria-label="Breadcrumb" className="crumbs checkout__crumbs">
          <ol>
            <li>
              <Link href="/">Home</Link>
              <span aria-hidden="true">/</span>
            </li>
            <li>
              <Link href="/watches">Watches</Link>
              <span aria-hidden="true">/</span>
            </li>
            <li>
              <span aria-current="page">Bag &amp; checkout</span>
            </li>
          </ol>
        </nav>

        <header className="checkout__head">
          <div>
            <p className="eyebrow">Order review</p>
            <h1 id="checkout-title" className="checkout__title display">
              ALMOST
              <br />
              YOURS.
            </h1>
          </div>
          <p className="checkout__intro">
            Check the pieces in your bag and add your delivery details. Our
            concierge team confirms every order personally before dispatch.
          </p>
        </header>

        <div className="checkout__grid">
          <form ref={formRef} className="checkout__form" onSubmit={handleSubmit} noValidate>
            <div className="checkout__form-head">
              <h2 className="checkout__section-title">Delivery details</h2>
              <p className="label-meta">Step 1 of 2</p>
            </div>

            <div className="checkout__demo-note" role="note">
              <Info size={17} strokeWidth={1.4} aria-hidden="true" />
              <p>
                No payment is taken on this page. After you place the order, our
                concierge team will call to confirm the piece and share a secure
                payment link.
              </p>
            </div>

            <div className="checkout__fields">
              {FIELDS.map((field) => {
                const error = errors[field.name];
                const errorId = `${field.name}-error`;
                return (
                  <div
                    key={field.name}
                    className={`checkout__field${field.full ? " checkout__field--full" : ""}`}
                  >
                    <label htmlFor={field.name}>{field.label}</label>
                    <input
                      id={field.name}
                      name={field.name}
                      type={field.type ?? "text"}
                      inputMode={field.inputMode}
                      autoComplete={field.autoComplete}
                      placeholder={field.placeholder}
                      value={values[field.name]}
                      onChange={handleChange}
                      aria-invalid={error ? true : undefined}
                      aria-describedby={error ? errorId : undefined}
                      required
                    />
                    {error ? (
                      <p id={errorId} className="checkout__field-error" role="alert">
                        {error}
                      </p>
                    ) : null}
                  </div>
                );
              })}
            </div>

            <button type="submit" className="btn btn--dark checkout__submit">
              <span>Place order · {formatINR(total)}</span>
              <ArrowRight size={15} strokeWidth={1.5} aria-hidden="true" />
            </button>
            <p className="checkout__fine">
              By placing this order you agree to our terms of sale. Delivery
              details are used only to fulfil this order.
            </p>
          </form>

          <aside className="checkout__summary" aria-labelledby="summary-title">
            <div className="checkout__form-head">
              <h2 id="summary-title" className="checkout__section-title">
                Your bag ({count})
              </h2>
              <button type="button" className="checkout__edit" onClick={openCart}>
                Edit bag
              </button>
            </div>

            <ul className="checkout__lines">
              {items.map(({ watch, quantity, lineTotal }) => (
                <li key={watch.slug} className="checkout__line">
                  <span className="checkout__line-media">
                    <Image
                      src={watch.images[0].src}
                      alt=""
                      fill
                      sizes="72px"
                      className="checkout__line-img"
                    />
                  </span>
                  <span className="checkout__line-info">
                    <span className="checkout__line-brand">{watch.brand}</span>
                    <Link href={`/watches/${watch.slug}`} className="checkout__line-name">
                      {watch.model}
                    </Link>
                    <span className="checkout__line-controls">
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
                    </span>
                  </span>
                  <span className="checkout__line-total">{formatINR(lineTotal)}</span>
                </li>
              ))}
            </ul>

            <dl className="checkout__totals">
              <div>
                <dt>Subtotal</dt>
                <dd>{formatINR(subtotal)}</dd>
              </div>
              <div>
                <dt>Delivery</dt>
                <dd>Complimentary</dd>
              </div>
              <div className="checkout__totals-total">
                <dt>Total</dt>
                <dd>{formatINR(total)}</dd>
              </div>
            </dl>
            <p className="checkout__summary-note">
              Prices in INR, inclusive of taxes. Complimentary insured delivery
              across India.
            </p>
            <Link href="/watches" className="link-line checkout__back">
              <ArrowLeft size={14} strokeWidth={1.5} aria-hidden="true" />
              Continue shopping
            </Link>
          </aside>
        </div>
      </div>
    </section>
  );
}
