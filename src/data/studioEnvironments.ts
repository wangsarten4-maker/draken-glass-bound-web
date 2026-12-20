import {
  CameraAngleId,
  ExportAspectRatio,
  StudioSceneConfig,
} from '../types/store';

export interface StudioBackgroundPreset {
  id: string;
  brand: 'hellbound' | 'draken';
  name: string;
  subtitle: string;
  photoUrl?: string;
  photoOpacity: number;
  motifOpacity: number;
  baseTop: string;
  baseMid: string;
  baseBottom: string;
  accentColor: string;
  secondaryGlow: string;
  floorColor: string;
  motif:
    | 'hb-garage'
    | 'hb-workshop'
    | 'hb-night'
    | 'hb-highway'
    | 'hb-studio'
    | 'dr-street'
    | 'dr-wooden'
    | 'dr-tattoo'
    | 'dr-neon'
    | 'dr-temple'
    | 'dr-luxury';
  defaultLighting: string;
}

export interface LightingPreset {
  id: string;
  brand: 'hellbound' | 'draken';
  name: string;
  keyLightColor: string;
  keyLightOpacity: number;
  rimLeftColor: string;
  rimRightColor: string;
  vignetteOpacity: number;
  smokeTint: string;
}

export interface CameraAngleSpec {
  id: CameraAngleId;
  label: string;
  rotateX: number;
  rotateY: number;
  scaleBoost: number;
  translateY: number;
}

export const HELLBOUND_BACKGROUNDS: StudioBackgroundPreset[] = [
  {
    id: 'hb-underground-garage',
    brand: 'hellbound',
    name: 'Underground Biker Garage',
    subtitle: 'Custom motorcycles, raw concrete floor & crimson worklamps',
    photoUrl: './src/assets/images/hb_biker_garage_1797323002296.jpg',
    photoOpacity: 0.9,
    motifOpacity: 0,
    baseTop: '#0b0b0e',
    baseMid: '#15151a',
    baseBottom: '#070709',
    accentColor: '#b91c1c',
    secondaryGlow: '#a1a1aa',
    floorColor: '#111216',
    motif: 'hb-garage',
    defaultLighting: 'hb-crimson-rim',
  },
  {
    id: 'hb-motorcycle-workshop',
    brand: 'hellbound',
    name: 'Motorcycle Workshop',
    subtitle: 'Steel tool cabinets, pegboard wrenches & overhead tungsten spot',
    photoUrl: './src/assets/images/hb_motorcycle_workshop_1797323001302.jpg',
    photoOpacity: 0.88,
    motifOpacity: 0,
    baseTop: '#0f1013',
    baseMid: '#1b1919',
    baseBottom: '#08080a',
    accentColor: '#991b1b',
    secondaryGlow: '#d4d4d8',
    floorColor: '#121215',
    motif: 'hb-workshop',
    defaultLighting: 'hb-workshop-spot',
  },
  {
    id: 'hb-night-industrial',
    brand: 'hellbound',
    name: 'Night-Time Industrial Garage',
    subtitle: 'Moonlit factory panes, crimson light bars & rain-slicked concrete',
    photoUrl: './src/assets/images/hb_biker_garage_1797323002296.jpg',
    photoOpacity: 0.34,
    motifOpacity: 0.92,
    baseTop: '#07080b',
    baseMid: '#13161d',
    baseBottom: '#050507',
    accentColor: '#dc2626',
    secondaryGlow: '#94a3b8',
    floorColor: '#0c0d11',
    motif: 'hb-night',
    defaultLighting: 'hb-midnight-haze',
  },
  {
    id: 'hb-mountain-highway',
    brand: 'hellbound',
    name: 'Mountain Highway Dusk',
    subtitle: 'Open switchback asphalt, mist-shrouded cliffs & tail-light glow',
    photoUrl: './src/assets/images/hb_mountain_highway_1797323002708.jpg',
    photoOpacity: 0.9,
    motifOpacity: 0,
    baseTop: '#0c0d12',
    baseMid: '#1b1619',
    baseBottom: '#09090b',
    accentColor: '#b91c1c',
    secondaryGlow: '#cbd5e1',
    floorColor: '#101014',
    motif: 'hb-highway',
    defaultLighting: 'hb-silver-key',
  },
  {
    id: 'hb-dark-studio',
    brand: 'hellbound',
    name: 'Dark Industrial Studio',
    subtitle: 'Charcoal cyclorama cove, hard Fresnel key & metallic rim edge',
    photoOpacity: 0,
    motifOpacity: 1,
    baseTop: '#121216',
    baseMid: '#1c1c22',
    baseBottom: '#08080b',
    accentColor: '#991b1b',
    secondaryGlow: '#e4e4e7',
    floorColor: '#0e0e12',
    motif: 'hb-studio',
    defaultLighting: 'hb-silver-key',
  },
];

