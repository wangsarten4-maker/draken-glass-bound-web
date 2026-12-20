import {
  ClothingDesignCollection,
  DESIGN_COLLECTIONS,
  DesignCategory,
} from '../data/designCollections';
import { DesignCollectionRecord, GarmentSilhouette } from '../types/store';

export interface DesignArtworks {
  frontUrl: string;
  backUrl: string;
  sleeveUrl: string;
  chestUrl?: string;
}

export interface UnifiedDesignCollection {
  id: string;
  primaryBrand: 'hellbound' | 'draken';
  name: string;
  shortLabel: string;
  japaneseTitle: string;
  category: string;
  tagline: string;
  description: string;
  editionNote: string;
  accentHex: string;
  recommendedSilhouette: DesignCollectionRecord['recommendedSilhouette'];
  defaultColorName: string;
  coverImageUrl: string;
  frontArtworkUrl: string;
  backArtworkUrl: string;
  sleeveArtworkUrl: string;
  order: number;
  visible: boolean;
  featured: boolean;
  defaultBackgroundId: string;
  isCustom: boolean;
  compareAtPriceNpr: number;
  fabricDetails: string;
  fitNotes: string;
  printingDetails: string;
  careInstructions: string;
  shippingInfo: string;
  returnsInfo: string;
  galleryPhotos: string[];
  availableSizes: string[];
  availableColors: string[];
  availableTypes: GarmentSilhouette[];
  getArtworks: (isLightGarment: boolean) => DesignArtworks;
}

export const DEFAULT_APPAREL_SIZES = ['L', 'XL', 'XXL'];
const ALLOWED_SIZE_SET = new Set(DEFAULT_APPAREL_SIZES);

export function normalizeApparelSizes(sizes?: string[]): string[] {
  if (!Array.isArray(sizes) || sizes.length === 0) return [...DEFAULT_APPAREL_SIZES];
  const filtered = DEFAULT_APPAREL_SIZES.filter((sz) =>
    sizes.some((raw) => raw.trim().toUpperCase() === sz && ALLOWED_SIZE_SET.has(sz))
  );
  return filtered.length > 0 ? filtered : [...DEFAULT_APPAREL_SIZES];
}
export const DEFAULT_CORE_SILHOUETTES: GarmentSilhouette[] = [
  'tshirt',
  'oversized-tee',
  'hoodie',
  'oversized-hoodie',
  'cropped-hoodie',
  'sweatshirt',
  'longsleeve',
  'polo',
];

export const BRAND_DEFAULT_DETAILS: Record<
  'hellbound' | 'draken',
  {
    fabricDetails: string;
    fitNotes: string;
    printingDetails: string;
    careInstructions: string;
    shippingInfo: string;
    returnsInfo: string;
    lifestylePhoto: string;
  }
