"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import ImageSequence from "@/components/animations/ImageSequence";
import { useSequenceMode } from "@/hooks/useSequenceMode";
import { getSequenceFrames } from "@/lib/image-sequence";
import { loadGsap } from "@/lib/gsap-client";
import { storeConfig } from "@/config/store";
import { clamp, cn } from "@/lib/utils";

const COPY = storeConfig.home.anatomy;

interface AnatomyLabel {
  id: string;
  label: string;
  note: string;
  x: number;
  y: number;
  side: "left" | "right";
  start: number;
  end: number;
}

const LABELS: AnatomyLabel[] = [
  {
    id: "crystal",
    label: "THE CRYSTAL",
    note: "Sapphire, cut to protect",
    x: 50,
    y: 14,
    side: "left",
    start: 0.045,
    end: 0.25,
  },
  {
    id: "dial",
    label: "THE DIAL",
    note: "Champagne sunray finish",
    x: 52,
    y: 34,
    side: "right",
    start: 0.28,
    end: 0.46,
  },
  {
    id: "movement",
    label: "THE MOVEMENT",
    note: "Gears, bridges, balance",
    x: 44,
    y: 55,
    side: "left",
    start: 0.47,
    end: 0.67,
  },
  {
    id: "crown",
    label: "THE CROWN",
    note: "Where winding begins",
    x: 68,
    y: 55,
    side: "right",
    start: 0.57,
    end: 0.81,
  },
  {
    id: "case",
    label: "THE CASE",
    note: "Steel, polished and brushed",
    x: 42,
    y: 71,
    side: "left",
    start: 0.29,
    end: 0.38,
  },
  {
    id: "bracelet",
    label: "THE BRACELET",
    note: "Leather, shaped to the wrist",
    x: 55,
    y: 86,
    side: "right",
    start: 0.69,
    end: 0.9,
  },
];

function labelOpacity(progress: number, start: number, end: number): number {
  const edge = 0.022;
  const fadeIn = clamp((progress - start) / edge, 0, 1);
  const fadeOut = clamp((end - progress) / edge, 0, 1);
  return Math.min(fadeIn, fadeOut);
}

function stageName(progress: number): string {
  if (progress < 0.07) return "Fully assembled";
  if (progress < 0.3) return "Crystal and bezel lift";
  if (progress < 0.4) return "Dial revealed";
  if (progress < 0.68) return "Movement exposed";
  if (progress < 0.82) return "Full separation";
  if (progress < 0.91) return "Components return";
  return "Reassembling";
}