export const DRAKEN_BACKGROUNDS: StudioBackgroundPreset[] = [
  {
    id: 'dr-japanese-street',
    brand: 'draken',
    name: 'Japanese Underground Street',
    subtitle: 'Crimson & gold chochin lanterns, cedar eaves & wet stone alley',
    photoUrl: './src/assets/images/dr_japanese_street_1797323003701.jpg',
    photoOpacity: 0.9,
    motifOpacity: 0,
    baseTop: '#080706',
    baseMid: '#17110d',
    baseBottom: '#050404',
    accentColor: '#991b1b',
    secondaryGlow: '#c9a24d',
    floorColor: '#0e0b09',
    motif: 'dr-street',
    defaultLighting: 'dr-crimson-gold',
  },
  {
    id: 'dr-wooden-interior',
    brand: 'draken',
    name: 'Traditional Japanese Wooden Interior',
    subtitle: 'Smoked cedar beams, warm amber shoji lattice & tatami shadow',
    photoUrl: './src/assets/images/dr_wooden_tattoo_1797323004211.jpg',
    photoOpacity: 0.88,
    motifOpacity: 0,
    baseTop: '#0d0907',
    baseMid: '#1e150e',
    baseBottom: '#070504',
    accentColor: '#c9a24d',
    secondaryGlow: '#991b1b',
    floorColor: '#120c08',
    motif: 'dr-wooden',
    defaultLighting: 'dr-lantern-glow',
  },
  {
    id: 'dr-tattoo-studio',
    brand: 'draken',
    name: 'Dark Japanese Tattoo Studio',
    subtitle: 'Antique gold dragon & tiger ink scrolls in smoked timber room',
    photoUrl: './src/assets/images/dr_wooden_tattoo_1797323004211.jpg',
    photoOpacity: 0.72,
    motifOpacity: 0.35,
    baseTop: '#090808',
    baseMid: '#16110e',
    baseBottom: '#050505',
    accentColor: '#8b1e24',
    secondaryGlow: '#d4af37',
    floorColor: '#0d0a09',
    motif: 'dr-tattoo',
    defaultLighting: 'dr-crimson-gold',
  },
  {
    id: 'dr-neon-tokyo',
    brand: 'draken',
    name: 'Neon Tokyo Alley',
    subtitle: 'Midnight izakaya mist, crimson neon reflections & wet alley slate',
    photoUrl: './src/assets/images/dr_japanese_street_1797323003701.jpg',
    photoOpacity: 0.44,
    motifOpacity: 0.88,
    baseTop: '#060507',
    baseMid: '#180c10',
    baseBottom: '#040406',
    accentColor: '#be123c',
    secondaryGlow: '#eab308',
    floorColor: '#0b0709',
    motif: 'dr-neon',
    defaultLighting: 'dr-tokyo-neon',
  },
  {
    id: 'dr-dragon-temple',
    brand: 'draken',
    name: 'Ancient Dragon Temple',
    subtitle: 'Lacquered temple pillars, carved gold dragon & incense haze',
    photoUrl: './src/assets/images/dr_dragon_temple_1797323004573.jpg',
    photoOpacity: 0.92,
    motifOpacity: 0,
    baseTop: '#090705',
    baseMid: '#1a130b',
    baseBottom: '#060504',
    accentColor: '#c9a24d',
    secondaryGlow: '#991b1b',
    floorColor: '#0f0b07',
    motif: 'dr-temple',
    defaultLighting: 'dr-lantern-glow',
  },
  {
    id: 'dr-luxury-editorial',
    brand: 'draken',
    name: 'Japanese Luxury Editorial Studio',
    subtitle: 'Obsidian seigaiha wave backdrop with antique gold chiaroscuro',
    photoOpacity: 0,
    motifOpacity: 1,
    baseTop: '#0c0b09',
    baseMid: '#171410',
    baseBottom: '#060504',
    accentColor: '#c9a24d',
    secondaryGlow: '#7f1d1d',
    floorColor: '#0b0a08',
    motif: 'dr-luxury',
    defaultLighting: 'dr-obsidian-chiaroscuro',
  },
];

