/**
 * HOROLOG — original watch model generator.
 *
 * Builds the component-separated GLB used by the real-time 3D scenes:
 *   public/models/horolog-watch.glb
 *
 * Why an original model: no free, directly downloadable wristwatch model was
 * found with separate, licensed case / bezel / dial / crystal / hands / crown /
 * movement / caseback / bracelet meshes. This generator creates an original
 * HOROLOG concept timepiece (steel case, fluted champagne-gold bezel, charcoal
 * sunburst dial, automatic movement, exhibition caseback, three-row bracelet).
 *
 * Units: centimetres (40 mm case = radius 2.0). Dial faces +Z, 12 o'clock is
 * +Y and the crown sits at +X. All rest transforms are recorded so the runtime
 * can return every part exactly to its assembled pose.
 *
 * Run:  node scripts/build-watch-model.mjs
 */
import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_FILE = path.resolve(__dirname, "../public/models/horolog-watch.glb");

/* GLTFExporter's binary path uses FileReader, which Node does not provide. */
if (typeof globalThis.FileReader === "undefined") {
  globalThis.FileReader = class FileReader {
    readAsArrayBuffer(blob) {
      blob.arrayBuffer().then((buffer) => {
        this.result = buffer;
        if (typeof this.onloadend === "function") this.onloadend();
      });
    }
    readAsDataURL(blob) {
      blob.arrayBuffer().then((buffer) => {
        this.result = `data:${blob.type};base64,${Buffer.from(buffer).toString("base64")}`;
        if (typeof this.onloadend === "function") this.onloadend();
      });
    }
  };
}

const PI = Math.PI;
const D = THREE.DoubleSide;

/* ----------------------------------------------------------------------------
 * Materials (PBR). Named so the runtime can tune them and add procedural maps.
 * -------------------------------------------------------------------------- */

function standard(name, color, metalness, roughness, extra = {}) {
  const m = new THREE.MeshStandardMaterial({
    color,
    metalness,
    roughness,
    side: D,
    ...extra,
  });
  m.name = name;
  return m;
}

const M = {
  steelPolished: standard("SteelPolished", "#e3e7ea", 1.0, 0.1),
  steelBrushed: standard("SteelBrushed", "#c3c8cc", 1.0, 0.3),
  steelSatin: standard("SteelSatin", "#b7bcc0", 1.0, 0.21),
  goldPolished: standard("GoldPolished", "#d2ab63", 1.0, 0.12),
  goldBrushed: standard("GoldBrushed", "#c19a55", 1.0, 0.28),
  dial: standard("DialFaceMaterial", "#1c1d20", 0.72, 0.3),
  plate: standard("PerlagePlateMaterial", "#b9b3a7", 0.95, 0.3),
  bridge: standard("GenevaBridgeMaterial", "#c4c0b6", 0.95, 0.26),
  gear: standard("GearGoldMaterial", "#c99d4d", 1.0, 0.22),
  blued: standard("BluedSteelMaterial", "#243c70", 0.92, 0.2),
  ruby: (() => {
    const m = new THREE.MeshPhysicalMaterial({
      color: "#a3102c",
      metalness: 0.0,
      roughness: 0.06,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      emissive: "#3d0410",
      emissiveIntensity: 0.4,
      side: D,
    });
    m.name = "RubyJewelMaterial";
    return m;
  })(),
  gasket: standard("GasketMaterial", "#141414", 0.0, 0.78),
  engrave: standard("EngravingSteel", "#b6bbc0", 0.95, 0.4),
  glass: (() => {
    const m = new THREE.MeshPhysicalMaterial({
      color: "#e9f1f5",
      metalness: 0.0,
      roughness: 0.03,
      transparent: true,
      opacity: 0.24,
      clearcoat: 1,
      clearcoatRoughness: 0.02,
      ior: 1.77,
      depthWrite: false,
      side: D,
    });
    m.name = "SapphireGlass";
    return m;
  })(),
};

/* ----------------------------------------------------------------------------
 * Small utilities
 * -------------------------------------------------------------------------- */

function mesh(name, geometry, material) {
  const m = new THREE.Mesh(geometry, material);
  m.name = name;
  return m;
}

function group(name, ...children) {
  const g = new THREE.Group();
  g.name = name;
  for (const child of children) g.add(child);
  return g;
}

function latheGeometry(profile, segments = 96) {
  const points = profile.map(([r, z]) => new THREE.Vector2(r, z));
  const geo = new THREE.LatheGeometry(points, segments);
  geo.rotateX(PI / 2); // lathe axis Y -> world Z
  return geo;
}

function roundedRectShape(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  const rr = Math.min(r, w / 2, h / 2);
  s.moveTo(x + rr, y);
  s.lineTo(x + w - rr, y);
  s.quadraticCurveTo(x + w, y, x + w, y + rr);
  s.lineTo(x + w, y + h - rr);
  s.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  s.lineTo(x + rr, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - rr);
  s.lineTo(x, y + rr);
  s.quadraticCurveTo(x, y, x + rr, y);
  return s;
}

/** Rounded box centred on the origin; width X, length Y, thickness Z. */
function roundedBoxGeometry(w, h, depth, corner, bevel, curveSegments = 4) {
  const b = Math.min(bevel, depth * 0.45, w * 0.2, h * 0.2);
  const core = Math.max(0.002, depth - 2 * b);
  const shape = roundedRectShape(w, h, corner);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: core,
    bevelEnabled: true,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 2,
    curveSegments,
    steps: 1,
  });
  geo.translate(0, 0, -core / 2);
  geo.computeVertexNormals();
  return geo;
}

