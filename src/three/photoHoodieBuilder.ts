import * as THREE from 'three';
import { GarmentSilhouette } from '../types/store';
import { createFabricWeaveMaps } from './fabricTextures';
import { resolveAssetUrl } from '../utils/assetUrl';

export interface PhotoHoodieHandle {
  group: THREE.Group;
  dispose: () => void;
}

const IMG_W = 710;
const IMG_H = 840;

const imageCache = new Map<string, Promise<HTMLImageElement>>();

function loadCachedImage(url: string): Promise<HTMLImageElement> {
  const existing = imageCache.get(url);
  if (existing) return existing;
  const p = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Failed to load image: ${url}`));
    img.src = url;
  });
  imageCache.set(url, p);
  return p;
}

function clampByte(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
}

function parseHexRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) || 24;
  const g = parseInt(clean.slice(2, 4), 16) || 24;
  const b = parseInt(clean.slice(4, 6), 16) || 24;
  return [r, g, b];
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

interface BaseHoodiePixels {
  front: Uint8ClampedArray;
  back: Uint8ClampedArray;
  cords: Uint8ClampedArray;
}

let cachedBasePixels: Promise<BaseHoodiePixels> | null = null;

function getImagePixels(img: HTMLImageElement): Uint8ClampedArray {
  const c = document.createElement('canvas');
  c.width = IMG_W;
  c.height = IMG_H;
  const ctx = c.getContext('2d')!;
  ctx.drawImage(img, 0, 0, IMG_W, IMG_H);
  return ctx.getImageData(0, 0, IMG_W, IMG_H).data;
}

function loadBaseHoodiePixels(): Promise<BaseHoodiePixels> {
  if (cachedBasePixels) return cachedBasePixels;
  cachedBasePixels = Promise.all([
    loadCachedImage(resolveAssetUrl('/assets/hoodie_clean_front.png')),
    loadCachedImage(resolveAssetUrl('/assets/hoodie_clean_back.png')),
    loadCachedImage(resolveAssetUrl('/assets/hoodie_drawcords_clean.png')),
  ]).then(([frontImg, backImg, cordsImg]) => ({
    front: getImagePixels(frontImg),
    back: getImagePixels(backImg),
    cords: getImagePixels(cordsImg),
  }));
  return cachedBasePixels;
}

/**
 * Remaps the Regular Hoodie base pixels into a streetwear Cropped Hoodie silhouette
 * by raising the real photographed ribbed waistband to mid-torso height while keeping full long sleeves.
 */
function buildCroppedVariantPixels(
  src: Uint8ClampedArray,
  isCords = false
): Uint8ClampedArray {
  const out = new Uint8ClampedArray(src.length);

  if (isCords) {
    // Clip drawcords cleanly right above cropped torso waistband (y ~ 438)
    for (let y = 0; y < IMG_H; y++) {
      const fade = y < 410 ? 1 : y > 436 ? 0 : 1 - (y - 410) / 26;
      for (let x = 0; x < IMG_W; x++) {
        const i = (y * IMG_W + x) * 4;
        out[i] = src[i];
        out[i + 1] = src[i + 1];
        out[i + 2] = src[i + 2];
        out[i + 3] = clampByte(src[i + 3] * fade);
      }
    }
    return out;
  }

  // Torso mask: center torso sits in x=[156..554], sleeves live outside x<168 / x>542
  for (let y = 0; y < IMG_H; y++) {
    for (let x = 0; x < IMG_W; x++) {
      const i = (y * IMG_W + x) * 4;
      // Blend ratio: 1 inside torso center, 0 on outer sleeves (smooth transition along underarm seam)
      const leftBlend = smoothstep(148, 178, x);
      const rightBlend = 1 - smoothstep(532, 562, x);
      const torsoWeight = leftBlend * rightBlend;

      if (torsoWeight <= 0.01) {
        // Pure outer sleeve -> keep original full length
        out[i] = src[i];
        out[i + 1] = src[i + 1];
        out[i + 2] = src[i + 2];
        out[i + 3] = src[i + 3];
        continue;
      }

      let sx = x;
      let sy = y;
      let alphaMul = 1;

      if (y < 432) {
        // Hood & upper chest completely untouched
        sy = y;
      } else if (y <= 536) {
        // Shift real photographed ribbed waistband (orig y=664..768) cleanly up to y=432..536
        const t = (y - 432) / (536 - 432);
        const waistSy = Math.min(IMG_H - 1, Math.round(664 + t * (768 - 664)));
        // Soft 18px cross-blend from upper chest fleece (y=432..450) into ribbed waist seam
        if (y < 450) {
          const wb = (y - 432) / 18;
          const siChest = (y * IMG_W + x) * 4;
          const siWaist = (waistSy * IMG_W + x) * 4;
          const r = src[siChest] * (1 - wb) + src[siWaist] * wb;
          const g = src[siChest + 1] * (1 - wb) + src[siWaist + 1] * wb;
          const b = src[siChest + 2] * (1 - wb) + src[siWaist + 2] * wb;
          const a = src[siChest + 3] * (1 - wb) + src[siWaist + 3] * wb;
          out[i] = clampByte(src[i] * (1 - torsoWeight) + r * torsoWeight);
          out[i + 1] = clampByte(src[i + 1] * (1 - torsoWeight) + g * torsoWeight);
          out[i + 2] = clampByte(src[i + 2] * (1 - torsoWeight) + b * torsoWeight);
          out[i + 3] = clampByte(src[i + 3] * (1 - torsoWeight) + a * torsoWeight);
          continue;
        }
        sy = waistSy;
      } else {
        // Below cropped torso hem: transparent in torso region, preserved on long sleeves
        alphaMul = 0;
      }

      const si = (sy * IMG_W + sx) * 4;
      out[i] = clampByte(src[i] * (1 - torsoWeight) + src[si] * torsoWeight);
      out[i + 1] = clampByte(src[i + 1] * (1 - torsoWeight) + src[si + 1] * torsoWeight);
      out[i + 2] = clampByte(src[i + 2] * (1 - torsoWeight) + src[si + 2] * torsoWeight);
      out[i + 3] = clampByte(src[i + 3] * (1 - torsoWeight) + src[si + 3] * alphaMul * torsoWeight);
    }
  }

  return out;
}

/**
 * Recolors sunlit yellow cotton fleece pixels into any garment dye color
 * while preserving real photographic cotton grain, deep crease shadows, and specular fiber lift.
 */
function recolorFleeceBuffer(
  src: Uint8ClampedArray,
  targetHex: string,
  brightBoost = 1.0
): { rgba: Uint8ClampedArray; lumMap: Float32Array } {
  const [tr, tg, tb] = parseHexRgb(targetHex);
  const targetLum = (0.299 * tr + 0.587 * tg + 0.114 * tb) / 255;
  const rgba = new Uint8ClampedArray(src.length);
  const lumMap = new Float32Array(IMG_W * IMG_H);

  // Calibrate tonal curve per fabric darkness so Black keeps crisp seam/fold detail and White keeps depth
  const isVeryDark = targetLum < 0.18;
  const isDark = targetLum < 0.36;
  const isLight = targetLum > 0.72;

  for (let p = 0; p < IMG_W * IMG_H; p++) {
    const i = p * 4;
    const a = src[i + 3];
    if (a === 0) {
      rgba[i] = 0;
      rgba[i + 1] = 0;
      rgba[i + 2] = 0;
      rgba[i + 3] = 0;
      lumMap[p] = 0;
      continue;
    }

    const r = src[i];
    const g = src[i + 1];
    const b = src[i + 2];
    // Extract yellow cotton fleece perceived luminance (~1.0 at mid-sunlit cotton)
    const rawLum = Math.max(0.05, Math.min(1.22, ((0.36 * r + 0.54 * g + 0.10 * b) / 222) * brightBoost));
    lumMap[p] = rawLum;

    let shade: number;
    let fiberLift = 0;

    if (isVeryDark) {
      // Lift dark dye folds slightly and preserve cotton highlight sheen on ridges
      shade = Math.pow(rawLum, 0.72) * 1.15;
      fiberLift = Math.max(0, rawLum - 0.72) * 42;
    } else if (isDark) {
      shade = Math.pow(rawLum, 0.86) * 1.08;
      fiberLift = Math.max(0, rawLum - 0.84) * 26;
    } else if (isLight) {
      // Deepen crease valleys slightly on White / Cream / Beige so 3D folds never blow out
      shade = Math.pow(rawLum, 1.32) * 0.97;
    } else {
      shade = Math.pow(rawLum, 1.05) * 1.02;
    }

    rgba[i] = clampByte(tr * shade + fiberLift);
    rgba[i + 1] = clampByte(tg * shade + fiberLift);
    rgba[i + 2] = clampByte(tb * shade + fiberLift * 1.04);
    rgba[i + 3] = a;
  }

  return { rgba, lumMap };
}

/**
 * Composites DTG artwork directly onto cotton fleece pixels modulated by photographic fold luminance.
 */
async function compositeArtworkOnFleece(
  targetRgba: Uint8ClampedArray,
  lumMap: Float32Array,
  artworkUrl: string,
  box: { x: number; y: number; w: number; h: number }
): Promise<void> {
  if (!artworkUrl) return;
  try {
    const img = await loadCachedImage(artworkUrl);
    const artCanvas = document.createElement('canvas');
    artCanvas.width = IMG_W;
    artCanvas.height = IMG_H;
    const actx = artCanvas.getContext('2d')!;

    const scale = Math.min(box.w / img.width, box.h / img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;
    const dx = box.x + (box.w - dw) / 2;
    const dy = box.y + (box.h - dh) / 2;

    actx.drawImage(img, dx, dy, dw, dh);
    const artData = actx.getImageData(0, 0, IMG_W, IMG_H).data;

    for (let p = 0; p < IMG_W * IMG_H; p++) {
      const i = p * 4;
      const baseA = targetRgba[i + 3];
      const artA = artData[i + 3];
      if (baseA < 20 || artA < 4) continue;

      const blend = (artA / 255) * 0.94;
      // Modulate DTG ink brightness with real photographed cotton shadows & grain
      const foldShade = Math.max(0.38, Math.min(1.08, 0.24 + 0.80 * lumMap[p]));

      const inkR = artData[i] * foldShade;
      const inkG = artData[i + 1] * foldShade;
      const inkB = artData[i + 2] * foldShade;

      targetRgba[i] = clampByte(targetRgba[i] * (1 - blend) + inkR * blend);
      targetRgba[i + 1] = clampByte(targetRgba[i + 1] * (1 - blend) + inkG * blend);
      targetRgba[i + 2] = clampByte(targetRgba[i + 2] * (1 - blend) + inkB * blend);
    }
  } catch {
    // Gracefully skip if artwork image fails
  }
}

function makeCanvasTextureFromRgba(
  rgba: Uint8ClampedArray,
  maxAnisotropy: number,
  flipX = false
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = IMG_W;
  canvas.height = IMG_H;
  const ctx = canvas.getContext('2d')!;
  const imgData = new ImageData(new Uint8ClampedArray(rgba), IMG_W, IMG_H);

  if (flipX) {
    const tmp = document.createElement('canvas');
    tmp.width = IMG_W;
    tmp.height = IMG_H;
    tmp.getContext('2d')!.putImageData(imgData, 0, 0);
    ctx.translate(IMG_W, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(tmp, 0, 0);
  } else {
    ctx.putImageData(imgData, 0, 0);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.min(8, maxAnisotropy || 4);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Computes Chamfer Euclidean distance-from-edge field across the coarse sculpted grid
 * so every silhouette boundary sits cleanly at Z = 0 while chest/sleeves/hood swell organically.
 */
function buildSculptedHoodieGeometry(params: {
  alphaSource: Uint8ClampedArray;
  lumSource: Float32Array;
  isCropped: boolean;
  isOversized: boolean;
}): {
  frontGeom: THREE.BufferGeometry;
  backGeom: THREE.BufferGeometry;
  drawcordGeom: THREE.BufferGeometry;
  yOffset: number;
} {
  const cols = 104;
  const rows = 124;
  const stride = cols + 1;

  const worldH = 1.48;
  const aspect = IMG_W / IMG_H;
  const widthScale = params.isOversized ? 1.09 : params.isCropped ? 1.04 : 1.0;
  const worldW = worldH * aspect * widthScale;

  // Grid occupancy + luminance
  const inside = new Uint8Array((cols + 1) * (rows + 1));
  const lumGrid = new Float32Array((cols + 1) * (rows + 1));

  for (let iy = 0; iy <= rows; iy++) {
    const ny = iy / rows;
    const py = Math.min(IMG_H - 1, Math.round(ny * (IMG_H - 1)));
    for (let ix = 0; ix <= cols; ix++) {
      const nx = ix / cols;
      const px = Math.min(IMG_W - 1, Math.round(nx * (IMG_W - 1)));
      const p = py * IMG_W + px;
      const k = iy * stride + ix;
      inside[k] = params.alphaSource[p * 4 + 3] > 38 ? 1 : 0;
      lumGrid[k] = params.lumSource[p];
    }
  }

  // Clean isolated 1-cell sparks so triangles stay healthy
  for (let iy = 1; iy < rows; iy++) {
    for (let ix = 1; ix < cols; ix++) {
      const k = iy * stride + ix;
      const nCount = inside[k - 1] + inside[k + 1] + inside[k - stride] + inside[k + stride];
      if (inside[k] && nCount <= 1) inside[k] = 0;
    }
  }

  // Two-pass Chamfer distance from silhouette border
  const dist = new Float32Array((cols + 1) * (rows + 1)).fill(999);
  for (let k = 0; k < dist.length; k++) {
    if (!inside[k]) dist[k] = 0;
  }
  for (let iy = 1; iy < rows; iy++) {
    for (let ix = 1; ix < cols; ix++) {
      const k = iy * stride + ix;
      if (!inside[k]) continue;
      dist[k] = Math.min(
        dist[k],
        dist[k - 1] + 1,
        dist[k - stride] + 1,
        dist[k - stride - 1] + 1.414,
        dist[k - stride + 1] + 1.414
      );
    }
  }
  for (let iy = rows - 1; iy >= 1; iy--) {
    for (let ix = cols - 1; ix >= 1; ix--) {
      const k = iy * stride + ix;
      if (!inside[k]) continue;
      dist[k] = Math.min(
        dist[k],
        dist[k + 1] + 1,
        dist[k + stride] + 1,
        dist[k + stride - 1] + 1.414,
        dist[k + stride + 1] + 1.414
      );
    }
  }

  // Smooth the distance heightfield slightly for silky 3D surface normals
  const smoothDist = new Float32Array(dist);
  for (let pass = 0; pass < 3; pass++) {
    const tmp = new Float32Array(smoothDist);
    for (let iy = 1; iy < rows; iy++) {
      for (let ix = 1; ix < cols; ix++) {
        const k = iy * stride + ix;
        if (!inside[k]) continue;
        tmp[k] =
          0.2 *
          (smoothDist[k] +
            smoothDist[k - 1] +
            smoothDist[k + 1] +
            smoothDist[k - stride] +
            smoothDist[k + stride]);
      }
    }
    smoothDist.set(tmp);
  }

  const zScale = params.isOversized ? 1.12 : 1.0;

  // Evaluate exact 3D relief depths (front +Z and back -Z) at grid point (ix, iy)
  const sampleZ = (ix: number, iy: number): { zF: number; zB: number } => {
    const k = iy * stride + ix;
    if (!inside[k] || smoothDist[k] <= 0.15) return { zF: 0, zB: 0 };

    const nx = ix / cols; // 0 (left) -> 1 (right)
    const ny = iy / rows; // 0 (top) -> 1 (bottom)

    // Smooth dome from edge distance: rounded shoulders/arms/hood/torso
    const edgeProfile = Math.pow(Math.min(1, smoothDist[k] / 14.5), 0.56);

    // Separate body volume (center torso + hood) vs narrower tubular arms
    const torsoBand = smoothstep(0.16, 0.27, nx) * (1 - smoothstep(0.73, 0.84, nx));
    const hoodBand = 1 - smoothstep(0.17, 0.25, ny);
    const chestHeight = smoothstep(0.16, 0.36, ny) * (1 - smoothstep(0.84, 0.94, ny));

    const baseThick = THREE.MathUtils.lerp(0.088, 0.176, torsoBand) * zScale;

    // Slight kangaroo pocket puff on regular/oversized front torso
    const pocketBump =
      !params.isCropped
        ? smoothstep(0.33, 0.42, nx) *
          (1 - smoothstep(0.58, 0.67, nx)) *
          smoothstep(0.54, 0.62, ny) *
          (1 - smoothstep(0.78, 0.84, ny)) *
          0.015
        : 0;

    // Subtle fleece fold normal relief from real photo luminance
    const foldBump = (lumGrid[k] - 0.85) * 0.012;

    // Front chest rounds cleanly forward; hood crown rounds slightly deeper toward back shoulders
    const frontHoodShape = hoodBand ? (1 - hoodBand * 0.18) : 1.0;
    const backHoodShape = hoodBand ? (1 + hoodBand * 0.16) : 1.0;

    const zF = Math.max(0.002, (edgeProfile * baseThick * (0.94 + 0.12 * chestHeight) * frontHoodShape) + pocketBump + foldBump);
    const zB = Math.max(0.002, (edgeProfile * baseThick * 0.92 * backHoodShape) + foldBump * 0.7);

    return { zF, zB };
  };

  // Emit shared grid vertices (only keeping cells inside silhouette)
  const frontPos = new Float32Array((cols + 1) * (rows + 1) * 3);
  const frontUv = new Float32Array((cols + 1) * (rows + 1) * 2);
  const backPos = new Float32Array((cols + 1) * (rows + 1) * 3);
  const backUv = new Float32Array((cols + 1) * (rows + 1) * 2);

  for (let iy = 0; iy <= rows; iy++) {
    const ny = iy / rows;
    const y = (0.5 - ny) * worldH;
    const v = 1 - ny;
    for (let ix = 0; ix <= cols; ix++) {
      const nx = ix / cols;
      const x = (nx - 0.5) * worldW;
      const k = iy * stride + ix;
      const { zF, zB } = sampleZ(ix, iy);

      frontPos[k * 3] = x;
      frontPos[k * 3 + 1] = y;
      frontPos[k * 3 + 2] = zF;
      frontUv[k * 2] = nx;
      frontUv[k * 2 + 1] = v;

      // Mirror UV horizontally on back shell so unflipped back artwork reads cleanly from behind!
      backPos[k * 3] = x;
      backPos[k * 3 + 1] = y;
      backPos[k * 3 + 2] = -zB;
      backUv[k * 2] = 1 - nx;
      backUv[k * 2 + 1] = v;
    }
  }

  const frontIdx: number[] = [];
  const backIdx: number[] = [];

  for (let iy = 0; iy < rows; iy++) {
    for (let ix = 0; ix < cols; ix++) {
      const a = iy * stride + ix; // top-left
      const b = a + 1; // top-right
      const c = a + stride; // bottom-left
      const d = c + 1; // bottom-right

      const cnt = inside[a] + inside[b] + inside[c] + inside[d];
      if (cnt < 3) continue;

      // Front winding (+Z faces camera): topLeft -> botLeft -> botRight, topLeft -> botRight -> topRight
      frontIdx.push(a, c, d, a, d, b);
      // Back winding (-Z faces rear): reversed
      backIdx.push(a, d, c, a, b, d);
    }
  }

  const frontGeom = new THREE.BufferGeometry();
  frontGeom.setAttribute('position', new THREE.BufferAttribute(frontPos, 3));
  frontGeom.setAttribute('uv', new THREE.BufferAttribute(frontUv, 2));
  frontGeom.setIndex(frontIdx);
  frontGeom.computeVertexNormals();
  frontGeom.computeTangents();

  const backGeom = new THREE.BufferGeometry();
  backGeom.setAttribute('position', new THREE.BufferAttribute(backPos, 3));
  backGeom.setAttribute('uv', new THREE.BufferAttribute(backUv, 2));
  backGeom.setIndex(backIdx);
  backGeom.computeVertexNormals();
  backGeom.computeTangents();

  // Build Proud 3D Drawcord Layer hugging the front chest curvature (+0.011m in front of chest artwork)
  const cordCols = 24;
  const cordRows = 56;
  const cPos: number[] = [];
  const cUv: number[] = [];
  const cIdx: number[] = [];

  const nxMin = 0.39,
    nxMax = 0.61;
  const nyMin = 0.14,
    nyMax = params.isCropped ? 0.56 : 0.65;

  for (let iy = 0; iy <= cordRows; iy++) {
    const ny = THREE.MathUtils.lerp(nyMin, nyMax, iy / cordRows);
    const y = (0.5 - ny) * worldH;
    const gridY = Math.min(rows, Math.max(0, Math.round(ny * rows)));
    for (let ix = 0; ix <= cordCols; ix++) {
      const nx = THREE.MathUtils.lerp(nxMin, nxMax, ix / cordCols);
      const x = (nx - 0.5) * worldW;
      const gridX = Math.min(cols, Math.max(0, Math.round(nx * cols)));
      const { zF } = sampleZ(gridX, gridY);
      cPos.push(x, y, zF + 0.011);
      cUv.push(nx, 1 - ny);
    }
  }
  const cStride = cordCols + 1;
  for (let iy = 0; iy < cordRows; iy++) {
    for (let ix = 0; ix < cordCols; ix++) {
      const a = iy * cStride + ix;
      const b = a + 1;
      const c = a + cStride;
      const d = c + 1;
      cIdx.push(a, c, d, a, d, b);
    }
  }

  const drawcordGeom = new THREE.BufferGeometry();
  drawcordGeom.setAttribute('position', new THREE.Float32BufferAttribute(cPos, 3));
  drawcordGeom.setAttribute('uv', new THREE.Float32BufferAttribute(cUv, 2));
  drawcordGeom.setIndex(cIdx);
  drawcordGeom.computeVertexNormals();

  return {
    frontGeom,
    backGeom,
    drawcordGeom,
    yOffset: params.isCropped ? 0.04 : 0.02,
  };
}

/**
 * Builds a photorealistic 3D-sculpted Hoodie (Regular / Oversized / Cropped)
 * directly from cleaned real hoodie photography with dynamic dye recoloring,
 * DTG print ink wrinkle modulation, and 3D proud chest drawcords.
 */
export async function buildPhotoSculptedHoodie3D(params: {
  brand: 'hellbound' | 'draken';
  silhouette: Extract<GarmentSilhouette, 'hoodie' | 'oversized-hoodie' | 'cropped-hoodie'>;
  colorHex: string;
  frontArtworkUrl: string;
  backArtworkUrl: string;
  maxAnisotropy: number;
}): Promise<PhotoHoodieHandle> {
  const isCropped = params.silhouette === 'cropped-hoodie';
  const isOversized = params.silhouette === 'oversized-hoodie';

  const base = await loadBaseHoodiePixels();

  const rawFront = isCropped ? buildCroppedVariantPixels(base.front, false) : base.front;
  const rawBack = isCropped ? buildCroppedVariantPixels(base.back, false) : base.back;
  const rawCords = isCropped ? buildCroppedVariantPixels(base.cords, true) : base.cords;

  const frontRecolored = recolorFleeceBuffer(rawFront, params.colorHex, 1.0);
  const backRecolored = recolorFleeceBuffer(rawBack, params.colorHex, 1.0);
  const cordsRecolored = recolorFleeceBuffer(rawCords, params.colorHex, 1.05);

  await Promise.all([
    compositeArtworkOnFleece(frontRecolored.rgba, frontRecolored.lumMap, params.frontArtworkUrl, {
      x: 236,
      y: isCropped ? 186 : 194,
      w: 238,
      h: isCropped ? 216 : 250,
    }),
    compositeArtworkOnFleece(backRecolored.rgba, backRecolored.lumMap, params.backArtworkUrl, {
      x: 230,
      y: isCropped ? 190 : 204,
      w: 250,
      h: isCropped ? 210 : 292,
    }),
  ]);

  const frontTex = makeCanvasTextureFromRgba(frontRecolored.rgba, params.maxAnisotropy, false);
  const backTex = makeCanvasTextureFromRgba(backRecolored.rgba, params.maxAnisotropy, true);
  const cordsTex = makeCanvasTextureFromRgba(cordsRecolored.rgba, params.maxAnisotropy, false);

  const { normalMap, roughnessMap } = createFabricWeaveMaps(params.silhouette);

  const frontMat = new THREE.MeshPhysicalMaterial({
    map: frontTex,
    normalMap,
    normalScale: new THREE.Vector2(0.32, 0.32),
    roughnessMap,
    roughness: 0.92,
    metalness: 0.0,
    sheen: 0.25,
    sheenRoughness: 0.88,
    sheenColor: new THREE.Color(params.colorHex).lerp(new THREE.Color('#ffffff'), 0.25),
    emissiveMap: frontTex,
    emissive: new THREE.Color('#ffffff'),
    emissiveIntensity: 0.24,
    envMapIntensity: 0.16,
    transparent: false,
    alphaTest: 0.18,
  });

  const backMat = new THREE.MeshPhysicalMaterial({
    map: backTex,
    normalMap,
    normalScale: new THREE.Vector2(0.32, 0.32),
    roughnessMap,
    roughness: 0.92,
    metalness: 0.0,
    sheen: 0.25,
    sheenRoughness: 0.88,
    sheenColor: new THREE.Color(params.colorHex).lerp(new THREE.Color('#ffffff'), 0.25),
    emissiveMap: backTex,
    emissive: new THREE.Color('#ffffff'),
    emissiveIntensity: 0.24,
    envMapIntensity: 0.16,
    transparent: false,
    alphaTest: 0.18,
  });

  const cordMat = new THREE.MeshStandardMaterial({
    map: cordsTex,
    roughness: 0.88,
    metalness: 0.0,
    emissiveMap: cordsTex,
    emissive: new THREE.Color('#ffffff'),
    emissiveIntensity: 0.24,
    envMapIntensity: 0.15,
    transparent: false,
    alphaTest: 0.22,
  });

  const { frontGeom, backGeom, drawcordGeom, yOffset } = buildSculptedHoodieGeometry({
    alphaSource: rawFront,
    lumSource: frontRecolored.lumMap,
    isCropped,
    isOversized,
  });

  const group = new THREE.Group();
  group.position.y = yOffset;

  const frontMesh = new THREE.Mesh(frontGeom, frontMat);
  frontMesh.castShadow = true;
  frontMesh.receiveShadow = true;

  const backMesh = new THREE.Mesh(backGeom, backMat);
  backMesh.castShadow = true;
  backMesh.receiveShadow = true;

  const cordMesh = new THREE.Mesh(drawcordGeom, cordMat);
  cordMesh.castShadow = true;

  group.add(frontMesh, backMesh, cordMesh);

  const disposables: { dispose: () => void }[] = [
    frontTex,
    backTex,
    cordsTex,
    normalMap,
    roughnessMap,
    frontMat,
    backMat,
    cordMat,
    frontGeom,
    backGeom,
    drawcordGeom,
  ];

  return {
    group,
    dispose: () => {
      for (const d of disposables) d.dispose();
    },
  };
}
