import * as THREE from 'three';
import { GarmentSilhouette } from '../types/store';

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load artwork image'));
    img.src = url;
  });
}

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function parseHexRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) || 24;
  const g = parseInt(clean.slice(2, 4), 16) || 24;
  const b = parseInt(clean.slice(4, 6), 16) || 24;
  return [r, g, b];
}

function adjustHexBrightness(hex: string, delta: number): string {
  const [r, g, b] = parseHexRgb(hex);
  return `rgb(${clampByte(r + delta)}, ${clampByte(g + delta)}, ${clampByte(b + delta)})`;
}

// Fast deterministic 2D hash noise
function hash2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function smoothNoise2(x: number, y: number, period: number): number {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);

  const x0 = ((xi % period) + period) % period;
  const y0 = ((yi % period) + period) % period;
  const x1 = (x0 + 1) % period;
  const y1 = (y0 + 1) % period;

  const a = hash2(x0, y0);
  const b = hash2(x1, y0);
  const c = hash2(x0, y1);
  const d = hash2(x1, y1);

  return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
}

/**
 * Generates a tileable 512x512 tangent-space cotton/fleece weave normal map
 * plus a coupled roughness map derived from the exact yarn heightfield.
 */
export function createFabricWeaveMaps(silhouette: GarmentSilhouette): {
  normalMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const size = 512;
  const height = new Float32Array(size * size);

  const isFleece =
    silhouette === 'hoodie' ||
    silhouette === 'oversized-hoodie' ||
    silhouette === 'cropped-hoodie' ||
    silhouette === 'sweatshirt';
  const isPique = silhouette === 'polo';

  // Stitch loop frequencies (integer cycles per 512px for seamless wrap)
  const cols = isPique ? 56 : isFleece ? 64 : 84;
  const rows = isPique ? 56 : isFleece ? 54 : 72;

  for (let y = 0; y < size; y++) {
    const ny = y / size;
    for (let x = 0; x < size; x++) {
      const nx = x / size;

      // Multi-octave organic fiber noise + macro cloth slub
      const slub = smoothNoise2(nx * 16, ny * 16, 16) * 0.25 + smoothNoise2(nx * 48, ny * 48, 48) * 0.14;
      const fuzz = hash2(x, y) * (isFleece ? 0.22 : 0.11);

      let stitchH = 0;
      if (isPique) {
        // Honeycomb waffle pique dimples
        const px = nx * cols;
        const py = ny * rows;
        const cellX = Math.sin(px * Math.PI * 2);
        const cellY = Math.sin(py * Math.PI * 2);
        const diag = Math.cos((px + py) * Math.PI);
        stitchH = 0.55 + 0.32 * (cellX * cellY) + 0.14 * diag;
      } else {
        // True interlocking V-knit jersey / heavyweight cotton loops
        const u = nx * cols;
        const v = ny * rows;
        const loopPhaseX = (u % 1) * 2 - 1; // -1..1 across single knit wale
        const rowShift = Math.abs(loopPhaseX) * 0.55;
        const vShifted = (v + rowShift) * Math.PI * 2;
        const waleRidge = Math.cos(loopPhaseX * Math.PI);
        const courseWave = Math.sin(vShifted);
        stitchH = 0.5 + 0.28 * waleRidge + 0.18 * courseWave;
        if (isFleece) {
          // Soften crisp jersey peaks slightly with brushed cotton nap
          stitchH = stitchH * 0.78 + smoothNoise2(nx * 96, ny * 96, 96) * 0.22;
        }
      }

      height[y * size + x] = stitchH * 0.72 + slub + fuzz;
    }
  }

  // Normal canvas (Sobel derivative on toroidally wrapped heightfield)
  const normCanvas = document.createElement('canvas');
  normCanvas.width = size;
  normCanvas.height = size;
  const normCtx = normCanvas.getContext('2d')!;
  const normImg = normCtx.createImageData(size, size);

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const roughCtx = roughCanvas.getContext('2d')!;
  const roughImg = roughCtx.createImageData(size, size);

  const strength = isPique ? 3.0 : isFleece ? 2.4 : 2.0;

  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;

      const hL = height[y * size + xm];
      const hR = height[y * size + xp];
      const hD = height[ym * size + x];
      const hU = height[yp * size + x];

      const dx = (hL - hR) * strength;
      const dy = (hD - hU) * strength;
      const dz = 1.0;
      const invLen = 1 / Math.sqrt(dx * dx + dy * dy + dz * dz);

      const idx = (y * size + x) * 4;
      normImg.data[idx] = clampByte((dx * invLen * 0.5 + 0.5) * 255);
      normImg.data[idx + 1] = clampByte((dy * invLen * 0.5 + 0.5) * 255);
      normImg.data[idx + 2] = clampByte((dz * invLen * 0.5 + 0.5) * 255);
      normImg.data[idx + 3] = 255;

      // Roughness: yarn crowns ~0.86 (219), deep valleys ~0.97 (247)
      const hVal = Math.max(0, Math.min(1, height[y * size + x]));
      const rVal = clampByte(248 - hVal * 32);
      roughImg.data[idx] = rVal;
      roughImg.data[idx + 1] = rVal;
      roughImg.data[idx + 2] = rVal;
      roughImg.data[idx + 3] = 255;
    }
  }

  normCtx.putImageData(normImg, 0, 0);
  roughCtx.putImageData(roughImg, 0, 0);

  const repeatScale = isPique ? 14 : isFleece ? 13 : 16;

  const normalMap = new THREE.CanvasTexture(normCanvas);
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.repeat.set(repeatScale, repeatScale);
  normalMap.needsUpdate = true;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(repeatScale, repeatScale);
  roughnessMap.needsUpdate = true;

  return { normalMap, roughnessMap };
}