function extrudeShape(shape, depth, bevel = 0.01, bevelSegments = 2) {
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments,
    curveSegments: 10,
    steps: 1,
  });
  geo.computeVertexNormals();
  return geo;
}

/** Gear outline with trapezoid teeth and optional skeleton spoke holes. */
function gearShape(R, teeth, { holes = true, holeRadius = 0.2, holeDistance = 0.54, holeCount = 5, holePhase = 0 } = {}) {
  const s = new THREE.Shape();
  const step = (PI * 2) / teeth;
  const root = R * 0.88;
  const profile = [
    [root, 0.0],
    [root, 0.1],
    [R * 0.96, 0.17],
    [R, 0.28],
    [R, 0.46],
    [R * 0.96, 0.57],
    [root, 0.64],
    [root, 0.9],
  ];
  let first = true;
  for (let k = 0; k < teeth; k += 1) {
    const a0 = k * step;
    for (const [r, f] of profile) {
      const a = a0 + f * step;
      const x = r * Math.cos(a);
      const y = r * Math.sin(a);
      if (first) {
        s.moveTo(x, y);
        first = false;
      } else {
        s.lineTo(x, y);
      }
    }
  }
  s.closePath();
  if (holes && R >= 0.16) {
    for (let i = 0; i < holeCount; i += 1) {
      const a = holePhase + (i * PI * 2) / holeCount;
      const path = new THREE.Path();
      path.absarc(holeDistance * R * Math.cos(a), holeDistance * R * Math.sin(a), holeRadius * R, 0, PI * 2, true);
      s.holes.push(path);
    }
  }
  return s;
}

/** Fine fluted ring (bezel edge, crown grip). */
function flutedRingShape(teeth, rTip, toothDepth, rInner) {
  const s = new THREE.Shape();
  const step = (PI * 2) / teeth;
  const root = rTip - toothDepth;
  const profile = [
    [root, 0.0],
    [root, 0.1],
    [rTip, 0.28],
    [rTip, 0.5],
    [root, 0.68],
    [root, 0.9],
  ];
  let first = true;
  for (let k = 0; k < teeth; k += 1) {
    const a0 = k * step;
    for (const [r, f] of profile) {
      const a = a0 + f * step;
      const x = r * Math.cos(a);
      const y = r * Math.sin(a);
      if (first) {
        s.moveTo(x, y);
        first = false;
      } else {
        s.lineTo(x, y);
      }
    }
  }
  s.closePath();
  const hole = new THREE.Path();
  hole.absarc(0, 0, rInner, 0, PI * 2, true);
  s.holes.push(hole);
  return s;
}

/**
 * Closed outline around a polyline with round caps and per-point radii.
 * Used for movement bridges and the balance cock.
 */
function ribbonOutline(points, radii) {
  const n = points.length;
  const rs = Array.isArray(radii) ? radii : new Array(n).fill(radii);
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const len = (v) => Math.hypot(v[0], v[1]);
  const norm = (v) => {
    const l = len(v) || 1;
    return [v[0] / l, v[1] / l];
  };
  const left = [];
  const right = [];
  const tangents = [];
  for (let i = 0; i < n; i += 1) {
    const prev = i > 0 ? norm(sub(points[i], points[i - 1])) : null;
    const next = i < n - 1 ? norm(sub(points[i + 1], points[i])) : null;
    const ref = next ?? prev;
    const bis = norm(add(prev ?? next, next ?? prev));
    const cosHalf = Math.max(0.4, bis[0] * ref[0] + bis[1] * ref[1]);
    const nrm = [-bis[1], bis[0]];
    const off = rs[i] / cosHalf;
    left.push([points[i][0] + nrm[0] * off, points[i][1] + nrm[1] * off]);
    right.push([points[i][0] - nrm[0] * off, points[i][1] - nrm[1] * off]);
    tangents.push(ref);
  }
  const angDiff = (a, b) => {
    let d = b - a;
    while (d > PI) d -= PI * 2;
    while (d < -PI) d += PI * 2;
    return d;
  };
  const arc = (center, radius, from, to, via, segs = 8) => {
    const aFrom = Math.atan2(from[1] - center[1], from[0] - center[0]);
    const aTo = Math.atan2(to[1] - center[1], to[0] - center[0]);
    const aVia = Math.atan2(via[1] - center[1], via[0] - center[0]);
    const dir = Math.sign(angDiff(aFrom, aVia)) || 1;
    const sweep = Math.abs(angDiff(aFrom, aTo));
    const out = [];
    for (let s = 1; s <= segs; s += 1) {
      const a = aFrom + dir * sweep * (s / segs);
      out.push([center[0] + Math.cos(a) * radius, center[1] + Math.sin(a) * radius]);
    }
    return out;
  };
  const outline = [];
  // start cap: from left[0] around the back of point 0 to right[0]
  outline.push(left[0]);
  outline.push(...arc(points[0], rs[0], left[0], right[0], sub(points[0], tangents[0]), 8));
  // right side forward
  for (let i = 1; i < n; i += 1) outline.push(right[i]);
  // end cap: from right[last] around the front to left[last]
  outline.push(...arc(points[n - 1], rs[n - 1], right[n - 1], left[n - 1], add(points[n - 1], tangents[n - 1]), 8));
  // left side backward
  for (let i = n - 2; i >= 0; i -= 1) outline.push(left[i]);
  return outline;
}

function ribbonShape(points, radii) {
  const outline = ribbonOutline(points, radii);
  const s = new THREE.Shape();
  outline.forEach(([x, y], i) => (i === 0 ? s.moveTo(x, y) : s.lineTo(x, y)));
  s.closePath();
  return s;
}

