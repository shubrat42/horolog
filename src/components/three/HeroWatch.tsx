"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import WatchLoading from "@/components/three/WatchLoading";
import {
  getRootGroup,
  isWebGLAvailable,
  loadWatchModel,
} from "@/lib/three/loadWatchModel";
import { prepareWatchMaterials, type WatchMaterialAssets } from "@/lib/three/watchMaterials";
import {
  createStudioEnvironment,
  createWatchLights,
  createWatchRenderer,
  type StudioEnvironment,
} from "@/lib/three/watchEnvironment";
import { createWatchParts, disposeWatchRoot, resetWatchParts } from "@/lib/three/watchParts";
import type { ViewerVariant, WatchParts, WatchSceneStatus } from "@/lib/three/types";

export interface HeroWatchProps {
  variant: ViewerVariant;
  onStatus?: (status: WatchSceneStatus) => void;
}

const FOV = 30;
const HALF_TAN = Math.tan(THREE.MathUtils.degToRad(FOV / 2));

/** How far the grabbed watch may be pitched up or down (radians). */
const PITCH_LIMIT = 0.85;
/** Radians of yaw per pixel of horizontal drag. */
const DRAG_YAW = 0.0085;
/** Radians of pitch per pixel of vertical drag. */
const DRAG_PITCH = 0.006;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Hero camera. The watch is a compact 5 cm loop; the visible height is chosen
 * so it fills the hero, and the camera looks straight at it (no tilt or yaw).
 * On desktop the camera axis is shifted left so the watch sits to the right
 * of the headline; portrait canvases centre the watch below the type.
 */
export function applyHeroCamera(
  camera: THREE.PerspectiveCamera,
  variant: ViewerVariant
): void {
  const aspect = Math.max(camera.aspect, 0.35);
  // Portrait canvases (phones, portrait tablets) centre the watch below the
  // headline; landscape desktop canvases offset it to the right of the type.
  const portrait = variant === "mobile" || aspect < 1.05;
  // Narrower desktop windows (4:3, small laptops) get a slightly smaller watch
  // pushed a little further right so it never touches the headline or copy.
  const compact = !portrait && aspect < 1.45;
  let visibleH = portrait
    ? Math.max(variant === "mobile" ? 11.8 : 12.2, (variant === "mobile" ? 5.7 : 5.6) / aspect)
    : Math.max(7.25, 5.7 / aspect);
  if (compact) visibleH = Math.max(visibleH, 7.9);
  const radius = visibleH / (2 * HALF_TAN);
  const targetX = portrait ? 0 : (compact ? -0.205 : -0.185) * visibleH * aspect;
  const targetY = variant === "mobile" ? -0.22 : portrait ? 0.3 : 0.02;
  const targetZ = -0.55;
  camera.position.set(targetX, targetY, targetZ + radius);
  camera.lookAt(targetX, targetY, targetZ);
}

/**
 * Real-time 3D watch for the hero. One assembled HOROLOG calibre, lit in the
 * same studio as the anatomy scene. It starts face-on and upright, sways
 * gently, and answers to the pointer. On desktop a mouse (or pen) press on
 * the watch grabs it: drag to turn it in any direction, release to let it
 * coast to a stop with inertia. Wheel and touch gestures are never captured,
 * so scrolling stays free. Paused when off-screen. Falls back to the poster
 * if WebGL or the GLB fails.
 */
