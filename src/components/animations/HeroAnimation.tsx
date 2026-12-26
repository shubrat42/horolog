"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Button from "@/components/ui/Button";
import ImageSequence from "@/components/animations/ImageSequence";
import { useSequenceMode } from "@/hooks/useSequenceMode";
import { getSequenceFrames } from "@/lib/image-sequence";
import { loadGsap } from "@/lib/gsap-client";
import { storeConfig } from "@/config/store";
import { cn } from "@/lib/utils";

const HERO = storeConfig.home.hero;

export default function HeroAnimation() {
  const mode = useSequenceMode();
  const interactive = mode === "desktop" || mode === "mobile";
  const [progress, setProgress] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const frames = useMemo(
    () => (mode === "desktop" || mode === "mobile" ? getSequenceFrames("hero", mode) : []),
    [mode]
  );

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
              window.innerHeight * (window.innerWidth < 768 ? 0.9 : 1.2)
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

      if (typeof document !== "undefined" && "fonts" in document) {
        document.fonts.ready.then(() => {
          if (!cancelled) ScrollTrigger.refresh();
        });
      }
    };

    void run();

    return () => {
      cancelled = true;
      revert?.();
    };
  }, [interactive, mode]);

  const fallbackImage =
    mode === "mobile"
      ? "/images/hero/hero-poster-mobile.jpg"
      : "/images/hero/hero-poster.jpg";

  return (
    <>
      <section
        ref={sectionRef}
        className={cn("hero", interactive && "hero--interactive")}
        aria-labelledby="hero-title"
      >
        <div ref={stageRef} className="hero__stage">
          <div className="hero__media">
            {interactive ? (
              <ImageSequence
                frames={frames}
                progress={progress}
                fallbackImage={fallbackImage}
                objectFit="cover"
                preloadCount={8}
                loadingLabel="Opening the film"
                ariaLabel="Cinematic studio film of a two-tone dress watch with a champagne dial on dark stone. The camera moves slowly closer as the page scrolls."
              />
            ) : (
              <picture className="hero__fallback">
                <source
                  media="(max-width: 767px)"
                  srcSet="/images/hero/hero-poster-mobile.jpg"
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/hero/hero-poster.jpg"
                  alt="A two-tone dress watch with a champagne dial and brown leather strap, resting on dark stone in a warm studio."
                  fetchPriority="high"
                />
              </picture>
            )}
          </div>

          <div className="hero__scrim" aria-hidden="true" />

          <div className="hero__content container">
            <div className="hero__top">
              <p className="eyebrow eyebrow--light">{HERO.eyebrow}</p>
              <h1 id="hero-title" className="hero__title">
                <span>TIMELESS</span>
                <span>BY DESIGN.</span>
              </h1>
            </div>

            <div className="hero__bottom">
              <p className="hero__support">{HERO.supporting}</p>
              <div className="hero__ctas">
                <Button href={HERO.primaryCta.href} variant="light" icon>
                  {HERO.primaryCta.label}
                </Button>
                <Button href={HERO.secondaryCta.href} variant="outline-light" icon>
                  {HERO.secondaryCta.label}
                </Button>
              </div>
            </div>
          </div>

          <div className="hero__index" aria-hidden="true">
            <span className="hero__index-label">00</span>
            <div className="hero__track">
              {Array.from({ length: 13 }).map((_, index) => (
                <span
                  key={index}
                  className={cn(
                    "hero__tick",
                    index % 3 === 0 && "hero__tick--major"
                  )}
                  style={{ top: `${(index / 12) * 100}%` }}
                />
              ))}
              <span
                className="hero__marker"
                style={{ top: `${progress * 100}%` }}
              />
            </div>
            <span className="hero__index-label">60</span>
          </div>

          <div className="hero__cue" aria-hidden="true">
            <span className="hero__cue-line" />
            <span>Scroll to explore</span>
          </div>
        </div>
      </section>
      <div className="hero__sentinel" data-nav-sentinel aria-hidden="true" />
    </>
  );
}
