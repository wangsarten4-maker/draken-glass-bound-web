import { BRAND_PROFILES } from './brandConfig';
import { DESIGN_COLLECTIONS } from './designCollections';
import { SiteConfig } from '../types/store';

export const DEFAULT_SITE_CONFIG: SiteConfig = {
  collectiveName: 'Three Doors Collective',
  promoBannerEnabled: false,
  promoBannerText: 'Free delivery inside Kathmandu Valley on orders above NPR 5,000',
  navLabels: {
    about: 'About Us',
    admin: 'Admin',
    designCollection: 'Design Collection',
    culture: 'Culture',
    mythology: 'Mythology',
  },
  about: {
    kicker: 'The Collective · Kathmandu & Lalitpur',
    headline: 'Three Independent Worlds. One Architectural Roof.',
    body: 'Three Doors Collective brings together three original Nepali businesses—each with its own creative direction, material standards, and studio atmosphere—so visitors can step freely between biker streetwear, Korean-inspired beauty and Zen living, and ancient Japanese mythological fashion.',
  },
  footerNote: '© Three Doors Collective · Crafted in Kathmandu & Lalitpur, Nepal',
  contactEmail: 'hello@threedoorscollective.com',
  brands: {
    hellbound: {
      name: BRAND_PROFILES.hellbound.name,
      shortName: BRAND_PROFILES.hellbound.shortName,
      kicker: 'Biker Culture · Streetwear',
      tagline: BRAND_PROFILES.hellbound.tagline,
      buttonLabel: BRAND_PROFILES.hellbound.buttonLabel,
      description: BRAND_PROFILES.hellbound.description,
      detailText: 'Heavyweight Tees · Hoodies · Riding Gear',
      logoUrl: '',
      doorImage: BRAND_PROFILES.hellbound.doorImage,
      heroImage: './src/assets/images/door_hell_bound_1797315289349.jpg',
      heroHeadline: 'Born to Ride. Built to Rebel.',
      heroKicker: 'Biker Culture · Underground Streetwear',
      heroPrimaryCta: 'Explore Clothing Designs',
      heroSecondaryCta: 'WhatsApp Concierge',
      manifestoKicker: 'Rider Manifesto',
      manifestoHeadline: 'Engineered for Open Roads and Concrete Nights',
      manifestoBody:
        'Every Hell Bound garment starts with heavyweight combed cotton, reinforced stitching, and dark metallic graphics built to age with grit. Choose any signature design above and pair it across T-shirts, Hoodies, Cropped Hoodies, Sweatshirts, Long Sleeves, or Polos.',
      manifestoImage: './src/assets/images/hellbound_hero_tee_1797315289101.jpg',
      instagramHandle: BRAND_PROFILES.hellbound.instagramHandle,
      instagramUrl: BRAND_PROFILES.hellbound.instagramUrl,
      facebookUrl: 'https://facebook.com/hellbound.merchandise',
      whatsappNumber: BRAND_PROFILES.hellbound.whatsappNumber,
      email: BRAND_PROFILES.hellbound.email,
      location: BRAND_PROFILES.hellbound.location,
      accentHex: '#b91c1c',
    },
    glasskin: {
      name: BRAND_PROFILES.glasskin.name,
      shortName: BRAND_PROFILES.glasskin.shortName,
      kicker: 'Korean Beauty · Zen Living',
      tagline: BRAND_PROFILES.glasskin.tagline,
      buttonLabel: BRAND_PROFILES.glasskin.buttonLabel,
      description: BRAND_PROFILES.glasskin.description,
      detailText: 'Skincare · Bridal Makeup · Cement Pots & Candles',
      logoUrl: '',
      doorImage: BRAND_PROFILES.glasskin.doorImage,
      heroImage: './src/assets/images/door_glasskin_nepal_1797315289770.jpg',
      heroHeadline: 'A Little Touch of Luxury.',
      heroKicker: 'Korean Beauty · Bridal Artistry · Zen Objects',
      heroPrimaryCta: 'Explore Skincare & Beauty',
      heroSecondaryCta: 'Book Bridal Makeup',
      manifestoKicker: 'Rituals & Objects',
      manifestoHeadline: 'Calm Interiors and Luminous Skin Under One Roof',
      manifestoBody:
        'From hand-cast white cement vessels and clean-burning botanical candles to barrier-first Korean skincare and bridal artistry, every Glasskin piece is chosen to slow down your daily rhythm.',
      manifestoImage: './src/assets/images/glasskin_candle_pot_1797315289591.jpg',
      instagramHandle: BRAND_PROFILES.glasskin.instagramHandle,
      instagramUrl: BRAND_PROFILES.glasskin.instagramUrl,
      facebookUrl: 'https://facebook.com/glasskin.nepal',
      whatsappNumber: BRAND_PROFILES.glasskin.whatsappNumber,
      email: BRAND_PROFILES.glasskin.email,
      location: BRAND_PROFILES.glasskin.location,
      accentHex: '#6b7f6e',
    },
    draken: {
      name: BRAND_PROFILES.draken.name,
      shortName: BRAND_PROFILES.draken.shortName,
      kicker: 'Ancient Japanese Mythology',
      tagline: BRAND_PROFILES.draken.tagline,
      buttonLabel: BRAND_PROFILES.draken.buttonLabel,
      description: BRAND_PROFILES.draken.description,
      detailText: 'Dragons · Tigers · Limited Wearable Art',
      logoUrl: '',
      doorImage: BRAND_PROFILES.draken.doorImage,
      heroImage: './src/assets/images/draken_dragon_hoodie_1797315290729.jpg',
      heroHeadline: 'Wear the Legend. Become the Myth.',
      heroKicker: 'Ancient Folklore · Dragons · Tigers · Temple Craft',
      heroPrimaryCta: 'Browse Design Collections',
      heroSecondaryCta: 'Read the Legends',
      manifestoKicker: 'Folklore & Craftsmanship',
      manifestoHeadline: 'Stories from an Ancient World, Woven into Heavyweight Cotton',
      manifestoBody:
        'Every capsule at Draken Studio begins as ink on parchment—studying classical ukiyo-e linework, temple timber joints, and mythical beasts before letting you apply any legend cleanly onto T-shirts, Hoodies, Cropped Hoodies, Sweatshirts, Long Sleeves, and Polos.',
      manifestoImage: './src/assets/images/door_draken_studio_1797315289844.jpg',
      instagramHandle: BRAND_PROFILES.draken.instagramHandle,
      instagramUrl: BRAND_PROFILES.draken.instagramUrl,
      facebookUrl: 'https://facebook.com/draken.studio',
      whatsappNumber: BRAND_PROFILES.draken.whatsappNumber,
      email: BRAND_PROFILES.draken.email,
      location: BRAND_PROFILES.draken.location,
      accentHex: '#c9a24d',
    },
  },
  homepageSections: [
    { id: 'promo-banner', label: 'Announcement Promo Bar', visible: false, order: 0 },
    { id: 'doors', label: 'Three Doors Portal Landing', visible: true, order: 1 },
    { id: 'hellbound-collection', label: 'Hell Bound Design Collection', visible: true, order: 2 },
    { id: 'hellbound-manifesto', label: 'Hell Bound Rider Manifesto', visible: true, order: 3 },
    { id: 'draken-collection', label: 'Draken Design Collection', visible: true, order: 4 },
    { id: 'draken-chronicles', label: 'Draken Mythology Chronicles', visible: true, order: 5 },
    { id: 'lookbook', label: 'Lookbook & Editorial Gallery', visible: true, order: 6 },
  ],
  featuredCollectionIds: DESIGN_COLLECTIONS.slice(0, 6).map((c) => c.id),
  seo: {
    siteTitle: 'Three Doors Collective — Hell Bound, Glasskin Nepal & Draken Studio',
    metaDescription:
      'Step through three distinct worlds: Hell Bound biker streetwear, Glasskin Nepal luxury beauty & Zen living, and Draken Studio Japanese mythological fashion.',
    keywords: 'Hell Bound Merchandise, Draken Studio, Glasskin Nepal, Kathmandu streetwear, biker hoodies, Japanese mythology apparel',
    ogImageUrl: './src/assets/images/door_hell_bound_1797315289349.jpg',
    hellboundTitle: 'Hell Bound Merchandise — Biker Culture & Streetwear Nepal',
    hellboundDescription:
      'Heavyweight biker tees, hoodies, cropped hoodies, and streetwear crafted for open roads and concrete nights.',
    drakenTitle: 'Draken Studio — Ancient Japanese Mythology Streetwear',
    drakenDescription:
      'Wearable Japanese legends featuring dragon, tiger, samurai, and yakuza art across heavyweight garments.',
    glasskinTitle: 'Glasskin Nepal — Korean Beauty, Bridal Makeup & Zen Living',
    glasskinDescription:
      'Curated skincare, professional bridal makeup artistry, scented candles, and cement vessels in Kathmandu.',
  },
  delivery: {
    valleyChargeNpr: 100,
    outsideChargeNpr: 200,
    freeAboveNpr: 5000,
    valleyEstimate: 'Same day or 1–2 business days (Kathmandu Valley)',
    outsideEstimate: '3–5 business days via courier across Nepal',
    locations: 'Kathmandu, Lalitpur, Bhaktapur & 77 Districts nationwide',
    codAvailable: true,
    onlinePayments: ['eSewa', 'Khalti', 'Bank Transfer'],
    returnsPolicy:
      '7-day size exchange or store credit on unworn garments with original tags attached. Custom-printed pieces can be exchanged for manufacturing defects.',
  },
  sizeCharts: {},
};

