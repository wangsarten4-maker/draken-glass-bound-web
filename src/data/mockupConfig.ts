import { GarmentSilhouette, LayerTransform, MockupTemplate } from '../types/store';

export interface GarmentColorOption {
  name: string;
  hex: string;
}

export const GARMENT_COLORS: GarmentColorOption[] = [
  { name: 'Black', hex: '#141416' },
  { name: 'White', hex: '#F4F4F0' },
  { name: 'Grey', hex: '#9CA3AF' },
  { name: 'Charcoal', hex: '#32353B' },
  { name: 'Red', hex: '#9E1B24' },
  { name: 'Navy Blue', hex: '#1B2845' },
  { name: 'Royal Blue', hex: '#1D4ED8' },
  { name: 'Beige', hex: '#D6C5AD' },
  { name: 'Cream', hex: '#EFE8D8' },
  { name: 'Brown', hex: '#5C3D2E' },
  { name: 'Olive Green', hex: '#4A5438' },
];

export interface FabricSpec {
  name: string;
  gsm: string;
  finish: string;
  textureKind: 'jersey' | 'heavy' | 'terry' | 'fleece' | 'poly' | 'blend' | 'pique';
  sheenOpacity: number;
  grainOpacity: number;
}

export const FABRIC_SPECS: Record<string, FabricSpec> = {
  '100% Cotton': {
    name: '100% Cotton',
    gsm: '200 GSM Ring-Spun',
    finish: 'Breathable soft matte jersey',
    textureKind: 'jersey',
    sheenOpacity: 0.06,
    grainOpacity: 0.14,
  },
  'Heavyweight Cotton': {
    name: 'Heavyweight Cotton',
    gsm: '320 GSM Combed',
    finish: 'Structured matte boxy drape',
    textureKind: 'heavy',
    sheenOpacity: 0.04,
    grainOpacity: 0.22,
  },
  'French Terry': {
    name: 'French Terry',
    gsm: '420 GSM Loopback',
    finish: 'Dense architectural knit',
    textureKind: 'terry',
    sheenOpacity: 0.05,
    grainOpacity: 0.24,
  },
  Fleece: {
    name: 'Fleece',
    gsm: '460 GSM Brushed',
    finish: 'Plush matte warmth with deep folds',
    textureKind: 'fleece',
    sheenOpacity: 0.04,
    grainOpacity: 0.26,
  },
  Polyester: {
    name: 'Polyester',
    gsm: '185 GSM Technical',
    finish: 'Crisp micro-mesh subtle sheen',
    textureKind: 'poly',
    sheenOpacity: 0.18,
    grainOpacity: 0.16,
  },
  'Cotton-Polyester Blend': {
    name: 'Cotton-Polyester Blend',
    gsm: '260 GSM Smooth Blend',
    finish: 'Balanced recovery & low-crease drape',
    textureKind: 'blend',
    sheenOpacity: 0.1,
    grainOpacity: 0.14,
  },
  'Pique Cotton': {
    name: 'Pique Cotton',
    gsm: '235 GSM Honeycomb Knit',
    finish: 'Raised textured collar-grade knit',
    textureKind: 'pique',
    sheenOpacity: 0.07,
    grainOpacity: 0.28,
  },
};

export const ALL_FABRIC_NAMES = Object.keys(FABRIC_SPECS);
export const ALL_COLOR_NAMES = GARMENT_COLORS.map((c) => c.name);

