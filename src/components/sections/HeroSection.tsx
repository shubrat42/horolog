"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Button from "@/components/ui/Button";
import { useDisplayMode } from "@/hooks/useDisplayMode";
import { storeConfig } from "@/config/store";
import { cn } from "@/lib/utils";
import type { WatchSceneStatus } from "@/lib/three/types";

const HeroWatch = dynamic(() => import("@/components/three/HeroWatch"), {
  ssr: false,
});

const HERO = storeConfig.home.hero;

type HeroPhase = "loading" | "ready" | "fallback";

/**
 * Homepage hero. The editorial composition stays; the old image film is
 * replaced by a real-time assembled watch (subtle, pointer-aware) with the
 * previous still as its loading and no-WebGL fallback.
 */
export default function HeroSection() {
  const mode = useDisplayMode();
  const interactive = mode === "desktop" || mode === "mobile";
  const [phase, setPhase] = useState<HeroPhase>("loading");

  useEffect(() => {
    if (!interactive) setPhase("fallback");
  }, [interactive]);

  const handleStatus = (status: WatchSceneStatus) => {
    if (status.phase === "ready") setPhase("ready");
    else if (status.phase === "fallback") setPhase("fallback");
  };

  return (
    <>
      <section
        className={cn(
          "hero",
          interactive && "hero--interactive",
          phase === "ready" && "hero--live"
        )}
        aria-labelledby="hero-title"
      >
        <div className="hero__stage">
          <div className="hero__media">
            <picture className="hero__fallback">
              <source
                media="(max-width: 767px)"
                srcSet="/images/hero/photo/hero-poster-mobile.jpg"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/hero/photo/hero-poster.jpg"
                alt="A concept mechanical watch with a champagne-gold fluted bezel, charcoal dial and steel-and-gold bracelet, shown against a dark studio background."
                fetchPriority="high"
                draggable={false}
              />
            </picture>

            {interactive ? (
              <HeroWatch
                key={mode}
                variant={mode}
                onStatus={handleStatus}
              />
            ) : null}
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
                <Button
                  href={HERO.secondaryCta.href}
                  variant="outline-light"
                  icon
                >
                  {HERO.secondaryCta.label}
                </Button>
              </div>
            </div>
          </div>

          {interactive && phase === "ready" ? (
            <p className="hero__live" aria-hidden="true">
              <span className="hero__live-dot" />
              The HOROLOG Concept
              <span className="hero__live-extra"> · Real-time 3D · Drag to turn</span>
            </p>
          ) : null}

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