export function mergeSiteConfig(partial: Partial<SiteConfig> | null | undefined): SiteConfig {
  if (!partial) return DEFAULT_SITE_CONFIG;
  return {
    ...DEFAULT_SITE_CONFIG,
    ...partial,
    navLabels: {
      ...DEFAULT_SITE_CONFIG.navLabels,
      ...(partial.navLabels ?? {}),
    },
    about: {
      ...DEFAULT_SITE_CONFIG.about,
      ...(partial.about ?? {}),
    },
    brands: {
      hellbound: {
        ...DEFAULT_SITE_CONFIG.brands.hellbound,
        ...(partial.brands?.hellbound ?? {}),
      },
      glasskin: {
        ...DEFAULT_SITE_CONFIG.brands.glasskin,
        ...(partial.brands?.glasskin ?? {}),
      },
      draken: {
        ...DEFAULT_SITE_CONFIG.brands.draken,
        ...(partial.brands?.draken ?? {}),
      },
    },
    homepageSections:
      Array.isArray(partial.homepageSections) && partial.homepageSections.length > 0
        ? partial.homepageSections
        : DEFAULT_SITE_CONFIG.homepageSections,
    featuredCollectionIds:
      Array.isArray(partial.featuredCollectionIds) && partial.featuredCollectionIds.length > 0
        ? partial.featuredCollectionIds
        : DEFAULT_SITE_CONFIG.featuredCollectionIds,
    seo: {
      ...DEFAULT_SITE_CONFIG.seo,
      ...(partial.seo ?? {}),
    },
    delivery: {
      ...DEFAULT_SITE_CONFIG.delivery,
      ...(partial.delivery ?? {}),
      onlinePayments:
        Array.isArray(partial.delivery?.onlinePayments) && partial.delivery.onlinePayments.length > 0
          ? partial.delivery.onlinePayments
          : DEFAULT_SITE_CONFIG.delivery.onlinePayments,
    },
    sizeCharts:
      partial.sizeCharts && typeof partial.sizeCharts === 'object'
        ? partial.sizeCharts
        : DEFAULT_SITE_CONFIG.sizeCharts,
  };
}