/** Faceted dauphine-style hand, pivoting at (0, 0); tip at +Y. */
function handGeometry({ length, width, hub, tail, thickness, ridge }) {
  const top = thickness;
  const Tp = [0, length, top + ridge * 0.55];
  const Hp = [0, hub, top + ridge];
  const Lp = [-width, hub, top];
  const Rp = [width, hub, top];
  const Bp = [0, -tail, top + ridge * 0.6];
  const Tb = [0, length, 0];
  const Hb = [0, hub, 0];
  const Lb = [-width, hub, 0];
  const Rb = [width, hub, 0];
  const Bb = [0, -tail, 0];
  const tris = [
    // crown facets
    [Tp, Lp, Hp],
    [Hp, Lp, Bp],
    [Tp, Hp, Rp],
    [Bp, Rp, Hp],
    // tip facets
    [Tp, Tb, Lb],
    [Tp, Lb, Lp],
    [Tp, Rp, Rb],
    [Tp, Rb, Tb],
    // left flank
    [Lp, Lb, Bb],
    [Lp, Bb, Bp],
    // right flank
    [Rp, Bp, Bb],
    [Rp, Bb, Rb],
    // tail facets
    [Bp, Rb, Hb],
    [Bp, Hb, Lp],
    [Hp, Rb, Rp],
    [Hp, Lp, Lb],
    // base
    [Tb, Rb, Lb],
    [Bb, Lb, Rb],
    // underside close near hub
    [Hb, Lb, Rb],
  ];
  const positions = [];
  for (const tri of tris) for (const v of tri) positions.push(v[0], v[1], v[2]);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geo.computeVertexNormals();
  return geo;
}

/* ----------------------------------------------------------------------------
 * Root
 * -------------------------------------------------------------------------- */

const watch = new THREE.Group();
watch.name = "HorologWatch";

/* ----------------------------------------------------------------------------
 * Case, lugs and rehaut
 * -------------------------------------------------------------------------- */

const caseGroup = group("Case");

const caseProfile = [
  [1.66, -0.42],
  [1.76, -0.445],
  [1.88, -0.45],
  [1.96, -0.41],
  [2.0, -0.32],
  [2.0, 0.02],
  [1.98, 0.13],
  [1.93, 0.21],
  [1.85, 0.26],
  [1.72, 0.28],
  [1.645, 0.235],
  [1.62, 0.12],
  [1.63, -0.08],
  [1.64, -0.28],
  [1.66, -0.42],
];
caseGroup.add(mesh("CaseBand", latheGeometry(caseProfile, 128), M.steelSatin));

// Polished chamfer rings top and bottom of the case band
const chamferGeo = latheGeometry(
  [
    [1.965, 0.02],
    [2.006, 0.005],
    [2.006, -0.26],
    [1.975, -0.355],
    [1.955, -0.345],
    [1.985, -0.255],
    [1.985, 0.0],
    [1.965, 0.02],
  ],
  128
);
caseGroup.add(mesh("CaseChamfer", chamferGeo, M.steelPolished));

// Rehaut (inner flange between dial and crystal)
const rehautGeo = latheGeometry(
  [
    [1.53, 0.15],
    [1.6, 0.2],
    [1.64, 0.255],
    [1.665, 0.3],
    [1.69, 0.3],
    [1.67, 0.24],
    [1.62, 0.15],
    [1.57, 0.11],
    [1.53, 0.15],
  ],
  128
);
caseGroup.add(mesh("Rehaut", rehautGeo, M.goldBrushed));

// Lugs: horn shaped, extruded across X, beveled.
// Shape coordinates: x = world Z (thickness axis), y = world Y (outward).
// After rotateY(-90deg) the extrusion depth becomes world X.
const lugShape = new THREE.Shape();
lugShape.moveTo(0.18, 1.62);
lugShape.quadraticCurveTo(0.15, 2.0, 0.05, 2.3);
lugShape.quadraticCurveTo(-0.01, 2.44, -0.13, 2.42);
lugShape.quadraticCurveTo(-0.26, 2.4, -0.33, 2.22);
lugShape.lineTo(-0.36, 1.62);
lugShape.lineTo(-0.08, 1.6);
lugShape.closePath();
const lugGeoRaw = extrudeShape(lugShape, 0.2, 0.035, 3);
lugGeoRaw.rotateY(-PI / 2);
const lugs = group("Lugs");
function makeLug(name, top, right) {
  const g = lugGeoRaw.clone();
  // extrusion spans x = -0.235..0.035; centre the 0.27 thick lug on x = 0.83
  g.translate(0.948, 0, 0);
  if (!right) g.scale(-1, 1, 1);
  if (!top) g.rotateZ(PI);
  return mesh(name, g, M.steelPolished);
}
lugs.add(
  makeLug("Lug_TopRight", true, true),
  makeLug("Lug_TopLeft", true, false),
  makeLug("Lug_BottomRight", false, false),
  makeLug("Lug_BottomLeft", false, true)
);
caseGroup.add(lugs);
watch.add(caseGroup);

/* ----------------------------------------------------------------------------
 * Bezel (fluted champagne gold)
 * -------------------------------------------------------------------------- */

const bezelProfile = [
  [1.6, 0.235],
  [1.64, 0.31],
  [1.7, 0.375],
  [1.82, 0.405],
  [1.93, 0.4],
  [1.98, 0.36],
  [1.985, 0.29],
  [1.95, 0.245],
  [1.84, 0.235],
  [1.6, 0.235],
];
const bezelGroup = group("Bezel");
bezelGroup.add(mesh("BezelBody", latheGeometry(bezelProfile, 128), M.goldPolished));

const bezelFlutesGeo = extrudeShape(flutedRingShape(88, 2.0, 0.055, 1.88), 0.075, 0.012, 2);
bezelFlutesGeo.translate(0, 0, 0.262);
bezelGroup.add(mesh("BezelFlutes", bezelFlutesGeo, M.goldPolished));
watch.add(bezelGroup);

