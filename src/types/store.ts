export type BrandId = 'hellbound' | 'glasskin' | 'draken';

export type ActivePage =
  | 'landing'
  | 'hellbound'
  | 'glasskin'
  | 'draken'
  | 'about'
  | 'community'
  | 'admin'
  | 'product'
  | 'design';

export type GarmentSilhouette =
  | 'tshirt'
  | 'oversized-tee'
  | 'hoodie'
  | 'oversized-hoodie'
  | 'cropped-hoodie'
  | 'sweatshirt'
  | 'longsleeve'
  | 'polo';

export type MockupViewMode = 'front' | 'back' | 'side';

export type ArtworkZone = 'front' | 'back' | 'chest' | 'sleeve';

export interface LayerTransform {
  x: number; // percentage offset -50..50
  y: number; // percentage offset -50..50
  scale: number; // 0.15..2.5
  rotation: number; // -180..180 deg
  opacity: number; // 0.1..1
}

export interface MockupTemplate {
  id: string;
  name: string;
  silhouette: GarmentSilhouette;
  description: string;
  priceNpr: number;
  allowedFabrics: string[];
  allowedColors: string[];
  active: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type PresentationMode = 'model-worn' | 'isolated';

export type CameraAngleId =
  | 'editorial'
  | 'three-quarter-left'
  | 'three-quarter-right'
  | 'low-angle'
  | 'detail-crop';

export type ExportAspectRatio = 'square' | 'portrait' | 'landscape';

export interface StudioSceneConfig {
  presentationMode: PresentationMode;
  cameraAngle: CameraAngleId;
  backgroundId: string;
  customBackgroundUrl: string;
  lightingPreset: string;
  bgBlur: number; // 0..24 px
  bgBrightness: number; // 25..130 %
  exportAspect: ExportAspectRatio;
}

export interface MockupProject {
  id: string;
  brand: 'hellbound' | 'draken';
  title: string;
  templateId: string;
  templateName: string;
  colorName: string;
  colorHex: string;
  fabric: string;
  priceNpr: number;
  frontArtworkUrl: string;
  backArtworkUrl: string;
  chestLogoUrl: string;
  sleeveArtworkUrl: string;
  frontTransform: LayerTransform;
  backTransform: LayerTransform;
  chestTransform: LayerTransform;
  sleeveTransform: LayerTransform;
  studioScene?: StudioSceneConfig;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Product {
  id: string;
  brand: BrandId;
  name: string;
  description: string;
  category: string;
  priceNpr: number;
  discountedPriceNpr: number;
  images: string[];
  sizes: string[];
  colors: string[];
  available: boolean;
  featured: boolean;
  story: string;
  svgVariant: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MakeupService {
  id: string;
  brand: 'glasskin';
  name: string;
  category: string;
  description: string;
  priceNpr: number;
  discountedPriceNpr: number;
  duration: string;
  includes: string[];
  images: string[];
  available: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface PortfolioItem {
  id: string;
  brand: 'glasskin';
  title: string;
  category: string;
  caption: string;
  beforeImage: string;
  afterImage: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface BookingEnquiry {
  id: string;
  brand: 'glasskin';
  serviceId: string;
  serviceName: string;
  customerName: string;
  phone: string;
  eventDate: string;
  notes: string;
  status: BookingStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CartItem {
  key: string;
  productId: string;
  brand: BrandId;
  name: string;
  image: string;
  svgVariant: string;
  priceNpr: number;
  size: string;
  color: string;
  quantity: number;
}

export interface BrandCmsSettings {
  name: string;
  shortName: string;
  kicker: string;
  tagline: string;
  buttonLabel: string;
  description: string;
  detailText: string;
  logoUrl: string;
  doorImage: string;
  heroImage: string;
  heroHeadline: string;
  heroKicker: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  manifestoKicker: string;
  manifestoHeadline: string;
  manifestoBody: string;
  manifestoImage: string;
  instagramHandle: string;
  instagramUrl: string;
  facebookUrl: string;
  whatsappNumber: string;
  email: string;
  location: string;
  accentHex: string;
}

export interface HomepageSectionConfig {
  id: 'doors' | 'hellbound-collection' | 'hellbound-manifesto' | 'draken-collection' | 'draken-chronicles' | 'lookbook' | 'promo-banner';
  label: string;
  visible: boolean;
  order: number;
  backgroundHex?: string;
  borderHex?: string;
}

export interface AnnouncementConfig {
  enabled: boolean;
  text: string;
  linkUrl: string;
  linkLabel: string;
  bgHex: string;
  textHex: string;
}

export interface DecorationConfig {
  heroBadgeText: string;
  dividerSymbol: string;
  decorativeWords: string;
  showSakura: boolean;
  borderStyle: 'subtle' | 'gold' | 'none';
  footerTagline: string;
}

export interface BiographyConfig {
  title: string;
  founderName: string;
  founderRole: string;
  foundedYear: string;
  story: string;
  mission: string;
  vision: string;
  portraitUrl: string;
}

export interface ContactConfig {
  phone: string;
  whatsappNumber: string;
  email: string;
  address: string;
  businessHours: string;
  mapNote: string;
}

export interface SocialConfig {
  instagram: string;
  facebook: string;
  tiktok: string;
  youtube: string;
  pinterest: string;
  email: string;
}

export interface ButtonLabelsConfig {
  shopNow: string;
  viewProduct: string;
  addToCart: string;
  bookService: string;
  whatsappConcierge: string;
  exploreStory: string;
  enterStore: string;
}

export interface ThemeConfig {
  displayFont: string;
  bodyFont: string;
  bikerFont: string;
  primaryAccentHex: string;
  surfaceBgHex: string;
  sectionBgHex: string;
  textHex: string;
  borderHex: string;
}

export interface SeoSettings {
  siteTitle: string;
  metaDescription: string;
  keywords: string;
  ogImageUrl: string;
  hellboundTitle: string;
  hellboundDescription: string;
  drakenTitle: string;
  drakenDescription: string;
  glasskinTitle: string;
  glasskinDescription: string;
}

export interface DeliveryConfig {
  valleyChargeNpr: number;
  outsideChargeNpr: number;
  freeAboveNpr: number;
  valleyEstimate: string;
  outsideEstimate: string;
  locations: string;
  codAvailable: boolean;
  onlinePayments: string[];
  returnsPolicy: string;
}

export interface SizeMeasurementRowData {
  size: 'L' | 'XL' | 'XXL';
  chestCm: number;
  lengthCm: number;
  shoulderCm: number;
  sleeveCm: number;
  hemCm: number;
}

export interface SiteConfig {
  collectiveName: string;
  siteLogoUrl?: string;
  promoBannerEnabled: boolean;
  promoBannerText: string;
  announcement: AnnouncementConfig;
  decoration: DecorationConfig;
  biography: BiographyConfig;
  contact: ContactConfig;
  social: SocialConfig;
  buttonLabels: ButtonLabelsConfig;
  theme: ThemeConfig;
  navLabels: {
    home?: string;
    shop?: string;
    account?: string;
    cart?: string;
    about: string;
    admin: string;
    designCollection: string;
    culture: string;
    mythology: string;
  };
  about: {
    kicker: string;
    headline: string;
    body: string;
  };
  footerNote: string;
  contactEmail: string;
  brands: Record<BrandId, BrandCmsSettings>;
  homepageSections: HomepageSectionConfig[];
  featuredCollectionIds: string[];
  seo: SeoSettings;
  delivery: DeliveryConfig;
  sizeCharts?: Record<string, SizeMeasurementRowData[]>;
  updatedAt?: unknown;
}

export interface SiteRevision {
  id: string;
  label: string;
  actorEmail: string;
  actorUid: string;
  config: SiteConfig;
  createdAt?: unknown;
}

export interface ActivityLogEntry {
  id: string;
  actorEmail: string;
  actorUid: string;
  action: string;
  section: string;
  summary: string;
  createdAt?: unknown;
}

export interface DesignCollectionRecord {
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
  recommendedSilhouette: GarmentSilhouette;
  defaultColorName: string;
  coverImageUrl: string;
  frontArtworkUrl: string;
  backArtworkUrl: string;
  sleeveArtworkUrl: string;
  order: number;
  visible: boolean;
  featured: boolean;
  // Optional rich PDP fields editable from Admin
  compareAtPriceNpr?: number;
  fabricDetails?: string;
  fitNotes?: string;
  printingDetails?: string;
  careInstructions?: string;
  shippingInfo?: string;
  returnsInfo?: string;
  galleryPhotos?: string[];
  availableSizes?: string[];
  availableColors?: string[];
  availableTypes?: GarmentSilhouette[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ProductReview {
  id: string;
  productId: string;
  brand: BrandId;
  authorName: string;
  authorPhotoUrl?: string;
  rating: number;
  title: string;
  comment: string;
  photoUrls: string[];
  verifiedPurchase: boolean;
  helpfulCount?: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ReviewReply {
  id: string;
  reviewId: string;
  authorName: string;
  authorUid: string;
  comment: string;
  isAdminReply: boolean;
  createdAt?: unknown;
}

export interface CommunityPost {
  id: string;
  brand: BrandId;
  authorName: string;
  authorUid: string;
  authorPhotoUrl: string;
  title: string;
  body: string;
  helpfulCount: number;
  replyCount: number;
  visible: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CommunityReply {
  id: string;
  postId: string;
  authorName: string;
  authorUid: string;
  authorPhotoUrl: string;
  body: string;
  isAdminReply: boolean;
  createdAt?: unknown;
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export type PaymentStatus = 'unpaid' | 'paid' | 'refunded';

export type PaymentMethod = 'cod' | 'esewa' | 'khalti' | 'bank' | 'whatsapp';

export interface OrderItem {
  productId: string;
  brand: BrandId;
  name: string;
  size: string;
  color: string;
  quantity: number;
  unitPriceNpr: number;
}

export interface OrderRecord {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  email: string;
  address: string;
  items: OrderItem[];
  subtotalNpr: number;
  discountNpr: number;
  couponCode: string;
  totalNpr: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  stockDeducted: boolean;
  notes: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface InventoryRecord {
  id: string;
  productId: string;
  productName: string;
  brand: BrandId;
  color: string;
  size: string;
  stock: number;
  lowStockThreshold: number;
  updatedAt?: unknown;
}

export type DiscountType = 'fixed' | 'percent';

export interface DiscountCoupon {
  id: string;
  code: string;
  description: string;
  type: DiscountType;
  value: number;
  minPurchaseNpr: number;
  maxUses: number;
  usedCount: number;
  expiresAt: string;
  active: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LookbookItem {
  id: string;
  brand: BrandId;
  title: string;
  category: string;
  caption: string;
  imageUrl: string;
  order: number;
  featured: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MediaAsset {
  id: string;
  filename: string;
  url: string;
  label: string;
  category: 'product' | 'banner' | 'collection' | 'lookbook' | 'logo' | 'gallery' | 'artwork' | 'other';
  brand: BrandId | 'collective';
  mimeType: string;
  sizeBytes: number;
  altText: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AdminUserRecord {
  uid: string;
  email: string;
  role: 'admin';
  createdAt?: unknown;
}