/**
 * Generates a realistic 2x2 double-knit ribbed normal map for cuffs, collars, and waistbands.
 */
export function createRibNormalTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);

  const ribCols = 32; // 32 vertical ribs around tile
  const courseRows = 64;

  for (let y = 0; y < size; y++) {
    const ny = y / size;
    const course = Math.sin(ny * courseRows * Math.PI * 2) * 0.22;
    for (let x = 0; x < size; x++) {
      const nx = x / size;
      const ribPhase = nx * ribCols * Math.PI * 2;
      const dRib = Math.cos(ribPhase) * 0.72;
      const grain = (hash2(x, y) - 0.5) * 0.14;

      const vx = dRib + grain;
      const vy = course + grain;
      const vz = 1.0;
      const invLen = 1 / Math.sqrt(vx * vx + vy * vy + vz * vz);

      const idx = (y * size + x) * 4;
      img.data[idx] = clampByte((vx * invLen * 0.5 + 0.5) * 255);
      img.data[idx + 1] = clampByte((vy * invLen * 0.5 + 0.5) * 255);
      img.data[idx + 2] = clampByte((vz * invLen * 0.5 + 0.5) * 255);
      img.data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 1.5);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a diagonal braided woven cotton rope normal map for hoodie drawcords.
 */
export function createDrawcordNormalTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (x / size) * 8;
      const v = (y / size) * 24;
      const braid = Math.sin((u + v) * Math.PI) * 0.45 + Math.sin((u - v) * Math.PI) * 0.45;
      const dx = Math.cos((u + v) * Math.PI) * 0.55;
      const dy = braid * 0.5;
      const dz = 1.0;
      const inv = 1 / Math.sqrt(dx * dx + dy * dy + dz * dz);
      const idx = (y * size + x) * 4;
      img.data[idx] = clampByte((dx * inv * 0.5 + 0.5) * 255);
      img.data[idx + 1] = clampByte((dy * inv * 0.5 + 0.5) * 255);
      img.data[idx + 2] = clampByte((dz * inv * 0.5 + 0.5) * 255);
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 5);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Helper drawing fine cotton heather & fiber texture overlay so DTG graphics sink naturally into the fabric.
 */
function buildFiberOverlayPattern(ctx: CanvasRenderingContext2D): CanvasPattern | null {
  const pCanvas = document.createElement('canvas');
  pCanvas.width = 96;
  pCanvas.height = 96;
  const pCtx = pCanvas.getContext('2d')!;
  const img = pCtx.createImageData(96, 96);

  for (let y = 0; y < 96; y++) {
    for (let x = 0; x < 96; x++) {
      const loop = Math.sin((x / 96) * 24 * Math.PI * 2) * 14 + Math.cos((y / 96) * 20 * Math.PI * 2) * 10;
      const grain = (hash2(x, y) - 0.5) * 26;
      const v = clampByte(226 + loop + grain);
      const idx = (y * 96 + x) * 4;
      img.data[idx] = v;
      img.data[idx + 1] = v;
      img.data[idx + 2] = v;
      img.data[idx + 3] = 255;
    }
  }
  pCtx.putImageData(img, 0, 0);
  return ctx.createPattern(pCanvas, 'repeat');
}

