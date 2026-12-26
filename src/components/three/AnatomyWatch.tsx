"use client";

import {
  useEffect,
  useRef,
  useState,
  type RefObject,
} from "react";
import * as THREE from "three";
import type { gsap } from "gsap";
import type { ScrollTrigger as ScrollTriggerType } from "gsap/ScrollTrigger";
import WatchLoading from "@/components/three/WatchLoading";
import WatchPartLabels from "@/components/three/WatchPartLabels";
import { storeConfig } from "@/config/store";
import { loadGsap } from "@/lib/gsap-client";
import {
  getRootGroup,
  isWebGLAvailable,
  loadWatchModel,
} from "@/lib/three/loadWatchModel";
import { prepareWatchMaterials, type WatchMaterialAssets } from "@/lib/three/watchMaterials";
import {
  applyCameraRig,
  createStudioEnvironment,
  createWatchLights,
  createWatchRenderer,
  type StudioEnvironment,
} from "@/lib/three/watchEnvironment";
import { buildWatchTimeline } from "@/lib/three/watchTimeline";
import { createWatchParts, disposeWatchRoot, resetWatchParts } from "@/lib/three/watchParts";
import {
  WATCH_LABELS,
  createInitialRig,
  labelOpacity,
  stageIndexAt,
} from "@/lib/three/watchPositions";
import type { CameraRig, ViewerVariant, WatchParts } from "@/lib/three/types";

const COPY = storeConfig.home.anatomy;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Free-look limits, in degrees, added on top of the scripted camera orbit. */
const ORBIT_YAW_LIMIT = 70;
const ORBIT_PITCH_MIN = -26;
const ORBIT_PITCH_MAX = 26;

export interface AnatomyWatchProps {
  sectionRef: RefObject<HTMLElement | null>;
  stageRef: RefObject<HTMLDivElement | null>;
  variant: ViewerVariant;
  onReady?: () => void;
  onFallback?: (reason: string) => void;
  onStage?: (index: number) => void;
}

const LABEL_ANCHORS = WATCH_LABELS.map((def) => ({
  def,
  local: new THREE.Vector3(def.anchor[0], def.anchor[1], def.anchor[2]),
}));

/**
 * The real-time 3D anatomy scene.
 *
 * Owns:
 *  - one WebGL renderer + one studio environment (disposed on unmount)
 *  - one parsed copy of the watch GLB and its object registry
 *  - one GSAP timeline, scrubbed by one pinned ScrollTrigger
 *  - the per-frame camera pose, HTML label projection and progress variable
 *
 * On failure it calls onFallback so the section can switch to its static
 * poster + legend presentation; it never leaves an empty canvas.
 */
