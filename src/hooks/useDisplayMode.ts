"use client";

import { useEffect, useState } from "react";

export type DisplayMode = "desktop" | "mobile" | "reduced";

/**
 * Resolves after mount so the correct 3D profile is chosen on the client.
 * Returns null during SSR and the first paint (the fallback poster covers it).
 * Respects prefers-reduced-motion; no 3D scene is created in that mode.
 */
export function useDisplayMode(): DisplayMode | null {
  const [mode, setMode] = useState<DisplayMode | null>(null);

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
