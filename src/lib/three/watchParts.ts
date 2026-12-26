import * as THREE from "three";
import {
  PART_NODE_NAMES,
  type RestTransform,
  type WatchGear,
  type WatchPartKey,
  type WatchParts,
} from "@/lib/three/types";

const PART_KEYS = Object.keys(PART_NODE_NAMES) as WatchPartKey[];

const GEAR_DEFS: Array<{ name: string; ratio: number }> = [
  { name: "Gear_Barrel", ratio: 0.6 },
  { name: "Gear_Centre", ratio: -0.95 },
  { name: "Gear_Third", ratio: 1.35 },
  { name: "Gear_Fourth", ratio: -1.75 },
  { name: "Gear_Escape", ratio: 2.35 },
  { name: "Gear_Winding", ratio: -0.55 },
];

/**
 * Builds the central object registry from the GLB's named nodes. The timeline
 * never traverses the scene by hand; it always goes through these entries.
 */
export function createWatchParts(root: THREE.Group): WatchParts {
  const objects = {} as Record<WatchPartKey, THREE.Object3D>;
  const rest = {} as Record<WatchPartKey, RestTransform>;
  const missing: string[] = [];

  root.updateMatrixWorld(true);

  for (const key of PART_KEYS) {
    const object = root.getObjectByName(PART_NODE_NAMES[key]);
    if (!object) {
      missing.push(`${key} (${PART_NODE_NAMES[key]})`);
      continue;
    }
    objects[key] = object;
    rest[key] = {
      position: object.position.clone(),
      rotation: object.rotation.clone(),
    };
  }

  if (missing.length > 0) {
    throw new Error(`HOROLOG watch model is missing parts: ${missing.join(", ")}`);
  }

  const gears: WatchGear[] = [];
  for (const def of GEAR_DEFS) {
    const gear = root.getObjectByName(def.name);
    if (!gear) throw new Error(`HOROLOG watch model is missing gear: ${def.name}`);
    gears.push({
      object: gear,
      restRotation: gear.rotation.clone(),
      ratio: def.ratio,
    });
  }

  const drive = {
    secondHandZ: rest.secondHand.rotation.z,
  };

  return { root, objects, rest, gears, drive };
}

/** Returns every part to its assembled pose and zeroes the gear offsets. */
export function resetWatchParts(parts: WatchParts): void {
  for (const key of PART_KEYS) {
    const object = parts.objects[key];
    const base = parts.rest[key];
    object.position.copy(base.position);
    object.rotation.copy(base.rotation);
  }
  parts.drive.secondHandZ = parts.rest.secondHand.rotation.z;
  for (const gear of parts.gears) {
    gear.object.rotation.copy(gear.restRotation);
  }
}

/** Disposes geometries, materials and textures owned by one parsed model. */
export function disposeWatchRoot(root: THREE.Object3D): void {
  const disposedMaterials = new Set<THREE.Material>();
  const disposedTextures = new Set<THREE.Texture>();

  const disposeMaterial = (material: THREE.Material) => {
    if (disposedMaterials.has(material)) return;
    disposedMaterials.add(material);
    const record = material as unknown as Record<string, unknown>;
    for (const value of Object.values(record)) {
      if (value instanceof THREE.Texture && !disposedTextures.has(value)) {
        disposedTextures.add(value);
        value.dispose();
      }
    }
    material.dispose();
  };

  root.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    object.geometry.dispose();
    const material = object.material;
    if (Array.isArray(material)) material.forEach(disposeMaterial);
    else disposeMaterial(material);
  });
}
