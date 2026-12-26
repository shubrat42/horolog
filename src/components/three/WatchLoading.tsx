"use client";

import { cn } from "@/lib/utils";

export interface WatchLoadingProps {
  label?: string;
  /** 0..1 download ratio; values below 0 show an indeterminate line. */
  ratio?: number;
  compact?: boolean;
  className?: string;
}

/**
 * Quiet loader for the real-time watch. It sits over the still fallback image
 * so the page never shows an empty canvas while the GLB downloads.
 */
export default function WatchLoading({
  label = "Preparing the timepiece",
  ratio = -1,
  compact = false,
  className,
}: WatchLoadingProps) {
  const determinate = ratio >= 0;
  return (
    <div
      className={cn("watch-loading", compact && "watch-loading--compact", className)}
      role="status"
      aria-live="polite"
    >
      <span className="watch-loading__mark" aria-hidden="true">
        H
      </span>
      <span className="watch-loading__label">{label}</span>
      <span
        className={cn(
          "watch-loading__track",
          determinate && "watch-loading__track--determinate"
        )}
        aria-hidden="true"
      >
        <span
          className="watch-loading__fill"
          style={determinate ? { transform: `scaleX(${Math.max(0.04, Math.min(1, ratio))})` } : undefined}
        />
      </span>
    </div>
  );
}
