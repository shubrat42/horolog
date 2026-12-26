"use client";

import { Minus, Plus } from "lucide-react";
import { MAX_QTY } from "@/context/CartContext";
import { cn } from "@/lib/utils";

export default function QuantityStepper({
  quantity,
  onChange,
  label,
  className,
  compact = false,
}: {
  quantity: number;
  onChange: (quantity: number) => void;
  label: string;
  className?: string;
  compact?: boolean;
}) {
  return (
    <div className={cn("qty", compact && "qty--compact", className)} role="group" aria-label={`Quantity for ${label}`}>
      <button
        type="button"
        className="qty__btn"
        onClick={() => onChange(quantity - 1)}
        disabled={quantity <= 1}
        aria-label={`Decrease quantity of ${label}`}
      >
        <Minus size={compact ? 11 : 13} strokeWidth={1.6} aria-hidden="true" />
      </button>
      <span className="qty__value" aria-live="polite">
        {quantity}
      </span>
      <button
        type="button"
        className="qty__btn"
        onClick={() => onChange(quantity + 1)}
        disabled={quantity >= MAX_QTY}
        aria-label={`Increase quantity of ${label}`}
      >
        <Plus size={compact ? 11 : 13} strokeWidth={1.6} aria-hidden="true" />
      </button>
    </div>
  );
}