export const LIGHTING_PRESETS: LightingPreset[] = [
  // Hell Bound exclusive
  {
    id: 'hb-crimson-rim',
    brand: 'hellbound',
    name: 'Moody Crimson Rim',
    keyLightColor: 'rgba(244, 244, 245, 0.22)',
    keyLightOpacity: 0.22,
    rimLeftColor: 'rgba(220, 38, 38, 0.45)',
    rimRightColor: 'rgba(212, 212, 216, 0.3)',
    vignetteOpacity: 0.72,
    smokeTint: 'rgba(185, 28, 28, 0.16)',
  },
  {
    id: 'hb-silver-key',
    brand: 'hellbound',
    name: 'Chrome & Steel Key',
    keyLightColor: 'rgba(226, 232, 240, 0.26)',
    keyLightOpacity: 0.26,
    rimLeftColor: 'rgba(148, 163, 184, 0.42)',
    rimRightColor: 'rgba(248, 250, 252, 0.34)',
    vignetteOpacity: 0.65,
    smokeTint: 'rgba(148, 163, 184, 0.16)',
  },
  {
    id: 'hb-midnight-haze',
    brand: 'hellbound',
    name: 'Midnight Smoke Split',
    keyLightColor: 'rgba(212, 212, 216, 0.18)',
    keyLightOpacity: 0.18,
    rimLeftColor: 'rgba(185, 28, 28, 0.5)',
    rimRightColor: 'rgba(71, 85, 105, 0.38)',
    vignetteOpacity: 0.8,
    smokeTint: 'rgba(220, 38, 38, 0.2)',
  },
  {
    id: 'hb-workshop-spot',
    brand: 'hellbound',
    name: 'Overhead Garage Spot',
    keyLightColor: 'rgba(255, 247, 237, 0.24)',
    keyLightOpacity: 0.24,
    rimLeftColor: 'rgba(245, 158, 11, 0.22)',
    rimRightColor: 'rgba(185, 28, 28, 0.35)',
    vignetteOpacity: 0.7,
    smokeTint: 'rgba(161, 161, 170, 0.15)',
  },
  // Draken Studio exclusive
  {
    id: 'dr-crimson-gold',
    brand: 'draken',
    name: 'Crimson & Antique Gold',
    keyLightColor: 'rgba(245, 224, 173, 0.22)',
    keyLightOpacity: 0.22,
    rimLeftColor: 'rgba(185, 28, 28, 0.48)',
    rimRightColor: 'rgba(201, 162, 77, 0.46)',
    vignetteOpacity: 0.74,
    smokeTint: 'rgba(201, 162, 77, 0.18)',
  },
  {
    id: 'dr-lantern-glow',
    brand: 'draken',
    name: 'Warm Shrine Lantern',
    keyLightColor: 'rgba(253, 224, 142, 0.24)',
    keyLightOpacity: 0.24,
    rimLeftColor: 'rgba(217, 119, 6, 0.4)',
    rimRightColor: 'rgba(153, 27, 27, 0.38)',
    vignetteOpacity: 0.68,
    smokeTint: 'rgba(217, 119, 6, 0.16)',
  },
  {
    id: 'dr-tokyo-neon',
    brand: 'draken',
    name: 'Tokyo Izakaya Neon',
    keyLightColor: 'rgba(254, 226, 226, 0.2)',
    keyLightOpacity: 0.2,
    rimLeftColor: 'rgba(225, 29, 72, 0.52)',
    rimRightColor: 'rgba(234, 179, 8, 0.42)',
    vignetteOpacity: 0.78,
    smokeTint: 'rgba(190, 18, 60, 0.2)',
  },
  {
    id: 'dr-obsidian-chiaroscuro',
    brand: 'draken',
    name: 'Obsidian Chiaroscuro',
    keyLightColor: 'rgba(243, 235, 215, 0.2)',
    keyLightOpacity: 0.2,
    rimLeftColor: 'rgba(201, 162, 77, 0.36)',
    rimRightColor: 'rgba(139, 30, 36, 0.32)',
    vignetteOpacity: 0.82,
    smokeTint: 'rgba(201, 162, 77, 0.12)',
  },
];

