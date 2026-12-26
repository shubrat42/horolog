"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { useDisplayMode } from "@/hooks/useDisplayMode";
import { storeConfig } from "@/config/store";
import { cn } from "@/lib/utils";
import { STAGES } from "@/lib/three/watchPositions";

const AnatomyWatch = dynamic(() => import("@/components/three/AnatomyWatch"), {
  ssr: false,
});

const COPY = storeConfig.home.anatomy;

const COMPONENT_ORDER = [
  "case",
  "bezel",
  "crystal",
  "crown",
  "dial",
  "hands",
  "movement",
  "caseback",
  "bracelet",
] as const;

/**
 * Section 3 — The Anatomy of Time.
 *
 * The interactive presentation is a pinned, scroll-scrubbed real-time 3D
 * scene (AnatomyWatch). If WebGL is unavailable, the model fails, or the
 * visitor prefers reduced motion, the section renders a still poster, the
 * editorial copy and a plain component legend — never an empty canvas.
 */
export default function AnatomySection() {
  const mode = useDisplayMode();
  const interactive = mode === "desktop" || mode === "mobile";
  const variant = mode === "mobile" ? "mobile" : "desktop";

  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [stage, setStage] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  const live = interactive && !failed;

  useEffect(() => {
    if (!interactive) {
      setFailed(false);
      setReady(false);
      setStage(0);
    }
  }, [interactive]);

  const handleFallback = () => {
    setFailed(true);
    setReady(false);
  };

  const activeStage = COPY.stages[stage] ?? COPY.stages[0];
  // Static presentation (reduced motion or failed WebGL) shows the exploded study.
  const staticPoster = "/images/anatomy/anatomy-exploded.jpg";

  const staticNote =
    mode === "reduced"
      ? "A still view of the concept assembly. Motion is reduced by your device preference."
      : failed
        ? "The real-time 3D scene could not start on this device. A still, illustrated study is shown instead."
        : "A real-time 3D concept model of the watch.";

  return (
    <section
      ref={sectionRef}
      id="anatomy"
      className={cn(
        "anatomy",
        live ? "anatomy--interactive" : "anatomy--static",
        failed && "anatomy--fallback"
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

            {live ? (
              <div className="anatomy__stage-detail">
                <p className="anatomy__stage-kicker">
                  {String(stage + 1).padStart(2, "0")} · {activeStage.tag}
                </p>
                <p className="anatomy__stage-title">{activeStage.title}</p>
                <p className="anatomy__stage-body">{activeStage.description}</p>
              </div>
            ) : (
              <p className="anatomy__note">{staticNote}</p>
            )}

            {live ? (
              <ol className="anatomy__stages" aria-label="Stages of the anatomy study">
                {COPY.stages.map((item, index) => (
                  <li
                    key={item.nav}
                    className={cn(
                      "anatomy__stage-item",
                      index === stage && "is-active",
                      index < stage && "is-past"
                    )}
                    aria-current={index === stage ? "step" : undefined}
                  >
                    <span className="anatomy__stage-num">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="anatomy__stage-name">{item.nav}</span>
                  </li>
                ))}
              </ol>
            ) : null}
          </div>

          <div className="anatomy__visual">
            <div className={cn("anatomy__canvas", live && ready && "is-live")}>
              {live ? (
                <>
                  {/* Still poster sits under the canvas until the first frame */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/anatomy/anatomy-poster.jpg"
                    alt=""
                    aria-hidden="true"
                    className="anatomy__poster"
                    draggable={false}
                  />
                  <AnatomyWatch
                    sectionRef={sectionRef}
                    stageRef={stageRef}
                    variant={variant}
                    onReady={() => setReady(true)}
                    onFallback={handleFallback}
                    onStage={setStage}
                  />
                </>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={staticPoster}
                  alt="Exploded view of the HOROLOG concept watch: crystal, fluted gold bezel, dial with hands, movement, case, crown and bracelet separated in order."
                  className="anatomy__poster anatomy__poster--static"
                  draggable={false}
                />
              )}

              <div className="anatomy__fig" aria-hidden="true">
                <span>{COPY.figLabel}</span>
                <span>{COPY.figNote}</span>
              </div>

              {live ? (
                <p className="anatomy__hint" aria-hidden="true">
                  <span className="anatomy__hint-line" />
                  {ready ? COPY.liveNote : "Loading the real-time model"}
                </p>
              ) : (
                <p className="anatomy__badge" aria-hidden="true">
                  Still view · 3D paused
                </p>
              )}
            </div>

            {!live ? (
              <>
                <ul className="anatomy__legend">
                  {COMPONENT_ORDER.map((key, index) => (
                    <li key={key}>
                      <span className="anatomy__legend-index" aria-hidden="true">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="anatomy__legend-name">
                        {COPY.components[key].label}
                      </span>
                      <span className="anatomy__legend-note">
                        {COPY.components[key].note}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="anatomy__disclaimer">{COPY.sceneNote}</p>
              </>
            ) : (
              <ul className="sr-only">
                {COMPONENT_ORDER.map((key) => (
                  <li key={key}>
                    {COPY.components[key].label}: {COPY.components[key].note}
                  </li>
                ))}
                <li>{COPY.sceneNote}</li>
              </ul>
            )}
          </div>
        </div>

        {live ? (
          <>
            <div className="anatomy__caption">
              <div className="anatomy__caption-head">
                <span className="anatomy__caption-count">
                  {String(stage + 1).padStart(2, "0")} /{" "}
                  {String(COPY.stages.length).padStart(2, "0")}
                </span>
                <span className="anatomy__caption-tag">{activeStage.tag}</span>
              </div>
              <p className="anatomy__caption-title">{activeStage.title}</p>
              <p className="anatomy__caption-body">{activeStage.description}</p>
            </div>

            <div className="anatomy__progress container" aria-hidden="true">
              <span className="anatomy__progress-end">Assembled</span>
              <div className="anatomy__progress-track">
                {STAGES.slice(1).map((item) => (
                  <span
                    key={item.key}
                    className="anatomy__progress-tick"
                    style={{ left: `${item.start * 100}%` }}
                  />
                ))}
                <span className="anatomy__progress-fill" />
                <span className="anatomy__progress-head" />
              </div>
              <span className="anatomy__progress-end anatomy__progress-end--right">
                Reassembled
              </span>
            </div>
          </>
        ) : null}
      </div>
    </section>
  );
}