export default function HeroWatch({ variant, onStatus }: HeroWatchProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onStatusRef = useRef(onStatus);
  onStatusRef.current = onStatus;

  const [phase, setPhase] = useState<"loading" | "ready" | "fallback">("loading");
  const [ratio, setRatio] = useState(-1);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const stage = (wrap.closest(".hero__stage") as HTMLElement | null) ?? wrap;

    if (!isWebGLAvailable()) {
      setPhase("fallback");
      onStatusRef.current?.({ phase: "fallback", ratio: 0, reason: "webgl" });
      return;
    }

    let destroyed = false;
    let raf = 0;
    let parts: WatchParts | null = null;
    let root: THREE.Group | null = null;
    let materialAssets: WatchMaterialAssets | null = null;
    let visible = true;
    let pageVisible = !document.hidden;
    let announcedReady = false;
    let lastFrame = performance.now();

    // Pointer parallax (desktop): the watch leans a little towards the cursor.
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

    // Grab-to-turn state. `yaw`/`pitch` follow `tYaw`/`tPitch`; the target is
    // moved by drags and by release inertia.
    const spin = {
      yaw: 0,
      pitch: 0,
      tYaw: 0,
      tPitch: 0,
      vYaw: 0,
      vPitch: 0,
    };
    let grabMix = 0; // 0 = free idle motion, 1 = held in the hand
    let drag: { id: number; x: number; y: number; t: number } | null = null;

    // Creating the GL context can still fail (for example, too many live
    // contexts), so treat that exactly like "WebGL unavailable": show the poster.
    let renderer: THREE.WebGLRenderer;
    let environment: StudioEnvironment;
    try {
      renderer = createWatchRenderer(canvas, variant === "mobile" ? 1.4 : 1.75);
      environment = createStudioEnvironment(renderer);
    } catch {
      setPhase("fallback");
      onStatusRef.current?.({ phase: "fallback", ratio: 0, reason: "webgl" });
      return;
    }
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 140);
    scene.environment = environment.texture;
    scene.environmentIntensity = 1.0;
    createWatchLights(scene);

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();

    const fail = (reason: string) => {
      if (destroyed) return;
      setPhase("fallback");
      onStatusRef.current?.({ phase: "fallback", ratio: 0, reason });
    };

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const w = Math.max(1, Math.round(rect.width));
      const h = Math.max(1, Math.round(rect.height));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      applyHeroCamera(camera, variant);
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
            { rootMargin: "100px 0px", threshold: 0.01 }
          )
        : null;
    intersectionObserver?.observe(wrap);

    const onVisibility = () => {
      pageVisible = !document.hidden;
    };
    document.addEventListener("visibilitychange", onVisibility);

    const onPointerMove = (event: PointerEvent) => {
      if (variant !== "desktop" || event.pointerType === "touch") return;
      pointer.tx = clamp((event.clientX / window.innerWidth) * 2 - 1, -1, 1);
      pointer.ty = clamp((event.clientY / window.innerHeight) * 2 - 1, -1, 1);
    };
    if (variant === "desktop") {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
    }

    /* ---------------- grab-to-turn ---------------- */

    const hitsWatch = (event: PointerEvent): boolean => {
      if (!root) return false;
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return false;
      ndc.set(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1
      );
      camera.updateMatrixWorld();
      root.updateMatrixWorld(true);
      raycaster.setFromCamera(ndc, camera);
      return raycaster.intersectObject(root, true).length > 0;
    };

    const clearGrabCursor = () => {
      stage.classList.remove("is-watch-hover", "is-watch-drag");
    };

    const onStagePointerDown = (event: PointerEvent) => {
      // Mouse and pen only: touch keeps its native scroll gesture.
      if (event.pointerType === "touch" || event.button !== 0 || drag) return;
      if (
        event.target instanceof Element &&
        event.target.closest("a, button, input, select, textarea, label")
      ) {
        return;
      }
      if (!parts || !root || !visible) return;
      if (!hitsWatch(event)) return;

      drag = { id: event.pointerId, x: event.clientX, y: event.clientY, t: performance.now() };
      spin.tYaw = spin.yaw;
      spin.tPitch = spin.pitch;
      spin.vYaw = 0;
      spin.vPitch = 0;
      stage.classList.remove("is-watch-hover");
      stage.classList.add("is-watch-drag");
      try {
        stage.setPointerCapture(event.pointerId);
      } catch {
        /* capture is best-effort */
      }
      event.preventDefault();
    };

    const onStagePointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;

      if (drag) {
        if (event.pointerId !== drag.id) return;
        const now = performance.now();
        const dt = Math.max(8, now - drag.t) / 1000;
        const dx = event.clientX - drag.x;
        const dy = event.clientY - drag.y;
        drag.x = event.clientX;
        drag.y = event.clientY;
        drag.t = now;
        spin.tYaw += dx * DRAG_YAW;
        spin.tPitch = clamp(spin.tPitch + dy * DRAG_PITCH, -PITCH_LIMIT, PITCH_LIMIT);
        // Smoothed release velocity, in radians per second.
        spin.vYaw = clamp(spin.vYaw * 0.55 + (dx * DRAG_YAW) / dt * 0.45, -9, 9);
        spin.vPitch = clamp(
          spin.vPitch * 0.55 + (dy * DRAG_PITCH) / dt * 0.45,
          -3,
          3
        );
        event.preventDefault();
        return;
      }

      // Hover feedback: the grab cursor appears only over the watch itself.
      if (!parts || !root || !visible) return;
      stage.classList.toggle("is-watch-hover", hitsWatch(event));
    };

    const endDrag = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.id) return;
      const idle = performance.now() - drag.t;
      drag = null;
      // A held-still release should not fling the watch.
      if (idle > 90) {
        spin.vYaw = 0;
        spin.vPitch = 0;
      }
      stage.classList.remove("is-watch-drag", "is-watch-hover");
      try {
        stage.releasePointerCapture(event.pointerId);
      } catch {
        /* capture is best-effort */
      }
    };

    const onStagePointerLeave = () => {
      if (!drag) stage.classList.remove("is-watch-hover");
    };

    stage.addEventListener("pointerdown", onStagePointerDown);
    stage.addEventListener("pointermove", onStagePointerMove);
    stage.addEventListener("pointerup", endDrag);
    stage.addEventListener("pointercancel", endDrag);
    stage.addEventListener("pointerleave", onStagePointerLeave);

    const onContextLost = (event: Event) => {
      event.preventDefault();
      fail("context-lost");
    };
    canvas.addEventListener("webglcontextlost", onContextLost);

    loadWatchModel({
      onProgress: (value) => {
        if (!destroyed) {
          if (value >= 1) setRatio(1);
          else setRatio(value);
        }
      },
    })
      .then((gltf) => {
        const loadedRoot = getRootGroup(gltf);
        if (destroyed) {
          disposeWatchRoot(loadedRoot);
          return;
        }
        root = loadedRoot;
        materialAssets = prepareWatchMaterials(root, renderer);
        parts = createWatchParts(root);
        resetWatchParts(parts);
        // Face-on and upright: no built-in tilt or turn.
        root.rotation.set(0, 0, 0);
        scene.add(root);
        applyHeroCamera(camera, variant);
        renderer.render(scene, camera);
      })
      .catch(() => {
        fail("load");
      });

    const startedAt = performance.now();

    const tick = (now: number) => {
      raf = window.requestAnimationFrame(tick);
      if (destroyed || !parts || !root) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrame) / 1000));
      lastFrame = now;

      // Balance wheel keeps a quiet rhythm, visible only through the caseback.
      parts.objects.balanceWheel.rotation.z =
        parts.rest.balanceWheel.rotation.z + Math.sin(now * 0.0062) * 0.55;

      if (!visible || !pageVisible) return;

      const t = (now - startedAt) / 1000;

      // Smoothed pointer and grab blend.
      const pointerEase = 1 - Math.exp(-dt * 3.5);
      pointer.x += (pointer.tx - pointer.x) * pointerEase;
      pointer.y += (pointer.ty - pointer.y) * pointerEase;
      grabMix += ((drag ? 1 : 0) - grabMix) * (1 - Math.exp(-dt * 9));
      const free = 1 - grabMix;

      // Release inertia: the watch coasts, slowing to a stop.
      if (!drag) {
        if (spin.vYaw !== 0 || spin.vPitch !== 0) {
          spin.tYaw += spin.vYaw * dt;
          spin.tPitch = clamp(spin.tPitch + spin.vPitch * dt, -PITCH_LIMIT, PITCH_LIMIT);
          const decay = Math.exp(-dt * 3.4);
          spin.vYaw *= decay;
          spin.vPitch *= decay;
          if (Math.abs(spin.vYaw) < 0.01) spin.vYaw = 0;
          if (Math.abs(spin.vPitch) < 0.01) spin.vPitch = 0;
        }
      }

      const follow = 1 - Math.exp(-dt * 16);
      spin.yaw += (spin.tYaw - spin.yaw) * follow;
      spin.pitch += (spin.tPitch - spin.pitch) * follow;

      // Calm idle sway around the centre, plus a small pointer answer. Both
      // fade out while the watch is held in the hand.
      const idleYaw = Math.sin(t * 0.28) * 0.13 * free;
      const idlePitch = Math.sin(t * 0.37) * 0.022 * free;

      root.rotation.y = spin.yaw + idleYaw + pointer.x * 0.1 * free;
      root.rotation.x = spin.pitch + idlePitch + pointer.y * 0.06 * free;
      root.rotation.z = 0;

      applyHeroCamera(camera, variant);
      renderer.render(scene, camera);

      if (!announcedReady) {
        announcedReady = true;
        setPhase("ready");
        onStatusRef.current?.({ phase: "ready", ratio: 1 });
      }
    };
    raf = window.requestAnimationFrame(tick);

    return () => {
      destroyed = true;
      window.cancelAnimationFrame(raf);
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", onVisibility);
      stage.removeEventListener("pointerdown", onStagePointerDown);
      stage.removeEventListener("pointermove", onStagePointerMove);
      stage.removeEventListener("pointerup", endDrag);
      stage.removeEventListener("pointercancel", endDrag);
      stage.removeEventListener("pointerleave", onStagePointerLeave);
      clearGrabCursor();
      canvas.removeEventListener("webglcontextlost", onContextLost);
      if (root) disposeWatchRoot(root);
      materialAssets?.dispose();
      environment.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    };
  }, [variant]);

  return (
    <div
      ref={wrapRef}
      className="hero-watch"
      data-ready={phase === "ready" ? "true" : "false"}
      data-phase={phase}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="watch-canvas" />
      {phase === "loading" ? (
        <WatchLoading
          compact
          className="hero-watch__loading"
          label="Preparing the timepiece"
          ratio={ratio >= 0 ? ratio : undefined}
        />
      ) : null}
    </div>
  );
}
