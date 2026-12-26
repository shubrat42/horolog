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

/**
 * Hero camera. The watch is a compact 5 cm loop; the visible height is chosen
 * so it fills the hero, and the camera target is shifted left on desktop so
 * the watch sits to the right of the headline.
 */
function applyHeroCamera(
  camera: THREE.PerspectiveCamera,
  variant: ViewerVariant,
  pointerX: number,
  pointerY: number
): void {
  const aspect = Math.max(camera.aspect, 0.35);
  // Portrait canvases (phones, portrait tablets) centre the watch below the
  // headline; landscape desktop canvases offset it to the right of the type.
  const portrait = variant === "mobile" || aspect < 1.05;
  const visibleH = portrait
    ? Math.max(variant === "mobile" ? 11.8 : 12.2, (variant === "mobile" ? 5.7 : 5.6) / aspect)
    : Math.max(7.25, 5.7 / aspect);
  const radius = visibleH / (2 * HALF_TAN);
  const yaw = THREE.MathUtils.degToRad(-22 - pointerX * 3.5);
  const pitch = THREE.MathUtils.degToRad(8 - pointerY * 2.2);
  const targetX = portrait ? 0 : -0.185 * visibleH * aspect;
  const targetY = variant === "mobile" ? -0.22 : portrait ? 0.3 : 0.12;
  const targetZ = -0.55;
  camera.position.set(
    targetX + radius * Math.sin(yaw) * Math.cos(pitch),
    targetY + radius * Math.sin(pitch),
    targetZ + radius * Math.cos(yaw) * Math.cos(pitch)
  );
  camera.lookAt(targetX, targetY, targetZ);
}

/**
 * Real-time 3D watch for the hero. One assembled HOROLOG calibre, lit in the
 * same studio as the anatomy scene. It turns slowly and answers gently to the
 * pointer; it never captures wheel or touch gestures, so scrolling stays free.
 * Paused when off-screen. Falls back to the poster if WebGL or the GLB fails.
 */
export default function HeroWatch({ variant, onStatus }: HeroWatchProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onStatusRef = useRef(onStatus);
  onStatusRef.current = onStatus;

  const [phase, setPhase] = useState<"loading" | "ready" | "fallback">("loading");
  const [ratio, setRatio] = useState(-1);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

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

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };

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
      applyHeroCamera(camera, variant, pointer.x, pointer.y);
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
      pointer.tx = Math.max(-1, Math.min(1, (event.clientX / window.innerWidth) * 2 - 1));
      pointer.ty = Math.max(-1, Math.min(1, (event.clientY / window.innerHeight) * 2 - 1));
    };
    if (variant === "desktop") {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
    }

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
        root.rotation.set(0.05, 0.24, 0);
        scene.add(root);
        applyHeroCamera(camera, variant, 0, 0);
        renderer.render(scene, camera);
      })
      .catch(() => {
        fail("load");
      });

    const startedAt = performance.now();

    const tick = (now: number) => {
      raf = window.requestAnimationFrame(tick);
      if (destroyed || !parts || !root) return;

      // Balance wheel keeps a quiet rhythm, visible only through the caseback.
      parts.objects.balanceWheel.rotation.z =
        parts.rest.balanceWheel.rotation.z + Math.sin(now * 0.0062) * 0.55;

      if (!visible || !pageVisible) return;

      const t = (now - startedAt) / 1000;
      pointer.x += (pointer.tx - pointer.x) * 0.055;
      pointer.y += (pointer.ty - pointer.y) * 0.055;

      // Calm turn with a small pointer answer. No large bobbing or spin.
      root.rotation.y = 0.24 + Math.sin(t * 0.23) * 0.19 + pointer.x * 0.26;
      root.rotation.x = 0.05 + Math.sin(t * 0.31 + 0.8) * 0.03 + pointer.y * 0.1;
      root.rotation.z = pointer.x * -0.035;

      applyHeroCamera(camera, variant, pointer.x, pointer.y);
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