export const CAMERA_ANGLES: CameraAngleSpec[] = [
  { id: 'editorial', label: 'Straight Editorial', rotateX: 0, rotateY: 0, scaleBoost: 1, translateY: 0 },
  { id: 'three-quarter-left', label: '3/4 Hero Left', rotateX: 2, rotateY: -15, scaleBoost: 1.02, translateY: 0 },
  { id: 'three-quarter-right', label: '3/4 Hero Right', rotateX: 2, rotateY: 15, scaleBoost: 1.02, translateY: 0 },
  { id: 'low-angle', label: 'Low-Angle Power', rotateX: 9, rotateY: -4, scaleBoost: 1.05, translateY: -8 },
  { id: 'detail-crop', label: 'Close-Up Chest', rotateX: 0, rotateY: 0, scaleBoost: 1.38, translateY: 42 },
];

export const EXPORT_ASPECT_SPECS: Record<
  ExportAspectRatio,
  { label: string; width: number; height: number; ratioText: string }
> = {
  square: { label: 'Square (1:1)', width: 1200, height: 1200, ratioText: '1:1' },
  portrait: { label: 'Portrait (4:5)', width: 1080, height: 1350, ratioText: '4:5' },
  landscape: { label: 'Landscape (16:9)', width: 1600, height: 900, ratioText: '16:9' },
};

export function getBrandBackgrounds(brand: 'hellbound' | 'draken'): StudioBackgroundPreset[] {
  return brand === 'hellbound' ? HELLBOUND_BACKGROUNDS : DRAKEN_BACKGROUNDS;
}

export function getBrandLightingPresets(brand: 'hellbound' | 'draken'): LightingPreset[] {
  return LIGHTING_PRESETS.filter((l) => l.brand === brand);
}

export function getDefaultStudioScene(brand: 'hellbound' | 'draken'): StudioSceneConfig {
  const bg = getBrandBackgrounds(brand)[0];
  return {
    presentationMode: 'model-worn',
    cameraAngle: 'editorial',
    backgroundId: bg.id,
    customBackgroundUrl: '',
    lightingPreset: bg.defaultLighting,
    bgBlur: 2,
    bgBrightness: 84,
    exportAspect: 'portrait',
  };
}

export function resolveBrandBackground(
  brand: 'hellbound' | 'draken',
  backgroundId: string
): StudioBackgroundPreset {
  const list = getBrandBackgrounds(brand);
  return list.find((b) => b.id === backgroundId) ?? list[0];
}

export function resolveBrandLighting(
  brand: 'hellbound' | 'draken',
  lightingId: string
): LightingPreset {
  const list = getBrandLightingPresets(brand);
  return list.find((l) => l.id === lightingId) ?? list[0];
}