/* ----------------------------------------------------------------------------
 * Crystal (domed sapphire)
 * -------------------------------------------------------------------------- */

const crystalProfile = [
  [0.0, 0.64],
  [0.4, 0.635],
  [0.8, 0.615],
  [1.15, 0.575],
  [1.42, 0.515],
  [1.55, 0.45],
  [1.585, 0.405],
  [1.585, 0.285],
  [1.5, 0.262],
  [0.0, 0.262],
];
const crystal = mesh("Crystal", latheGeometry(crystalProfile, 96), M.glass);
watch.add(crystal);

/* ----------------------------------------------------------------------------
 * Dial and applied indices
 * -------------------------------------------------------------------------- */

const dialGroup = group("Dial");
const dialFaceGeo = new THREE.CircleGeometry(1.565, 128);
dialFaceGeo.translate(0, 0, 0.165);
dialGroup.add(mesh("DialFace", dialFaceGeo, M.dial));

const dialMarkers = group("DialMarkers");
const batonGeo = roundedBoxGeometry(0.074, 0.235, 0.052, 0.022, 0.02, 3);
const batonPositions = [];
for (let h = 1; h <= 11; h += 1) batonPositions.push({ angle: (h * PI) / 6, offset: 0 });
batonPositions.push({ angle: 0, offset: -0.082 });
batonPositions.push({ angle: 0, offset: 0.082 });
batonPositions.forEach(({ angle, offset }, i) => {
  const m = mesh(`Index_${String(i + 1).padStart(2, "0")}`, batonGeo.clone(), M.goldPolished);
  const r = 1.325;
  // angle is clockwise from 12; offset shifts sideways for the double marker
  m.position.set(Math.sin(angle) * r + Math.cos(angle) * offset, Math.cos(angle) * r - Math.sin(angle) * offset, 0.195);
  m.rotation.z = -angle;
  dialMarkers.add(m);
});
// small applied ring at the centre of the dial
const dialRing = mesh("DialHubRing", new THREE.TorusGeometry(0.29, 0.012, 10, 64), M.goldPolished);
dialRing.position.z = 0.168;
dialMarkers.add(dialRing);
dialGroup.add(dialMarkers);
watch.add(dialGroup);

/* ----------------------------------------------------------------------------
 * Hands — 10:10 and 38 seconds
 * -------------------------------------------------------------------------- */

function makeHand(name, opts, angleDeg, capRadius, extra) {
  const g = group(name);
  g.add(mesh(`${name}_Blade`, handGeometry(opts), M.goldPolished));
  const cap = mesh(`${name}_Cap`, new THREE.CylinderGeometry(capRadius, capRadius * 1.08, 0.04, 28).rotateX(PI / 2), M.goldPolished);
  cap.position.z = 0.055;
  g.add(cap);
  if (extra) extra(g);
  g.rotation.z = -(angleDeg * PI) / 180;
  return g;
}

const hourHand = makeHand(
  "HourHand",
  { length: 0.94, width: 0.135, hub: 0.24, tail: 0.17, thickness: 0.035, ridge: 0.055 },
  305, // 10:10
  0.095
);
hourHand.position.z = 0.275;
watch.add(hourHand);

const minuteHand = makeHand(
  "MinuteHand",
  { length: 1.43, width: 0.105, hub: 0.23, tail: 0.2, thickness: 0.035, ridge: 0.05 },
  60, // 10 minutes
  0.078
);
minuteHand.position.z = 0.318;
watch.add(minuteHand);

const secondHand = makeHand(
  "SecondHand",
  { length: 1.56, width: 0.028, hub: 0.2, tail: 0.42, thickness: 0.02, ridge: 0.022 },
  228, // 38 seconds
  0.045,
  (g) => {
    const counter = mesh("SecondHand_Counterweight", new THREE.TorusGeometry(0.07, 0.022, 10, 40), M.goldPolished);
    counter.position.set(0, -0.3, 0.022);
    g.add(counter);
  }
);
secondHand.position.z = 0.36;
watch.add(secondHand);

/* ----------------------------------------------------------------------------
 * Crown (at +X) with H monogram
 * -------------------------------------------------------------------------- */

const crownGroup = group("Crown");
const crownStem = mesh(
  "CrownStem",
  new THREE.CylinderGeometry(0.085, 0.085, 0.42, 24).rotateZ(-PI / 2),
  M.steelPolished
);
crownStem.position.set(2.08, 0, 0);
crownGroup.add(crownStem);

const crownGripGeo = extrudeShape(flutedRingShape(22, 0.24, 0.036, 0.07), 0.2, 0.02, 2);
crownGripGeo.rotateY(PI / 2); // extrusion axis Z -> X
crownGripGeo.translate(2.31, 0, 0);
crownGroup.add(mesh("CrownGrip", crownGripGeo, M.steelPolished));

const crownCollar = mesh("CrownCollar", new THREE.TorusGeometry(0.105, 0.028, 14, 36).rotateY(PI / 2), M.goldPolished);
crownCollar.position.set(2.2, 0, 0);
crownGroup.add(crownCollar);

const crownCap = mesh("CrownCap", new THREE.CylinderGeometry(0.225, 0.235, 0.055, 40).rotateZ(-PI / 2), M.steelPolished);
crownCap.position.set(2.435, 0, 0);
crownGroup.add(crownCap);

const crownFace = mesh("CrownInlay", new THREE.CylinderGeometry(0.16, 0.16, 0.02, 40).rotateZ(-PI / 2), M.goldPolished);
crownFace.position.set(2.468, 0, 0);
crownGroup.add(crownFace);