export default function AnatomyWatch({
  sectionRef,
  stageRef,
  variant,
  onReady,
  onFallback,
  onStage,
}: AnatomyWatchProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onReadyRef = useRef(onReady);
  const onFallbackRef = useRef(onFallback);
  const onStageRef = useRef(onStage);
  onReadyRef.current = onReady;
  onFallbackRef.current = onFallback;
  onStageRef.current = onStage;

  const [phase, setPhase] = useState<"loading" | "ready" | "fallback">("loading");
  const [ratio, setRatio] = useState(-1);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!wrap || !canvas || !section || !stage) return;

    if (!isWebGLAvailable()) {
      setPhase("fallback");
      onFallbackRef.current?.("webgl");
      return;
    }

    let destroyed = false;
    let raf = 0;
    let parts: WatchParts | null = null;
    let root: THREE.Group | null = null;
    let materialAssets: WatchMaterialAssets | null = null;
    let timeline: gsap.core.Timeline | null = null;
    let scrollTrigger: ScrollTriggerType | null = null;
    let gsapContext: gsap.Context | null = null;
    let visible = true;
    let pageVisible = !document.hidden;
    let lastStage = -1;
    let lastFrame = performance.now();
    let sweep = 0;

    // Dragging adds a free-look orbit around the watch without fighting the
    // pinned scroll: scroll owns the disassembly, drag only turns the view.
    const orbit = { yaw: 0, pitch: 0, tYaw: 0, tPitch: 0, vYaw: 0, vPitch: 0 };
    let drag: { id: number; x: number; y: number; t: number } | null = null;

    const rig = createInitialRig(variant);
    const viewRig: CameraRig = { ...rig };
    const projection = new THREE.Vector3();
    type LabelSide = "left" | "right" | "top" | "bottom";
    interface LabelNode {
      el: HTMLElement;
      chip: HTMLElement | null;
      index: number;
      side: LabelSide;
      width: number;
      height: number;
    }
    let labelNodes: LabelNode[] = [];
    let bboxGap = 14;
    /** CSS: the chip starts at var(--leader) + 15px from the anchor. */
    const CHIP_OFFSET = 15;
    const MIN_LEADER = 18;

    // If the GL context cannot be created, fall back to the static poster and
    // legend instead of throwing inside the effect.
    let renderer: THREE.WebGLRenderer;
    let environment: StudioEnvironment;
    try {
      renderer = createWatchRenderer(canvas, variant === "mobile" ? 1.4 : 1.75);
      environment = createStudioEnvironment(renderer);
    } catch {
      setPhase("fallback");
      onFallbackRef.current?.("webgl");
      return;
    }
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 140);
    scene.environment = environment.texture;
    scene.environmentIntensity = 1.0;
    createWatchLights(scene);

    const fail = (reason: string) => {
      if (destroyed) return;
      setPhase("fallback");
      onFallbackRef.current?.(reason);
    };

    const measureLabels = () => {
      bboxGap = Math.max(8, Math.min(16, window.innerWidth * 0.011));
      for (const node of labelNodes) {
        if (!node.chip) continue;
        node.width = node.chip.offsetWidth;
        node.height = node.chip.offsetHeight;
      }
    };

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width));
      const h = Math.max(1, Math.round(rect.height));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      applyCameraRig(camera, rig);
      measureLabels();
    };
    resize();

    const resizeObserver =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    resizeObserver?.observe(wrap);

    const intersectionObserver =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              visible = entries.some((entry) => entry.isIntersecting);
            },
            { rootMargin: "300px 0px", threshold: 0.01 }
          )
        : null;
    intersectionObserver?.observe(section);

    const onVisibility = () => {
      pageVisible = !document.hidden;
    };
    document.addEventListener("visibilitychange", onVisibility);

    const onContextLost = (event: Event) => {
      event.preventDefault();
      fail("context-lost");
    };
    canvas.addEventListener("webglcontextlost", onContextLost);

    /* ---------------- drag to look around ---------------- */

    const onCanvasPointerDown = (event: PointerEvent) => {
      if (drag) return;
      if (event.pointerType === "mouse" && event.button !== 0) return;
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY, t: performance.now() };
      orbit.tYaw = orbit.yaw;
      orbit.tPitch = orbit.pitch;
      orbit.vYaw = 0;
      orbit.vPitch = 0;
      wrap.classList.add("is-dragging");
      try {
        canvas.setPointerCapture(event.pointerId);
      } catch {
        /* capture is best-effort */
      }
      // Touch keeps native vertical scrolling (touch-action: pan-y in CSS).
      if (event.pointerType !== "touch") event.preventDefault();
    };

    const onCanvasPointerMove = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.id) return;
      const now = performance.now();
      const dt = Math.max(8, now - drag.t) / 1000;
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      drag.x = event.clientX;
      drag.y = event.clientY;
      drag.t = now;
      // Drag like a hand on the watch: it turns with the pointer.
      orbit.tYaw = clamp(orbit.tYaw - dx * 0.17, -ORBIT_YAW_LIMIT, ORBIT_YAW_LIMIT);
      orbit.tPitch = clamp(orbit.tPitch + dy * 0.11, ORBIT_PITCH_MIN, ORBIT_PITCH_MAX);
      orbit.vYaw = clamp(orbit.vYaw * 0.55 + ((-dx * 0.17) / dt) * 0.45, -160, 160);
      orbit.vPitch = clamp(orbit.vPitch * 0.55 + ((dy * 0.11) / dt) * 0.45, -90, 90);
    };

    const endOrbitDrag = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.id) return;
      // A held-still release should not fling the view.
      if (performance.now() - drag.t > 90) {
        orbit.vYaw = 0;
        orbit.vPitch = 0;
      }
      drag = null;
      wrap.classList.remove("is-dragging");
      try {
        canvas.releasePointerCapture(event.pointerId);
      } catch {
        /* capture is best-effort */
      }
    };

    const onCanvasDoubleClick = () => {
      orbit.tYaw = 0;
      orbit.tPitch = 0;
      orbit.vYaw = 0;
      orbit.vPitch = 0;
    };

    canvas.addEventListener("pointerdown", onCanvasPointerDown);
    canvas.addEventListener("pointermove", onCanvasPointerMove);
    canvas.addEventListener("pointerup", endOrbitDrag);
    canvas.addEventListener("pointercancel", endOrbitDrag);
    canvas.addEventListener("dblclick", onCanvasDoubleClick);

    const partBox = new THREE.Box3();
    const boxCorner = new THREE.Vector3();

    type ScreenBounds = { left: number; right: number; top: number; bottom: number };

    /** Screen-space bounds of a part (used when the watch fills the canvas). */
    const partBounds = (part: THREE.Object3D | undefined, width: number, height: number) => {
      if (!part) return null;
      partBox.setFromObject(part);
      if (partBox.isEmpty()) return null;
      let left = Infinity;
      let right = -Infinity;
      let top = Infinity;
      let bottom = -Infinity;
      for (let i = 0; i < 8; i += 1) {
        boxCorner.set(
          i & 1 ? partBox.max.x : partBox.min.x,
          i & 2 ? partBox.max.y : partBox.min.y,
          i & 4 ? partBox.max.z : partBox.min.z
        );
        boxCorner.project(camera);
        if (boxCorner.z < -1 || boxCorner.z > 1) continue;
        const px = (boxCorner.x * 0.5 + 0.5) * width;
        const py = (-boxCorner.y * 0.5 + 0.5) * height;
        left = Math.min(left, px);
        right = Math.max(right, px);
        top = Math.min(top, py);
        bottom = Math.max(bottom, py);
      }
      return Number.isFinite(left) && Number.isFinite(right)
        ? { left, right, top, bottom }
        : null;
    };

    /**
     * Screen-space bounds of every mesh in the watch, so label chips can sit
     * clear of the whole silhouette. Projects each mesh's own bounding box
     * (a world-space box for the exploded assembly would clip against the
     * camera and give wrong edges).
     */
    const watchBoundsOf = (group: THREE.Object3D, width: number, height: number) => {
      let left = Infinity;
      let right = -Infinity;
      let top = Infinity;
      let bottom = -Infinity;
      group.traverse((child) => {
        const mesh = child as THREE.Mesh;
        if (!mesh.isMesh || !mesh.geometry) return;
        if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
        const bb = mesh.geometry.boundingBox;
        if (!bb) return;
        for (let i = 0; i < 8; i += 1) {
          boxCorner.set(
            i & 1 ? bb.max.x : bb.min.x,
            i & 2 ? bb.max.y : bb.min.y,
            i & 4 ? bb.max.z : bb.min.z
          );
          boxCorner.applyMatrix4(mesh.matrixWorld).project(camera);
          if (boxCorner.z < -1 || boxCorner.z > 1) continue;
          const px = (boxCorner.x * 0.5 + 0.5) * width;
          const py = (-boxCorner.y * 0.5 + 0.5) * height;
          left = Math.min(left, px);
          right = Math.max(right, px);
          top = Math.min(top, py);
          bottom = Math.max(bottom, py);
        }
      });
      return Number.isFinite(left) && Number.isFinite(right)
        ? { left, right, top, bottom }
        : null;
    };

    const updateLabels = (progress: number, width: number, height: number) => {
      if (!parts) return;
      const placed: Array<{ left: number; right: number; top: number; bottom: number }> = [];
      const edge = 6;
      // Whole-watch screen bounds, computed once per frame when a label shows.
      let watchBounds: ScreenBounds | null | undefined;
      for (const node of labelNodes) {
        const { def } = LABEL_ANCHORS[node.index];
        const { el } = node;
        const opacity = labelOpacity(progress, def.start, def.end);
        if (opacity <= 0.002) {
          if (el.style.visibility !== "hidden") {
            el.style.visibility = "hidden";
            el.style.opacity = "0";
          }
          continue;
        }
        projection.copy(LABEL_ANCHORS[node.index].local);
        parts.objects[def.part].localToWorld(projection);
        projection.project(camera);
        const inView =
          projection.z > -1 &&
          projection.z < 1 &&
          Math.abs(projection.x) < 0.95 &&
          Math.abs(projection.y) < 0.93;
        const value = inView ? opacity : 0;
        const x = (projection.x * 0.5 + 0.5) * width;
        const rawY = (-projection.y * 0.5 + 0.5) * height;

        // Keep each chip clear of the watch silhouette. Try, in order: the
        // label's designed side, the other side, then above and below the
        // watch (vertical leader) — whichever fits. The leader grows until the
        // chip sits past the whole model on that side.
        if (watchBounds === undefined) {
          watchBounds = root ? watchBoundsOf(root, width, height) : null;
        }
        const watch = watchBounds ?? null;
        const leaderFor = (dir: LabelSide, bounds: ScreenBounds | null) => {
          let clear = MIN_LEADER;
          if (bounds) {
            if (dir === "right") clear = bounds.right + bboxGap - x - CHIP_OFFSET;
            else if (dir === "left") clear = x - bounds.left + bboxGap - CHIP_OFFSET;
            else if (dir === "top") clear = rawY - bounds.top + bboxGap - CHIP_OFFSET;
            else clear = bounds.bottom + bboxGap - rawY - CHIP_OFFSET;
          }
          return Math.max(MIN_LEADER, clear);
        };
        const fits = (dir: LabelSide, leaderLen: number) => {
          if (dir === "right") return x + CHIP_OFFSET + leaderLen + node.width <= width - edge;
          if (dir === "left") return x - CHIP_OFFSET - leaderLen - node.width >= edge;
          if (dir === "top") return rawY - leaderLen - CHIP_OFFSET - node.height >= edge;
          return rawY + leaderLen + CHIP_OFFSET + node.height <= height - edge;
        };
        const preferred = def.side;
        const opposite: LabelSide = preferred === "right" ? "left" : "right";
        let chosen: LabelSide | null = null;
        let leader = MIN_LEADER;
        for (const dir of [preferred, opposite] as LabelSide[]) {
          const len = leaderFor(dir, watch);
          if (fits(dir, len)) {
            chosen = dir;
            leader = len;
            break;
          }
        }
        if (!chosen) {
          const topLen = leaderFor("top", watch);
          const bottomLen = leaderFor("bottom", watch);
          const topFits = fits("top", topLen);
          const bottomFits = fits("bottom", bottomLen);
          if (topFits && (!bottomFits || topLen <= bottomLen)) {
            chosen = "top";
            leader = topLen;
          } else if (bottomFits) {
            chosen = "bottom";
            leader = bottomLen;
          }
        }
        if (!chosen) {
          // The watch fills the canvas on every side: clear just the named
          // part, then clamp the chip inside the canvas.
          const part = partBounds(parts.objects[def.part], width, height);
          const fallbackSide: LabelSide = x > width / 2 ? "left" : "right";
          const partLeader = leaderFor(fallbackSide, part);
          const room =
            fallbackSide === "right"
              ? width - edge - node.width - x - CHIP_OFFSET
              : x - edge - node.width - CHIP_OFFSET;
          chosen = fallbackSide;
          leader = Math.max(10, Math.min(partLeader, room));
        }
        const side: LabelSide = chosen;
        if (side !== node.side) {
          node.side = side;
          for (const dir of ["left", "right", "top", "bottom"] as LabelSide[]) {
            el.classList.toggle(`watch-label--${dir}`, side === dir);
          }
        }

        // Place the chip, clamp it inside the canvas, then nudge it clear of
        // any chip already placed this frame.
        const half = node.height / 2 + 5;
        let y: number;
        let chipLeft: number;
        let chipShift = 0;
        // Vertical callouts keep the element on the anchor and let CSS place
        // the chip above/below it; horizontal ones centre the chip on y.
        let anchorY: number | null = null;
        if (side === "top" || side === "bottom") {
          chipLeft = Math.min(width - edge - node.width, Math.max(edge, x - node.width / 2));
          chipShift = chipLeft + node.width / 2 - x;
          const chipTop =
            side === "top"
              ? rawY - leader - CHIP_OFFSET - node.height
              : rawY + leader + CHIP_OFFSET;
          y = chipTop + node.height / 2;
          anchorY = rawY;
        } else {
          chipLeft =
            side === "right" ? x + CHIP_OFFSET + leader : x - CHIP_OFFSET - leader - node.width;
          y = Math.min(height - half, Math.max(half, rawY));
        }
        const homeY = y;
        const chipRight = chipLeft + node.width;
        for (const prev of placed) {
          const overlapX = chipLeft < prev.right + 6 && chipRight > prev.left - 6;
          if (!overlapX) continue;
          if (y + half > prev.top && y - half < prev.bottom) {
            const below = prev.bottom + half + 4;
            const above = prev.top - half - 4;
            y = below <= height - half ? below : above >= half ? above : below;
          }
        }
        y = Math.min(height - half, Math.max(half, y));
        placed.push({ left: chipLeft, right: chipRight, top: y - half, bottom: y + half });
        el.style.setProperty("--chip-shift", `${chipShift.toFixed(1)}px`);
        el.style.setProperty("--leader", `${leader.toFixed(1)}px`);
        const yEl = anchorY === null ? y : anchorY + (y - homeY);
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${yEl.toFixed(1)}px, 0)`;
        el.style.opacity = value.toFixed(3);
        el.style.visibility = value <= 0.002 ? "hidden" : "visible";
      }
    };

    const tick = (now: number) => {
      raf = window.requestAnimationFrame(tick);
      if (destroyed || !parts || !root || !timeline) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrame) / 1000));
      lastFrame = now;

      // Subtle mechanical life in the balance wheel; everything else is scroll-driven.
      parts.objects.balanceWheel.rotation.z =
        parts.rest.balanceWheel.rotation.z + Math.sin(now * 0.0062) * 0.62;

      if (!visible || !pageVisible) return;

      // Live sweeping second hand (one quiet clockwise turn per minute),
      // composed on top of the angle the timeline writes to `parts.drive.secondHandZ`.
      sweep = (sweep - dt * ((Math.PI * 2) / 60) + Math.PI * 2) % (Math.PI * 2);
      parts.objects.secondHand.rotation.z = parts.drive.secondHandZ + sweep;

      // Smooth the free-look orbit and let it coast after release.
      if (!drag && (orbit.vYaw !== 0 || orbit.vPitch !== 0)) {
        orbit.tYaw = clamp(orbit.tYaw + orbit.vYaw * dt, -ORBIT_YAW_LIMIT, ORBIT_YAW_LIMIT);
        orbit.tPitch = clamp(orbit.tPitch + orbit.vPitch * dt, ORBIT_PITCH_MIN, ORBIT_PITCH_MAX);
        const decay = Math.exp(-dt * 3.4);
        orbit.vYaw *= decay;
        orbit.vPitch *= decay;
        if (Math.abs(orbit.vYaw) < 0.05) orbit.vYaw = 0;
        if (Math.abs(orbit.vPitch) < 0.05) orbit.vPitch = 0;
      }
      const orbitEase = 1 - Math.exp(-dt * 14);
      orbit.yaw += (orbit.tYaw - orbit.yaw) * orbitEase;
      orbit.pitch += (orbit.tPitch - orbit.pitch) * orbitEase;

      // Calm idle drift so the model never looks frozen between scroll steps.
      root.rotation.set(
        rig.rootX + Math.sin(now * 0.00031) * 0.012,
        rig.rootY + Math.sin(now * 0.00042) * 0.05,
        rig.rootZ
      );
      viewRig.yaw = rig.yaw + orbit.yaw;
      viewRig.pitch = rig.pitch + orbit.pitch;
      viewRig.radius = rig.radius;
      viewRig.targetX = rig.targetX;
      viewRig.targetY = rig.targetY;
      viewRig.targetZ = rig.targetZ;
      applyCameraRig(camera, viewRig);
      camera.updateMatrixWorld(true);
      renderer.render(scene, camera);

      const progress = Math.min(1, Math.max(0, timeline.progress()));
      root.updateMatrixWorld(true);
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (width > 0 && height > 0) updateLabels(progress, width, height);

      section.style.setProperty("--anatomy-progress", progress.toFixed(4));
      const stageIndex = stageIndexAt(progress);
      if (stageIndex !== lastStage) {
        lastStage = stageIndex;
        onStageRef.current?.(stageIndex);
      }
    };

    const boot = async () => {
      try {
        const [{ gsap: gsapInstance, ScrollTrigger }, gltf] = await Promise.all([
          loadGsap(),
          loadWatchModel({
            onProgress: (value) => {
              if (!destroyed) setRatio(value >= 1 ? 1 : value);
            },
          }),
        ]);

        const loadedRoot = getRootGroup(gltf);
        if (destroyed) {
          disposeWatchRoot(loadedRoot);
          return;
        }

        ScrollTrigger.config({ ignoreMobileResize: true });

        root = loadedRoot;
        materialAssets = prepareWatchMaterials(root, renderer);
        parts = createWatchParts(root);
        resetWatchParts(parts);
        root.rotation.set(rig.rootX, rig.rootY, rig.rootZ);
        scene.add(root);

        labelNodes = [];
        wrap.querySelectorAll<HTMLElement>("[data-watch-label]").forEach((el) => {
          const index = LABEL_ANCHORS.findIndex(
            (entry) => entry.def.id === el.dataset.watchLabel
          );
          if (index >= 0) {
            const def = LABEL_ANCHORS[index].def;
            labelNodes.push({
              el,
              chip: el.querySelector<HTMLElement>(".watch-label__text"),
              index,
              side: def.side,
              width: 0,
              height: 0,
            });
          }
        });

        resize();
        timeline = buildWatchTimeline(gsapInstance, parts, rig, variant);

        gsapContext = gsapInstance.context(() => {
          scrollTrigger = ScrollTrigger.create({
            trigger: section,
            start: "top top",
            end: () =>
              `+=${Math.round(window.innerHeight * (variant === "mobile" ? 3.2 : 4.2))}`,
            pin: stage,
            pinSpacing: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            scrub: variant === "mobile" ? 0.45 : 0.7,
            animation: timeline ?? undefined,
          });
        }, section);

        // Initial paint, then reveal the canvas and tell the section we are live.
        root.rotation.set(rig.rootX, rig.rootY, rig.rootZ);
        applyCameraRig(camera, rig);
        camera.updateMatrixWorld(true);
        renderer.render(scene, camera);
        setPhase("ready");
        onReadyRef.current?.();

        window.requestAnimationFrame(() => {
          if (!destroyed) ScrollTrigger.refresh();
        });
        if (typeof document !== "undefined" && "fonts" in document) {
          document.fonts.ready.then(() => {
            if (destroyed) return;
            measureLabels();
            ScrollTrigger.refresh();
          });
        }
      } catch (error) {
        if (destroyed) return;
        fail(error instanceof Error ? error.message : "load");
      }
    };
    void boot();

    raf = window.requestAnimationFrame(tick);

    return () => {
      destroyed = true;
      window.cancelAnimationFrame(raf);
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("pointerdown", onCanvasPointerDown);
      canvas.removeEventListener("pointermove", onCanvasPointerMove);
      canvas.removeEventListener("pointerup", endOrbitDrag);
      canvas.removeEventListener("pointercancel", endOrbitDrag);
      canvas.removeEventListener("dblclick", onCanvasDoubleClick);
      wrap.classList.remove("is-dragging");
      gsapContext?.revert();
      scrollTrigger?.kill();
      timeline?.kill();
      section.style.removeProperty("--anatomy-progress");
      if (root) disposeWatchRoot(root);
      materialAssets?.dispose();
      environment.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    };
  }, [sectionRef, stageRef, variant]);

  return (
    <div
      ref={wrapRef}
      className="anatomy-watch"
      data-ready={phase === "ready" ? "true" : "false"}
      data-phase={phase}
      role="img"
      aria-label="Real-time 3D model of a mechanical watch. As you scroll, its crystal, bezel, crown, dial, hands, movement, caseback and bracelet separate, then come together again. Drag to turn the model."
    >
      <canvas ref={canvasRef} className="watch-canvas" aria-hidden="true" />
      <WatchPartLabels
        items={WATCH_LABELS}
        copy={COPY.components as Record<
          (typeof WATCH_LABELS)[number]["id"],
          { label: string; note: string }
        >}
      />
      {phase === "loading" ? (
        <WatchLoading
          label="Preparing the timepiece"
          ratio={ratio >= 0 ? ratio : undefined}
        />
      ) : null}
    </div>
  );
}
