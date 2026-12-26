"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { getWatch } from "@/data/watches";
import type { Watch } from "@/types/product";

export const MAX_QTY = 5;
export const CART_STORAGE_KEY = "horolog-cart-v1";
export const ORDERS_STORAGE_KEY = "horolog-orders-v1";

interface StoredLine {
  slug: string;
  quantity: number;
}

export interface CartItem {
  watch: Watch;
  quantity: number;
  lineTotal: number;
}

interface CartContextValue {
  hydrated: boolean;
  items: CartItem[];
  count: number;
  subtotal: number;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  addItem: (slug: string, quantity?: number, options?: { open?: boolean }) => void;
  removeItem: (slug: string) => void;
  setQuantity: (slug: string, quantity: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function clampQty(value: number): number {
  if (!Number.isFinite(value)) return 1;
  return Math.max(1, Math.min(MAX_QTY, Math.round(value)));
}

/** Keep only known watches with a valid quantity, merging duplicates. */
function sanitize(raw: unknown): StoredLine[] {
  if (!Array.isArray(raw)) return [];
  const merged = new Map<string, number>();
  for (const entry of raw) {
    if (!entry || typeof entry !== "object") continue;
    const slug = (entry as { slug?: unknown }).slug;
    const quantity = Number((entry as { quantity?: unknown }).quantity ?? 1);
    if (typeof slug !== "string" || !getWatch(slug)) continue;
    merged.set(slug, clampQty((merged.get(slug) ?? 0) + clampQty(quantity)));
  }
  return Array.from(merged, ([slug, quantity]) => ({ slug, quantity }));
}

function readStored(): StoredLine[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    return raw ? sanitize(JSON.parse(raw)) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<StoredLine[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const announceTimer = useRef<number | null>(null);

  // Load the saved bag once on the client.
  useEffect(() => {
    setLines(readStored());
    setHydrated(true);
  }, []);

  // Persist after hydration so the server HTML and first client render match.
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(lines));
    } catch {
      /* Storage can be full or blocked; the bag still works in memory. */
    }
  }, [lines, hydrated]);

  // Keep the bag in step with other tabs.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === CART_STORAGE_KEY) setLines(readStored());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(
    () => () => {
      if (announceTimer.current) window.clearTimeout(announceTimer.current);
    },
    []
  );

  const announce = useCallback((message: string) => {
    setAnnouncement("");
    if (announceTimer.current) window.clearTimeout(announceTimer.current);
    announceTimer.current = window.setTimeout(() => setAnnouncement(message), 60);
  }, []);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const addItem = useCallback(
    (slug: string, quantity = 1, options?: { open?: boolean }) => {
      const watch = getWatch(slug);
      if (!watch) return;
      const amount = clampQty(quantity);
      setLines((current) => {
        const existing = current.find((line) => line.slug === slug);
        if (existing) {
          return current.map((line) =>
            line.slug === slug
              ? { ...line, quantity: clampQty(line.quantity + amount) }
              : line
          );
        }
        return [...current, { slug, quantity: amount }];
      });
      announce(`${watch.brand} ${watch.model} added to your bag.`);
      if (options?.open !== false) setIsOpen(true);
    },
    [announce]
  );

  const removeItem = useCallback(
    (slug: string) => {
      const watch = getWatch(slug);
      setLines((current) => current.filter((line) => line.slug !== slug));
      if (watch) announce(`${watch.brand} ${watch.model} removed from your bag.`);
    },
    [announce]
  );

  const setQuantity = useCallback((slug: string, quantity: number) => {
    const next = clampQty(quantity);
    setLines((current) =>
      current.map((line) => (line.slug === slug ? { ...line, quantity: next } : line))
    );
  }, []);

  const clearCart = useCallback(() => setLines([]), []);

  const items = useMemo<CartItem[]>(
    () =>
      lines.flatMap((line) => {
        const watch = getWatch(line.slug);
        if (!watch) return [];
        return [{ watch, quantity: line.quantity, lineTotal: watch.price * line.quantity }];
      }),
    [lines]
  );

  const count = useMemo(() => items.reduce((sum, item) => sum + item.quantity, 0), [items]);
  const subtotal = useMemo(() => items.reduce((sum, item) => sum + item.lineTotal, 0), [items]);

  const value = useMemo<CartContextValue>(
    () => ({
      hydrated,
      items,
      count,
      subtotal,
      isOpen,
      openCart,
      closeCart,
      addItem,
      removeItem,
      setQuantity,
      clearCart,
    }),
    [
      hydrated,
      items,
      count,
      subtotal,
      isOpen,
      openCart,
      closeCart,
      addItem,
      removeItem,
      setQuantity,
      clearCart,
    ]
  );

  return (
    <CartContext.Provider value={value}>
      {children}
      <p className="sr-only" role="status" aria-live="polite">
        {announcement}
      </p>
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used inside <CartProvider>.");
  }
  return context;
}
