import * as THREE from "three";
import type { CameraRig } from "@/lib/three/types";

export interface StudioEnvironment {
  texture: THREE.Texture;
  dispose(): void;
}

/**
 * Studio environment rendered into a PMREM cube map. It is built from large
 * emissive softboxes (warm key, cool strip, rim) inside a dark room, which is
 * what gives the polished steel and gold their long, soft highlights.
 */
export function createStudioEnvironment(renderer: THREE.WebGLRenderer): StudioEnvironment {
  const env = new THREE.Scene();
  const room = new THREE.Mesh(
    new THREE.BoxGeometry(30, 30, 30),
    new THREE.MeshBasicMaterial({
      color: new THREE.Color(0.055, 0.047, 0.04),
      side: THREE.BackSide,
    })
  );
  env.add(room);

  const panel = (
    w: number,
    h: number,
    r: number,
    g: number,
    b: number,
    position: [number, number, number],
    lookAt: [number, number, number] = [0, 0, 0]
  ) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(r, g, b),
        side: THREE.DoubleSide,
      })
    );
    mesh.position.set(...position);
    mesh.lookAt(...lookAt);
    env.add(mesh);
  };

  // Overhead long softbox (warm)
  panel(7, 13, 9.2, 8.6, 7.5, [0.5, 8, 2.5]);
  // Key softbox, front-left, tall
  panel(4.5, 9, 8.0, 7.0, 5.6, [-8.5, 1.5, 5]);
  // Narrow cool strip, right
  panel(1.6, 10, 8.4, 9.0, 9.8, [8, 1, 3]);
  // Small warm kicker, front-right
  panel(2.2, 4.5, 6.6, 5.3, 3.8, [6.5, -2.5, 6]);
  // Back rim panel
  panel(10, 3.4, 4.8, 4.3, 3.6, [0, 3.5, -9]);
  // Broad, dim front fill card
  panel(9, 4, 1.25, 1.2, 1.12, [0, -1.5, 10]);
  // Dark floor
  panel(30, 30, 0.02, 0.018, 0.015, [0, -9, 0]);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(env, 0.035, 0.1, 100);
  pmrem.dispose();
  env.traverse((object) => {
    if (object instanceof THREE.Mesh) {
      object.geometry.dispose();
      (object.material as THREE.Material).dispose();
    }
  });

  return {
    texture: target.texture,
    dispose() {
      target.dispose();
    },
  };
}

/** Key, rim and fill lights layered on top of the environment map. */
export function createWatchLights(scene: THREE.Scene): THREE.Light[] {
  const key = new THREE.DirectionalLight(0xfff1e0, 2.4);
  key.position.set(3.5, 5, 7);
  const rim = new THREE.DirectionalLight(0xffe2bd, 2.0);
  rim.position.set(-4, 3.5, -6);
  const fill = new THREE.DirectionalLight(0xdfe8ff, 0.55);
  fill.position.set(-5, -1, 4);
  scene.add(key, rim, fill);
  return [key, rim, fill];
}

export function createWatchRenderer(
  canvas: HTMLCanvasElement,
  dprCap: number
): THREE.WebGLRenderer {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dprCap));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  return renderer;
}

/**
 * Converts the animated orbit state into a perspective camera pose. A mild
 * aspect correction keeps the whole watch in frame on narrower canvases.
 */
export function applyCameraRig(camera: THREE.PerspectiveCamera, rig: CameraRig): void {
  const aspect = Math.max(camera.aspect, 0.4);
  const aspectScale = Math.max(1, 0.92 / aspect);
  const distance = rig.radius * aspectScale;
  const yaw = THREE.MathUtils.degToRad(rig.yaw);
  const pitch = THREE.MathUtils.degToRad(rig.pitch);
  const cosPitch = Math.cos(pitch);
  camera.position.set(
    rig.targetX + distance * Math.sin(yaw) * cosPitch,
    rig.targetY + distance * Math.sin(pitch),
    rig.targetZ + distance * Math.cos(yaw) * cosPitch
  );
  camera.lookAt(rig.targetX, rig.targetY, rig.targetZ);
}

/** Disposes geometries and materials under an object tree. */
export function disposeObjectTree(root: THREE.Object3D): void {
  const materials = new Set<THREE.Material>();
  root.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    object.geometry.dispose();
    const material = object.material;
    if (Array.isArray(material)) material.forEach((m) => materials.add(m));
    else if (material) materials.add(material);
  });
  materials.forEach((material) => material.dispose());
}
