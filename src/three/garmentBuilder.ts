import * as THREE from 'three';
import { GarmentSilhouette } from '../types/store';
import {
  createDrawcordNormalTexture,
  createFabricWeaveMaps,
  createNeckTagTexture,
  createRibNormalTexture,
  createSleeveAlbedoTexture,
  createTorsoTextures,
  enhanceClothMaterial,
} from './fabricTextures';
import { buildPhotoSculptedHoodie3D } from './photoHoodieBuilder';

export interface GarmentSpec {
  torsoHeight: number;
  shoulderRx: number;
  chestRx: number;
  waistRx: number;
  hemRx: number;
  depthRz: number;
  dropShoulder: number;
  sleeveLength: number;
  sleeveAngleDeg: number; // relaxed downward hang angle from vertical
  sleeveTopR: number;
  sleeveMidR: number;
  sleeveCuffR: number;
  collarHeight: number;
  collarRadius: number;
  hasHood: boolean;
  hoodScale: number;
  hasKangarooPocket: boolean;
  hasRibWaistband: boolean;
  hasRibCuffs: boolean;
  hasVStitch: boolean;
  hasPoloCollar: boolean;
  isCropped: boolean;
  foldIntensity: number;
  sheen: number;
  fuzzStrength: number;
  roughness: number;
}

const GARMENT_SPECS: Record<GarmentSilhouette, GarmentSpec> = {
  tshirt: {
    torsoHeight: 1.15,
    shoulderRx: 0.435,
    chestRx: 0.425,
    waistRx: 0.392,
    hemRx: 0.402,
    depthRz: 0.188,
    dropShoulder: 0.0,
    sleeveLength: 0.33,
    sleeveAngleDeg: 18,
    sleeveTopR: 0.132,
    sleeveMidR: 0.125,
    sleeveCuffR: 0.118,
    collarHeight: 0.028,
    collarRadius: 0.172,
    hasHood: false,
    hoodScale: 1.0,
    hasKangarooPocket: false,
    hasRibWaistband: false,
    hasRibCuffs: false,
    hasVStitch: false,
    hasPoloCollar: false,
    isCropped: false,
    foldIntensity: 0.013,
    sheen: 0.25,
    fuzzStrength: 0.13,
    roughness: 0.90,
  },
  'oversized-tee': {
    torsoHeight: 1.23,
    shoulderRx: 0.505,
    chestRx: 0.485,
    waistRx: 0.472,
    hemRx: 0.488,
    depthRz: 0.212,
    dropShoulder: 0.045,
    sleeveLength: 0.43,
    sleeveAngleDeg: 21,
    sleeveTopR: 0.158,
    sleeveMidR: 0.152,
    sleeveCuffR: 0.146,
    collarHeight: 0.036,
    collarRadius: 0.175,
    hasHood: false,
    hoodScale: 1.0,
    hasKangarooPocket: false,
    hasRibWaistband: false,
    hasRibCuffs: false,
    hasVStitch: false,
    hasPoloCollar: false,
    isCropped: false,
    foldIntensity: 0.018,
    sheen: 0.28,
    fuzzStrength: 0.15,
    roughness: 0.91,
  },
  hoodie: {
    torsoHeight: 1.19,
    shoulderRx: 0.468,
    chestRx: 0.458,
    waistRx: 0.440,
    hemRx: 0.398,
    depthRz: 0.214,
    dropShoulder: 0.022,
    sleeveLength: 0.88,
    sleeveAngleDeg: 15,
    sleeveTopR: 0.156,
    sleeveMidR: 0.138,
    sleeveCuffR: 0.088,
    collarHeight: 0.038,
    collarRadius: 0.184,
    hasHood: true,
    hoodScale: 1.0,
    hasKangarooPocket: true,
    hasRibWaistband: true,
    hasRibCuffs: true,
    hasVStitch: false,
    hasPoloCollar: false,
    isCropped: false,
    foldIntensity: 0.022,
    sheen: 0.38,
    fuzzStrength: 0.20,
    roughness: 0.94,
  },
  'oversized-hoodie': {
    torsoHeight: 1.24,
    shoulderRx: 0.525,
    chestRx: 0.512,
    waistRx: 0.495,
    hemRx: 0.438,
    depthRz: 0.232,
    dropShoulder: 0.058,
    sleeveLength: 0.92,
    sleeveAngleDeg: 18,
    sleeveTopR: 0.175,
    sleeveMidR: 0.165,
    sleeveCuffR: 0.092,
    collarHeight: 0.042,
    collarRadius: 0.192,
    hasHood: true,
    hoodScale: 1.14,
    hasKangarooPocket: true,
    hasRibWaistband: true,
    hasRibCuffs: true,
    hasVStitch: false,
    hasPoloCollar: false,
    isCropped: false,
    foldIntensity: 0.026,
    sheen: 0.40,
    fuzzStrength: 0.22,
    roughness: 0.95,
  },
  'cropped-hoodie': {
    torsoHeight: 0.81,
    shoulderRx: 0.498,
    chestRx: 0.485,
    waistRx: 0.455,
    hemRx: 0.402,
    depthRz: 0.218,
    dropShoulder: 0.048,
    sleeveLength: 0.93,
    sleeveAngleDeg: 18,
    sleeveTopR: 0.168,
    sleeveMidR: 0.186, // ballooned oversized forearm tapering sharply to wrist rib
    sleeveCuffR: 0.086,
    collarHeight: 0.038,
    collarRadius: 0.186,
    hasHood: true,
    hoodScale: 1.04,
    hasKangarooPocket: false,
    hasRibWaistband: true,
    hasRibCuffs: true,
    hasVStitch: false,
    hasPoloCollar: false,
    isCropped: true,
    foldIntensity: 0.022,
    sheen: 0.38,
    fuzzStrength: 0.20,
    roughness: 0.94,
  },
  sweatshirt: {
    torsoHeight: 1.17,
    shoulderRx: 0.468,
    chestRx: 0.456,
    waistRx: 0.436,
    hemRx: 0.396,
    depthRz: 0.208,
    dropShoulder: 0.025,
    sleeveLength: 0.87,
    sleeveAngleDeg: 15,
    sleeveTopR: 0.152,
    sleeveMidR: 0.135,
    sleeveCuffR: 0.088,
    collarHeight: 0.034,
    collarRadius: 0.178,
    hasHood: false,
    hoodScale: 1.0,
    hasKangarooPocket: false,
    hasRibWaistband: true,
    hasRibCuffs: true,
    hasVStitch: true,
    hasPoloCollar: false,
    isCropped: false,
    foldIntensity: 0.020,
    sheen: 0.35,
    fuzzStrength: 0.18,
    roughness: 0.93,
  },
  longsleeve: {
    torsoHeight: 1.17,
    shoulderRx: 0.442,
    chestRx: 0.432,
    waistRx: 0.402,
    hemRx: 0.412,
    depthRz: 0.194,
    dropShoulder: 0.008,
    sleeveLength: 0.88,
    sleeveAngleDeg: 14,
    sleeveTopR: 0.138,
    sleeveMidR: 0.116,
    sleeveCuffR: 0.080,
    collarHeight: 0.028,
    collarRadius: 0.172,
    hasHood: false,
    hoodScale: 1.0,
    hasKangarooPocket: false,
    hasRibWaistband: false,
    hasRibCuffs: true,
    hasVStitch: false,
    hasPoloCollar: false,
    isCropped: false,
    foldIntensity: 0.015,
    sheen: 0.26,
    fuzzStrength: 0.14,
    roughness: 0.90,
  },
  polo: {
    torsoHeight: 1.16,
    shoulderRx: 0.434,
    chestRx: 0.422,
    waistRx: 0.386,
    hemRx: 0.396,
    depthRz: 0.186,
    dropShoulder: 0.0,
    sleeveLength: 0.32,
    sleeveAngleDeg: 17,
    sleeveTopR: 0.130,
    sleeveMidR: 0.122,
    sleeveCuffR: 0.115,
    collarHeight: 0.022,
    collarRadius: 0.172,
    hasHood: false,
    hoodScale: 1.0,
    hasKangarooPocket: false,
    hasRibWaistband: false,
    hasRibCuffs: false,
    hasVStitch: false,
    hasPoloCollar: true,
    isCropped: false,
    foldIntensity: 0.011,
    sheen: 0.22,
    fuzzStrength: 0.12,
    roughness: 0.88,
  },
};

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Attaches uniform or custom baked per-vertex AO (`clothAo`) so custom GLSL cloth shader never errors.
 */