const monogramH = (size, bar, stroke, depth) => {
  const s = new THREE.Shape();
  const w = size;
  const h = size * 1.12;
  const b = bar;
  const c = stroke;
  // left bar
  s.moveTo(-w / 2, -h / 2);
  s.lineTo(-w / 2 + b, -h / 2);
  s.lineTo(-w / 2 + b, h / 2);
  s.lineTo(-w / 2, h / 2);
  s.closePath();
  // right bar
  const right = new THREE.Shape();
  right.moveTo(w / 2 - b, -h / 2);
  right.lineTo(w / 2, -h / 2);
  right.lineTo(w / 2, h / 2);
  right.lineTo(w / 2 - b, h / 2);
  right.closePath();
  // cross bar as a separate shape to keep geometry simple
  const cross = roundedRectShape(w - 2 * b + 0.004, c, c * 0.2);
  const g1 = extrudeShape(s, depth, 0, 1);
  const g2 = extrudeShape(right, depth, 0, 1);
  const g3 = extrudeShape(cross, depth, 0, 1);
  return mergeGeometries([g1, g2, g3], false);
};
const crownH = mesh("CrownMonogram", monogramH(0.16, 0.034, 0.036, 0.014), M.steelPolished);
crownH.rotation.y = PI / 2;
crownH.position.set(2.472, 0, 0);
crownGroup.add(crownH);
watch.add(crownGroup);

/* ----------------------------------------------------------------------------
 * Movement — mainplate, gears, bridges, balance, jewels, rotor
 * -------------------------------------------------------------------------- */

const movement = group("Movement");

// Spacer ring that seats the movement inside the case
const spacerGeo = latheGeometry(
  [
    [1.55, 0.16],
    [1.6, 0.2],
    [1.61, 0.2],
    [1.61, -0.29],
    [1.56, -0.29],
    [1.55, 0.16],
  ],
  96
);
movement.add(mesh("MovementSpacer", spacerGeo, M.gasket));

// Mainplate
const plateGeo = new THREE.CylinderGeometry(1.56, 1.56, 0.07, 128);
plateGeo.rotateX(PI / 2);
plateGeo.translate(0, 0, -0.195);
movement.add(mesh("Mainplate", plateGeo, M.plate));

// Gear train (positions chosen so pitch circles meet)
const gearDefs = [
  { name: "Gear_Barrel", x: 0.42, y: 0.61, R: 0.46, teeth: 44, phase: 0.3 },
  { name: "Gear_Centre", x: 0.0, y: 0.0, R: 0.3, teeth: 30, phase: 0.0 },
  { name: "Gear_Third", x: -0.39, y: 0.33, R: 0.21, teeth: 26, phase: 0.5 },
  { name: "Gear_Fourth", x: -0.76, y: 0.23, R: 0.17, teeth: 22, phase: 0.2 },
  { name: "Gear_Escape", x: -0.86, y: -0.034, R: 0.12, teeth: 16, phase: 0.0, holes: false },
  { name: "Gear_Winding", x: -0.08, y: 1.28, R: 0.21, teeth: 28, phase: 0.4 },
];
const gearZ = -0.1;
for (const def of gearDefs) {
  const g = group(def.name);
  const geo = extrudeShape(
    gearShape(def.R, def.teeth, { holes: def.holes !== false, holePhase: def.phase }),
    0.042,
    0.008,
    1
  );
  geo.translate(0, 0, gearZ - 0.021);
  g.add(mesh(`${def.name}_Wheel`, geo, M.gear));
  const arbor = mesh(
    `${def.name}_Arbor`,
    new THREE.CylinderGeometry(Math.max(0.035, def.R * 0.12), Math.max(0.035, def.R * 0.12), 0.2, 20).rotateX(PI / 2),
    M.steelPolished
  );
  arbor.position.z = -0.08;
  g.add(arbor);
  g.position.set(def.x, def.y, 0);
  g.userData.gearRadius = def.R;
  movement.add(g);
}

// Bridges (rhodium, Geneva stripes added at runtime)
const bridges = group("Bridges");
function addBridge(name, shape, depth, baseZ, bevel = 0.012) {
  const geo = extrudeShape(shape, depth, bevel, 2);
  // extrude spans -bevel .. depth+bevel
  geo.translate(0, 0, baseZ + bevel);
  bridges.add(mesh(name, geo, M.bridge));
}

// Arc bridge hugging the upper edge of the calibre
const arcShape = new THREE.Shape();
const arcIn = 1.16;
const arcOut = 1.44;
const arcA0 = (28 * PI) / 180;
const arcA1 = (152 * PI) / 180;
arcShape.absarc(0, 0, arcOut, arcA0, arcA1, false);
arcShape.absarc(0, 0, arcIn, arcA1, arcA0, true);
arcShape.closePath();
addBridge("BridgeArc", arcShape, 0.05, 0.035);

addBridge(
  "BridgeCentre",
  ribbonShape(
    [
      [-0.68, 0.27],
      [-0.4, 0.34],
      [-0.14, 0.15],
      [0, 0],
    ],
    [0.09, 0.115, 0.1, 0.18]
  ),
  0.05,
  0.035
);
addBridge(
  "BridgeBarrel",
  ribbonShape(
    [
      [0.84, 1.05],
      [0.63, 0.83],
      [0.42, 0.61],
    ],
    [0.085, 0.1, 0.17]
  ),
  0.05,
  0.035
);
addBridge(
  "BridgeFourth",
  ribbonShape(
    [
      [-1.13, 0.34],
      [-0.95, 0.29],
      [-0.76, 0.23],
    ],
    [0.075, 0.09, 0.115]
  ),
  0.05,
  0.035
);
addBridge(
  "BridgeBalance",
  ribbonShape(
    [
      [-1.2, -0.27],
      [-0.86, -0.5],
      [-0.5, -0.72],
    ],
    [0.08, 0.1, 0.16]
  ),
  0.045,
  0.035
);
movement.add(bridges);

