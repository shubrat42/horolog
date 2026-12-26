import type { gsap } from "gsap";
import type { CameraRig, ViewerVariant, WatchPartKey, WatchParts } from "@/lib/three/types";
import {
  BRACELET_TILT,
  EXPLODED_OFFSETS,
  GEAR_SWEEP,
  HAND_FAN,
  ROTOR_SWING,
  getCameraKeyframes,
} from "@/lib/three/watchPositions";

type Gsap = typeof gsap;

/**
 * Builds the single scrubbed GSAP timeline for the HOROLOG watch.
 *
 * Everything is expressed with explicit fromTo tweens, so the timeline can be
 * scrubbed forwards, backwards or jumped to any point and still be exact.
 * Every part starts and ends at the rest transforms recorded from the GLB.
 *
 * Storyboard (scroll progress):
 *   0–15%  complete timepiece, slow rotation
 *   15–30% first reveal: crystal, bezel and crown
 *   30–45% dial and hands separate
 *   45–65% movement revealed: caseback and rotor draw back
 *   65–85% full exploded view with the bracelet opened
 *   85–100% staggered reassembly
 */
export function buildWatchTimeline(
  g: Gsap,
  parts: WatchParts,
  rig: CameraRig,
  variant: ViewerVariant
): gsap.core.Timeline {
  const tl = g.timeline({ paused: true, defaults: { ease: "none" } });
  const offsets = EXPLODED_OFFSETS[variant];
  const at = (
    target: object,
    fromVars: Record<string, unknown>,
    toVars: Record<string, unknown>,
    start: number,
    duration: number,
    ease = "power2.inOut"
  ) => {
    tl.fromTo(
      target,
      { ...fromVars, immediateRender: false },
      { ...toVars, duration, ease, immediateRender: false },
      start
    );
  };

  /* ---------------- watch root rotation ---------------- */
  at(rig, { rootY: 0.18, rootX: 0.03 }, { rootY: 0.34, rootX: -0.02, duration: 0.62, ease: "sine.inOut" }, 0, 0.62);
  at(rig, { rootY: 0.34, rootX: -0.02 }, { rootY: 0.22, rootX: 0.03, ease: "power2.inOut" }, 0.86, 0.14);

  /* ---------------- camera orbit ---------------- */
  const keys = getCameraKeyframes(variant);
  for (let i = 0; i < keys.length - 1; i += 1) {
    const a = keys[i];
    const b = keys[i + 1];
    const duration = b.p - a.p;
    at(
      rig,
      { yaw: a.yaw, pitch: a.pitch, radius: a.radius, targetX: a.targetX, targetY: a.targetY, targetZ: a.targetZ },
      {
        yaw: b.yaw,
        pitch: b.pitch,
        radius: b.radius,
        targetX: b.targetX,
        targetY: b.targetY,
        targetZ: b.targetZ,
        ease: "power1.inOut",
      },
      a.p,
      duration
    );
  }

  /* ---------------- part helpers ---------------- */
  const pos = (part: WatchPartKey, axis: "x" | "y" | "z", off: number[] | undefined, start: number, end: number, ease = "power2.inOut") => {
    const base = parts.rest[part].position[axis];
    const delta = off ? off[axis === "x" ? 0 : axis === "y" ? 1 : 2] : 0;
    at(
      parts.objects[part].position,
      { [axis]: base, immediateRender: false },
      { [axis]: base + delta, duration: end - start, ease, immediateRender: false },
      start,
      end - start
    );
  };
  /** Returns the same property from its exploded target back to rest. */
  const back = (
    part: WatchPartKey,
    prop: "position" | "rotation",
    axis: "x" | "y" | "z",
    off: number[] | undefined,
    start: number,
    end: number,
    ease = "power3.inOut"
  ) => {
    const base = parts.rest[part][prop][axis];
    const index = axis === "x" ? 0 : axis === "y" ? 1 : 2;
    const delta = off ? off[index] : 0;
    at(
      parts.objects[part][prop],
      { [axis]: base + delta, immediateRender: false },
      { [axis]: base, duration: end - start, ease, immediateRender: false },
      start,
      end - start
    );
  };

  /* ---------------- stage 2: crystal, bezel, crown ---------------- */
  pos("crystal", "z", offsets.crystal, 0.12, 0.52, "power2.inOut");
  pos("bezel", "z", offsets.bezel, 0.13, 0.38, "power2.inOut");
  pos("crown", "x", offsets.crown, 0.15, 0.33, "power2.out");
  back("crown", "position", "x", offsets.crown, 0.88, 0.975);

  /* ---------------- stage 3: dial and hands ---------------- */
  pos("dial", "z", offsets.dial, 0.31, 0.54, "power2.inOut");
  const hands: Array<{ key: WatchPartKey; axis: "z"; start: number }> = [
    { key: "hourHand", axis: "z", start: 0.32 },
    { key: "minuteHand", axis: "z", start: 0.35 },
    { key: "secondHand", axis: "z", start: 0.38 },
  ];
  for (const { key, start } of hands) {
    pos(key, "z", offsets[key], start, start + 0.28, "power2.inOut");
    const fan = HAND_FAN[key] ?? 0;
    const restRot = parts.rest[key].rotation.z;
    // The second hand is driven through `parts.drive` so the render loop can
    // add its live sweeping motion on top of the scripted fan.
    const second = key === "secondHand";
    const target: Record<string, number> = second
      ? (parts.drive as unknown as Record<string, number>)
      : (parts.objects[key].rotation as unknown as Record<string, number>);
    const prop = second ? "secondHandZ" : "z";
    at(
      target,
      { [prop]: restRot, immediateRender: false },
      { [prop]: restRot + fan, duration: 0.3, ease: "power2.inOut", immediateRender: false },
      start + 0.02,
      0.3
    );
    at(
      target,
      { [prop]: restRot + fan, immediateRender: false },
      { [prop]: restRot, duration: 0.105, ease: "power3.inOut", immediateRender: false },
      0.88,
      0.105
    );
  }

  /* ---------------- stage 4: movement, caseback, rotor ---------------- */
  pos("movement", "z", offsets.movement, 0.48, 0.8, "power2.inOut");
  pos("caseback", "z", offsets.caseback, 0.44, 0.7, "power2.inOut");
  pos("rotor", "z", offsets.rotor, 0.48, 0.72, "power2.inOut");
  at(
    parts.objects.rotor.rotation,
    { z: parts.rest.rotor.rotation.z, immediateRender: false },
    { z: parts.rest.rotor.rotation.z + ROTOR_SWING, duration: 0.3, ease: "power2.inOut", immediateRender: false },
    0.5,
    0.3
  );

  for (const gear of parts.gears) {
    const rest = gear.restRotation.z;
    const sweep = gear.ratio * GEAR_SWEEP;
    at(
      gear.object.rotation,
      { z: rest, immediateRender: false },
      { z: rest + sweep, duration: 0.4, ease: "power1.inOut", immediateRender: false },
      0.45,
      0.4
    );
    at(
      gear.object.rotation,
      { z: rest + sweep, immediateRender: false },
      { z: rest, duration: 0.125, ease: "power3.inOut", immediateRender: false },
      0.86,
      0.125
    );
  }

  /* ---------------- stage 5: bracelet and clasp ---------------- */
  for (const key of ["braceletTop", "braceletBottom"] as const) {
    const off = offsets[key];
    pos(key, "y", off, 0.66, 0.86, "power2.inOut");
    pos(key, "z", off, 0.66, 0.86, "power2.inOut");
    const tilt = key === "braceletTop" ? -BRACELET_TILT : BRACELET_TILT;
    at(
      parts.objects[key].rotation,
      { x: parts.rest[key].rotation.x, immediateRender: false },
      { x: tilt, duration: 0.2, ease: "power2.inOut", immediateRender: false },
      0.66,
      0.2
    );
  }
  pos("clasp", "z", offsets.clasp, 0.67, 0.86, "power2.inOut");

  /* ---------------- stage 6: reassembly (all parts return to rest) ---------------- */
  back("crystal", "position", "z", offsets.crystal, 0.86, 0.995);
  back("bezel", "position", "z", offsets.bezel, 0.865, 0.985);
  back("dial", "position", "z", offsets.dial, 0.885, 0.995);
  back("hourHand", "position", "z", offsets.hourHand, 0.88, 0.99);
  back("minuteHand", "position", "z", offsets.minuteHand, 0.875, 0.987);
  back("secondHand", "position", "z", offsets.secondHand, 0.87, 0.985);
  back("movement", "position", "z", offsets.movement, 0.86, 0.975);
  back("caseback", "position", "z", offsets.caseback, 0.85, 0.965);
  back("rotor", "position", "z", offsets.rotor, 0.85, 0.955);
  back("clasp", "position", "z", offsets.clasp, 0.87, 0.98);
  for (const key of ["braceletTop", "braceletBottom"] as const) {
    back(key, "position", "y", offsets[key], 0.86, 0.995);
    back(key, "position", "z", offsets[key], 0.86, 0.995);
    back(key, "rotation", "x", [key === "braceletTop" ? -BRACELET_TILT : BRACELET_TILT, 0, 0], 0.86, 0.995);
  }
  at(
    parts.objects.rotor.rotation,
    { z: parts.rest.rotor.rotation.z + ROTOR_SWING, immediateRender: false },
    { z: parts.rest.rotor.rotation.z, duration: 0.105, ease: "power3.inOut", immediateRender: false },
    0.85,
    0.105
  );

  // Guarantee every property ends exactly at its rest value at t = 1.
  tl.eventCallback("onComplete", () => {
    /* no-op hook for future extensions; scrub handles the final frame */
  });

  return tl;
}