export const STARTER_MOCKUP_TEMPLATES: MockupTemplate[] = [
  {
    id: 'tpl-tshirt',
    name: 'T-Shirt',
    silhouette: 'tshirt',
    description: 'Classic tailored crew-neck cut with balanced shoulders and clean straight hem.',
    priceNpr: 1850,
    allowedFabrics: ['100% Cotton', 'Heavyweight Cotton', 'Cotton-Polyester Blend', 'Polyester'],
    allowedColors: ALL_COLOR_NAMES,
    active: true,
  },
  {
    id: 'tpl-oversized-tee',
    name: 'Oversized T-Shirt',
    silhouette: 'oversized-tee',
    description: 'Relaxed wide boxy silhouette with dropped shoulders and thick ribbed neckline.',
    priceNpr: 2450,
    allowedFabrics: ['Heavyweight Cotton', '100% Cotton', 'French Terry'],
    allowedColors: ALL_COLOR_NAMES,
    active: true,
  },
  {
    id: 'tpl-hoodie',
    name: 'Regular Hoodie',
    silhouette: 'hoodie',
    description: 'Tailored fleece hoodie with double-layer hood, drawcords, kangaroo pocket, and ribbed cuffs.',
    priceNpr: 4600,
    allowedFabrics: ['Heavyweight Cotton', 'French Terry', 'Fleece', 'Cotton-Polyester Blend'],
    allowedColors: ALL_COLOR_NAMES,
    active: true,
  },
  {
    id: 'tpl-oversized-hoodie',
    name: 'Oversized Hoodie',
    silhouette: 'oversized-hoodie',
    description: 'Boxy dropped-shoulder heavyweight fleece hoodie with voluminous hood and draped wide sleeves.',
    priceNpr: 4950,
    allowedFabrics: ['Fleece', 'French Terry', 'Heavyweight Cotton'],
    allowedColors: ALL_COLOR_NAMES,
    active: true,
  },
  {
    id: 'tpl-cropped-hoodie',
    name: 'Cropped Hoodie',
    silhouette: 'cropped-hoodie',
    description: 'Short cropped torso length paired with exaggerated wide oversized sleeves.',
    priceNpr: 4300,
    allowedFabrics: ['French Terry', 'Fleece', 'Heavyweight Cotton', 'Cotton-Polyester Blend'],
    allowedColors: ALL_COLOR_NAMES,
    active: true,
  },
  {
    id: 'tpl-sweatshirt',
    name: 'Sweatshirt',
    silhouette: 'sweatshirt',
    description: 'Classic crewneck sweatshirt with ribbed collar, V-stitch detail, and wide waist rib.',
    priceNpr: 3850,
    allowedFabrics: ['French Terry', 'Fleece', 'Heavyweight Cotton', 'Cotton-Polyester Blend'],
    allowedColors: ALL_COLOR_NAMES,
    active: true,
  },
  {
    id: 'tpl-longsleeve',
    name: 'Long Sleeve T-Shirt',
    silhouette: 'longsleeve',
    description: 'Full-length fitted sleeves with ribbed cuffs and medium-to-heavy jersey drape.',
    priceNpr: 2650,
    allowedFabrics: ['100% Cotton', 'Heavyweight Cotton', 'Cotton-Polyester Blend', 'Polyester'],
    allowedColors: ALL_COLOR_NAMES,
    active: true,
  },
  {
    id: 'tpl-polo',
    name: 'Polo Shirt',
    silhouette: 'polo',
    description: 'Structured knit collar, 3-button front placket, and tailored side-vented hem.',
    priceNpr: 2950,
    allowedFabrics: ['Pique Cotton', '100% Cotton', 'Cotton-Polyester Blend'],
    allowedColors: ALL_COLOR_NAMES,
    active: true,
  },
];

export const DEFAULT_TRANSFORMS: Record<'front' | 'back' | 'chest' | 'sleeve', LayerTransform> = {
  front: { x: 0, y: -4, scale: 0.72, rotation: 0, opacity: 0.96 },
  back: { x: 0, y: -6, scale: 0.78, rotation: 0, opacity: 0.96 },
  chest: { x: 16, y: -16, scale: 0.28, rotation: 0, opacity: 0.96 },
  sleeve: { x: 0, y: -4, scale: 0.48, rotation: 0, opacity: 0.95 },
};

export const SILHOUETTE_LABELS: Record<GarmentSilhouette, string> = {
  tshirt: 'Regular T-Shirt (Classic Fit)',
  'oversized-tee': 'Oversized T-Shirt (Wide Drop-Shoulder)',
  hoodie: 'Regular Hoodie (Hood + Kangaroo Pocket)',
  'oversized-hoodie': 'Oversized Hoodie (Boxy Drop-Shoulder Fleece)',
  'cropped-hoodie': 'Cropped Hoodie (Short Body + Wide Sleeves)',
  sweatshirt: 'Sweatshirt (Crewneck + V-Stitch)',
  longsleeve: 'Long Sleeve Shirt (Full Sleeves)',
  polo: 'Polo Shirt (Collar + Button Placket)',
};