// Rubies with gold chatons
const jewels = group("Jewels");
const jewelDefs = [
  ["Jewel_Centre", 0, 0, 0.098],
  ["Jewel_Third", -0.39, 0.33, 0.098],
  ["Jewel_Barrel", 0.42, 0.61, 0.098],
  ["Jewel_Arc", 1.3 * Math.cos((110 * PI) / 180), 1.3 * Math.sin((110 * PI) / 180), 0.098],
  ["Jewel_Winding", -0.08, 1.28, 0.098],
  ["Jewel_Fourth", -0.76, 0.23, 0.098],
  ["Jewel_Balance", -0.5, -0.72, 0.07],
];
for (const [name, x, y, z] of jewelDefs) {
  const stone = mesh(
    `${name}_Stone`,
    new THREE.CylinderGeometry(0.052, 0.044, 0.036, 24).rotateX(PI / 2),
    M.ruby
  );
  stone.position.set(x, y, z + 0.018);
  jewels.add(stone);
  const chaton = mesh(`${name}_Chaton`, new THREE.TorusGeometry(0.078, 0.022, 12, 36), M.goldPolished);
  chaton.position.set(x, y, z + 0.008);
  jewels.add(chaton);
}
movement.add(jewels);

// Blued screws
const screws = group("Screws");
const screwDefs = [
  [0.86, 1.1, 0.4],
  [-1.12, 0.33, 1.1],
  [-1.18, -0.24, 0.2],
  [1.3 * Math.cos((52 * PI) / 180), 1.3 * Math.sin((52 * PI) / 180), 0.9],
  [1.3 * Math.cos((134 * PI) / 180), 1.3 * Math.sin((134 * PI) / 180), 1.8],
  [-0.62, 0.24, 2.4],
];
const screwHeadGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.028, 24).rotateX(PI / 2);
const screwSlotGeo = new THREE.BoxGeometry(0.094, 0.016, 0.012);
screwDefs.forEach(([x, y, rot], i) => {
  const g = group(`Screw_${i + 1}`);
  const head = mesh(`Screw_${i + 1}_Head`, screwHeadGeo, M.blued);
  head.position.z = 0.098;
  const slot = mesh(`Screw_${i + 1}_Slot`, screwSlotGeo, M.gasket);
  slot.position.z = 0.113;
  g.add(head, slot);
  g.position.set(x, y, 0);
  g.rotation.z = rot;
  screws.add(g);
});
movement.add(screws);

