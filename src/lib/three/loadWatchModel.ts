import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";

export const WATCH_MODEL_URL = "/models/horolog-watch.glb";

/**
 * The GLB is fetched once per page session. Each caller parses its own copy so
 * that scene A can be disposed without touching scene B's geometry/materials.
 */
let bufferPromise: Promise<ArrayBuffer> | null = null;
let progressRatio = 0;

async function fetchModelBuffer(onProgress?: (ratio: number) => void): Promise<ArrayBuffer> {
  if (!bufferPromise) {
    progressRatio = 0;
    bufferPromise = (async () => {
      const response = await fetch(WATCH_MODEL_URL, { cache: "force-cache" });
      if (!response.ok) throw new Error(`Watch model request failed (${response.status})`);
      const total = Number(response.headers.get("content-length")) || 0;
      if (!response.body || !total) {
        progressRatio = 1;
        return response.arrayBuffer();
      }
      const reader = response.body.getReader();
      const chunks: Uint8Array[] = [];
      let received = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          chunks.push(value);
          received += value.byteLength;
          progressRatio = Math.min(1, received / total);
        }
      }
      const merged = new Uint8Array(received);
      let offset = 0;
      for (const chunk of chunks) {
        merged.set(chunk, offset);
        offset += chunk.byteLength;
      }
      progressRatio = 1;
      return merged.buffer;
    })().catch((error) => {
      bufferPromise = null;
      progressRatio = 0;
      throw error;
    });
  }
  if (onProgress) {
    onProgress(progressRatio);
    void bufferPromise.then(() => onProgress(1)).catch(() => undefined);
  }
  return bufferPromise;
}

/** Loads the original HOROLOG watch GLB and returns the parsed scene. */
export async function loadWatchModel(options?: {
  onProgress?: (ratio: number) => void;
}): Promise<GLTF> {
  const buffer = await fetchModelBuffer(options?.onProgress);
  const loader = new GLTFLoader();
  // parseAsync creates fresh geometries, textures and materials per call.
  const gltf = await loader.parseAsync(buffer, "");
  options?.onProgress?.(1);
  return gltf;
}

/** Test hook: clears the cached download (used when retrying after an error). */
export function resetWatchModelCache(): void {
  bufferPromise = null;
  progressRatio = 0;
}

/** Basic capability check. Three r188 requires WebGL 2. */
export function isWebGLAvailable(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2");
    if (!gl) return false;
    const lose = gl.getExtension("WEBGL_lose_context");
    lose?.loseContext();
    return true;
  } catch {
    return false;
  }
}

/** Small helper so components can feature-detect reduced motion at call time. */
export function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** Normalises a Three.js rotation vector for JSX-free modules. */
export function getRootGroup(gltf: GLTF): THREE.Group {
  const root = gltf.scene.getObjectByName("HorologWatch");
  if (!root) throw new Error("HOROLOG model is missing its HorologWatch root.");
  return root as THREE.Group;
}