> = {
  hellbound: {
    fabricDetails:
      'Cut from heavyweight 100% combed ring-spun cotton (240–320 GSM tees, 450–500 GSM brushed fleece hoodies & sweatshirts). Pre-shrunk with double-needle shoulder taping and reinforced flatlock ribbed cuffs built to resist distortion.',
    fitNotes:
      'Regular cuts sit true to size with clean straight shoulders. Oversized cuts feature a wide boxy chest and subtle drop-shoulder drape—take your usual size for the relaxed garage silhouette, or size down one for a closer fit. Cropped hoodies finish cleanly at the high waist.',
    printingDetails:
      'Multi-pass high-density plastisol & discharge screen printing cured at 165°C for matte velvet texture, sharp micro-linework, and crack-resistant longevity through repeated riding and cold washes.',
    careInstructions:
      'Wash inside out in cold water (30°C max) with mild liquid detergent. Do not bleach or tumble dry. Line dry in shade to preserve deep obsidian dye and printed edges. Warm iron on reverse only; never iron directly over graphics.',
    shippingInfo:
      'Dispatched from our Jhamsikhel, Lalitpur studio within 24 hours. Same day / 1–2 business days inside Kathmandu Valley and 3–5 business days across all 77 districts of Nepal.',
    returnsInfo:
      '7-day hassle-free size exchange on unworn garments with original tags attached. Any manufacturing or print defect is replaced free of charge.',
    lifestylePhoto: './src/assets/images/hb_lifestyle_streetwear_1797748015214.jpg',
  },
  draken: {
    fabricDetails:
      'Crafted from bespoke Japanese-inspired heavyweight combed cotton and loopback French terry (240–320 GSM tees, 420–500 GSM hoodies & crewnecks). Enzyme-washed for a dense, quiet matte hand-feel and architectural drape.',
    fitNotes:
      'Oversized silhouettes offer an editorial boxy torso and relaxed dropped shoulders inspired by Tokyo street tailoring. Regular cuts maintain a clean structured profile; cropped hoodies balance wide sleeves with a tapered ribbed hem.',
    printingDetails:
      'Fine-mesh silkscreen ink paired with antique metallic gold pigments and optional tonal satin embroidery accents, engineered to age gracefully without peeling or losing definition.',
    careInstructions:
      'Turn garment inside out before washing cold on a gentle cycle. Avoid fabric softeners and chlorine bleach. Hang dry away from direct afternoon sun. Steam lightly or iron on the reverse side only.',
    shippingInfo:
      'Packed in archival matte sleeves and dispatched from our Patan Courtyard Studio. Delivered in 1–2 business days within Kathmandu Valley and 3–5 business days nationwide.',
    returnsInfo:
      '7-day size exchange or store credit on unworn pieces in original archival packaging. Contact our WhatsApp concierge for instant sizing assistance before ordering.',
    lifestylePhoto: './src/assets/images/dr_lifestyle_streetwear_1797748016986.jpg',
  },
};

export const DETAIL_MACRO_PHOTOS = {
  fabric: './src/assets/images/fabric_heavy_fleece_macro_1797748014900.jpg',
  print: './src/assets/images/print_detail_screenprint_macro_1797748015056.jpg',
};

const BUILTIN_BY_ID = new Map<string, ClothingDesignCollection>(
  DESIGN_COLLECTIONS.map((d) => [d.id, d])
);

export function toCollectionRecord(
  design: ClothingDesignCollection,
  index: number
): Omit<DesignCollectionRecord, 'createdAt' | 'updatedAt'> {
  const defaults = BRAND_DEFAULT_DETAILS[design.primaryBrand];
  return {
    id: design.id,
    primaryBrand: design.primaryBrand,
    name: design.name,
    shortLabel: design.shortLabel,
    japaneseTitle: design.japaneseTitle,
    category: design.category,
    tagline: design.tagline,
    description: design.description,
    editionNote: design.editionNote,
    accentHex: design.cardAccentHex,
    recommendedSilhouette: design.recommendedSilhouette,
    defaultColorName: design.defaultColorName,
    coverImageUrl: '',
    frontArtworkUrl: '',
    backArtworkUrl: '',
    sleeveArtworkUrl: '',
    order: index,
    visible: true,
    featured: index < 6,
    compareAtPriceNpr: 0,
    fabricDetails: defaults.fabricDetails,
    fitNotes: defaults.fitNotes,
    printingDetails: defaults.printingDetails,
    careInstructions: defaults.careInstructions,
    shippingInfo: defaults.shippingInfo,
    returnsInfo: defaults.returnsInfo,
    galleryPhotos: [],
    availableSizes: [...DEFAULT_APPAREL_SIZES],
    availableColors: [],
    availableTypes: [...DEFAULT_CORE_SILHOUETTES],
  };
}

