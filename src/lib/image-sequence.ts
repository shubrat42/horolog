export type SequenceName = "hero" | "anatomy";
export type SequenceVariant = "desktop" | "mobile";

export const SEQUENCE_FRAME_COUNTS = {
  hero: { desktop: 48, mobile: 40 },
  anatomy: { desktop: 96, mobile: 72 },
} as const;

const cache = new Map<string, string[]>();

/**
 * Returns the pre-rendered frame URLs for a sequence. Frames live in
 * /public/animations/<name>/<variant>/frame-001.webp … and are drawn by the
 * HTML Canvas in ImageSequence.tsx. No 3D rendering happens in the browser.
 */
export function getSequenceFrames(
  name: SequenceName,
  variant: SequenceVariant
): string[] {
  const key = `${name}-${variant}`;
  const cached = cache.get(key);
  if (cached) return cached;

  const total = SEQUENCE_FRAME_COUNTS[name][variant];
  const frames = Array.from(
    { length: total },
    (_, index) =>
      `/animations/${name}/${variant}/frame-${String(index + 1).padStart(3, "0")}.webp`
  );
  cache.set(key, frames);
  return frames;
}
