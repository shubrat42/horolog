import type {
  AnatomyStage,
  CameraRig,
  ViewerVariant,
  WatchLabelDef,
  WatchPartKey,
} from "@/lib/three/types";

/* ----------------------------------------------------------------------------
 * Storyboard stages (scroll progress 0..1)
 * -------------------------------------------------------------------------- */

export const STAGES: AnatomyStage[] = [
  { key: "complete", start: 0, end: 0.15 },
  { key: "reveal", start: 0.15, end: 0.3 },
  { key: "dial", start: 0.3, end: 0.45 },
  { key: "movement", start: 0.45, end: 0.65 },
  { key: "exploded", start: 0.65, end: 0.85 },
  { key: "reassembled", start: 0.85, end: 1.0001 },
];

export function stageIndexAt(progress: number): number {
  const p = Math.min(1, Math.max(0, progress));
  for (let i = STAGES.length - 1; i >= 0; i -= 1) {
    if (p >= STAGES[i].start) return i;
  }
  return 0;
}

export function labelOpacity(progress: number, start: number, end: number): number {
  const edge = 0.022;
  const fadeIn = Math.min(1, Math.max(0, (progress - start) / edge));
  const fadeOut = Math.min(1, Math.max(0, (end - progress) / edge));
  return Math.min(fadeIn, fadeOut);
}

/* ----------------------------------------------------------------------------
 * Exploded offsets — derived from the model dimensions (centimetres).
 *
 * The case is 4.0 cm across (radius 2.0) and 1 cm thick. Dial radius 1.565;
 * crystal rim radius 1.585 fits inside the bezel opening (1.60). Layers are
 * spaced by slightly more than the dial/bezel radius so that at the exploded
 * camera angle (~70 degrees to the side) each layer clears the one behind it.
 * The caseback moves away from the movement by 2.2 cm, exposing the rotor.
 * -------------------------------------------------------------------------- */

type Offset = [number, number, number];

export const EXPLODED_OFFSETS: Record<ViewerVariant, Partial<Record<WatchPartKey, Offset>>> = {
  desktop: {
    bezel: [0, 0, 4.5],
    crystal: [0, 0, 5.9],
    dial: [0, 0, 2.25],
    hourHand: [0, 0, 2.7],
    minuteHand: [0, 0, 3.2],
    secondHand: [0, 0, 3.7],
    crown: [1.08, 0, 0],
    movement: [0, 0, 0.2],
    caseback: [0, 0, -2.2],
    rotor: [0, 0, -1.15],
    braceletTop: [0, 0.55, -0.15],
    braceletBottom: [0, -0.55, -0.15],
    clasp: [0, 0, -0.6],
  },
  mobile: {
    bezel: [0, 0, 4.5],
    crystal: [0, 0, 5.9],
    dial: [0, 0, 2.25],
    hourHand: [0, 0, 2.7],
    minuteHand: [0, 0, 3.2],
    secondHand: [0, 0, 3.7],
    crown: [0.95, 0, 0],
    movement: [0, 0, 0.18],
    caseback: [0, 0, -2.2],
    rotor: [0, 0, -1.15],
    braceletTop: [0, 0.45, -0.15],
    braceletBottom: [0, -0.45, -0.15],
    clasp: [0, 0, -0.6],
  },
};

/** Extra hand rotation while fanned out (radians). */
export const HAND_FAN: Partial<Record<WatchPartKey, number>> = {
  hourHand: 0.26,
  minuteHand: -0.3,
  secondHand: 0.7,
};

export const ROTOR_SWING = 1.35; // radians, exposes the movement from the back
export const BRACELET_TILT = 0.22; // radians, opens the bracelet loop
export const GEAR_SWEEP = 0.62; // radians at ratio 1 for the fastest wheel

/* ----------------------------------------------------------------------------
 * Camera keyframes. Angles in degrees; distance in scene units (cm).
 * -------------------------------------------------------------------------- */

export interface CameraKeyframe {
  p: number;
  yaw: number;
  pitch: number;
  radius: number;
  targetX: number;
  targetY: number;
  targetZ: number;
}

