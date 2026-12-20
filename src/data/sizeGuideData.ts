export type SizeUnit = 'cm' | 'in';

export type ApparelGuideId =
  | 'tshirt'
  | 'oversized-tee'
  | 'hoodie'
  | 'oversized-hoodie'
  | 'cropped-hoodie'
  | 'sweatshirt'
  | 'longsleeve'
  | 'polo'
  | 'outerwear';

export interface SizeMeasurementRow {
  size: 'L' | 'XL' | 'XXL';
  chestCm: number;
  lengthCm: number;
  shoulderCm: number;
  sleeveCm: number;
  hemCm: number;
}

export interface ApparelSizeChart {
  id: ApparelGuideId;
  label: string;
  shortLabel: string;
  fitProfile: string;
  fabricNote: string;
  rows: SizeMeasurementRow[];
}

export const APPAREL_SIZE_CHARTS: ApparelSizeChart[] = [
  {
    id: 'tshirt',
    label: 'Classic T-Shirt',
    shortLabel: 'T-Shirt',
    fitProfile: 'Tailored regular streetwear cut with structured crew collar and clean straight hem.',
    fabricNote: '200–240 GSM combed ring-spun cotton · Pre-shrunk (< 2% tolerance)',
    rows: [
      { size: 'L', chestCm: 57, lengthCm: 74.5, shoulderCm: 50, sleeveCm: 23, hemCm: 57 },
      { size: 'XL', chestCm: 60.5, lengthCm: 77, shoulderCm: 52.5, sleeveCm: 24, hemCm: 60.5 },
      { size: 'XXL', chestCm: 64, lengthCm: 79.5, shoulderCm: 55, sleeveCm: 25, hemCm: 64 },
    ],
  },
  {
    id: 'oversized-tee',
    label: 'Oversized T-Shirt',
    shortLabel: 'Oversized Tee',
    fitProfile: 'Wide boxy drop-shoulder drape designed for relaxed layering and heavyweight fall.',
    fabricNote: '300–320 GSM heavyweight cotton · Enzyme stone-washed',
    rows: [
      { size: 'L', chestCm: 63, lengthCm: 77, shoulderCm: 59.5, sleeveCm: 25.5, hemCm: 63 },
      { size: 'XL', chestCm: 66.5, lengthCm: 79.5, shoulderCm: 62, sleeveCm: 26.5, hemCm: 66.5 },
      { size: 'XXL', chestCm: 70, lengthCm: 82, shoulderCm: 64.5, sleeveCm: 27.5, hemCm: 70 },
    ],
  },
  {
    id: 'hoodie',
    label: 'Regular Hoodie',
    shortLabel: 'Hoodie',
    fitProfile: 'Relaxed editorial silhouette with double-lined hood, natural shoulders, and ribbed cuffs.',
    fabricNote: '450–480 GSM brushed fleece or loopback French terry',
    rows: [
      { size: 'L', chestCm: 64.5, lengthCm: 73.5, shoulderCm: 60.5, sleeveCm: 65, hemCm: 57 },
      { size: 'XL', chestCm: 68, lengthCm: 76, shoulderCm: 63, sleeveCm: 67, hemCm: 60 },
      { size: 'XXL', chestCm: 71.5, lengthCm: 78.5, shoulderCm: 65.5, sleeveCm: 68.5, hemCm: 63 },
    ],
  },
  {
    id: 'oversized-hoodie',
    label: 'Oversized Hoodie',
    shortLabel: 'Oversized Hoodie',
    fitProfile: 'Wide boxy drop-shoulder silhouette with heavy fleece drape and voluminous double hood.',
    fabricNote: '500 GSM heavyweight brushed cotton fleece',
    rows: [
      { size: 'L', chestCm: 70, lengthCm: 74.5, shoulderCm: 65.5, sleeveCm: 64, hemCm: 60 },
      { size: 'XL', chestCm: 73.5, lengthCm: 77, shoulderCm: 68, sleeveCm: 66, hemCm: 63 },
      { size: 'XXL', chestCm: 77, lengthCm: 79.5, shoulderCm: 70.5, sleeveCm: 67.5, hemCm: 66 },
    ],
  },
  {
    id: 'cropped-hoodie',
    label: 'Cropped Hoodie',
    shortLabel: 'Cropped Hoodie',
    fitProfile: 'Intentional cropped waist length balanced with wide oversized sleeves and structured hood.',
    fabricNote: '420–460 GSM heavyweight fleece · High-recovery rib waist',
    rows: [
      { size: 'L', chestCm: 64, lengthCm: 56.5, shoulderCm: 61.5, sleeveCm: 64.5, hemCm: 53 },
      { size: 'XL', chestCm: 67, lengthCm: 59, shoulderCm: 64, sleeveCm: 66, hemCm: 56 },
      { size: 'XXL', chestCm: 70, lengthCm: 61.5, shoulderCm: 66.5, sleeveCm: 67.5, hemCm: 59 },
    ],
  },
  {
    id: 'sweatshirt',
    label: 'Crewneck Sweatshirt',
    shortLabel: 'Sweatshirt',
    fitProfile: 'Vintage athletic boxy torso with reinforced ribbed V-collar, cuffs, and waist band.',
    fabricNote: '420 GSM Japanese loopback terry · Garment-dyed finish',
    rows: [
      { size: 'L', chestCm: 63.5, lengthCm: 72.5, shoulderCm: 58.5, sleeveCm: 64, hemCm: 56 },
      { size: 'XL', chestCm: 67, lengthCm: 75, shoulderCm: 61, sleeveCm: 66, hemCm: 59 },
      { size: 'XXL', chestCm: 70.5, lengthCm: 77.5, shoulderCm: 63.5, sleeveCm: 67.5, hemCm: 62 },
    ],
  },
  {
    id: 'longsleeve',
    label: 'Long Sleeve T-Shirt',
    shortLabel: 'Long Sleeve',
    fitProfile: 'Slightly relaxed straight silhouette with articulated full sleeves and snug ribbed cuffs.',
    fabricNote: '240–280 GSM combed cotton jersey · Double-needle cuffs',
    rows: [
      { size: 'L', chestCm: 58, lengthCm: 75, shoulderCm: 51.5, sleeveCm: 66, hemCm: 58 },
      { size: 'XL', chestCm: 61.5, lengthCm: 77.5, shoulderCm: 54, sleeveCm: 67.5, hemCm: 61.5 },
      { size: 'XXL', chestCm: 65, lengthCm: 80, shoulderCm: 56.5, sleeveCm: 69, hemCm: 65 },
    ],
  },
  {
    id: 'polo',
    label: 'Polo Shirt',
    shortLabel: 'Polo Shirt',
    fitProfile: 'Structured knit collar with 3-button placket, tailored chest, and side-vented hem.',
    fabricNote: '235 GSM honeycomb pique cotton · Zero-curl collar',
    rows: [
      { size: 'L', chestCm: 56, lengthCm: 74.5, shoulderCm: 49.5, sleeveCm: 23.5, hemCm: 56 },
      { size: 'XL', chestCm: 59.5, lengthCm: 77, shoulderCm: 52, sleeveCm: 24.5, hemCm: 59.5 },
      { size: 'XXL', chestCm: 63, lengthCm: 79.5, shoulderCm: 54.5, sleeveCm: 25.5, hemCm: 63 },
    ],
  },
  {
    id: 'outerwear',
    label: 'Riding Shell & Noragi Jacket',
    shortLabel: 'Outerwear',
    fitProfile: 'Engineered to layer comfortably over a heavyweight tee or hoodie without restricting movement.',
    fabricNote: 'Weatherproof technical shell or heavyweight slub weave',
    rows: [
      { size: 'L', chestCm: 64, lengthCm: 75.5, shoulderCm: 54.5, sleeveCm: 67, hemCm: 63 },
      { size: 'XL', chestCm: 67.5, lengthCm: 78, shoulderCm: 57, sleeveCm: 68.5, hemCm: 66.5 },
      { size: 'XXL', chestCm: 71, lengthCm: 80.5, shoulderCm: 59.5, sleeveCm: 70, hemCm: 70 },
    ],
  },
];