// Balance wheel, hairspring and cock (oscillates at runtime)
const balance = group("Balance");
{
  const rim = mesh("Balance_Rim", new THREE.TorusGeometry(0.34, 0.036, 16, 72), M.gear);
  const spokes = [];
  for (let i = 0; i < 3; i += 1) {
    const spoke = mesh(
      `Balance_Spoke_${i + 1}`,
      new THREE.BoxGeometry(0.62, 0.036, 0.034),
      M.gear
    );
    spoke.rotation.z = (i * PI) / 3;
    spokes.push(spoke);
  }
  const hub = mesh("Balance_Hub", new THREE.CylinderGeometry(0.075, 0.075, 0.07, 24).rotateX(PI / 2), M.steelPolished);
  // hairspring — flat Archimedean spiral in blued steel
  const pts = [];
  const turns = 4;
  const samples = 160;
  for (let i = 0; i <= samples; i += 1) {
    const t = i / samples;
    const a = t * turns * PI * 2;
    const r = 0.085 + 0.15 * t;
    pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const spring = mesh("Balance_Hairspring", new THREE.TubeGeometry(curve, 200, 0.0075, 6, false), M.blued);
  spring.position.z = 0.075;
  // The wheel oscillates; the hairspring stays still in this concept animation.
  const wheel = group("BalanceWheel", rim, ...spokes, hub);
  balance.add(wheel);
  balance.add(spring);
  balance.position.set(-0.5, -0.72, -0.02);
}
movement.add(balance);

// Oscillating weight (rotor) on the caseback side
const rotor = group("Rotor");
rotor.position.set(0, 0, -0.34);
{
  const rs = new THREE.Shape();
  const oR = 1.42;
  const iR = 0.3;
  const a0 = (-50 * PI) / 180;
  const a1 = (190 * PI) / 180;
  rs.absarc(0, 0, oR, a0, a1, false);
  rs.absarc(0, 0, iR, a1, a0, true);
  rs.closePath();
  const slot = (s0, s1, rIn, rOut) => {
    const p = new THREE.Path();
    p.absarc(0, 0, rOut, s0, s1, false);
    p.absarc(0, 0, rIn, s1, s0, true);
    p.closePath();
    return p;
  };
  rs.holes.push(slot((4 * PI) / 180, (76 * PI) / 180, 0.58, 1.1));
  rs.holes.push(slot((102 * PI) / 180, (174 * PI) / 180, 0.58, 1.1));
  const weightGeo = extrudeShape(rs, 0.055, 0.014, 2);
  weightGeo.translate(0, 0, -0.0275);
  rotor.add(mesh("RotorWeight", weightGeo, M.goldBrushed));

  const hubRing = mesh("RotorHub", new THREE.CylinderGeometry(0.25, 0.25, 0.11, 40).rotateX(PI / 2), M.steelPolished);
  rotor.add(hubRing);
  const bearing = mesh("RotorBearing", new THREE.TorusGeometry(0.13, 0.026, 12, 36), M.goldPolished);
  bearing.position.z = -0.06;
  rotor.add(bearing);
  const rotorJewel = mesh("RotorJewel", new THREE.CylinderGeometry(0.08, 0.08, 0.03, 24).rotateX(PI / 2), M.ruby);
  rotorJewel.position.z = -0.065;
  rotor.add(rotorJewel);

  // Applied H monogram on the gold weight, facing the caseback (-Z)
  const h = mesh("RotorMonogram", monogramH(0.42, 0.085, 0.085, 0.026), M.goldPolished);
  h.position.set(0.9, -0.52, -0.06);
  h.rotation.y = PI; // face -Z
  h.rotation.z = 0.52;
  rotor.add(h);
  rotor.rotation.z = 0.25;
}
movement.add(rotor);
watch.add(movement);

/* ----------------------------------------------------------------------------
 * Caseback — exhibition ring with sapphire window
 * -------------------------------------------------------------------------- */

const caseback = group("Caseback");
const casebackProfile = [
  [1.32, -0.43],
  [1.34, -0.505],
  [1.43, -0.53],
  [1.82, -0.53],
  [1.915, -0.5],
  [1.95, -0.445],
  [1.93, -0.39],
  [1.86, -0.385],
  [1.72, -0.39],
  [1.65, -0.42],
  [1.54, -0.43],
  [1.43, -0.43],
  [1.32, -0.43],
];
caseback.add(mesh("CasebackRing", latheGeometry(casebackProfile, 128), M.steelBrushed));
const cbGlassGeo = new THREE.CircleGeometry(1.35, 96);
cbGlassGeo.rotateY(PI); // face -Z
cbGlassGeo.translate(0, 0, -0.47);
caseback.add(mesh("CasebackGlass", cbGlassGeo, M.glass));
const cbInlay = mesh("CasebackInlay", new THREE.TorusGeometry(1.385, 0.018, 12, 96), M.goldPolished);
cbInlay.position.z = -0.512;
caseback.add(cbInlay);
// Flat ring that receives the circular caseback engraving at runtime
const cbText = mesh("CasebackText", new THREE.RingGeometry(1.445, 1.705, 128, 1), M.engrave);
cbText.position.z = -0.534;
caseback.add(cbText);
const cbScrewGeo = new THREE.CylinderGeometry(0.05, 0.05, 0.025, 20).rotateX(PI / 2);
const cbSlotGeo = new THREE.BoxGeometry(0.09, 0.015, 0.01);
for (let i = 0; i < 6; i += 1) {
  const a = (i * PI * 2) / 6 + PI / 6;
  const g = group(`CasebackScrew_${i + 1}`);
  const head = mesh(`CasebackScrew_${i + 1}_Head`, cbScrewGeo, M.steelPolished);
  head.position.z = -0.545;
  const slot = mesh(`CasebackScrew_${i + 1}_Slot`, cbSlotGeo, M.gasket);
  slot.position.z = -0.559;
  g.add(head, slot);
  g.position.set(1.78 * Math.cos(a), 1.78 * Math.sin(a), 0);
  g.rotation.z = a + 0.6;
  caseback.add(g);
}
watch.add(caseback);

/* ----------------------------------------------------------------------------
 * Bracelet — three-row links on a circular arc in the YZ plane
 * -------------------------------------------------------------------------- */

const bracelet = group("Bracelet");

// Circle centre C = (y 0, z -1.45), radius 2.5. It passes through the lug
// spring-bar points (y ±2.218, z -0.3) and the clasp at the back (z -3.95).
const ARC_R = 2.5;
const ARC_ZC = -1.45;
const THETA_LUG = Math.acos(-( -0.3 - ARC_ZC) / ARC_R); // angle from back, in radians
const ROWS_PER_HALF = 20;
const CLASP_HALF = 0.26;
const THETA_MIN = Math.asin((CLASP_HALF + 0.045) / ARC_R);
const END_LINK_DROP = 0.052; // end-link centre sits just below the lug pivot
const THETA_START = THETA_LUG - END_LINK_DROP;
const ROW_STEP = (THETA_START - THETA_MIN) / ROWS_PER_HALF;
const LINK_LEN = ARC_R * ROW_STEP * 0.965;

function arcPoint(theta) {
  return { y: ARC_R * Math.sin(theta), z: ARC_ZC - ARC_R * Math.cos(theta) };
}

function basisFor(theta, mirrored) {
  const sin = Math.sin(theta);
  const cos = Math.cos(theta);
  // Outward radial direction (away from wrist centre) and tangent toward the clasp
  const X = mirrored ? new THREE.Vector3(-1, 0, 0) : new THREE.Vector3(1, 0, 0);
  const Y = new THREE.Vector3(0, mirrored ? cos : -cos, -sin);
  const Z = new THREE.Vector3(0, mirrored ? -sin : sin, -cos);
  return new THREE.Matrix4().makeBasis(X, Y, Z);
}

function buildBraceletHalf(name, mirrored) {
  const lug = arcPoint(THETA_LUG);
  const pivot = new THREE.Vector3(0, mirrored ? -lug.y : lug.y, lug.z);
  const steelParts = [];
  const goldParts = [];

  const addRow = (theta, { outerW, centreW, gap, len, outerT, centreT, corner = 0.045, bevel = 0.028 }) => {
    const p = arcPoint(theta);
    const pos = new THREE.Vector3(0, mirrored ? -p.y : p.y, p.z).sub(pivot);
    const basis = basisFor(theta, mirrored).setPosition(pos.x, pos.y, pos.z);
    const outerX = centreW / 2 + gap + outerW / 2;
    for (const side of [-1, 1]) {
      const g = roundedBoxGeometry(outerW, len, outerT, corner, bevel, 3);
      g.translate(side * outerX, 0, 0);
      g.applyMatrix4(basis);
      g.clearGroups();
      steelParts.push(g);
    }
    const c = roundedBoxGeometry(centreW, len * 1.035, centreT, corner + 0.012, bevel + 0.004, 3);
    c.translate(0, 0, 0.004);
    c.applyMatrix4(basis);
    c.clearGroups();
    goldParts.push(c);
  };

  // Wider end link that tucks between the lugs
  addRow(THETA_LUG - 0.022, {
    outerW: 0.45,
    centreW: 0.46,
    gap: 0.03,
    len: 0.3,
    outerT: 0.225,
    centreT: 0.248,
    corner: 0.055,
    bevel: 0.03,
  });

  for (let row = 0; row < ROWS_PER_HALF; row += 1) {
    const theta = THETA_START - (row + 0.5) * ROW_STEP;
    const taper = 1 - 0.2 * (row / (ROWS_PER_HALF - 1)); // 1.0 at lugs -> 0.8 at clasp
    addRow(theta, {
      outerW: 0.42 * taper,
      centreW: 0.49 * taper,
      gap: 0.035,
      len: LINK_LEN,
      outerT: 0.21,
      centreT: 0.236,
    });
  }

  const half = group(name);
  const steelMerged = mergeGeometries(steelParts, false);
  const goldMerged = mergeGeometries(goldParts, false);
  if (!steelMerged || !goldMerged) throw new Error(`Bracelet merge failed for ${name}`);
  steelMerged.computeVertexNormals();
  goldMerged.computeVertexNormals();
  half.add(mesh(`${name}_SteelLinks`, steelMerged, M.steelBrushed));
  half.add(mesh(`${name}_GoldLinks`, goldMerged, M.goldPolished));
  half.position.copy(pivot);
  return half;
}

const braceletTop = buildBraceletHalf("BraceletTop", false);
const braceletBottom = buildBraceletHalf("BraceletBottom", true);
bracelet.add(braceletTop, braceletBottom);

// Clasp at the back centre
const clasp = group("Clasp");
const claspZ = ARC_ZC - ARC_R;
clasp.position.set(0, 0, claspZ);
{
  const body = mesh("ClaspBody", roundedBoxGeometry(0.84, 0.52, 0.21, 0.09, 0.035, 4), M.steelBrushed);
  clasp.add(body);
  const cover = mesh("ClaspCover", roundedBoxGeometry(0.5, 0.34, 0.03, 0.06, 0.012, 4), M.goldPolished);
  cover.position.set(0, 0, -0.115);
  clasp.add(cover);
  const h = mesh("ClaspMonogram", monogramH(0.2, 0.045, 0.046, 0.016), M.steelPolished);
  h.position.set(0, 0, -0.128);
  h.rotation.y = PI;
  clasp.add(h);
}
bracelet.add(clasp);
watch.add(bracelet);

/* ----------------------------------------------------------------------------
 * Export
 * -------------------------------------------------------------------------- */

watch.updateMatrixWorld(true);

const exporter = new GLTFExporter();
const options = {
  binary: true,
  onlyVisible: true,
  copyright: "Original HOROLOG concept watch model. Created for the HOROLOG showcase; no third-party model or brand asset used.",
};

const result = await new Promise((resolve, reject) => {
  exporter.parse(watch, resolve, reject, options);
});

const buffer = Buffer.from(result);
fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
fs.writeFileSync(OUT_FILE, buffer);

/* ----------------------------------------------------------------------------
 * Report
 * -------------------------------------------------------------------------- */

const jsonLen = new DataView(result, 12, 4).getUint32(0, true);
const gltf = JSON.parse(Buffer.from(result, 20, jsonLen).toString("utf8"));
const primTris = (prim) =>
  prim.indices !== undefined
    ? gltf.accessors[prim.indices].count / 3
    : gltf.accessors[prim.attributes.POSITION].count / 3;
let triangles = 0;
for (const m of gltf.meshes ?? []) {
  for (const prim of m.primitives ?? []) triangles += primTris(prim);
}
const countTri = (name) => {
  const node = gltf.nodes.find((n) => n.name === name);
  if (!node || node.mesh === undefined) return 0;
  let t = 0;
  for (const p of gltf.meshes[node.mesh].primitives) t += primTris(p);
  return t;
};

console.log("HOROLOG watch model written:", OUT_FILE);
console.log("Size:", (buffer.length / 1024).toFixed(1), "KB");
console.log("Nodes:", gltf.nodes.length, "Meshes:", gltf.meshes.length, "Materials:", gltf.materials.length);
console.log("Triangles (total):", Math.round(triangles));
console.log("Top-level parts:", (gltf.nodes.find((n) => n.name === "HorologWatch")?.children ?? []).map((i) => gltf.nodes[i].name).join(", "));
console.log("Bracelet triangles:", Math.round(countTri("BraceletTop_SteelLinks") + countTri("BraceletTop_GoldLinks")) * 2);
console.log("Materials:", gltf.materials.map((m) => m.name).join(", "));
console.log("Dial bounds radius: 1.565 | Case radius: 2.0 | Bezel lift 2.55 | Crystal lift 3.3");

if (process.env.DEBUG_NODES) {
  const printTree = (idx, depth = 0) => {
    const n = gltf.nodes[idx];
    console.log(`${"  ".repeat(depth)}${n.name}${n.mesh !== undefined ? ` [mesh ${n.mesh}]` : ""}`);
    for (const c of n.children ?? []) printTree(c, depth + 1);
  };
  printTree(gltf.scenes[gltf.scene ?? 0].nodes[0]);
}
