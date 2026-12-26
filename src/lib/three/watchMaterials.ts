import * as THREE from "three";

/**
 * Runtime material work for the HOROLOG watch:
 *  - deepens the PBR response for a studio product look
 *  - builds procedural maps (dial artwork, Geneva stripes, perlage, brushing,
 *    caseback engraving) on canvas so the GLB stays small and crisp
 *  - swaps sapphire glass to a reflective transparent physical material
 *
 * Every texture is created here and disposed by the returned handle.
 */
export interface WatchMaterialAssets {
  dispose(): void;
}

function makeCanvas(size: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  return canvas;
}

function spacedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  spacing: number
): void {
  const chars = Array.from(text);
  let total = 0;
  for (const char of chars) total += ctx.measureText(char).width + spacing;
  total -= spacing;
  let cursor = x - total / 2;
  ctx.textAlign = "left";
  for (const char of chars) {
    ctx.fillText(char, cursor, y);
    cursor += ctx.measureText(char).width + spacing;
  }
}

function createDialTexture(): THREE.CanvasTexture {
  const S = 1024;
  const canvas = makeCanvas(S);
  const ctx = canvas.getContext("2d")!;
  const C = S / 2;

  ctx.fillStyle = "#0d0e11";
  ctx.fillRect(0, 0, S, S);
  const grad = ctx.createRadialGradient(C, C, 10, C, C, C);
  grad.addColorStop(0, "#272b33");
  grad.addColorStop(0.45, "#15171c");
  grad.addColorStop(0.86, "#0b0c0f");
  grad.addColorStop(1, "#060708");
  ctx.beginPath();
  ctx.arc(C, C, C, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();

  // Sunburst rays: fine radial light catching a brushed metal dial
  const rays = 720;
  for (let i = 0; i < rays; i += 1) {
    const angle = (i / rays) * Math.PI * 2;
    const strong = i % 3 === 0;
    const g = ctx.createLinearGradient(
      C + Math.cos(angle) * 60,
      C + Math.sin(angle) * 60,
      C + Math.cos(angle) * C,
      C + Math.sin(angle) * C
    );
    g.addColorStop(0, "rgba(214,220,230,0)");
    g.addColorStop(0.35, `rgba(214,220,230,${strong ? 0.095 : 0.04})`);
    g.addColorStop(1, `rgba(236,224,200,${strong ? 0.055 : 0.018})`);
    ctx.strokeStyle = g;
    ctx.lineWidth = strong ? 1.7 : 1.0;
    ctx.beginPath();
    ctx.moveTo(C + Math.cos(angle) * 40, C + Math.sin(angle) * 40);
    ctx.lineTo(C + Math.cos(angle) * C, C + Math.sin(angle) * C);
    ctx.stroke();
  }

  const glow = ctx.createRadialGradient(C, C, 0, C, C, C * 0.62);
  glow.addColorStop(0, "rgba(140,152,176,0.12)");
  glow.addColorStop(0.55, "rgba(70,80,96,0.04)");
  glow.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(C, C, C, 0, Math.PI * 2);
  ctx.fill();

  for (let k = 0; k < 5; k += 1) {
    ctx.strokeStyle = `rgba(255,255,255,${0.035 - k * 0.004})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(C, C, C * (0.9 - k * 0.045), 0, Math.PI * 2);
    ctx.stroke();
  }

  // Minute track and railway ring
  const rOut = C * 0.952;
  const rMaj = C * 0.897;
  const rMin = C * 0.92;
  ctx.strokeStyle = "rgba(214,188,142,0.85)";
  for (let i = 0; i < 60; i += 1) {
    const angle = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const major = i % 5 === 0;
    ctx.lineWidth = major ? 4.2 : 2.0;
    ctx.beginPath();
    ctx.moveTo(
      C + Math.cos(angle) * (major ? rMaj : rMin),
      C + Math.sin(angle) * (major ? rMaj : rMin)
    );
    ctx.lineTo(C + Math.cos(angle) * rOut, C + Math.sin(angle) * rOut);
    ctx.stroke();
  }
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = "rgba(214,188,142,0.32)";
  ctx.beginPath();
  ctx.arc(C, C, C * 0.892, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(C, C, C * 0.978, 0, Math.PI * 2);
  ctx.stroke();

  // Wordmark and captions (illustrative concept dial, no real brand marks)
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#d9bc84";
  ctx.font = '600 64px Didot, "Bodoni 72", "Times New Roman", serif';
  spacedText(ctx, "HOROLOG", C, C - C * 0.585, 12);
  ctx.fillStyle = "rgba(208,188,150,0.84)";
  ctx.font = '600 20px "Helvetica Neue", Arial, sans-serif';
  spacedText(ctx, "AUTOMATIC", C, C - C * 0.47, 9);
  ctx.font = '600 22px "Helvetica Neue", Arial, sans-serif';
  spacedText(ctx, "AUTOMATIC", C, C + C * 0.6, 10);
  ctx.font = '500 15px "Helvetica Neue", Arial, sans-serif';
  ctx.fillStyle = "rgba(200,178,140,0.6)";
  spacedText(ctx, "CONCEPT STUDY", C, C + C * 0.69, 6);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.name = "HorologDialMap";
  return texture;
}

function createGenevaTexture(): THREE.CanvasTexture {
  const S = 256;
  const canvas = makeCanvas(S);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#808080";
  ctx.fillRect(0, 0, S, S);
  const bands = 10;
  const bw = S / bands;
  for (let i = -2; i < bands + 6; i += 1) {
    for (let j = -2; j < bands + 6; j += 1) {
      const x = i * bw;
      const y = j * bw;
      const g = ctx.createLinearGradient(-bw * 0.5, bw * 0.5, bw * 0.5, bw * 1.5);
      g.addColorStop(0, "#f2f2f2");
      g.addColorStop(0.35, "#9a9a9a");
      g.addColorStop(0.6, "#e8e8e8");
      g.addColorStop(0.85, "#6a6a6a");
      g.addColorStop(1, "#d0d0d0");
      ctx.fillStyle = g;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-bw, 0, bw * 2, bw);
      ctx.restore();
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.name = "GenevaStripesMap";
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(26, 26);
  return texture;
}

function createPerlageTexture(): THREE.CanvasTexture {
  const S = 512;
  const canvas = makeCanvas(S);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#585858";
  ctx.fillRect(0, 0, S, S);
  const step = S / 14;
  for (let row = -1; row < 18; row += 1) {
    for (let col = -1; col < 18; col += 1) {
      const cx = col * step + (row % 2 ? step / 2 : 0);
      const cy = row * step;
      const radius = step * 0.68;
      const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, radius);
      g.addColorStop(0, "#efefef");
      g.addColorStop(0.42, "#ababab");
      g.addColorStop(0.74, "#787878");
      g.addColorStop(1, "#c9c9c9");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(30,30,30,0.38)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.name = "PerlageMap";
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3.2, 3.2);
  return texture;
}

function createBrushedTexture(): THREE.CanvasTexture {
  const S = 256;
  const canvas = makeCanvas(S);
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#9a9a9a";
  ctx.fillRect(0, 0, S, S);
  // Deterministic pseudo-random streaks so the finish is stable between visits
  let seed = 20261226;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
  for (let i = 0; i < 420; i += 1) {
    const x = rand() * S;
    const light = rand() > 0.5 ? 255 : 16;
    ctx.strokeStyle = `rgba(${light},${light},${light},${0.04 + rand() * 0.1})`;
    ctx.lineWidth = 0.6 + rand() * 1.3;
    ctx.beginPath();
    ctx.moveTo(x, -10);
    ctx.lineTo(x + (rand() - 0.5) * 4, S + 10);
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.name = "BrushedSteelMap";
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(26, 5);
  return texture;
}

function createCasebackTextTexture(): THREE.CanvasTexture {
  const S = 1024;
  const canvas = makeCanvas(S);
  const ctx = canvas.getContext("2d")!;
  const C = S / 2;
  ctx.clearRect(0, 0, S, S);
  const text = "HOROLOG · AUTOMATIC · SAPPHIRE CRYSTAL · CONCEPT STUDY ·";
  ctx.font = '600 27px "Helvetica Neue", Arial, sans-serif';
  ctx.fillStyle = "rgba(240,234,220,0.95)";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const radius = C * 1.71 * 0.925;
  const chars = Array.from(text);
  const spacing = 2.4;
  const widths = chars.map((char) => ctx.measureText(char).width + spacing);
  const total = widths.reduce((a, b) => a + b, 0);
  const sweep = total / radius;
  let angle = -Math.PI / 2 - sweep / 2;
  chars.forEach((char, index) => {
    const mid = angle + widths[index] / 2 / radius;
    ctx.save();
    ctx.translate(C + Math.cos(mid) * radius, C + Math.sin(mid) * radius);
    ctx.rotate(mid + Math.PI / 2);
    ctx.fillText(char, 0, 0);
    ctx.restore();
    angle += widths[index] / radius;
  });
  const texture = new THREE.CanvasTexture(canvas);
  texture.name = "CasebackEngravingMap";
  texture.colorSpace = THREE.SRGBColorSpace;
  // RingGeometry faces +Z; flip U so the engraving reads correctly from -Z.
  texture.wrapS = THREE.RepeatWrapping;
  texture.repeat.x = -1;
  texture.offset.x = 1;
  return texture;
}

export function prepareWatchMaterials(
  root: THREE.Object3D,
  renderer: THREE.WebGLRenderer
): WatchMaterialAssets {
  const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const textures: THREE.Texture[] = [];
  const ownedMaterials: THREE.Material[] = [];

  const dialMap = createDialTexture();
  const genevaMap = createGenevaTexture();
  const perlageMap = createPerlageTexture();
  const brushedMap = createBrushedTexture();
  const casebackMap = createCasebackTextTexture();
  for (const texture of [dialMap, genevaMap, perlageMap, brushedMap, casebackMap]) {
    texture.anisotropy = maxAnisotropy;
    textures.push(texture);
  }

  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0,
    roughness: 0.02,
    transparent: true,
    opacity: 0.11,
    clearcoat: 1,
    clearcoatRoughness: 0.01,
    ior: 1.77,
    specularIntensity: 1.0,
    envMapIntensity: 2.0,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  glass.name = "HorologSapphireRuntime";
  ownedMaterials.push(glass);

  const dial = new THREE.MeshPhysicalMaterial({
    map: dialMap,
    color: 0xb7bcc5,
    metalness: 0.5,
    roughness: 0.4,
    clearcoat: 0.3,
    clearcoatRoughness: 0.16,
    envMapIntensity: 0.68,
    anisotropy: 0.35,
    anisotropyRotation: 0,
    side: THREE.DoubleSide,
  });
  dial.name = "HorologDialRuntime";
  ownedMaterials.push(dial);

  const engraving = new THREE.MeshStandardMaterial({
    map: casebackMap,
    color: 0xffffff,
    metalness: 0.85,
    roughness: 0.36,
    transparent: true,
    alphaTest: 0.02,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  engraving.name = "HorologEngravingRuntime";
  ownedMaterials.push(engraving);

  const mapped = new Set<THREE.Material>();

  root.traverse((object) => {
    if (!(object instanceof THREE.Mesh)) return;
    const material = object.material as THREE.MeshStandardMaterial;
    if (!material || Array.isArray(material)) return;
    const name = material.name;

    if (name === "SapphireGlass") {
      object.material = glass;
      object.renderOrder = object.name === "Crystal" ? 20 : 10;
      return;
    }
    if (name === "DialFaceMaterial") {
      object.material = dial;
      return;
    }
    if (name === "EngravingSteel") {
      object.material = engraving;
      object.renderOrder = 2;
      return;
    }

    switch (name) {
      case "GenevaBridgeMaterial":
        material.roughnessMap = genevaMap;
        material.roughness = 0.72;
        material.metalness = 1;
        material.envMapIntensity = 0.95;
        break;
      case "PerlagePlateMaterial":
        material.roughnessMap = perlageMap;
        material.roughness = 0.68;
        material.metalness = 1;
        material.color.set("#85827b");
        material.envMapIntensity = 0.82;
        break;
      case "SteelBrushed":
        material.roughnessMap = brushedMap;
        material.roughness = 0.52;
        material.metalness = 1;
        material.color.set("#b2b7bb");
        material.envMapIntensity = 0.9;
        break;
      case "SteelSatin":
        material.color.set("#aab0b5");
        material.roughness = 0.24;
        material.envMapIntensity = 0.95;
        break;
      case "SteelPolished":
        material.roughness = 0.085;
        material.envMapIntensity = 1.0;
        break;
      case "GoldPolished":
        material.roughness = 0.1;
        material.envMapIntensity = 1.0;
        break;
      case "GoldBrushed":
        material.color.set("#b88c45");
        material.roughness = 0.3;
        material.envMapIntensity = 0.95;
        break;
      case "GearGoldMaterial":
        material.color.set("#bd8f40");
        material.roughness = 0.24;
        material.envMapIntensity = 0.95;
        break;
      case "RubyJewelMaterial":
        material.envMapIntensity = 1.4;
        break;
      default:
        break;
    }
    if (!mapped.has(material)) {
      mapped.add(material);
      material.needsUpdate = true;
    }
  });

  root.updateMatrixWorld(true);

  return {
    dispose() {
      for (const texture of textures) texture.dispose();
      for (const material of ownedMaterials) material.dispose();
    },
  };
}