export const HOW_TO_MEASURE_TIPS = [
  {
    label: 'Chest Width',
    detail: 'Lay the garment flat and measure straight across 2.5 cm (1") below the underarm seams.',
  },
  {
    label: 'Body Length',
    detail: 'Measure vertically from the highest shoulder seam beside the collar straight down to the bottom hem.',
  },
  {
    label: 'Shoulder Width',
    detail: 'Measure horizontally across the upper back from left shoulder seam edge to right shoulder seam edge.',
  },
  {
    label: 'Sleeve Length',
    detail: 'Measure from the top outer shoulder seam along the sleeve outer edge down to the cuff opening.',
  },
];

export function formatMeasurement(cm: number, unit: SizeUnit): string {
  if (unit === 'cm') {
    return Number.isInteger(cm) ? `${cm} cm` : `${cm.toFixed(1)} cm`;
  }
  const inches = cm / 2.54;
  return `${inches.toFixed(1)}"`;
}

export function inferApparelGuideId(category: string, name: string): ApparelGuideId {
  const combined = `${category} ${name}`.toLowerCase();
  if (combined.includes('cropped')) return 'cropped-hoodie';
  if (combined.includes('oversized-hoodie') || (combined.includes('oversized') && combined.includes('hoodie'))) {
    return 'oversized-hoodie';
  }
  if (combined.includes('hoodie')) return 'hoodie';
  if (combined.includes('sweatshirt') || combined.includes('crewneck')) return 'sweatshirt';
  if (combined.includes('long sleeve') || combined.includes('longsleeve')) return 'longsleeve';
  if (combined.includes('polo')) return 'polo';
  if (
    combined.includes('shell') ||
    combined.includes('jacket') ||
    combined.includes('noragi') ||
    combined.includes('cloak') ||
    combined.includes('adventure apparel') ||
    combined.includes('artistic clothing')
  ) {
    return 'outerwear';
  }
  if (combined.includes('oversized')) return 'oversized-tee';
  return 'tshirt';
}
