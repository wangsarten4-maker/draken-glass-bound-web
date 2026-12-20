import { BrandId, CartItem } from '../types/store';

export interface BrandProfile {
  id: BrandId;
  name: string;
  shortName: string;
  tagline: string;
  buttonLabel: string;
  description: string;
  doorImage: string;
  instagramHandle: string;
  instagramUrl: string;
  whatsappNumber: string;
  email: string;
  location: string;
  categories: string[];
}

export const BRAND_PROFILES: Record<BrandId, BrandProfile> = {
  hellbound: {
    id: 'hellbound',
    name: 'HELL BOUND MERCHANDISE',
    shortName: 'HELL BOUND',
    tagline: 'Born to Ride. Built to Rebel.',
    buttonLabel: 'ENTER HELL BOUND',
    description:
      'Hell Bound Merchandise is made for those who live beyond the ordinary. Inspired by biker culture, long rides, open roads, adventure and streetwear. For those who were born to explore and never meant to follow.',
    doorImage: './src/assets/images/hellbound_clubhouse_hero_1797775517092.jpg',
    instagramHandle: '@hellbound.merchandise',
    instagramUrl: 'https://instagram.com/hellbound.merchandise',
    whatsappNumber: '9779801001101',
    email: 'riders@hellboundmerch.com',
    location: 'Jhamsikhel Garage Loft, Lalitpur, Nepal',
    categories: [
      'All',
      'Oversized T-Shirts',
      'Graphic T-Shirts',
      'Hoodies',
      'Biker Merchandise',
      'Adventure Apparel',
      'Accessories',
    ],
  },
  glasskin: {
    id: 'glasskin',
    name: 'GLASSKIN NEPAL',
    shortName: 'GLASSKIN',
    tagline: 'A Little Touch of Luxury.',
    buttonLabel: 'ENTER GLASSKIN',
    description:
      'Glasskin Nepal brings together beauty, self-care and peaceful living. Discover premium cosmetics, professional makeup services and carefully selected lifestyle pieces that add a little luxury to everyday life.',
    doorImage: './src/assets/images/glasskin_zen_boutique_hero_1797775517952.jpg',
    instagramHandle: '@glasskin.nepal',
    instagramUrl: 'https://instagram.com/glasskin.nepal',
    whatsappNumber: '9779801002202',
    email: 'concierge@glasskinnepal.com',
    location: 'Durbar Marg Atelier, Kathmandu, Nepal',
    categories: [
      'All',
      'Skincare',
      'Makeup Products',
      'Beauty Essentials',
      'Scented Candles',
      'Cement Decorative Pots',
      'Candle Pots',
      'Lifestyle Gifts',
    ],
  },
  draken: {
    id: 'draken',
    name: 'DRAKEN STUDIO',
    shortName: 'DRAKEN',
    tagline: 'Wear the Legend. Become the Myth.',
    buttonLabel: 'ENTER DRAKEN',
    description:
      'Draken Studio is a clothing brand inspired by ancient Japanese aesthetics, forgotten legends, flying dragons, tigers and mythical creatures. Every design represents a story from an ancient world, transformed into wearable art.',
    doorImage: './src/assets/images/draken_sakura_temple_hero_1797775517379.jpg',
    instagramHandle: '@draken.studio',
    instagramUrl: 'https://instagram.com/draken.studio',
    whatsappNumber: '9779801003303',
    email: 'atelier@drakenstudio.com',
    location: 'Patan Courtyard Studio, Lalitpur, Nepal',
    categories: [
      'All',
      'Dragon Graphic T-Shirts',
      'Mythology Streetwear',
      'Oversized T-Shirts',
      'Artistic Clothing',
      'Limited Edition',
      'Graphic Hoodies',
    ],
  },
};

export function formatNpr(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return `NPR ${safe.toLocaleString('en-NP')}`;
}

export function getEffectivePrice(priceNpr: number, discountedPriceNpr: number): number {
  if (discountedPriceNpr > 0 && discountedPriceNpr < priceNpr) {
    return discountedPriceNpr;
  }
  return priceNpr;
}

export function buildSingleProductWhatsAppUrl(params: {
  brand: BrandId;
  productName: string;
  size: string;
  color: string;
  priceNpr: number;
  quantity?: number;
}): string {
  const profile = BRAND_PROFILES[params.brand];
  const qty = params.quantity ?? 1;
  const message = [
    `Hello ${profile.name},`,
    `I would like to order:`,
    `- Item: ${params.productName}`,
    `- Size / Option: ${params.size}`,
    `- Color / Finish: ${params.color}`,
    `- Quantity: ${qty}`,
    `- Total: ${formatNpr(params.priceNpr * qty)}`,
    `Please confirm availability and delivery in Nepal.`,
  ].join('\n');

  return `https://wa.me/${profile.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function buildCartWhatsAppUrl(
  items: CartItem[],
  customer: { name: string; phone: string; address: string },
  primaryBrand?: BrandId
): string {
  const targetBrand = primaryBrand ?? items[0]?.brand ?? 'hellbound';
  const profile = BRAND_PROFILES[targetBrand];
  const subtotal = items.reduce((sum, item) => sum + item.priceNpr * item.quantity, 0);

  const lines = items.map(
    (item, index) =>
      `${index + 1}. [${BRAND_PROFILES[item.brand].shortName}] ${item.name} (${item.size} / ${item.color}) x${item.quantity} — ${formatNpr(item.priceNpr * item.quantity)}`
  );

  const message = [
    `New Order — Three Doors Collective`,
    ...lines,
    `Subtotal: ${formatNpr(subtotal)}`,
    customer.name ? `Name: ${customer.name}` : '',
    customer.phone ? `Phone: ${customer.phone}` : '',
    customer.address ? `Delivery Address: ${customer.address}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  return `https://wa.me/${profile.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function buildBookingWhatsAppUrl(params: {
  serviceName: string;
  priceNpr: number;
  customerName: string;
  phone: string;
  eventDate: string;
  notes: string;
}): string {
  const profile = BRAND_PROFILES.glasskin;
  const message = [
    `Hello GLASSKIN NEPAL,`,
    `I would like to book a Makeup Service:`,
    `- Service: ${params.serviceName} (${formatNpr(params.priceNpr)})`,
    `- Name: ${params.customerName}`,
    `- Phone: ${params.phone}`,
    `- Event Date: ${params.eventDate}`,
    params.notes ? `- Notes: ${params.notes}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  return `https://wa.me/${profile.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