export default function AnatomyAnimation() {
  const mode = useSequenceMode();
  const interactive = mode === "desktop" || mode === "mobile";
  const [progress, setProgress] = useState(0);
  const [shouldLoad, setShouldLoad] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const frames = useMemo(
    () =>
      mode === "desktop" || mode === "mobile"
        ? getSequenceFrames("anatomy", mode)
        : [],
    [mode]
  );

  /* Load the sequence only when the section approaches the viewport. */
  useEffect(() => {
    if (!interactive) return;
    const node = sectionRef.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      setShouldLoad(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: "1200px 0px 1200px 0px", threshold: 0 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [interactive]);

  /* Pin the stage and map scroll progress to the pre-rendered film. */
  useEffect(() => {
    if (!interactive) {
      setProgress(0);
      return;
    }
    let cancelled = false;
    let revert: (() => void) | undefined;

    const run = async () => {
      const { gsap, ScrollTrigger } = await loadGsap();
      if (cancelled || !sectionRef.current || !stageRef.current) return;

      ScrollTrigger.config({ ignoreMobileResize: true });

      const ctx = gsap.context(() => {
        ScrollTrigger.create({
          trigger: sectionRef.current,
          start: "top top",
          end: () =>
            `+=${Math.round(
              window.innerHeight * (window.innerWidth < 768 ? 2.6 : 3.2)
            )}`,
          pin: stageRef.current,
          pinSpacing: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          scrub: true,
          onUpdate: (self) => setProgress(self.progress),
          onRefresh: (self) => setProgress(self.progress),
        });
      }, sectionRef);

      revert = () => ctx.revert();

      window.requestAnimationFrame(() => {
        if (!cancelled) ScrollTrigger.refresh();
      });
    };

    void run();

    return () => {
      cancelled = true;
      revert?.();
    };
  }, [interactive, mode]);

  const frameCount = frames.length;
  const frameNumber = frameCount
    ? String(Math.round(progress * (frameCount - 1)) + 1).padStart(3, "0")
    : "001";
  const totalLabel = frameCount ? String(frameCount).padStart(3, "0") : "096";
  const poster =
    mode === "reduced"
      ? "/images/anatomy/anatomy-exploded.jpg"
      : "/images/anatomy/anatomy-poster.jpg";

  return (
    <section
      ref={sectionRef}
      id="anatomy"
      className={cn(
        "anatomy",
        interactive ? "anatomy--interactive" : "anatomy--static"
      )}
      aria-labelledby="anatomy-title"
    >
      <div ref={stageRef} className="anatomy__stage">
        <div className="anatomy__grid container">
          <div className="anatomy__copy">
            <p className="eyebrow eyebrow--light">{COPY.eyebrow}</p>
            <h2 id="anatomy-title" className="anatomy__title display">
              THE ANATOMY
              <br />
              OF TIME.
            </h2>
            <p className="anatomy__supporting">{COPY.supporting}</p>
            <p className="anatomy__note">
              {interactive
                ? COPY.note
                : "A still view of the exploded assembly. Motion is reduced by your device preference."}
            </p>

            {interactive ? (
              <div className="anatomy__status" aria-hidden="true">
                <span className="anatomy__status-label">{stageName(progress)}</span>
                <span className="anatomy__status-frame">
                  Frame {frameNumber} / {totalLabel}
                </span>
              </div>
            ) : null}
          </div>

          <div className="anatomy__visual">
            <div className="anatomy__canvas">
              {interactive ? (
                <>
                  {shouldLoad ? (
                    <ImageSequence
                      frames={frames}
                      progress={progress}
                      fallbackImage="/images/anatomy/anatomy-poster.jpg"
                      objectFit="cover"
                      preloadCount={8}
                      loadingLabel="Preparing the movement"
                      ariaLabel="A mechanical watch separates into its crystal, bezel, dial, movement, crown, case and strap as the page scrolls. The parts then come together again."
                    />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src="/images/anatomy/anatomy-poster.jpg"
                      alt=""
                      aria-hidden="true"
                      className="anatomy__fallback"
                    />
                  )}

                  {LABELS.map((item) => {
                    const opacity = labelOpacity(progress, item.start, item.end);
                    const style: CSSProperties = {
                      left: `${item.x}%`,
                      top: `${item.y}%`,
                      opacity,
                      visibility: opacity < 0.01 ? "hidden" : "visible",
                    };
                    return (
                      <div
                        key={item.id}
                        aria-hidden="true"
                        className={cn(
                          "anatomy-label",
                          `anatomy-label--${item.side}`
                        )}
                        style={style}
                      >
                        <span className="anatomy-label__dot" />
                        <span className="anatomy-label__line" />
                        <span className="anatomy-label__text">
                          <span className="anatomy-label__name">{item.label}</span>
                          <span className="anatomy-label__note">{item.note}</span>
                        </span>
                      </div>
                    );
                  })}

                  <div className="anatomy__fig" aria-hidden="true">
                    <span>Fig. 03</span>
                    <span>Calibre study</span>
                  </div>
                </>
              ) : (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={poster}
                    alt="Exploded view of a two-tone mechanical watch: crystal and bezel, dial with hands, movement, crown, case and brown leather strap suspended in order."
                    className="anatomy__fallback"
                  />
                  <div className="anatomy__fig">
                    <span>Fig. 03</span>
                    <span>Calibre study</span>
                  </div>
                </>
              )}
            </div>

            {!interactive ? (
              <ul className="anatomy__legend">
                {LABELS.map((item, index) => (
                  <li key={item.id}>
                    <span className="anatomy__legend-index" aria-hidden="true">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="anatomy__legend-name">{item.label}</span>
                    <span className="anatomy__legend-note">{item.note}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <ul className="sr-only">
                {LABELS.map((item) => (
                  <li key={item.id}>
                    {item.label}: {item.note}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {interactive ? (
          <div className="anatomy__progress container" aria-hidden="true">
            <span className="anatomy__progress-end">Assembled</span>
            <div className="anatomy__progress-track">
              <span
                className="anatomy__progress-fill"
                style={{ transform: `scaleX(${progress})` }}
              />
              <span
                className="anatomy__progress-head"
                style={{ left: `${progress * 100}%` }}
              />
            </div>
            <span className="anatomy__progress-end anatomy__progress-end--right">
              Separated
            </span>
          </div>
        ) : null}
      </div>
    </section>
  );
}