/**
 * Generates coupled Torso Albedo (with enzyme-dyed mottling, topstitch seams, and DTG print)
 * plus a Print Roughness Map (giving printed graphic ink subtle satin DTG sheen against matte fleece).
 */
export async function createTorsoTextures(params: {
  colorHex: string;
  silhouette: GarmentSilhouette;
  frontArtworkUrl: string;
  backArtworkUrl: string;
  maxAnisotropy: number;
}): Promise<{
  albedoMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
}> {
  const w = 2048;
  const h = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Separate roughness canvas (matte raw cotton ~236, DTG print ink ~172)
  const rCanvas = document.createElement('canvas');
  rCanvas.width = 1024;
  rCanvas.height = 512;
  const rCtx = rCanvas.getContext('2d')!;
  rCtx.fillStyle = '#ececec'; // ~0.925 matte cotton fleece
  rCtx.fillRect(0, 0, 1024, 512);

  // 1. Base dye fill
  ctx.fillStyle = params.colorHex;
  ctx.fillRect(0, 0, w, h);

  // 2. Subtle garment-dyed cotton mottling / enzyme-wash depth
  const [cr, cg, cb] = parseHexRgb(params.colorHex);
  const darkTint = `rgb(${clampByte(cr - 14)}, ${clampByte(cg - 14)}, ${clampByte(cb - 14)})`;
  const lightTint = `rgb(${clampByte(cr + 12)}, ${clampByte(cg + 12)}, ${clampByte(cb + 12)})`;

  for (let i = 0; i < 26; i++) {
    const rx = hash2(i, 1.3) * w;
    const ry = hash2(i, 7.9) * h;
    const rad = 110 + hash2(i, 3.7) * 210;
    const grad = ctx.createRadialGradient(rx, ry, 8, rx, ry, rad);
    grad.addColorStop(0, i % 2 === 0 ? darkTint : lightTint);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.085;
    ctx.fillStyle = grad;
    ctx.fillRect(rx - rad, ry - rad, rad * 2, rad * 2);
  }
  ctx.globalAlpha = 1;

  // 3. Soft side-seam & shoulder ambient shadow
  for (const sx of [0, w * 0.5, w]) {
    const g = ctx.createRadialGradient(sx, h * 0.52, 4, sx, h * 0.52, 110);
    g.addColorStop(0, darkTint);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = g;
    ctx.fillRect(Math.max(0, sx - 120), 0, 240, h);
  }
  ctx.globalAlpha = 1;

  // 4. Tailored Double-Needle Topstitch Seams
  const stitchDark = adjustHexBrightness(params.colorHex, -28);
  const stitchLight = adjustHexBrightness(params.colorHex, 20);

  const drawTopStitch = (x1: number, y1: number, x2: number, y2: number, double = true) => {
    const offsets = double ? [0, 7] : [0];
    for (const off of offsets) {
      ctx.save();
      ctx.setLineDash([7, 5]);
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = stitchDark;
      ctx.globalAlpha = 0.42;
      ctx.beginPath();
      ctx.moveTo(x1 + off, y1);
      ctx.lineTo(x2 + off, y2);
      ctx.stroke();

      ctx.strokeStyle = stitchLight;
      ctx.globalAlpha = 0.2;
      ctx.beginPath();
      ctx.moveTo(x1 + off + 1, y1 + 1);
      ctx.lineTo(x2 + off + 1, y2 + 1);
      ctx.stroke();
      ctx.restore();
    }
  };

  // Side seams (u=0, u=0.5, u=1)
  drawTopStitch(6, 55, 6, h - 18, false);
  drawTopStitch(w * 0.5 - 8, 55, w * 0.5 - 8, h - 18, true);
  drawTopStitch(w - 10, 55, w - 10, h - 18, false);

  // Twin-needle bottom hem stitch for tees, long sleeves, and polos
  const isHemCut =
    params.silhouette === 'tshirt' ||
    params.silhouette === 'oversized-tee' ||
    params.silhouette === 'longsleeve' ||
    params.silhouette === 'polo';

  if (isHemCut) {
    ctx.save();
    for (const hy of [h - 32, h - 22]) {
      ctx.setLineDash([7, 5]);
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = stitchDark;
      ctx.globalAlpha = 0.45;
      ctx.beginPath();
      ctx.moveTo(0, hy);
      ctx.lineTo(w, hy);
      ctx.stroke();

      ctx.strokeStyle = stitchLight;
      ctx.globalAlpha = 0.2;
      ctx.beginPath();
      ctx.moveTo(0, hy + 1.5);
      ctx.lineTo(w, hy + 1.5);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 5. Crisp DTG / Screen-Print Front & Back Artwork Compositing
  // Note: In UV coordinates, v=0 is bottom hem (canvas y=h), v=1 is neckline (canvas y=0).
  const isCropped = params.silhouette === 'cropped-hoodie';
  const isHoodie = params.silhouette === 'hoodie' || params.silhouette === 'oversized-hoodie';
  const frontTopOffset =
    params.silhouette === 'polo' ? 0.28 : isHoodie ? 0.24 : isCropped ? 0.25 : 0.21;
  const frontBoxH = isCropped ? h * 0.54 : isHoodie ? h * 0.42 : h * 0.54;
  const frontBoxW = w * 0.22;

  const paintArtworkWithRoughness = async (
    url: string,
    centerX: number,
    topY: number,
    boxW: number,
    boxH: number
  ) => {
    if (!url) return;
    try {
      const img = await loadImage(url);
      const scale = Math.min(boxW / img.width, boxH / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      const dx = centerX - dw / 2;
      const dy = topY + (boxH - dh) / 2;

      // Paint artwork onto main albedo
      ctx.save();
      ctx.globalAlpha = 0.94;
      ctx.drawImage(img, dx, dy, dw, dh);
      ctx.restore();

      // Stamp matching DTG ink satin-matte roughness mask onto rCtx (at 0.5x coordinates)
      const maskCanvas = document.createElement('canvas');
      maskCanvas.width = Math.max(1, Math.round(dw * 0.5));
      maskCanvas.height = Math.max(1, Math.round(dh * 0.5));
      const mCtx = maskCanvas.getContext('2d')!;
      mCtx.drawImage(img, 0, 0, maskCanvas.width, maskCanvas.height);
      mCtx.globalCompositeOperation = 'source-in';
      mCtx.fillStyle = '#aeaeae'; // ~0.68 roughness on printed DTG ink vs 0.925 cotton
      mCtx.fillRect(0, 0, maskCanvas.width, maskCanvas.height);
      rCtx.drawImage(maskCanvas, dx * 0.5, dy * 0.5);
    } catch {
      // Ignore failed artwork decode
    }
  };

  await paintArtworkWithRoughness(
    params.frontArtworkUrl,
    w * 0.25,
    h * frontTopOffset,
    frontBoxW,
    frontBoxH
  );

  await paintArtworkWithRoughness(
    params.backArtworkUrl,
    w * 0.75,
    h * 0.18,
    w * 0.24,
    isCropped ? h * 0.58 : h * 0.58
  );

  // 6. Sink artwork directly into cotton knit weave (critical for zero "floating sticker" effect)
  const fiberPattern = buildFiberOverlayPattern(ctx);
  if (fiberPattern) {
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = 0.26;
    ctx.fillStyle = fiberPattern;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  const albedoMap = new THREE.CanvasTexture(canvas);
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.wrapS = THREE.RepeatWrapping;
  albedoMap.wrapT = THREE.ClampToEdgeWrapping;
  albedoMap.anisotropy = Math.min(8, params.maxAnisotropy || 4);
  albedoMap.needsUpdate = true;

  const roughnessMap = new THREE.CanvasTexture(rCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.ClampToEdgeWrapping;
  roughnessMap.anisotropy = Math.min(8, params.maxAnisotropy || 4);
  roughnessMap.needsUpdate = true;

  return { albedoMap, roughnessMap };
}

/**
 * Generates sleeve albedo texture with enzyme wash + underarm stitch + outer sleeve DTG print.
 */
export async function createSleeveAlbedoTexture(params: {
  colorHex: string;
  sleeveArtworkUrl: string;
  maxAnisotropy: number;
}): Promise<THREE.CanvasTexture> {
  const w = 512;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = params.colorHex;
  ctx.fillRect(0, 0, w, h);

  // Subtle cotton mottling
  const darkTint = adjustHexBrightness(params.colorHex, -12);
  const g = ctx.createLinearGradient(0, 0, w, 0);
  g.addColorStop(0, darkTint);
  g.addColorStop(0.14, 'rgba(0,0,0,0)');
  g.addColorStop(0.86, 'rgba(0,0,0,0)');
  g.addColorStop(1, darkTint);
  ctx.globalAlpha = 0.2;
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.globalAlpha = 1;

  // Underarm seam line at u = 0 / 1
  const stitch = adjustHexBrightness(params.colorHex, -24);
  ctx.save();
  ctx.setLineDash([5, 4]);
  ctx.strokeStyle = stitch;
  ctx.globalAlpha = 0.42;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(4, 12);
  ctx.lineTo(4, h - 12);
  ctx.moveTo(w - 4, 12);
  ctx.lineTo(w - 4, h - 12);
  ctx.stroke();
  ctx.restore();

  if (params.sleeveArtworkUrl) {
    try {
      const img = await loadImage(params.sleeveArtworkUrl);
      const boxW = 132;
      const boxH = 165;
      const scale = Math.min(boxW / img.width, boxH / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.save();
      ctx.globalAlpha = 0.93;
      ctx.drawImage(img, w * 0.5 - dw / 2, h * 0.36 - dh / 2, dw, dh);
      ctx.restore();
    } catch {
      // Ignore failed decode
    }
  }

  // Blend cotton fiber texture across sleeve + print
  const fiberPattern = buildFiberOverlayPattern(ctx);
  if (fiberPattern) {
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = 0.24;
    ctx.fillStyle = fiberPattern;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = Math.min(8, params.maxAnisotropy || 4);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Injects baked per-vertex Ambient Occlusion (`attribute float clothAo`),
 * soft cotton microfiber grazing-angle peach-fuzz scatter, and subtle wrapped-diffuse
 * shading onto any MeshPhysicalMaterial so cotton fleece never renders like plastic.
 */
export function enhanceClothMaterial(
  mat: THREE.MeshPhysicalMaterial,
  options: { fuzzStrength?: number; cacheTag: string }
): void {
  const fuzzStrength = options.fuzzStrength ?? 0.16;

  mat.customProgramCacheKey = () => `cloth-pbr-${options.cacheTag}`;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uFuzzStrength = { value: fuzzStrength };

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        attribute float clothAo;
        varying float vClothAo;`
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vClothAo = clothAo;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying float vClothAo;
        uniform float uFuzzStrength;`
      )
      .replace(
        '#include <aomap_fragment>',
        `#include <aomap_fragment>
        float bakedAo = clamp(vClothAo, 0.22, 1.0);
        reflectedLight.indirectDiffuse *= bakedAo;
        reflectedLight.directDiffuse *= mix(0.56, 1.0, bakedAo);`
      )
      .replace(
        '#include <opaque_fragment>',
        `
        // Cotton microfiber grazing-angle scatter in linear HDR space before ACES tone mapping
        float clothNdotV = clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0);
        float clothFuzz = pow(1.0 - clothNdotV, 3.0) * uFuzzStrength * clamp(vClothAo, 0.35, 1.0);
        outgoingLight += diffuseColor.rgb * clothFuzz;
        #include <opaque_fragment>`
      );
  };
}

/**
 * Generates a woven brand neck label texture rendered inside the back collar.
 */
export function createNeckTagTexture(brand: 'hellbound' | 'draken'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0d0d10';
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = brand === 'draken' ? '#c9a24d' : '#dc2626';
  ctx.lineWidth = 4;
  ctx.strokeRect(8, 8, 240, 112);

  ctx.fillStyle = brand === 'draken' ? '#f3ebd7' : '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = 'bold 24px serif';
  ctx.fillText(brand === 'draken' ? 'DRAKEN STUDIO' : 'HELL BOUND', 128, 60);

  ctx.fillStyle = brand === 'draken' ? '#c9a24d' : '#ef4444';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText(brand === 'draken' ? 'KYOTO FOLKLORE · ARCHIVE' : 'GARAGE DIVISION · NEPAL', 128, 90);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Soft studio ground contact shadow texture (alpha blended).
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createRadialGradient(128, 128, 16, 128, 128, 124);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.78)');
  grad.addColorStop(0.42, 'rgba(0, 0, 0, 0.36)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}