function attachClothAo(geom: THREE.BufferGeometry, aoArrayOrConstant: number[] | number): void {
  const posAttr = geom.getAttribute('position');
  const count = posAttr.count;
  const arr = new Float32Array(count);
  if (typeof aoArrayOrConstant === 'number') {
    arr.fill(aoArrayOrConstant);
  } else {
    for (let i = 0; i < count; i++) {
      arr[i] = aoArrayOrConstant[i] ?? 1.0;
    }
  }
  geom.setAttribute('clothAo', new THREE.BufferAttribute(arr, 1));
}

/**
 * Evaluates anatomical cloth torso position AND physical ambient occlusion at (theta, v).
 * - theta in [-PI/2 .. 3PI/2] (front +Z is 0, back -Z is PI, right side -PI/2, left side +PI/2)
 * - v in [0 (hem) .. 1 (neckline rim)]
 */
function sampleTorsoPoint(
  theta: number,
  v: number,
  spec: GarmentSpec,
  inset = 0
): { pos: THREE.Vector3; ao: number } {
  const sinT = Math.sin(theta);
  const cosT = Math.cos(theta);
  const absSin = Math.abs(sinT);
  const absCos = Math.abs(cosT);
  const frontness = Math.max(0, cosT);
  const backness = Math.max(0, -cosT);

  // Horizontal width profile: hem -> waist -> chest -> shoulder -> collar rim
  let rx = spec.hemRx;
  if (v < 0.36) {
    rx = THREE.MathUtils.lerp(spec.hemRx, spec.waistRx, smoothstep(0, 0.36, v));
  } else if (v < 0.72) {
    rx = THREE.MathUtils.lerp(spec.waistRx, spec.chestRx, smoothstep(0.36, 0.72, v));
  } else if (v < 0.89) {
    rx = THREE.MathUtils.lerp(spec.chestRx, spec.shoulderRx, smoothstep(0.72, 0.89, v));
  } else {
    rx = THREE.MathUtils.lerp(spec.shoulderRx, spec.collarRadius, smoothstep(0.89, 1.0, v));
  }

  // Natural heavy fleece blousing right above ribbed waistbands (hoodies & sweatshirts)
  if (spec.hasRibWaistband && v < 0.16) {
    const blouse = Math.sin(smoothstep(0.0, 0.16, v) * Math.PI) * 0.022;
    const tuckIn = (1 - smoothstep(0.0, 0.04, v)) * 0.014;
    rx += blouse - tuckIn;
  }

  // Front-to-back anatomical ribcage depth (flatter elliptical e-commerce fashion proportion!)
  let rz = spec.depthRz;
  if (v < 0.36) {
    rz = THREE.MathUtils.lerp(spec.depthRz * 0.90, spec.depthRz * 0.92, smoothstep(0, 0.36, v));
  } else if (v < 0.74) {
    rz = THREE.MathUtils.lerp(spec.depthRz * 0.92, spec.depthRz * 1.08, smoothstep(0.36, 0.74, v));
  } else if (v < 0.90) {
    rz = THREE.MathUtils.lerp(spec.depthRz * 1.08, spec.depthRz * 0.90, smoothstep(0.74, 0.90, v));
  } else {
    rz = THREE.MathUtils.lerp(spec.depthRz * 0.90, 0.135, smoothstep(0.90, 1.0, v));
  }

  // Subtle pectoral convexity & sternum soft valley on front (+Z)
  const chestBand = Math.sin(smoothstep(0.46, 0.90, v) * Math.PI);
  const sternumHollow = Math.exp(-Math.pow(sinT / 0.24, 2)) * 0.010;
  rz += frontness * chestBand * (0.026 - sternumHollow);

  // Scapula blade fullness & soft vertical spinal valley on back (-Z)
  const spineValley = Math.pow(backness, 3.2) * Math.sin(smoothstep(0.28, 0.88, v) * Math.PI) * 0.017;
  rz -= spineValley;

  // Tailored armhole / axilla slight inward sculpt so sleeves blend seamlessly
  const armscyeIndent =
    Math.exp(-Math.pow((v - 0.77) / 0.11, 2)) * Math.pow(absSin, 3.2) * 0.024;
  rx -= armscyeIndent;

  // Gentle organic squared ribcage corners (never cylinder round, never boxy square)
  const squaring = 1 + 0.048 * Math.pow(absSin * absCos, 0.7);

  // --- REAL CLOTH DRAPERY & GRAVITY FOLDS ---
  // 1. Asymmetric phase offset breaks fake CGI symmetry
  const asymPhase = sinT > 0 ? 0.38 : -0.18;

  // 2. Diagonal armpit tension rays flowing down-inward from both armholes toward mid-torso
  const rayDistL = Math.abs((v - 0.76) + (sinT - 0.92) * 0.65);
  const rayDistR = Math.abs((v - 0.75) - (sinT + 0.92) * 0.65);
  const tensionRay =
    (Math.exp(-Math.pow(rayDistL / 0.08, 2)) * Math.sin(rayDistL * 38) +
      Math.exp(-Math.pow(rayDistR / 0.08, 2)) * Math.sin(rayDistR * 38)) *
    spec.foldIntensity *
    0.58 *
    smoothstep(0.25, 0.68, v) *
    (1 - smoothstep(0.75, 0.92, v));

  // 3. Irregular vertical gravity flutes concentrated in lower waist/sides & dampened over chest print
  const lowerWeight = smoothstep(0.62, 0.04, v);
  const chestPrintFlatten = 1 - 0.68 * frontness * Math.exp(-Math.pow((v - 0.60) / 0.22, 2)) * (1 - absSin);
  const sideBias = 0.45 + 0.55 * Math.pow(absSin, 1.2);
  const gravityFlutes =
    (Math.sin(theta * 5 + asymPhase + v * 2.1) * 0.52 +
      Math.cos(theta * 8 - 0.7 + v * 1.4) * 0.32 +
      Math.sin(theta * 13 + 0.5 - v * 3.0) * 0.16) *
    spec.foldIntensity *
    (0.28 + 0.85 * lowerWeight * sideBias) *
    chestPrintFlatten;

  // 4. Subtle horizontal gather creases just above ribbed waistband
  const waistGather = spec.hasRibWaistband
    ? Math.exp(-Math.pow((v - 0.07) / 0.055, 2)) * Math.sin(theta * 16 + asymPhase) * 0.0085
    : 0;

  const totalFold = tensionRay + gravityFlutes + waistGather;

  const finalRx = Math.max(0.05, rx * squaring + totalFold * 0.8 - inset);
  const finalRz = Math.max(0.04, rz * squaring + totalFold - inset);

  const x = finalRx * sinT;
  const z = finalRz * cosT;

  // Vertical Y positioning
  const baseBottomY = spec.isCropped ? -0.28 : -spec.torsoHeight * 0.5;
  const baseTopY = baseBottomY + spec.torsoHeight;
  let y = THREE.MathUtils.lerp(baseBottomY, baseTopY, v);

  // Anatomical shoulder slope & drop-shoulder curve
  if (v > 0.79) {
    const topBlend = smoothstep(0.79, 1.0, v);
    const slopeAmt = 0.095 + spec.dropShoulder * 0.45;
    y -= Math.pow(absSin, 1.45) * slopeAmt * Math.sin(topBlend * Math.PI * 0.8);
  }

  // Front neckline scoop & back collar dip
  if (v > 0.87) {
    const neckBlend = smoothstep(0.87, 1.0, v);
    const frontScoop = spec.hasHood ? 0.088 : spec.hasPoloCollar ? 0.092 : 0.112;
    const backDip = 0.024;
    y -= (frontness * frontScoop + backness * backDip) * Math.pow(neckBlend, 1.45);
  }

  // Subtle organic bottom shirt-tail drape curve
  if (v < 0.14) {
    const hemBlend = 1 - smoothstep(0.0, 0.14, v);
    y -= (absCos * 0.015) * hemBlend + totalFold * 0.25 * hemBlend;
  }

  // Compute physical baked Ambient Occlusion (`clothAo`)
  let ao = 1.0;
  // Darken deep cloth fold troughs slightly
  ao -= Math.max(0, -totalFold / Math.max(0.01, spec.foldIntensity)) * 0.14;
  // Darken underarm cavity
  ao -= Math.exp(-Math.pow((v - 0.74) / 0.12, 2)) * Math.pow(absSin, 2.8) * 0.36;
  // Darken neck opening shadow
  ao -= smoothstep(0.92, 1.0, v) * 0.24;
  // Darken upper back shadow beneath relaxed hood
  if (spec.hasHood) {
    ao -= backness * Math.exp(-Math.pow((v - 0.85) / 0.14, 2)) * 0.38;
  }
  // Darken subtle tucked crease above ribbed waist
  if (spec.hasRibWaistband && v < 0.08) {
    ao -= (1 - smoothstep(0.0, 0.08, v)) * 0.20;
  }

  return {
    pos: new THREE.Vector3(x, y, z),
    ao: Math.max(0.32, Math.min(1.0, ao)),
  };
}