export function buildUnifiedCollections(
  cloudCollections: DesignCollectionRecord[],
  includeHidden = false
): UnifiedDesignCollection[] {
  const merged = new Map<string, UnifiedDesignCollection>();

  // Seed with built-in collections first
  DESIGN_COLLECTIONS.forEach((builtin, idx) => {
    const defaults = BRAND_DEFAULT_DETAILS[builtin.primaryBrand];
    merged.set(builtin.id, {
      id: builtin.id,
      primaryBrand: builtin.primaryBrand,
      name: builtin.name,
      shortLabel: builtin.shortLabel,
      japaneseTitle: builtin.japaneseTitle,
      category: builtin.category as DesignCategory,
      tagline: builtin.tagline,
      description: builtin.description,
      editionNote: builtin.editionNote,
      accentHex: builtin.cardAccentHex,
      recommendedSilhouette: builtin.recommendedSilhouette,
      defaultColorName: builtin.defaultColorName,
      coverImageUrl: '',
      frontArtworkUrl: '',
      backArtworkUrl: '',
      sleeveArtworkUrl: '',
      order: idx,
      visible: true,
      featured: idx < 6,
      defaultBackgroundId: builtin.defaultBackgroundId,
      isCustom: false,
      compareAtPriceNpr: 0,
      fabricDetails: defaults.fabricDetails,
      fitNotes: defaults.fitNotes,
      printingDetails: defaults.printingDetails,
      careInstructions: defaults.careInstructions,
      shippingInfo: defaults.shippingInfo,
      returnsInfo: defaults.returnsInfo,
      galleryPhotos: [],
      availableSizes: [...DEFAULT_APPAREL_SIZES],
      availableColors: [],
      availableTypes: [...DEFAULT_CORE_SILHOUETTES],
      getArtworks: (isLightGarment) => builtin.getArtworks(isLightGarment),
    });
  });

  // Override / append cloud records
  cloudCollections.forEach((rec) => {
    const builtin = BUILTIN_BY_ID.get(rec.id);
    const defaults = BRAND_DEFAULT_DETAILS[rec.primaryBrand];
    const hasCustomFront = Boolean(rec.frontArtworkUrl?.trim());
    const hasCustomBack = Boolean(rec.backArtworkUrl?.trim());
    const hasCustomSleeve = Boolean(rec.sleeveArtworkUrl?.trim());

    merged.set(rec.id, {
      ...rec,
      defaultBackgroundId:
        rec.primaryBrand === 'hellbound' ? 'hb-underground-garage' : 'dr-japanese-street',
      isCustom: !builtin,
      compareAtPriceNpr: typeof rec.compareAtPriceNpr === 'number' ? rec.compareAtPriceNpr : 0,
      fabricDetails: rec.fabricDetails?.trim() || defaults.fabricDetails,
      fitNotes: rec.fitNotes?.trim() || defaults.fitNotes,
      printingDetails: rec.printingDetails?.trim() || defaults.printingDetails,
      careInstructions: rec.careInstructions?.trim() || defaults.careInstructions,
      shippingInfo: rec.shippingInfo?.trim() || defaults.shippingInfo,
      returnsInfo: rec.returnsInfo?.trim() || defaults.returnsInfo,
      galleryPhotos: Array.isArray(rec.galleryPhotos) ? rec.galleryPhotos.filter(Boolean) : [],
      availableSizes: normalizeApparelSizes(rec.availableSizes),
      availableColors: Array.isArray(rec.availableColors) ? rec.availableColors.filter(Boolean) : [],
      availableTypes:
        Array.isArray(rec.availableTypes) && rec.availableTypes.length > 0
          ? rec.availableTypes
          : [...DEFAULT_CORE_SILHOUETTES],
      getArtworks: (isLightGarment: boolean): DesignArtworks => {
        if (builtin) {
          const base = builtin.getArtworks(isLightGarment);
          return {
            frontUrl: hasCustomFront ? rec.frontArtworkUrl : base.frontUrl,
            backUrl: hasCustomBack ? rec.backArtworkUrl : base.backUrl,
            sleeveUrl: hasCustomSleeve ? rec.sleeveArtworkUrl : base.sleeveUrl,
          };
        }
        const fallback = rec.frontArtworkUrl || rec.coverImageUrl || '';
        return {
          frontUrl: fallback,
          backUrl: rec.backArtworkUrl || fallback,
          sleeveUrl: rec.sleeveArtworkUrl || fallback,
        };
      },
    });
  });

  return Array.from(merged.values())
    .filter((c) => includeHidden || c.visible)
    .sort((a, b) => a.order - b.order);
}

export function getOrderedUnifiedDesigns(
  designs: UnifiedDesignCollection[],
  brand: 'hellbound' | 'draken'
): UnifiedDesignCollection[] {
  const mine = designs.filter((d) => d.primaryBrand === brand);
  const others = designs.filter((d) => d.primaryBrand !== brand);
  return [...mine, ...others];
}

export function makeInventoryKey(productId: string, color: string, size: string): string {
  const slug = (s: string) =>
    s
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'std';
  return `${slug(productId)}__${slug(color)}__${slug(size)}`.slice(0, 128);
}
