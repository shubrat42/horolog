"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { clamp, cn } from "@/lib/utils";

export interface ImageSequenceProps {
  /** Ordered list of pre-rendered frame URLs. */
  frames: string[];
  /** Scroll progress from 0 to 1. Scroll down = forward, scroll up = back. */
  progress: number;
  className?: string;
  objectFit?: "cover" | "contain";
  /** Called once when the first frame has been decoded. */
  onLoad?: () => void;
  fallbackImage?: string;
  /** Number of frames around the current position to request first. */
  preloadCount?: number;
  ariaLabel?: string;
  loadingLabel?: string;
}

interface Dims {
  w: number;
  h: number;
  dpr: number;
}

const CHUNK_SIZE = 4;

/**
 * ImageSequence — draws pre-rendered WebP frames onto an HTML Canvas.
 *
 * - Only ONE canvas element is used (never one <img> per frame).
 * - The first frame and nearby frames load first; the rest stream in behind.
 * - If the exact frame is not ready, the nearest decoded frame is drawn.
 * - Redraws are scheduled with requestAnimationFrame and skipped when the
 *   frame index and canvas size have not changed.
 */
export default function ImageSequence({
  frames,
  progress,
  className,
  objectFit = "cover",
  onLoad,
  fallbackImage,
  preloadCount = 6,
  ariaLabel,
  loadingLabel = "Loading sequence",
}: ImageSequenceProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imagesRef = useRef<Array<HTMLImageElement | null>>([]);
  const pendingRef = useRef<Map<number, Promise<void>>>(new Map());
  const tokenRef = useRef(0);
  const rafRef = useRef(0);
  const dimsRef = useRef<Dims>({ w: 0, h: 0, dpr: 1 });
  const lastDrawnRef = useRef({ index: -1, w: 0, h: 0 });
  const firstReadyRef = useRef(false);
  const progressRef = useRef(clamp(progress, 0, 1));
  const onLoadRef = useRef(onLoad);

  const [ready, setReady] = useState(false);
  const [loadedCount, setLoadedCount] = useState(0);

  progressRef.current = clamp(progress, 0, 1);
  onLoadRef.current = onLoad;

  const total = frames.length;
  const targetIndex = total
    ? Math.round(progressRef.current * (total - 1))
    : 0;

  /* ---------------- Canvas drawing ---------------- */

  const drawNow = useCallback(() => {
    rafRef.current = 0;
    const canvas = canvasRef.current;
    if (!canvas || frames.length === 0) return;

    const { w, h, dpr } = dimsRef.current;
    if (w < 1 || h < 1) return;

    const images = imagesRef.current;
    const count = frames.length;
    const desired = Math.round(clamp(progressRef.current, 0, 1) * (count - 1));

    let index = desired;
    let image = images[desired];
    const isUsable = (candidate: HTMLImageElement | null | undefined) =>
      Boolean(candidate && candidate.complete && candidate.naturalWidth > 0);

    if (!isUsable(image)) {
      // Graceful fallback: draw the nearest decoded frame instead of blank.
      let bestIndex = -1;
      let bestDistance = Number.POSITIVE_INFINITY;
      for (let i = 0; i < count; i += 1) {
        if (isUsable(images[i])) {
          const distance = Math.abs(i - desired);
          if (distance < bestDistance) {
            bestDistance = distance;
            bestIndex = i;
          }
        }
      }
      if (bestIndex === -1) return;
      index = bestIndex;
      image = images[bestIndex];
    }

    if (!image) return;

    const last = lastDrawnRef.current;
    if (last.index === index && last.w === w && last.h === h) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    const iw = image.naturalWidth;
    const ih = image.naturalHeight;
    const scale =
      objectFit === "cover"
        ? Math.max(w / iw, h / ih)
        : Math.min(w / iw, h / ih);
    const drawW = iw * scale;
    const drawH = ih * scale;
    const dx = (w - drawW) / 2;
    const dy = (h - drawH) / 2;

    ctx.drawImage(image, dx, dy, drawW, drawH);
    lastDrawnRef.current = { index, w, h };
  }, [frames.length, objectFit]);

  const scheduleDraw = useCallback(() => {
    if (rafRef.current) return;
    rafRef.current = window.requestAnimationFrame(drawNow);
  }, [drawNow]);

  const measureCanvas = useCallback(() => {
    const wrapper = wrapperRef.current;
    const canvas = canvasRef.current;
    if (!wrapper || !canvas) return;

    const rect = wrapper.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const current = dimsRef.current;
    if (current.w === w && current.h === h && current.dpr === dpr) return;

    dimsRef.current = { w, h, dpr };
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    lastDrawnRef.current = { index: -1, w, h };
    scheduleDraw();
  }, [scheduleDraw]);

  /* ---------------- Frame loading ---------------- */

  const loadFrame = useCallback(
    (index: number): Promise<void> => {
      if (index < 0 || index >= frames.length) return Promise.resolve();

      const existing = imagesRef.current[index];
      if (existing && existing.complete && existing.naturalWidth > 0) {
        return Promise.resolve();
      }

      const pending = pendingRef.current;
      const inFlight = pending.get(index);
      if (inFlight) return inFlight;

      const token = tokenRef.current;
      let resolveFrame!: () => void;
      const promise = new Promise<void>((resolve) => {
        resolveFrame = resolve;
      });
      pending.set(index, promise);

      const img = new Image();
      img.decoding = "async";
      imagesRef.current[index] = img;

      img.onload = () => {
        pending.delete(index);
        if (token !== tokenRef.current) {
          resolveFrame();
          return;
        }
        setLoadedCount((count) => count + 1);
        if (!firstReadyRef.current) {
          firstReadyRef.current = true;
          setReady(true);
          onLoadRef.current?.();
        }
        scheduleDraw();
        resolveFrame();
      };

      img.onerror = () => {
        pending.delete(index);
        imagesRef.current[index] = null;
        resolveFrame();
      };

      img.src = frames[index];
      return promise;
    },
    [frames, scheduleDraw]
  );

  /* ---------------- Lifecycle: setup, progressive load, cleanup ---------------- */

  useEffect(() => {
    if (frames.length === 0) return;

    tokenRef.current += 1;
    const token = tokenRef.current;

    // Reset state for this frame set.
    imagesRef.current = new Array(frames.length).fill(null);
    pendingRef.current = new Map();
    firstReadyRef.current = false;
    lastDrawnRef.current = { index: -1, w: 0, h: 0 };
    dimsRef.current = { w: 0, h: 0, dpr: 1 };
    setReady(false);
    setLoadedCount(0);

    // Size the canvas and track layout changes.
    measureCanvas();
    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined" && wrapperRef.current) {
      observer = new ResizeObserver(measureCanvas);
      observer.observe(wrapperRef.current);
    }
    window.addEventListener("resize", measureCanvas);

    // Load first: frame 0, the current scroll position, and a few neighbours.
    const desired = Math.round(progressRef.current * (frames.length - 1));
    const radius = Math.max(2, Math.floor(preloadCount / 2));
    const seed = new Set<number>();
    for (let i = 0; i < Math.min(preloadCount, frames.length); i += 1) {
      seed.add(i);
    }
    for (let offset = -radius; offset <= radius; offset += 1) {
      const index = desired + offset;
      if (index >= 0 && index < frames.length) seed.add(index);
    }

    const sortedSeed = Array.from(seed).sort(
      (a, b) => Math.abs(a - desired) - Math.abs(b - desired)
    );

    const run = async () => {
      await Promise.all(sortedSeed.map((index) => loadFrame(index)));
      if (token !== tokenRef.current) return;

      // Stream the remaining frames in small batches, close to the playhead first.
      const remaining: number[] = [];
      for (let i = 0; i < frames.length; i += 1) {
        if (!seed.has(i)) remaining.push(i);
      }
      remaining.sort((a, b) => Math.abs(a - desired) - Math.abs(b - desired));

      for (let i = 0; i < remaining.length; i += CHUNK_SIZE) {
        if (token !== tokenRef.current) return;
        const chunk = remaining.slice(i, i + CHUNK_SIZE);
        await Promise.all(chunk.map((index) => loadFrame(index)));
      }
    };

    void run();

    return () => {
      tokenRef.current += 1;
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
      observer?.disconnect();
      window.removeEventListener("resize", measureCanvas);
      pendingRef.current.clear();
      // Release decoded images and cancel in-flight handlers.
      imagesRef.current.forEach((img) => {
        if (!img) return;
        img.onload = null;
        img.onerror = null;
        img.src = "";
      });
      imagesRef.current = [];
      lastDrawnRef.current = { index: -1, w: 0, h: 0 };
    };
  }, [frames, loadFrame, measureCanvas, preloadCount]);

  /* ---------------- Respond to scroll progress ---------------- */

  useEffect(() => {
    if (total === 0) return;
    scheduleDraw();
    // Prioritise the exact frame and its immediate neighbours as the user scrubs.
    for (const offset of [0, -1, 1, -2, 2]) {
      const index = targetIndex + offset;
      if (index >= 0 && index < total) void loadFrame(index);
    }
  }, [targetIndex, total, scheduleDraw, loadFrame]);

  const loadingRatio = total > 0 ? Math.min(1, loadedCount / total) : 0;

  return (
    <div
      ref={wrapperRef}
      className={cn("image-sequence", className)}
      data-ready={ready ? "true" : "false"}
      role={ariaLabel ? "img" : undefined}
      aria-label={ariaLabel}
    >
      {fallbackImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={fallbackImage}
          alt=""
          aria-hidden="true"
          className="image-sequence__fallback"
          draggable={false}
        />
      ) : null}

      <canvas ref={canvasRef} className="image-sequence__canvas" aria-hidden="true" />

      {!ready && total > 0 ? (
        <div className="image-sequence__loader" aria-hidden="true">
          <span className="image-sequence__loader-text">{loadingLabel}</span>
          <span className="image-sequence__loader-track">
            <span
              className="image-sequence__loader-fill"
              style={
                {
                  "--load-ratio": String(loadingRatio),
                } as CSSProperties
              }
            />
          </span>
        </div>
      ) : null}
    </div>
  );
}
