"use client";

import type { ComponentKey, WatchLabelDef } from "@/lib/three/types";
import { cn } from "@/lib/utils";

export interface WatchPartLabelsProps {
  items: WatchLabelDef[];
  copy: Record<ComponentKey, { label: string; note: string }>;
}

/**
 * HTML component labels for the 3D watch. Positions and opacity are written
 * directly to these nodes every frame by the scene loop (via data-watch-label)
 * so React never re-renders while scrolling.
 */
export default function WatchPartLabels({ items, copy }: WatchPartLabelsProps) {
  return (
    <div className="watch-labels" aria-hidden="true">
      {items.map((item) => (
        <div
          key={item.id}
          data-watch-label={item.id}
          className={cn("watch-label", `watch-label--${item.side}`)}
          style={{ opacity: 0, visibility: "hidden" }}
        >
          <span className="watch-label__dot" />
          <span className="watch-label__line" />
          <span className="watch-label__text">
            <span className="watch-label__name">{copy[item.id].label}</span>
            <span className="watch-label__note">{copy[item.id].note}</span>
          </span>
        </div>
      ))}
    </div>
  );
}
