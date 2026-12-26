import type * as THREE from "three";

export type ViewerVariant = "desktop" | "mobile";

/** Canonical keys exposed by the HOROLOG watch registry. */
export type WatchPartKey =
  | "case"
  | "lugs"
  | "bezel"
  | "crystal"
  | "dial"
  | "hourHand"
  | "minuteHand"
  | "secondHand"
  | "crown"
  | "movement"
  | "caseback"
  | "bracelet"
  | "braceletTop"
  | "braceletBottom"
  | "clasp"
  | "rotor"
  | "balance"
  | "balanceWheel";

/** Asset node name for every registry key. Names come from the GLB. */
export const PART_NODE_NAMES: Record<WatchPartKey, string> = {
  case: "Case",
  lugs: "Lugs",
  bezel: "Bezel",
  crystal: "Crystal",
  dial: "Dial",
  hourHand: "HourHand",
  minuteHand: "MinuteHand",
  secondHand: "SecondHand",
  crown: "Crown",
  movement: "Movement",
  caseback: "Caseback",
  bracelet: "Bracelet",
  braceletTop: "BraceletTop",
  braceletBottom: "BraceletBottom",
  clasp: "Clasp",
  rotor: "Rotor",
  balance: "Balance",
  balanceWheel: "BalanceWheel",
};

export interface RestTransform {
  position: THREE.Vector3;
  rotation: THREE.Euler;
}

export interface WatchGear {
  object: THREE.Object3D;
  restRotation: THREE.Euler;
  /** Relative direction and speed when the gear train turns. */
  ratio: number;
}

export interface WatchParts {
  root: THREE.Group;
  objects: Record<WatchPartKey, THREE.Object3D>;
  rest: Record<WatchPartKey, RestTransform>;
  gears: WatchGear[];
  /** Values animated by the timeline and composed by the render loop. */
  drive: {
    /** Second-hand angle (radians) set by the timeline; the live sweep is added on top. */
    secondHandZ: number;
  };
}

/** Mutable camera orbit state. GSAP animates these numbers; the render loop
 * converts them into a camera pose. Angles are in degrees. */
export interface CameraRig {
  yaw: number;
  pitch: number;
  radius: number;
  targetX: number;
  targetY: number;
  targetZ: number;
  /** Independent slow rotation of the watch itself, in radians. */
  rootX: number;
  rootY: number;
  rootZ: number;
}

export type AnatomyStageKey =
  | "complete"
  | "reveal"
  | "dial"
  | "movement"
  | "exploded"
  | "reassembled";

export interface AnatomyStage {
  key: AnatomyStageKey;
  /** Inclusive start progress, 0..1. */
  start: number;
  /** Exclusive end progress, 0..1 (the last stage includes 1). */
  end: number;
}

export type ComponentKey =
  | "case"
  | "bezel"
  | "crystal"
  | "crown"
  | "dial"
  | "hands"
  | "movement"
  | "caseback"
  | "bracelet";

export interface WatchLabelDef {
  id: ComponentKey;
  part: WatchPartKey;
  /** Anchor in the part's local space (centimetres). */
  anchor: [number, number, number];
  side: "left" | "right";
  start: number;
  end: number;
}

export interface WatchSceneStatus {
  phase: "loading" | "ready" | "fallback";
  ratio: number;
  reason?: string;
}
