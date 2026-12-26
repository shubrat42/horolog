"use client";

import { useEffect, useState } from "react";

export type SequenceMode = "desktop" | "mobile" | "reduced";

/**
 * Resolves after mount so the correct frame set is chosen on the client.
 * Returns null during SSR and the first paint (the poster image covers it).
 */
export function useSequenceMode(): SequenceMode | null {
  const [mode, setMode] = useState<SequenceMode | null>(null);

  useEffect(() => {
    const mobileQuery = window.matchMedia("(max-width: 767px)");
    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const update = () => {
      if (reduceQuery.matches) setMode("reduced");
      else if (mobileQuery.matches) setMode("mobile");
      else setMode("desktop");
    };

    update();
    mobileQuery.addEventListener("change", update);
    reduceQuery.addEventListener("change", update);
    return () => {
      mobileQuery.removeEventListener("change", update);
      reduceQuery.removeEventListener("change", update);
    };
  }, []);

  return mode;
}
