"use client";

/**
 * Loads GSAP and ScrollTrigger only in the browser, after hydration. Keeping
 * the import dynamic avoids any server-side access to browser globals.
 */
export async function loadGsap() {
  const gsapModule = await import("gsap");
  const scrollTriggerModule = await import("gsap/ScrollTrigger");
  const gsap = gsapModule.default;
  const ScrollTrigger = scrollTriggerModule.ScrollTrigger;
  gsap.registerPlugin(ScrollTrigger);
  return { gsap, ScrollTrigger };
}