/**
 * Generates high-resolution sculpted torso shell + folded bottom hem / inner lining thickness.
 */
function buildTorsoGeometry(
  spec: GarmentSpec,
  inset = 0,
  reverseWinding = false
): THREE.BufferGeometry {
  const radialSegs = 128;
  const heightSegs = 88;

  const positions: number[] = [];
  const uvs: number[] = [];
  const aos: number[] = [];
  const indices: number[] = [];

  for (let iy = 0; iy <= heightSegs; iy++) {
    const v = iy / heightSegs;
    for (let ix = 0; ix <= radialSegs; ix++) {
      const u = ix / radialSegs;
      const theta = -Math.PI / 2 + u * Math.PI * 2;
      const sample = sampleTorsoPoint(theta, v, spec, inset);
      positions.push(sample.pos.x, sample.pos.y, sample.pos.z);
      uvs.push(u, v);
      aos.push(reverseWinding ? sample.ao * 0.36 : sample.ao);
    }
  }

  const stride = radialSegs + 1;
  for (let iy = 0; iy < heightSegs; iy++) {
    for (let ix = 0; ix < radialSegs; ix++) {
      const a = iy * stride + ix;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      if (!reverseWinding) {
        indices.push(a, b, d, a, d, c);
      } else {
        indices.push(a, d, b, a, c, d);
      }
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  geom.computeTangents();
  attachClothAo(geom, aos);
  return geom;
}

/**
 * Builds a clean rolled hem lip bridging outer bottom hem to inner lining on non-ribbed cuts
 * so viewing from low angles reveals physical fabric wall thickness rather than a razor edge.
 */
function buildBottomHemLipGeometry(spec: GarmentSpec): THREE.BufferGeometry {
  const radialSegs = 128;
  const edgeSegs = 4;
  const positions: number[] = [];
  const uvs: number[] = [];
  const aos: number[] = [];
  const indices: number[] = [];

  for (let ie = 0; ie <= edgeSegs; ie++) {
    const t = ie / edgeSegs; // 0 = outer edge, 0.5 = bottom curve, 1.0 = inner hem
    const inset = THREE.MathUtils.lerp(0, 0.013, t);
    const yDip = -Math.sin(t * Math.PI) * 0.0055;
    for (let ix = 0; ix <= radialSegs; ix++) {
      const u = ix / radialSegs;
      const theta = -Math.PI / 2 + u * Math.PI * 2;
      const sample = sampleTorsoPoint(theta, 0, spec, inset);
      positions.push(sample.pos.x, sample.pos.y + yDip, sample.pos.z);
      uvs.push(u, t * 0.02);
      aos.push(THREE.MathUtils.lerp(0.85, 0.35, t));
    }
  }

  const stride = radialSegs + 1;
  for (let ie = 0; ie < edgeSegs; ie++) {
    for (let ix = 0; ix < radialSegs; ix++) {
      const a = ie * stride + ix;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, d, b, a, c, d);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  geom.computeTangents();
  attachClothAo(geom, aos);
  return geom;
}

/**
 * Generates the spine curve for a naturally hanging sleeve (relaxed gravity drape, subtle elbow flexion).
 */
function buildSleeveCurve(spec: GarmentSpec, side: -1 | 1): {
  curve: THREE.CatmullRomCurve3;
  isLong: boolean;
} {
  const baseBottomY = spec.isCropped ? -0.28 : -spec.torsoHeight * 0.5;
  const shoulderY = baseBottomY + spec.torsoHeight - 0.145 - spec.dropShoulder * 0.35;

  // Tucked slightly inside the sculpted armscye cavity for zero visible seam gaps
  const sx = side * (spec.shoulderRx - 0.052);
  const sy = shoulderY;
  const sz = -0.006;

  const isLong = spec.sleeveLength > 0.6;
  const rad = THREE.MathUtils.degToRad(spec.sleeveAngleDeg);
  const sinA = Math.sin(rad);
  const cosA = Math.cos(rad);

  const totalDx = spec.sleeveLength * sinA;
  const totalDy = spec.sleeveLength * cosA;

  const curve = isLong
    ? new THREE.CatmullRomCurve3([
        new THREE.Vector3(sx, sy, sz),
        // Deltoid cap eases softly outward before gravity pulls downward
        new THREE.Vector3(sx + side * (totalDx * 0.42 + 0.03), sy - totalDy * 0.18, sz + 0.006),
        // Upper arm & elbow gentle bend slightly forward
        new THREE.Vector3(sx + side * (totalDx * 0.78 + 0.02), sy - totalDy * 0.56, sz + 0.038),
        // Forearm drops nearly straight downward & slightly forward toward wrist
        new THREE.Vector3(sx + side * totalDx, sy - totalDy, sz + 0.092),
      ])
    : new THREE.CatmullRomCurve3([
        new THREE.Vector3(sx, sy, sz),
        new THREE.Vector3(sx + side * (totalDx * 0.56 + 0.015), sy - totalDy * 0.42, sz + 0.01),
        new THREE.Vector3(sx + side * totalDx, sy - totalDy, sz + 0.022),
      ]);

  return { curve, isLong };
}

/**
 * Builds an articulated elliptical cloth-draped sleeve with integrated elbow creases,
 * underarm sag, cuff gathers, and optional continuous inward hem / integrated ribbed wrist cuff.
 */
function buildSleeveAndCuff(
  spec: GarmentSpec,
  side: -1 | 1,
  sleeveMat: THREE.Material,
  innerMat: THREE.Material,
  ribMat: THREE.Material
): { meshes: THREE.Mesh[]; disposables: THREE.BufferGeometry[] } {
  const { curve, isLong } = buildSleeveCurve(spec, side);
  const lenSegs = isLong ? 46 : 24;
  const radSegs = 44;
  const frames = curve.computeFrenetFrames(lenSegs, false);

  const buildTube = (inset: number, reverseWinding: boolean, forCuff: boolean) => {
    const positions: number[] = [];
    const uvs: number[] = [];
    const aos: number[] = [];
    const indices: number[] = [];

    const endPt = curve.getPointAt(1);
    const endTangent = curve.getTangentAt(1).normalize();
    const endN = frames.normals[lenSegs];
    const endB = frames.binormals[lenSegs];

    const segCount = forCuff ? 10 : lenSegs;

    for (let i = 0; i <= segCount; i++) {
      const tc = i / segCount;
      const t = forCuff ? 1.0 : tc;
      const center = forCuff
        ? endPt.clone().addScaledVector(endTangent, tc * 0.072)
        : curve.getPointAt(t);
      const N = forCuff ? endN : frames.normals[i];
      const B = forCuff ? endB : frames.binormals[i];

      let baseR: number;
      if (forCuff) {
        baseR = THREE.MathUtils.lerp(spec.sleeveCuffR * 0.98, spec.sleeveCuffR * 0.85, smoothstep(0, 1, tc));
      } else if (spec.isCropped) {
        baseR =
          t < 0.62
            ? THREE.MathUtils.lerp(spec.sleeveTopR, spec.sleeveMidR, smoothstep(0, 0.62, t))
            : THREE.MathUtils.lerp(spec.sleeveMidR, spec.sleeveCuffR, smoothstep(0.62, 0.96, t));
      } else {
        baseR =
          t < 0.46
            ? THREE.MathUtils.lerp(spec.sleeveTopR, spec.sleeveMidR, smoothstep(0, 0.46, t))
            : THREE.MathUtils.lerp(spec.sleeveMidR, spec.sleeveCuffR, smoothstep(0.46, 0.97, t));
      }

      // Tall elliptical armhole at top tapering naturally toward circular wrist
      const capEllipY = forCuff ? 1.0 : 1 + 0.34 * (1 - smoothstep(0, 0.35, t));
      const capEllipZ = forCuff ? 1.0 : 0.86 + 0.14 * smoothstep(0, 0.35, t);

      for (let j = 0; j <= radSegs; j++) {
        const u = j / radSegs;
        const phi = u * Math.PI * 2;

        // Subtle gravity sag under sleeve & realistic elbow creases
        const underarmFold =
          !forCuff
            ? Math.exp(-Math.pow((t - 0.16) / 0.14, 2)) *
              Math.max(0, -Math.sin(phi)) *
              Math.sin(phi * 5 + side) *
              0.008
            : 0;

        const elbowWrinkle =
          isLong && !forCuff
            ? Math.exp(-Math.pow((t - 0.56) / 0.13, 2)) *
              (Math.sin(phi * 3 + t * 24) * 0.0065 + Math.cos(phi * 6 - t * 14) * 0.0035)
            : 0;

        const cuffGather =
          spec.hasRibCuffs && !forCuff
            ? Math.exp(-Math.pow((t - 0.92) / 0.065, 2)) *
              (Math.sin(phi * 11 + side) * 0.007 + 0.011)
            : 0;

        const r = Math.max(0.025, baseR + underarmFold + elbowWrinkle + cuffGather - inset);

        const cosP = Math.cos(phi) * capEllipY;
        const sinP = Math.sin(phi) * capEllipZ;

        const px = center.x + (N.x * cosP + B.x * sinP) * r;
        const py = center.y + (N.y * cosP + B.y * sinP) * r;
        const pz = center.z + (N.z * cosP + B.z * sinP) * r;

        positions.push(px, py, pz);
        uvs.push(u, forCuff ? 1 - tc : 1 - t);

        // Baked AO: dark underarm & inner armhole + elbow crease + inner lining
        let ao = reverseWinding ? 0.36 : 1.0;
        if (!reverseWinding && !forCuff) {
          ao -= Math.exp(-Math.pow(t / 0.18, 2)) * 0.34;
          ao -= Math.exp(-Math.pow((t - 0.56) / 0.12, 2)) * 0.12;
          if (spec.hasRibCuffs && t > 0.92) ao -= (t - 0.92) * 1.4;
        }
        aos.push(Math.max(0.3, Math.min(1.0, ao)));
      }
    }

    const stride = radSegs + 1;
    for (let i = 0; i < segCount; i++) {
      for (let j = 0; j < radSegs; j++) {
        const a = i * stride + j;
        const b = a + 1;
        const c = a + stride;
        const d = c + 1;
        if (!reverseWinding) {
          indices.push(a, d, c, a, b, d);
        } else {
          indices.push(a, c, d, a, d, b);
        }
      }
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geom.setIndex(indices);
    geom.computeVertexNormals();
    geom.computeTangents();
    attachClothAo(geom, aos);
    return geom;
  };

  const meshes: THREE.Mesh[] = [];
  const disposables: THREE.BufferGeometry[] = [];

  const outerGeom = buildTube(0, false, false);
  const outerMesh = new THREE.Mesh(outerGeom, sleeveMat);
  outerMesh.castShadow = true;
  outerMesh.receiveShadow = true;
  meshes.push(outerMesh);
  disposables.push(outerGeom);

  const innerGeom = buildTube(0.011, true, false);
  const innerMesh = new THREE.Mesh(innerGeom, innerMat);
  meshes.push(innerMesh);
  disposables.push(innerGeom);

  if (spec.hasRibCuffs) {
    const cuffOuterGeom = buildTube(0, false, true);
    const cuffOuter = new THREE.Mesh(cuffOuterGeom, ribMat);
    cuffOuter.castShadow = true;
    cuffOuter.receiveShadow = true;
    meshes.push(cuffOuter);
    disposables.push(cuffOuterGeom);

    const cuffInnerGeom = buildTube(0.010, true, true);
    const cuffInner = new THREE.Mesh(cuffInnerGeom, innerMat);
    meshes.push(cuffInner);
    disposables.push(cuffInnerGeom);
  }

  return { meshes, disposables };
}

/**
 * Builds a flat, tapered ribbed knit crew collar hugging the anatomical neck opening (NO donut ring!).
 */
function buildCrewCollarGeometry(spec: GarmentSpec): THREE.BufferGeometry {
  const radialSegs = 96;
  const profileSegs = 6; // 0 = outer torso seam -> 0.5 = top collar edge -> 1.0 = inner turned rib
  const positions: number[] = [];
  const uvs: number[] = [];
  const aos: number[] = [];
  const indices: number[] = [];

  for (let ip = 0; ip <= profileSegs; ip++) {
    const t = ip / profileSegs;
    // Collar rises slightly upward and leans gently inward toward neck
    const rise = Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.72) * spec.collarHeight;
    const leanIn = smoothstep(0.0, 0.75, t) * 0.013 + (t > 0.75 ? smoothstep(0.75, 1.0, t) * 0.008 : 0);
    const dropInside = t > 0.65 ? smoothstep(0.65, 1.0, t) * 0.014 : 0;

    for (let ix = 0; ix <= radialSegs; ix++) {
      const u = ix / radialSegs;
      const theta = -Math.PI / 2 + u * Math.PI * 2;
      const base = sampleTorsoPoint(theta, 0.995, spec, leanIn - 0.002);
      positions.push(base.pos.x, base.pos.y + rise - dropInside, base.pos.z);
      uvs.push(u, t);
      aos.push(THREE.MathUtils.lerp(0.88, 0.36, smoothstep(0.45, 1.0, t)));
    }
  }

  const stride = radialSegs + 1;
  for (let ip = 0; ip < profileSegs; ip++) {
    for (let ix = 0; ix < radialSegs; ix++) {
      const a = ip * stride + ix;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  geom.computeTangents();
  attachClothAo(geom, aos);
  return geom;
}

/**
 * Builds a snug 2x2 ribbed knit bottom waistband with inward bottom thickness edge.
 */
function buildRibWaistbandGeometry(spec: GarmentSpec): THREE.BufferGeometry {
  const radialSegs = 128;
  const heightSegs = 12;
  const bandHeight = spec.isCropped ? 0.082 : 0.095;

  const positions: number[] = [];
  const uvs: number[] = [];
  const aos: number[] = [];
  const indices: number[] = [];

  for (let iy = 0; iy <= heightSegs; iy++) {
    const t = iy / heightSegs; // 0 = inner folded bottom edge, 0.15 = bottom rib edge, 1 = top seam
    const isBottomFlip = t < 0.14;
    const hT = isBottomFlip ? smoothstep(0.0, 0.14, t) * 0.08 : t;
    const inset = isBottomFlip
      ? THREE.MathUtils.lerp(0.015, 0.002, t / 0.14)
      : THREE.MathUtils.lerp(0.002, 0.008, hT);
    const cinch = THREE.MathUtils.lerp(0.952, 0.992, hT);

    for (let ix = 0; ix <= radialSegs; ix++) {
      const u = ix / radialSegs;
      const theta = -Math.PI / 2 + u * Math.PI * 2;
      const rim = sampleTorsoPoint(theta, 0.015, spec, inset);
      const y = rim.pos.y - (1 - hT) * bandHeight + (isBottomFlip ? 0.008 * (1 - t / 0.14) : 0);
      positions.push(rim.pos.x * cinch, y, rim.pos.z * cinch);
      uvs.push(u, t);
      aos.push(isBottomFlip ? 0.40 : THREE.MathUtils.lerp(0.84, 0.72, hT));
    }
  }

  const stride = radialSegs + 1;
  for (let iy = 0; iy < heightSegs; iy++) {
    for (let ix = 0; ix < radialSegs; ix++) {
      const a = iy * stride + ix;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  geom.computeTangents();
  attachClothAo(geom, aos);
  return geom;
}

/**
 * Builds a realistic relaxed double-lined 3D hood with crossover V-throat, soft gravity-draped
 * crown folds resting over the upper back, rolled continuous opening edge, and chest-hugging drawcords.
 */
function buildHoodMeshes(
  spec: GarmentSpec,
  outerMat: THREE.Material,
  innerMat: THREE.Material,
  drawcordNormalMap: THREE.Texture,
  colorHex: string
): { group: THREE.Group; disposables: { dispose: () => void }[] } {
  const hoodGroup = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];

  const hs = spec.hoodScale;
  const uSegs = 56;
  const vSegs = 28;

  // Evaluate a smooth double-layer hood surface point (v=0 front rim -> v=1 rear shoulder drape)
  const sampleHood = (u: number, v: number, inset: number): { pos: THREE.Vector3; ao: number } => {
    const arch = u * Math.PI; // 0 = left crossover throat, 0.5*PI = crown center, PI = right throat
    const centerCrown = Math.sin(arch);
    const sideSym = Math.abs(Math.cos(arch));

    // Base collar attachment ring right around the torso neckline
    const collarTheta = THREE.MathUtils.lerp(-Math.PI * 0.94, Math.PI * 0.94, u);
    const frontCrossover = Math.exp(-Math.pow(sideSym / 0.35, 2));
    const neckSample = sampleTorsoPoint(
      collarTheta > 0 ? Math.PI - collarTheta : -Math.PI - collarTheta,
      0.99,
      spec,
      0
    );

    // X width flares smoothly around cheeks then settles gently across upper back
    const archX =
      -Math.cos(arch) *
      ((0.172 * hs - v * 0.018) * (1 - 0.14 * Math.pow(v, 1.5)) - inset * 0.85);

    // Vertical profile: relaxed natural sag at back crown rather than stiff astronaut dome!
    const collarBaseY = neckSample.pos.y + 0.012;
    const relaxedCrown =
      centerCrown * (0.215 * hs * (1 - v * 0.56)) -
      Math.pow(centerCrown, 2) * v * 0.055 * hs; // soft center crease sag
    const sidePleat =
      Math.sin(u * Math.PI * 5 + 0.3) * Math.sin(v * Math.PI) * 0.008 * hs;

    const y = collarBaseY - 0.02 + relaxedCrown - v * 0.155 * hs + sidePleat - inset * 0.45;

    // Z depth sweeps backward cleanly onto the upper back shoulders
    const frontThroatZ = spec.depthRz * 0.72 + frontCrossover * 0.018;
    const backDrapeZ = -spec.depthRz * 1.18 * hs;
    const z =
      THREE.MathUtils.lerp(frontThroatZ, backDrapeZ, Math.pow(v, 0.82)) -
      centerCrown * (0.048 - v * 0.02) +
      inset * 0.72;

    const ao = inset > 0 ? 0.32 : THREE.MathUtils.lerp(0.92, 0.72, v * 0.65);
    return { pos: new THREE.Vector3(archX, y, z), ao };
  };

  // Build outer hood + rolled rim + inner lining as ONE watertight continuous surface!
  const buildSinglePieceHood = (reverseInner: boolean, insetAmt: number) => {
    const positions: number[] = [];
    const uvs: number[] = [];
    const aos: number[] = [];
    const indices: number[] = [];

    for (let iv = 0; iv <= vSegs; iv++) {
      const v = iv / vSegs;
      // Gently round the very front edge (v near 0) inward so outer and inner meet seamlessly
      const rimCurl = v < 0.06 ? (1 - v / 0.06) * 0.005 : 0;
      for (let iu = 0; iu <= uSegs; iu++) {
        const u = iu / uSegs;
        const s = sampleHood(u, v, insetAmt + rimCurl);
        positions.push(s.pos.x, s.pos.y, s.pos.z);
        uvs.push(u, v);
        aos.push(s.ao);
      }
    }

    const stride = uSegs + 1;
    for (let iv = 0; iv < vSegs; iv++) {
      for (let iu = 0; iu < uSegs; iu++) {
        const a = iv * stride + iu;
        const b = a + 1;
        const c = a + stride;
        const d = c + 1;
        if (!reverseInner) {
          indices.push(a, b, d, a, d, c);
        } else {
          indices.push(a, d, b, a, c, d);
        }
      }
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geom.setIndex(indices);
    geom.computeVertexNormals();
    geom.computeTangents();
    attachClothAo(geom, aos);
    return geom;
  };

  const outerGeom = buildSinglePieceHood(false, 0);
  const outerMesh = new THREE.Mesh(outerGeom, outerMat);
  outerMesh.castShadow = true;
  outerMesh.receiveShadow = true;
  hoodGroup.add(outerMesh);
  disposables.push(outerGeom);

  const innerGeom = buildSinglePieceHood(true, 0.013);
  const innerMesh = new THREE.Mesh(innerGeom, innerMat);
  innerMesh.receiveShadow = true;
  hoodGroup.add(innerMesh);
  disposables.push(innerGeom);

  // Seamless U-rolled front hood lip bridging outer v=0 to inner v=0
  const lipSegs = 6;
  const lipPos: number[] = [];
  const lipUv: number[] = [];
  const lipAo: number[] = [];
  const lipIdx: number[] = [];
  for (let il = 0; il <= lipSegs; il++) {
    const t = il / lipSegs;
    const inset = THREE.MathUtils.lerp(0, 0.013, t);
    const forwardPush = Math.sin(t * Math.PI) * 0.008;
    for (let iu = 0; iu <= uSegs; iu++) {
      const u = iu / uSegs;
      const s = sampleHood(u, 0.02, inset);
      lipPos.push(s.pos.x, s.pos.y, s.pos.z + forwardPush);
      lipUv.push(u, t * 0.04);
      lipAo.push(THREE.MathUtils.lerp(0.88, 0.38, t));
    }
  }
  const stride = uSegs + 1;
  for (let il = 0; il < lipSegs; il++) {
    for (let iu = 0; iu < uSegs; iu++) {
      const a = il * stride + iu;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      lipIdx.push(a, d, b, a, c, d);
    }
  }
  const lipGeom = new THREE.BufferGeometry();
  lipGeom.setAttribute('position', new THREE.Float32BufferAttribute(lipPos, 3));
  lipGeom.setAttribute('uv', new THREE.Float32BufferAttribute(lipUv, 2));
  lipGeom.setIndex(lipIdx);
  lipGeom.computeVertexNormals();
  lipGeom.computeTangents();
  attachClothAo(lipGeom, lipAo);
  const lipMesh = new THREE.Mesh(lipGeom, outerMat);
  lipMesh.castShadow = true;
  hoodGroup.add(lipMesh);
  disposables.push(lipGeom);

  // Overlapping Crossover Collar Throat Flaps (left & right front neck crossover)
  for (const side of [-1, 1] as const) {
    const flapU = 10;
    const flapV = 8;
    const fPos: number[] = [];
    const fUv: number[] = [];
    const fAo: number[] = [];
    const fIdx: number[] = [];
    for (let iv = 0; iv <= flapV; iv++) {
      const tv = iv / flapV;
      const v = THREE.MathUtils.lerp(0.92, 1.0, tv);
      for (let iu = 0; iu <= flapU; iu++) {
        const tu = iu / flapU;
        const theta =
          side === -1
            ? THREE.MathUtils.lerp(-0.28, 0.06, tu)
            : THREE.MathUtils.lerp(-0.06, 0.28, tu);
        const offset = side === -1 ? -0.011 : -0.016; // one overlaps cleanly over the other
        const s = sampleTorsoPoint(theta, v, spec, offset);
        fPos.push(s.pos.x, s.pos.y + tv * 0.032, s.pos.z);
        fUv.push(tu, tv);
        fAo.push(THREE.MathUtils.lerp(0.88, 0.72, tv));
      }
    }
    const fStride = flapU + 1;
    for (let iv = 0; iv < flapV; iv++) {
      for (let iu = 0; iu < flapU; iu++) {
        const a = iv * fStride + iu;
        const b = a + 1;
        const c = a + fStride;
        const d = c + 1;
        fIdx.push(a, b, d, a, d, c);
      }
    }
    const flapGeom = new THREE.BufferGeometry();
    flapGeom.setAttribute('position', new THREE.Float32BufferAttribute(fPos, 3));
    flapGeom.setAttribute('uv', new THREE.Float32BufferAttribute(fUv, 2));
    flapGeom.setIndex(fIdx);
    flapGeom.computeVertexNormals();
    flapGeom.computeTangents();
    attachClothAo(flapGeom, fAo);
    const flapMesh = new THREE.Mesh(flapGeom, outerMat);
    flapMesh.castShadow = true;
    flapMesh.receiveShadow = true;
    hoodGroup.add(flapMesh);
    disposables.push(flapGeom);
  }

  // Realistic Woven Cotton Drawcords resting organically against the chest curvature
  const isLight = parseInt(colorHex.replace('#', '').slice(0, 2), 16) > 150;
  const cordMat = new THREE.MeshPhysicalMaterial({
    color: isLight ? '#d8d2c5' : '#e6e1d4',
    normalMap: drawcordNormalMap,
    normalScale: new THREE.Vector2(0.95, 0.95),
    roughness: 0.88,
    metalness: 0.0,
    sheen: 0.35,
    sheenRoughness: 0.8,
  });
  enhanceClothMaterial(cordMat, { fuzzStrength: 0.12, cacheTag: 'drawcord' });

  const agletMat = new THREE.MeshStandardMaterial({
    color: isLight ? '#27272a' : '#18181b',
    roughness: 0.36,
    metalness: 0.65,
  });
  disposables.push(cordMat, agletMat);

  for (const side of [-1, 1] as const) {
    // Eyelets seated flush on crossover collar
    const eyeletSample = sampleTorsoPoint(side * 0.145, 0.94, spec, -0.015);
    const eyeletGeom = new THREE.TorusGeometry(0.0085, 0.0026, 10, 20);
    attachClothAo(eyeletGeom, 0.82);
    const eyelet = new THREE.Mesh(eyeletGeom, agletMat);
    eyelet.position.set(eyeletSample.pos.x, eyeletSample.pos.y + 0.012, eyeletSample.pos.z + 0.002);
    eyelet.lookAt(eyeletSample.pos.x, eyeletSample.pos.y + 0.012, eyeletSample.pos.z + 1);
    hoodGroup.add(eyelet);
    disposables.push(eyeletGeom);

    // Sample chest surface points so drawcords drape directly ON the chest instead of floating in air!
    const lenVariance = side === 1 ? 0.035 : 0.0;
    const p0 = eyelet.position.clone().add(new THREE.Vector3(0, 0, 0.004));
    const p1 = sampleTorsoPoint(side * 0.16, 0.85, spec, -0.012).pos;
    const p2 = sampleTorsoPoint(side * 0.19, 0.74, spec, -0.010).pos;
    const p3 = sampleTorsoPoint(side * 0.21, 0.64 - lenVariance, spec, -0.009).pos;

    const cordCurve = new THREE.CatmullRomCurve3([p0, p1, p2, p3]);
    const cordGeom = new THREE.TubeGeometry(cordCurve, 28, 0.0054, 10, false);
    attachClothAo(cordGeom, 0.92);
    const cordMesh = new THREE.Mesh(cordGeom, cordMat);
    cordMesh.castShadow = true;
    hoodGroup.add(cordMesh);
    disposables.push(cordGeom);

    const endTan = cordCurve.getTangentAt(1).normalize();
    const agletGeom = new THREE.CylinderGeometry(0.0062, 0.0058, 0.026, 12);
    attachClothAo(agletGeom, 0.90);
    const aglet = new THREE.Mesh(agletGeom, agletMat);
    aglet.position.copy(p3).addScaledVector(endTan, 0.012);
    aglet.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), endTan);
    aglet.castShadow = true;
    hoodGroup.add(aglet);
    disposables.push(agletGeom);
  }

  return { group: hoodGroup, disposables };
}

/**
 * Builds a realistic contoured 3D kangaroo pocket with rolled seam lips, center pouch puff,
 * and recessed dark side hand openings (never a flat floating patch!).
 */
function buildKangarooPocketGroup(
  spec: GarmentSpec,
  outerMat: THREE.Material,
  innerMat: THREE.Material
): { group: THREE.Group; disposables: THREE.BufferGeometry[] } {
  const pocketGroup = new THREE.Group();
  const disposables: THREE.BufferGeometry[] = [];

  const uSegs = 36;
  const vSegs = 16;
  const positions: number[] = [];
  const uvs: number[] = [];
  const aos: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= vSegs; iv++) {
    const tv = iv / vSegs; // 0 = bottom rib seam -> 1 = top horizontal welt
    const v = THREE.MathUtils.lerp(0.035, 0.30, tv);
    // Diagonal slanted side openings from lower outer corners up to narrower top seam
    const halfSpan =
      tv < 0.25
        ? THREE.MathUtils.lerp(0.54, 0.56, tv / 0.25)
        : THREE.MathUtils.lerp(0.56, 0.34, smoothstep(0.25, 1.0, tv));

    for (let iu = 0; iu <= uSegs; iu++) {
      const tu = iu / uSegs;
      const edgeDist = Math.min(tu, 1 - tu); // 0 at side hand openings, 0.5 at center
      const theta = THREE.MathUtils.lerp(-halfSpan, halfSpan, tu);

      // Center puffs gently outward while top/bottom seams tuck cleanly into torso
      const verticalCurve = Math.sin(tv * Math.PI);
      const horizontalCurve = smoothstep(0.0, 0.22, edgeDist);
      const offset = 0.003 + 0.016 * verticalCurve * horizontalCurve;

      const s = sampleTorsoPoint(theta, v, spec, -offset);
      positions.push(s.pos.x, s.pos.y, s.pos.z);
      uvs.push(tu, tv);

      // Subtle shadow along top/bottom stitch seams and inside hand entry
      let ao = s.ao;
      if (tv < 0.10 || tv > 0.92) ao *= 0.80;
      if (edgeDist < 0.08 && tv > 0.22) ao *= 0.72;
      aos.push(ao);
    }
  }

  const stride = uSegs + 1;
  for (let iv = 0; iv < vSegs; iv++) {
    for (let iu = 0; iu < uSegs; iu++) {
      const a = iv * stride + iu;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const pocketGeom = new THREE.BufferGeometry();
  pocketGeom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  pocketGeom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  pocketGeom.setIndex(indices);
  pocketGeom.computeVertexNormals();
  pocketGeom.computeTangents();
  attachClothAo(pocketGeom, aos);

  const pocketMesh = new THREE.Mesh(pocketGeom, outerMat);
  pocketMesh.castShadow = true;
  pocketMesh.receiveShadow = true;
  pocketGroup.add(pocketMesh);
  disposables.push(pocketGeom);

  // Diagonal rolled side-entry pocket borders + dark shadow backing
  for (const side of [-1, 1] as const) {
    const lipPts: THREE.Vector3[] = [];
    for (let k = 0; k <= 10; k++) {
      const tv = THREE.MathUtils.lerp(0.24, 0.98, k / 10);
      const v = THREE.MathUtils.lerp(0.035, 0.30, tv);
      const halfSpan = THREE.MathUtils.lerp(0.56, 0.34, smoothstep(0.25, 1.0, tv));
      const s = sampleTorsoPoint(side * halfSpan, v, spec, -0.008);
      lipPts.push(s.pos);
    }
    const lipCurve = new THREE.CatmullRomCurve3(lipPts, false);
    const lipGeom = new THREE.TubeGeometry(lipCurve, 16, 0.0065, 8, false);
    attachClothAo(lipGeom, 0.75);
    const lipMesh = new THREE.Mesh(lipGeom, outerMat);
    lipMesh.castShadow = true;
    pocketGroup.add(lipMesh);
    disposables.push(lipGeom);

    // Dark recessed pocket cavity strip just beneath side entry lip
    const darkGeom = new THREE.TubeGeometry(lipCurve, 16, 0.0052, 8, false);
    attachClothAo(darkGeom, 0.25);
    const darkMesh = new THREE.Mesh(darkGeom, innerMat);
    darkMesh.position.x -= side * 0.006;
    darkMesh.position.z -= 0.004;
    pocketGroup.add(darkMesh);
    disposables.push(darkGeom);
  }

  return { group: pocketGroup, disposables };
}

/**
 * Builds sculpted 2-piece knit Polo Collar + 3-button front placket.
 */
function buildPoloCollarAndPlacket(
  spec: GarmentSpec,
  fabricMat: THREE.Material,
  ribMat: THREE.MeshPhysicalMaterial,
  colorHex: string
): { group: THREE.Group; disposables: { dispose: () => void }[] } {
  const group = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];

  const uSegs = 56;
  const vSegs = 12;
  const positions: number[] = [];
  const uvs: number[] = [];
  const aos: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= vSegs; iv++) {
    const t = iv / vSegs;
    for (let iu = 0; iu <= uSegs; iu++) {
      const u = iu / uSegs;
      const theta = THREE.MathUtils.lerp(0.14, Math.PI * 2 - 0.14, u);
      const neckSample = sampleTorsoPoint(theta, 0.995, spec, -0.005);

      const stand = Math.sin(Math.min(1, t * 1.45) * Math.PI * 0.65) * 0.058;
      const flareOut = t > 0.36 ? smoothstep(0.36, 1.0, t) * 0.052 : 0;
      const dirOut = new THREE.Vector3(neckSample.pos.x, 0, neckSample.pos.z).normalize();

      positions.push(
        neckSample.pos.x + dirOut.x * flareOut,
        neckSample.pos.y + stand - (t > 0.42 ? smoothstep(0.42, 1.0, t) * 0.052 : 0),
        neckSample.pos.z + dirOut.z * flareOut
      );
      uvs.push(u, t);
      aos.push(t > 0.38 && t < 0.55 ? 0.65 : 0.92);
    }
  }

  const stride = uSegs + 1;
  for (let iv = 0; iv < vSegs; iv++) {
    for (let iu = 0; iu < uSegs; iu++) {
      const a = iv * stride + iu;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const collarGeom = new THREE.BufferGeometry();
  collarGeom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  collarGeom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  collarGeom.setIndex(indices);
  collarGeom.computeVertexNormals();
  collarGeom.computeTangents();
  attachClothAo(collarGeom, aos);

  const collarMat = ribMat.clone();
  collarMat.side = THREE.DoubleSide;
  enhanceClothMaterial(collarMat, {
    fuzzStrength: spec.fuzzStrength * 0.9,
    cacheTag: 'polo-collar',
  });
  const collarMesh = new THREE.Mesh(collarGeom, collarMat);
  collarMesh.castShadow = true;
  collarMesh.receiveShadow = true;
  group.add(collarMesh);
  disposables.push(collarGeom, collarMat);

  // Curved front 3-button placket
  const pSegsU = 6;
  const pSegsV = 16;
  const pPos: number[] = [];
  const pUv: number[] = [];
  const pAo: number[] = [];
  const pIdx: number[] = [];
  for (let iv = 0; iv <= pSegsV; iv++) {
    const v = THREE.MathUtils.lerp(0.73, 0.94, iv / pSegsV);
    for (let iu = 0; iu <= pSegsU; iu++) {
      const tu = iu / pSegsU;
      const theta = THREE.MathUtils.lerp(-0.082, 0.082, tu);
      const s = sampleTorsoPoint(theta, v, spec, -0.008);
      pPos.push(s.pos.x, s.pos.y, s.pos.z);
      pUv.push(tu, iv / pSegsV);
      pAo.push(tu < 0.1 || tu > 0.9 ? 0.78 : 0.96);
    }
  }
  const pStride = pSegsU + 1;
  for (let iv = 0; iv < pSegsV; iv++) {
    for (let iu = 0; iu < pSegsU; iu++) {
      const a = iv * pStride + iu;
      const b = a + 1;
      const c = a + pStride;
      const d = c + 1;
      pIdx.push(a, b, d, a, d, c);
    }
  }
  const placketGeom = new THREE.BufferGeometry();
  placketGeom.setAttribute('position', new THREE.Float32BufferAttribute(pPos, 3));
  placketGeom.setAttribute('uv', new THREE.Float32BufferAttribute(pUv, 2));
  placketGeom.setIndex(pIdx);
  placketGeom.computeVertexNormals();
  placketGeom.computeTangents();
  attachClothAo(placketGeom, pAo);
  const placketMesh = new THREE.Mesh(placketGeom, fabricMat);
  placketMesh.castShadow = true;
  group.add(placketMesh);
  disposables.push(placketGeom);

  const isDark = parseInt(colorHex.replace('#', '').slice(0, 2), 16) < 90;
  const btnMat = new THREE.MeshPhysicalMaterial({
    color: isDark ? '#27272a' : '#d6d3d1',
    roughness: 0.25,
    metalness: 0.12,
    clearcoat: 0.7,
  });
  disposables.push(btnMat);

  for (const bv of [0.77, 0.835, 0.90]) {
    const bp = sampleTorsoPoint(0, bv, spec, -0.013).pos;
    const btnGeom = new THREE.CylinderGeometry(0.013, 0.013, 0.006, 18);
    attachClothAo(btnGeom, 0.95);
    const btn = new THREE.Mesh(btnGeom, btnMat);
    btn.position.copy(bp);
    btn.rotation.x = Math.PI / 2 - 0.12;
    btn.castShadow = true;
    group.add(btn);
    disposables.push(btnGeom);
  }

  return { group, disposables };
}

/**
 * Builds classic sweatshirt triangular V-stitch gusset beneath the front crew collar.
 */
function buildVStitchGusset(spec: GarmentSpec, mat: THREE.Material): THREE.Mesh {
  const uSegs = 14;
  const vSegs = 10;
  const uvs: number[] = [];
  const aos: number[] = [];
  const idx: number[] = [];
  const rawPos: number[] = [];

  for (let iv = 0; iv <= vSegs; iv++) {
    const tv = iv / vSegs;
    const v = THREE.MathUtils.lerp(0.83, 0.94, tv);
    const span = THREE.MathUtils.lerp(0.012, 0.14, tv);
    for (let iu = 0; iu <= uSegs; iu++) {
      const tu = iu / uSegs;
      const theta = THREE.MathUtils.lerp(-span, span, tu);
      const s = sampleTorsoPoint(theta, v, spec, -0.006);
      rawPos.push(s.pos.x, s.pos.y, s.pos.z);
      uvs.push(tu, tv);
      aos.push(tu < 0.1 || tu > 0.9 || tv < 0.1 ? 0.78 : 0.95);
    }
  }
  const stride = uSegs + 1;
  for (let iv = 0; iv < vSegs; iv++) {
    for (let iu = 0; iu < uSegs; iu++) {
      const a = iv * stride + iu;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      idx.push(a, b, d, a, d, c);
    }
  }
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(rawPos, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(idx);
  geom.computeVertexNormals();
  geom.computeTangents();
  attachClothAo(geom, aos);

  const mesh = new THREE.Mesh(geom, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

export interface BuiltGarmentHandle {
  group: THREE.Group;
  dispose: () => void;
}

export async function buildRealistic3DGarment(params: {
  brand: 'hellbound' | 'draken';
  silhouette: GarmentSilhouette;
  colorHex: string;
  frontArtworkUrl: string;
  backArtworkUrl: string;
  sleeveArtworkUrl: string;
  maxAnisotropy: number;
}): Promise<BuiltGarmentHandle> {
  if (
    params.silhouette === 'hoodie' ||
    params.silhouette === 'oversized-hoodie' ||
    params.silhouette === 'cropped-hoodie'
  ) {
    return buildPhotoSculptedHoodie3D({
      brand: params.brand,
      silhouette: params.silhouette,
      colorHex: params.colorHex,
      frontArtworkUrl: params.frontArtworkUrl,
      backArtworkUrl: params.backArtworkUrl,
      maxAnisotropy: params.maxAnisotropy,
    });
  }

  const spec = GARMENT_SPECS[params.silhouette] ?? GARMENT_SPECS.tshirt;
  const group = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];

  const { normalMap, roughnessMap: weaveRoughnessMap } = createFabricWeaveMaps(params.silhouette);
  const ribNormalMap = createRibNormalTexture();
  const drawcordNormalMap = createDrawcordNormalTexture();
  disposables.push(normalMap, weaveRoughnessMap, ribNormalMap, drawcordNormalMap);

  const [torsoMaps, sleeveAlbedo] = await Promise.all([
    createTorsoTextures({
      colorHex: params.colorHex,
      silhouette: params.silhouette,
      frontArtworkUrl: params.frontArtworkUrl,
      backArtworkUrl: params.backArtworkUrl,
      maxAnisotropy: params.maxAnisotropy,
    }),
    createSleeveAlbedoTexture({
      colorHex: params.colorHex,
      sleeveArtworkUrl: params.sleeveArtworkUrl,
      maxAnisotropy: params.maxAnisotropy,
    }),
  ]);
  disposables.push(torsoMaps.albedoMap, torsoMaps.roughnessMap, sleeveAlbedo);

  const sheenColor = new THREE.Color(params.colorHex).lerp(new THREE.Color('#ffffff'), 0.25);
  const innerShadeColor = new THREE.Color(params.colorHex).multiplyScalar(0.24);
  const isFleece = params.silhouette === 'sweatshirt';

  const normalScaleVal = isFleece ? 0.65 : 0.50;

  // Torso PBR Cloth Material (uses print roughnessMap so artwork has realistic ink sheen contrast!)
  const torsoMat = new THREE.MeshPhysicalMaterial({
    map: torsoMaps.albedoMap,
    normalMap,
    normalScale: new THREE.Vector2(normalScaleVal, normalScaleVal),
    roughnessMap: torsoMaps.roughnessMap,
    roughness: 1.0,
    metalness: 0.0,
    specularIntensity: 0.16,
    sheen: spec.sheen,
    sheenRoughness: 0.86,
    sheenColor,
    envMapIntensity: 0.22,
  });
  enhanceClothMaterial(torsoMat, {
    fuzzStrength: spec.fuzzStrength,
    cacheTag: `torso-${params.silhouette}`,
  });

  // Left Sleeve Material (outer sleeve DTG print + cotton weave roughness)
  const leftSleeveMat = new THREE.MeshPhysicalMaterial({
    map: sleeveAlbedo,
    normalMap,
    normalScale: new THREE.Vector2(normalScaleVal, normalScaleVal),
    roughnessMap: weaveRoughnessMap,
    roughness: spec.roughness,
    metalness: 0.0,
    specularIntensity: 0.16,
    sheen: spec.sheen,
    sheenRoughness: 0.86,
    sheenColor,
    envMapIntensity: 0.22,
  });
  enhanceClothMaterial(leftSleeveMat, {
    fuzzStrength: spec.fuzzStrength,
    cacheTag: `sleeve-${params.silhouette}`,
  });

  // Plain Body Fabric Material (Right Sleeve, Hood, Pocket, Placket)
  const plainFabricMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(params.colorHex),
    normalMap,
    normalScale: new THREE.Vector2(normalScaleVal, normalScaleVal),
    roughnessMap: weaveRoughnessMap,
    roughness: spec.roughness,
    metalness: 0.0,
    specularIntensity: 0.16,
    sheen: spec.sheen,
    sheenRoughness: 0.86,
    sheenColor,
    envMapIntensity: 0.22,
  });
  enhanceClothMaterial(plainFabricMat, {
    fuzzStrength: spec.fuzzStrength,
    cacheTag: `plain-${params.silhouette}`,
  });

  // 2x2 Ribbed Knit Material (Collars, Cuffs, Waistband)
  const ribKnitMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(params.colorHex),
    normalMap: ribNormalMap,
    normalScale: new THREE.Vector2(0.85, 0.85),
    roughness: Math.min(0.96, spec.roughness + 0.02),
    metalness: 0.0,
    specularIntensity: 0.14,
    sheen: spec.sheen * 0.9,
    sheenRoughness: 0.88,
    sheenColor,
    envMapIntensity: 0.20,
  });
  enhanceClothMaterial(ribKnitMat, {
    fuzzStrength: spec.fuzzStrength * 0.9,
    cacheTag: `rib-${params.silhouette}`,
  });

  // Inner Fleece Lining Material
  const innerLiningMat = new THREE.MeshStandardMaterial({
    color: innerShadeColor,
    roughness: 0.97,
    metalness: 0.0,
    envMapIntensity: 0.12,
  });

  disposables.push(torsoMat, leftSleeveMat, plainFabricMat, ribKnitMat, innerLiningMat);

  // 1. Sculpted Anatomical Torso + Inner Wall Lining
  const torsoGeom = buildTorsoGeometry(spec, 0, false);
  const torsoMesh = new THREE.Mesh(torsoGeom, torsoMat);
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  group.add(torsoMesh);
  disposables.push(torsoGeom);

  const torsoInnerGeom = buildTorsoGeometry(spec, 0.013, true);
  const torsoInnerMesh = new THREE.Mesh(torsoInnerGeom, innerLiningMat);
  torsoInnerMesh.receiveShadow = true;
  group.add(torsoInnerMesh);
  disposables.push(torsoInnerGeom);

  if (!spec.hasRibWaistband) {
    const lipGeom = buildBottomHemLipGeometry(spec);
    const lipMesh = new THREE.Mesh(lipGeom, plainFabricMat);
    lipMesh.receiveShadow = true;
    group.add(lipMesh);
    disposables.push(lipGeom);
  }

  // 2. Naturally Draped Left (+1) & Right (-1) Sleeves + Integrated Rib Cuffs
  for (const side of [-1, 1] as const) {
    const sleeveBuilt = buildSleeveAndCuff(
      spec,
      side,
      side === 1 ? leftSleeveMat : plainFabricMat,
      innerLiningMat,
      ribKnitMat
    );
    sleeveBuilt.meshes.forEach((m) => group.add(m));
    disposables.push(...sleeveBuilt.disposables);
  }

  // 3. Neckline / Hood / Polo / V-Stitch / Waistband Construction
  if (spec.hasPoloCollar) {
    const poloBuilt = buildPoloCollarAndPlacket(spec, plainFabricMat, ribKnitMat, params.colorHex);
    group.add(poloBuilt.group);
    disposables.push(...poloBuilt.disposables);
  } else {
    const collarGeom = buildCrewCollarGeometry(spec);
    const collarMesh = new THREE.Mesh(collarGeom, ribKnitMat);
    collarMesh.castShadow = true;
    collarMesh.receiveShadow = true;
    group.add(collarMesh);
    disposables.push(collarGeom);
  }

  if (spec.hasVStitch) {
    const vStitch = buildVStitchGusset(spec, ribKnitMat);
    group.add(vStitch);
    disposables.push(vStitch.geometry);
  }

  if (spec.hasHood) {
    const hoodBuilt = buildHoodMeshes(
      spec,
      plainFabricMat,
      innerLiningMat,
      drawcordNormalMap,
      params.colorHex
    );
    group.add(hoodBuilt.group);
    disposables.push(...hoodBuilt.disposables);
  }

  if (spec.hasKangarooPocket) {
    const pocketBuilt = buildKangarooPocketGroup(spec, plainFabricMat, innerLiningMat);
    group.add(pocketBuilt.group);
    disposables.push(...pocketBuilt.disposables);
  }

  if (spec.hasRibWaistband) {
    const waistGeom = buildRibWaistbandGeometry(spec);
    const waistMesh = new THREE.Mesh(waistGeom, ribKnitMat);
    waistMesh.castShadow = true;
    waistMesh.receiveShadow = true;
    group.add(waistMesh);
    disposables.push(waistGeom);
  }

  // 4. Woven Interior Brand Neck Tag
  const tagTex = createNeckTagTexture(params.brand);
  const tagMat = new THREE.MeshStandardMaterial({
    map: tagTex,
    roughness: 0.78,
    metalness: 0.02,
    envMapIntensity: 0.15,
  });
  const tagGeom = new THREE.PlaneGeometry(0.105, 0.052);
  const tagMesh = new THREE.Mesh(tagGeom, tagMat);
  const backNeckPt = sampleTorsoPoint(Math.PI, 0.94, spec, 0.016).pos;
  tagMesh.position.set(0, backNeckPt.y - 0.028, backNeckPt.z);
  tagMesh.rotation.x = 0.08;
  group.add(tagMesh);
  disposables.push(tagTex, tagMat, tagGeom);

  // Center vertically around origin for natural 360-degree studio orbit
  const box = new THREE.Box3().setFromObject(group);
  const center = new THREE.Vector3();
  box.getCenter(center);
  group.position.set(-center.x, -center.y, -center.z);

  const root = new THREE.Group();
  root.add(group);

  return {
    group: root,
    dispose: () => {
      for (const d of disposables) {
        d.dispose();
      }
    },
  };
}