/*
 * Radii are chosen for the square anatomy canvas: the exploded stack spans
 * roughly 9 cm along the watch axis, so the camera has to stand well back
 * once the orbit swings broadside to keep the whole assembly in frame.
 */
const DESKTOP_CAMERA: CameraKeyframe[] = [
  { p: 0.0, yaw: -24, pitch: 9, radius: 15.0, targetX: 0, targetY: 0.05, targetZ: -0.55 },
  { p: 0.15, yaw: -12, pitch: 7, radius: 14.6, targetX: 0, targetY: 0, targetZ: -0.4 },
  { p: 0.3, yaw: 26, pitch: 5, radius: 16.6, targetX: 0.1, targetY: 0, targetZ: 0.35 },
  { p: 0.45, yaw: 48, pitch: 2, radius: 19.6, targetX: 0.1, targetY: 0, targetZ: 0.95 },
  { p: 0.65, yaw: 64, pitch: -3, radius: 22.2, targetX: 0.05, targetY: 0, targetZ: 1.2 },
  { p: 0.85, yaw: 72, pitch: -5, radius: 22.4, targetX: 0, targetY: 0, targetZ: 1.3 },
  { p: 1.0, yaw: -20, pitch: 9, radius: 13.8, targetX: 0, targetY: 0.05, targetZ: -0.5 },
];

/* Mobile radii: closer for the assembled watch on the smaller square canvas,
 * slightly wider for the exploded stack so its full width stays in frame. */
const MOBILE_RADII = [14.6, 14.2, 16.2, 19.4, 22.2, 22.6, 13.4];

export function getCameraKeyframes(variant: ViewerVariant): CameraKeyframe[] {
  if (variant === "desktop") return DESKTOP_CAMERA;
  return DESKTOP_CAMERA.map((frame, index) => ({
    ...frame,
    yaw: frame.yaw * 0.94,
    pitch: frame.pitch + 1.5,
    radius: MOBILE_RADII[index] ?? frame.radius * 1.02,
  }));
}

export function createInitialRig(variant: ViewerVariant): CameraRig {
  const first = getCameraKeyframes(variant)[0];
  return {
    yaw: first.yaw,
    pitch: first.pitch,
    radius: first.radius,
    targetX: first.targetX,
    targetY: first.targetY,
    targetZ: first.targetZ,
    rootX: 0.03,
    rootY: 0.18,
    rootZ: 0,
  };
}

/* ----------------------------------------------------------------------------
 * Component labels (anchored to moving parts via local-space points)
 * Windows are scroll progress ranges; side = where the caption extends.
 * -------------------------------------------------------------------------- */

export const WATCH_LABELS: WatchLabelDef[] = [
  { id: "case", part: "case", anchor: [0.95, -1.55, 0.2], side: "right", start: 0.025, end: 0.135 },
  { id: "crystal", part: "crystal", anchor: [-1.15, 1.05, 0.36], side: "left", start: 0.17, end: 0.295 },
  { id: "crown", part: "crown", anchor: [2.46, 0.02, 0.0], side: "right", start: 0.175, end: 0.315 },
  { id: "bezel", part: "bezel", anchor: [-1.5, 1.0, 0.3], side: "left", start: 0.3, end: 0.43 },
  { id: "dial", part: "dial", anchor: [0.95, -1.0, 0.15], side: "right", start: 0.355, end: 0.47 },
  { id: "hands", part: "dial", anchor: [-0.45, 0.75, 1.1], side: "left", start: 0.41, end: 0.515 },
  { id: "movement", part: "movement", anchor: [1.05, 1.05, 0.1], side: "right", start: 0.53, end: 0.72 },
  { id: "caseback", part: "caseback", anchor: [-0.9, -1.25, -0.45], side: "right", start: 0.55, end: 0.66 },
  { id: "bracelet", part: "braceletTop", anchor: [0.4, -0.1, -3.0], side: "right", start: 0.735, end: 0.87 },
];
