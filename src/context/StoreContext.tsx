import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  User,
  confirmPasswordReset,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  deleteObject,
  ref as storageRef,
} from 'firebase/storage';
import {
  ALLOWED_ADMIN_EMAILS,
  OperationType,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isAuthorizedAdminEmail,
  storage,
} from '../firebase';
import { DEFAULT_SITE_CONFIG, mergeSiteConfig } from '../data/defaultSiteConfig';
import { DESIGN_COLLECTIONS } from '../data/designCollections';
import { STARTER_MOCKUP_TEMPLATES } from '../data/mockupConfig';
import { STARTER_PORTFOLIO, STARTER_PRODUCTS, STARTER_SERVICES } from '../data/seedCatalog';
import { getDefaultStudioScene } from '../data/studioEnvironments';
import {
  ActivePage,
  ActivityLogEntry,
  AdminUserRecord,
  BookingEnquiry,
  BookingStatus,
  BrandId,
  CartItem,
  DesignCollectionRecord,
  DiscountCoupon,
  InventoryRecord,
  LookbookItem,
  MakeupService,
  MediaAsset,
  MockupProject,
  MockupTemplate,
  OrderItem,
  OrderRecord,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  PortfolioItem,
  Product,
  ProductReview,
  SiteConfig,
  SiteRevision,
} from '../types/store';
import { resolveApiUrl } from '../utils/assetUrl';
import {
  UnifiedDesignCollection,
  buildUnifiedCollections,
  makeInventoryKey,
  toCollectionRecord,
} from '../utils/designAdapter';

const CART_STORAGE_KEY = 'three_doors_cart_v1';
const LOCAL_PROJECTS_KEY = 'three_doors_mockup_projects_v1';
const WISHLIST_STORAGE_KEY = 'three_doors_wishlist_v1';
const RECENTLY_VIEWED_KEY = 'three_doors_recent_v1';

interface UploadedFileResult {
  filename: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
}

interface StoreContextValue {
  activePage: ActivePage;
  selectedProductId: string | null;
  selectedDesignId: string | null;
  navigate: (page: ActivePage, productId?: string | null) => void;
  // Live Catalog
  products: Product[];
  services: MakeupService[];
  portfolio: PortfolioItem[];
  bookings: BookingEnquiry[];
  catalogSeeded: boolean;
  loadingCatalog: boolean;
  // CMS & Draft Preview
  liveSiteConfig: SiteConfig;
  draftSiteConfig: SiteConfig | null;
  effectiveSiteConfig: SiteConfig;
  hasDraftChanges: boolean;
  previewDraftMode: boolean;
  setPreviewDraftMode: (enabled: boolean) => void;
  previewOverrideConfig: SiteConfig | null;
  setPreviewOverrideConfig: (cfg: SiteConfig | null) => void;
  saveDraftConfig: (config: SiteConfig, sectionLabel?: string) => Promise<void>;
  publishDraftConfig: (configOverride?: SiteConfig, revisionLabel?: string) => Promise<void>;
  discardDraftConfig: () => Promise<void>;
  // Revisions & Activity Log
  siteRevisions: SiteRevision[];
  activityLogs: ActivityLogEntry[];
  loadSiteRevisions: () => Promise<void>;
  loadActivityLogs: () => Promise<void>;
  logAdminActivity: (action: string, section: string, summary: string) => Promise<void>;
  restoreSiteRevision: (revision: SiteRevision) => Promise<void>;
  deleteSiteRevision: (revisionId: string) => Promise<void>;
  // Collections
  cloudCollections: DesignCollectionRecord[];
  designCollections: UnifiedDesignCollection[];
  allDesignCollections: UnifiedDesignCollection[];
  saveCollection: (
    col: Omit<DesignCollectionRecord, 'createdAt' | 'updatedAt'>,
    isNew: boolean
  ) => Promise<void>;
  deleteCollection: (collectionId: string) => Promise<void>;
  reorderCollections: (orderedIds: string[]) => Promise<void>;
  seedStarterCollectionsToCloud: () => Promise<void>;
  // Orders
  orders: OrderRecord[];
  submitOrder: (payload: {
    customerName: string;
    phone: string;
    email: string;
    address: string;
    items: OrderItem[];
    subtotalNpr: number;
    discountNpr: number;
    couponCode: string;
    paymentMethod: PaymentMethod;
    notes: string;
  }) => Promise<OrderRecord>;
  updateOrder: (
    orderId: string,
    updates: {
      status?: OrderStatus;
      paymentStatus?: PaymentStatus;
      paymentMethod?: PaymentMethod;
      notes?: string;
    },
    deductInventoryNow?: boolean
  ) => Promise<void>;
  deleteOrder: (orderId: string) => Promise<void>;
  // Inventory
  inventory: InventoryRecord[];
  getStockForVariant: (productId: string, color: string, size: string) => number | null;
  getInventoryRecordForVariant: (productId: string, color: string, size: string) => InventoryRecord | null;
  saveInventoryItem: (item: Omit<InventoryRecord, 'id' | 'updatedAt'>) => Promise<void>;
  deleteInventoryItem: (variantKey: string) => Promise<void>;
  // Reviews
  reviews: ProductReview[];
  uploadReviewPhoto: (file: File) => Promise<string>;
  submitReview: (payload: {
    productId: string;
    brand: BrandId;
    authorName: string;
    authorPhotoUrl?: string;
    rating: number;
    title: string;
    comment: string;
    photoUrls: string[];
  }) => Promise<ProductReview>;
  updateReview: (
    reviewId: string,
    updates: { verifiedPurchase?: boolean; title?: string; comment?: string }
  ) => Promise<void>;
  deleteReview: (reviewId: string) => Promise<void>;
  // Discounts
  discounts: DiscountCoupon[];
  validateCoupon: (
    codeRaw: string,
    subtotalNpr: number
  ) => Promise<{ valid: boolean; coupon?: DiscountCoupon; discountNpr: number; error?: string }>;
  saveDiscount: (coupon: Omit<DiscountCoupon, 'id' | 'createdAt' | 'updatedAt'>, isNew: boolean) => Promise<void>;
  deleteDiscount: (codeId: string) => Promise<void>;
  // Lookbook
  lookbook: LookbookItem[];
  saveLookbookItem: (item: Omit<LookbookItem, 'createdAt' | 'updatedAt'>, isNew: boolean) => Promise<void>;
  deleteLookbookItem: (itemId: string) => Promise<void>;
  // Media Library
  mediaAssets: MediaAsset[];
  uploadImageFile: (file: File) => Promise<string>;
  uploadMediaAsset: (
    file: File,
    meta?: { label?: string; category?: MediaAsset['category']; brand?: MediaAsset['brand']; altText?: string },
    onProgress?: (pct: number, label: string) => void
  ) => Promise<MediaAsset>;
  updateMediaAssetMeta: (
    mediaId: string,
    updates: Pick<MediaAsset, 'label' | 'category' | 'brand' | 'altText'>
  ) => Promise<void>;
  deleteMediaAsset: (asset: MediaAsset) => Promise<void>;
  uploadDesignAsset: (file: File) => Promise<string>;
  // Auth & Admins
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  admins: AdminUserRecord[];
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  confirmResetCode: (oobCode: string, newPassword: string) => Promise<void>;
  sendAdminVerificationEmail: () => Promise<void>;
  signOutUser: () => Promise<void>;
  addAdminUser: (uid: string, email: string) => Promise<void>;
  removeAdminUser: (uid: string) => Promise<void>;
  // Core Store CRUD
  refreshCatalog: () => Promise<void>;
  refreshAdminData: () => Promise<void>;
  seedStarterCatalogToCloud: () => Promise<void>;
  saveProduct: (product: Omit<Product, 'createdAt' | 'updatedAt'>, isNew: boolean) => Promise<void>;
  updateProductImages: (
    product: Omit<Product, 'createdAt' | 'updatedAt'>,
    images: string[]
  ) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
  saveService: (service: Omit<MakeupService, 'createdAt' | 'updatedAt'>, isNew: boolean) => Promise<void>;
  deleteService: (serviceId: string) => Promise<void>;
  savePortfolioItem: (
    item: Omit<PortfolioItem, 'createdAt' | 'updatedAt'>,
    isNew: boolean
  ) => Promise<void>;
  deletePortfolioItem: (itemId: string) => Promise<void>;
  submitBooking: (booking: Omit<BookingEnquiry, 'id' | 'status' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateBookingStatus: (bookingId: string, status: BookingStatus) => Promise<void>;
  // Cart, Wishlist & UI
  cart: CartItem[];
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  wishlistIds: string[];
  wishlistOpen: boolean;
  setWishlistOpen: (open: boolean) => void;
  accountOpen: boolean;
  setAccountOpen: (open: boolean) => void;
  toggleWishlist: (itemId: string) => void;
  isWishlisted: (itemId: string) => boolean;
  recentlyViewedIds: string[];
  trackRecentlyViewed: (itemId: string) => void;
  addToCart: (item: Omit<CartItem, 'key'>) => void;
  updateCartQty: (key: string, quantity: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  cartCount: number;
  cartTotalNpr: number;
  // Mockup Templates & Projects
  mockupTemplates: MockupTemplate[];
  mockupProjects: MockupProject[];
  saveMockupTemplate: (
    tpl: Omit<MockupTemplate, 'createdAt' | 'updatedAt'>,
    isNew: boolean
  ) => Promise<void>;
  deleteMockupTemplate: (templateId: string) => Promise<void>;
  saveMockupProject: (
    project: Omit<MockupProject, 'createdAt' | 'updatedAt'>,
    isNew: boolean
  ) => Promise<void>;
  deleteMockupProject: (projectId: string) => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function parseHashRoute(): { page: ActivePage; productId: string | null } {
  const hash = window.location.hash.replace(/^#\/?/, '');
  if (!hash) return { page: 'landing', productId: null };
  if (hash.startsWith('product/')) {
    const id = hash.slice('product/'.length).trim();
    return id ? { page: 'product', productId: id } : { page: 'landing', productId: null };
  }
  if (hash.startsWith('design/')) {
    const id = hash.slice('design/'.length).trim();
    return id ? { page: 'design', productId: id } : { page: 'draken', productId: null };
  }
  const clean = hash.split('?')[0];
  const validPages: ActivePage[] = ['hellbound', 'glasskin', 'draken', 'about', 'community', 'admin'];
  if (validPages.includes(clean as ActivePage)) {
    return { page: clean as ActivePage, productId: null };
  }
  return { page: 'landing', productId: null };
}

function makeSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

function sanitizeCouponId(code: string): string {
  return code
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '');
}

function setMetaTag(selector: string, attribute: 'name' | 'property', key: string, content: string) {
  if (!content) return;
  let el = document.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attribute, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

const ALLOWED_UPLOAD_MIME_TYPES = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
const MAX_RAW_UPLOAD_BYTES = 25 * 1024 * 1024;
const TARGET_ENCODED_BYTES = 3.2 * 1024 * 1024;
const IMAGEKIT_UPLOAD_URL = 'https://upload.imagekit.io/api/v1/files/upload';

class ImageKitNotConfiguredError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ImageKitNotConfiguredError';
  }
}

interface ImageKitAuthPayload {
  token: string;
  expire: number;
  signature: string;
  publicKey: string;
  urlEndpoint: string;
}

function buildStaticHost405Message(method: string, url: string): string {
  return `HTTP 405 Method Not Allowed on ${method} ${url}. Static hosts (like GitHub Pages) cannot run backend API routes. Set VITE_API_BASE_URL to your deployed Express backend URL and redeploy, or open the Admin Dashboard from the live server app URL.`;
}

function sanitizeImageKitFileName(name: string, mime: 'image/jpeg' | 'image/png' | 'image/webp'): string {
  const ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
  const base = (name || 'upload')
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  return `${base || 'upload'}.${ext}`;
}

function dataUrlToBlob(dataUrl: string): Blob {
  const match = /^data:([^;]+);base64,(.+)$/.exec(dataUrl);
  if (!match) {
    throw new Error('Failed to convert compressed image for upload.');
  }
  const mime = match[1];
  const binary = atob(match[2]);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

function resolveUploadImageMime(file: File): 'image/jpeg' | 'image/png' | 'image/webp' | null {
  const rawType = (file.type || '').toLowerCase();
  if (ALLOWED_UPLOAD_MIME_TYPES.has(rawType)) {
    return rawType === 'image/png' ? 'image/png' : rawType === 'image/webp' ? 'image/webp' : 'image/jpeg';
  }
  const lowerName = (file.name || '').toLowerCase();
  if (lowerName.endsWith('.png')) return 'image/png';
  if (lowerName.endsWith('.webp')) return 'image/webp';
  if (lowerName.endsWith('.jpg') || lowerName.endsWith('.jpeg')) return 'image/jpeg';
  return null;
}

function estimateBase64Bytes(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx === -1) return 0;
  const b64Len = dataUrl.length - commaIdx - 1;
  return Math.floor((b64Len * 3) / 4);
}

async function compressImageToDataUrl(file: File): Promise<string> {
  const targetMime = resolveUploadImageMime(file);
  if (!targetMime) {
    throw new Error('Only JPEG, PNG, and WebP image files are supported.');
  }
  if (file.size <= 0) {
    throw new Error('Selected image file is empty.');
  }
  if (file.size > MAX_RAW_UPLOAD_BYTES) {
    throw new Error('Selected image is too large (max 15 MB original size).');
  }

  return new Promise((resolve, reject) => {
    let settled = false;
    const finish = (err: Error | null, result?: string) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timerId);
      if (err) reject(err);
      else resolve(result || '');
    };

    const timerId = window.setTimeout(() => {
      finish(new Error('Image processing timed out. Please try a smaller JPG, PNG, or WebP photo.'));
    }, 15000);

    const reader = new FileReader();
    reader.onerror = () => finish(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () =>
        finish(new Error('Could not decode this image. Please choose a valid JPG, PNG, or WebP photo.'));
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            finish(new Error('Canvas context unavailable for image compression.'));
            return;
          }

          const maxDimSteps = [1400, 1100, 860];
          const qualitySteps = [0.86, 0.76, 0.64];

          for (const maxDim of maxDimSteps) {
            let width = img.naturalWidth || img.width;
            let height = img.naturalHeight || img.height;
            if (!width || !height) {
              finish(new Error('Image dimensions could not be determined.'));
              return;
            }
            if (width > maxDim || height > maxDim) {
              if (width >= height) {
                height = Math.max(1, Math.round((height * maxDim) / width));
                width = maxDim;
              } else {
                width = Math.max(1, Math.round((width * maxDim) / height));
                height = maxDim;
              }
            }
            canvas.width = width;
            canvas.height = height;
            ctx.clearRect(0, 0, width, height);
            ctx.drawImage(img, 0, 0, width, height);

            // Try original format first; browsers ignore quality for PNG so fallback to WebP/JPEG if oversized.
            const firstPass = canvas.toDataURL(targetMime, 0.86);
            if (
              /^data:image\/(jpeg|jpg|png|webp);base64,/.test(firstPass) &&
              estimateBase64Bytes(firstPass) <= TARGET_ENCODED_BYTES
            ) {
              finish(null, firstPass);
              return;
            }

            for (const mimeCandidate of ['image/webp', 'image/jpeg'] as const) {
              for (const q of qualitySteps) {
                const candidate = canvas.toDataURL(mimeCandidate, q);
                if (
                  /^data:image\/(jpeg|jpg|png|webp);base64,/.test(candidate) &&
                  estimateBase64Bytes(candidate) <= TARGET_ENCODED_BYTES
                ) {
                  finish(null, candidate);
                  return;
                }
              }
            }
          }

          finish(new Error('Image is still larger than 4 MB after compression. Please use a smaller photo.'));
        } catch {
          finish(new Error('Failed to process image before upload.'));
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function serializeSiteConfigPayload(config: SiteConfig) {
  const cleanStr = (v: unknown, max: number) =>
    typeof v === 'string' ? v.trim().slice(0, max) : '';

  const cleanBrand = (b: SiteConfig['brands'][BrandId]) => ({
    name: cleanStr(b.name, 100),
    shortName: cleanStr(b.shortName, 40),
    kicker: cleanStr(b.kicker, 100),
    tagline: cleanStr(b.tagline, 180),
    buttonLabel: cleanStr(b.buttonLabel, 60),
    description: cleanStr(b.description, 1200),
    detailText: cleanStr(b.detailText, 160),
    logoUrl: cleanStr(b.logoUrl, 500),
    doorImage: cleanStr(b.doorImage, 500),
    heroImage: cleanStr(b.heroImage, 500),
    heroHeadline: cleanStr(b.heroHeadline, 160),
    heroKicker: cleanStr(b.heroKicker, 140),
    heroPrimaryCta: cleanStr(b.heroPrimaryCta, 80),
    heroSecondaryCta: cleanStr(b.heroSecondaryCta, 80),
    manifestoKicker: cleanStr(b.manifestoKicker, 100),
    manifestoHeadline: cleanStr(b.manifestoHeadline, 180),
    manifestoBody: cleanStr(b.manifestoBody, 1500),
    manifestoImage: cleanStr(b.manifestoImage, 500),
    instagramHandle: cleanStr(b.instagramHandle, 80),
    instagramUrl: cleanStr(b.instagramUrl, 300),
    facebookUrl: cleanStr(b.facebookUrl, 300),
    whatsappNumber: cleanStr(b.whatsappNumber, 30).replace(/[^0-9]/g, ''),
    email: cleanStr(b.email, 160),
    location: cleanStr(b.location, 200),
    accentHex: cleanStr(b.accentHex, 20),
  });

  return {
    collectiveName: cleanStr(config.collectiveName, 120) || 'Three Doors Collective',
    siteLogoUrl: cleanStr(config.siteLogoUrl, 500),
    promoBannerEnabled: Boolean(config.announcement?.enabled ?? config.promoBannerEnabled),
    promoBannerText: cleanStr(config.announcement?.text ?? config.promoBannerText, 240),
    announcement: {
      enabled: Boolean(config.announcement?.enabled ?? config.promoBannerEnabled),
      text: cleanStr(config.announcement?.text ?? config.promoBannerText, 240),
      linkUrl: cleanStr(config.announcement?.linkUrl, 300),
      linkLabel: cleanStr(config.announcement?.linkLabel, 40),
      bgHex: cleanStr(config.announcement?.bgHex, 20) || '#111114',
      textHex: cleanStr(config.announcement?.textHex, 20) || '#f3ebd7',
    },
    decoration: {
      heroBadgeText: cleanStr(config.decoration?.heroBadgeText, 120),
      dividerSymbol: cleanStr(config.decoration?.dividerSymbol, 12) || '·',
      decorativeWords: cleanStr(config.decoration?.decorativeWords, 180),
      showSakura: config.decoration?.showSakura !== false,
      borderStyle:
        config.decoration?.borderStyle === 'subtle' ||
        config.decoration?.borderStyle === 'none' ||
        config.decoration?.borderStyle === 'gold'
          ? config.decoration.borderStyle
          : 'gold',
      footerTagline: cleanStr(config.decoration?.footerTagline, 180),
    },
    biography: {
      title: cleanStr(config.biography?.title, 120),
      founderName: cleanStr(config.biography?.founderName, 120),
      founderRole: cleanStr(config.biography?.founderRole, 120),
      foundedYear: cleanStr(config.biography?.foundedYear, 16),
      story: cleanStr(config.biography?.story, 2500),
      mission: cleanStr(config.biography?.mission, 1200),
      vision: cleanStr(config.biography?.vision, 1200),
      portraitUrl: cleanStr(config.biography?.portraitUrl, 500),
    },
    contact: {
      phone: cleanStr(config.contact?.phone, 60),
      whatsappNumber: cleanStr(config.contact?.whatsappNumber, 30).replace(/[^0-9]/g, ''),
      email: cleanStr(config.contact?.email, 160),
      address: cleanStr(config.contact?.address, 260),
      businessHours: cleanStr(config.contact?.businessHours, 160),
      mapNote: cleanStr(config.contact?.mapNote, 260),
    },
    social: {
      instagram: cleanStr(config.social?.instagram, 300),
      facebook: cleanStr(config.social?.facebook, 300),
      tiktok: cleanStr(config.social?.tiktok, 300),
      youtube: cleanStr(config.social?.youtube, 300),
      pinterest: cleanStr(config.social?.pinterest, 300),
      email: cleanStr(config.social?.email, 160),
    },
    buttonLabels: {
      shopNow: cleanStr(config.buttonLabels?.shopNow, 50) || 'Shop Now',
      viewProduct: cleanStr(config.buttonLabels?.viewProduct, 50) || 'View Product',
      addToCart: cleanStr(config.buttonLabels?.addToCart, 50) || 'Add to Cart',
      bookService: cleanStr(config.buttonLabels?.bookService, 50) || 'Book Service',
      whatsappConcierge: cleanStr(config.buttonLabels?.whatsappConcierge, 60) || 'WhatsApp Concierge',
      exploreStory: cleanStr(config.buttonLabels?.exploreStory, 50) || 'Our Story',
      enterStore: cleanStr(config.buttonLabels?.enterStore, 50) || 'Enter Store',
    },
    theme: {
      displayFont: cleanStr(config.theme?.displayFont, 60) || 'Cormorant Garamond',
      bodyFont: cleanStr(config.theme?.bodyFont, 60) || 'Plus Jakarta Sans',
      bikerFont: cleanStr(config.theme?.bikerFont, 60) || 'Barlow Condensed',
      primaryAccentHex: cleanStr(config.theme?.primaryAccentHex, 20) || '#c9a24d',
      surfaceBgHex: cleanStr(config.theme?.surfaceBgHex, 20) || '#060608',
      sectionBgHex: cleanStr(config.theme?.sectionBgHex, 20) || '#0d0b09',
      textHex: cleanStr(config.theme?.textHex, 20) || '#f5efe6',
      borderHex: cleanStr(config.theme?.borderHex, 20) || '#2c251c',
    },
    navLabels: {
      home: cleanStr(config.navLabels.home, 40) || 'Home',
      shop: cleanStr(config.navLabels.shop, 40) || 'Shop',
      account: cleanStr(config.navLabels.account, 40) || 'Account',
      cart: cleanStr(config.navLabels.cart, 40) || 'Cart',
      about: cleanStr(config.navLabels.about, 40) || 'About Us',
      admin: cleanStr(config.navLabels.admin, 40) || 'Admin',
      designCollection: cleanStr(config.navLabels.designCollection, 40) || 'Design Collection',
      culture: cleanStr(config.navLabels.culture, 40) || 'Culture',
      mythology: cleanStr(config.navLabels.mythology, 40) || 'Mythology',
    },
    about: {
      kicker: cleanStr(config.about.kicker, 120),
      headline: cleanStr(config.about.headline, 200),
      body: cleanStr(config.about.body, 2000),
    },
    footerNote: cleanStr(config.footerNote, 320),
    contactEmail: cleanStr(config.contactEmail || config.contact?.email, 200),
    brands: {
      hellbound: cleanBrand(config.brands.hellbound),
      glasskin: cleanBrand(config.brands.glasskin),
      draken: cleanBrand(config.brands.draken),
    },
    homepageSections: config.homepageSections.slice(0, 20).map((s, idx) => ({
      id: s.id,
      label: cleanStr(s.label, 80),
      visible: Boolean(s.visible),
      order: Number.isFinite(s.order) ? s.order : idx,
      ...(s.backgroundHex ? { backgroundHex: cleanStr(s.backgroundHex, 20) } : {}),
      ...(s.borderHex ? { borderHex: cleanStr(s.borderHex, 20) } : {}),
    })),
    featuredCollectionIds: config.featuredCollectionIds
      .filter((id) => typeof id === 'string' && id.trim().length > 0)
      .slice(0, 24),
    seo: {
      siteTitle: cleanStr(config.seo.siteTitle, 160),
      metaDescription: cleanStr(config.seo.metaDescription, 320),
      keywords: cleanStr(config.seo.keywords, 300),
      ogImageUrl: cleanStr(config.seo.ogImageUrl, 500),
      hellboundTitle: cleanStr(config.seo.hellboundTitle, 160),
      hellboundDescription: cleanStr(config.seo.hellboundDescription, 320),
      drakenTitle: cleanStr(config.seo.drakenTitle, 160),
      drakenDescription: cleanStr(config.seo.drakenDescription, 320),
      glasskinTitle: cleanStr(config.seo.glasskinTitle, 160),
      glasskinDescription: cleanStr(config.seo.glasskinDescription, 320),
    },
    delivery: {
      valleyChargeNpr: Number.isFinite(config.delivery?.valleyChargeNpr) ? Math.max(0, config.delivery.valleyChargeNpr) : 100,
      outsideChargeNpr: Number.isFinite(config.delivery?.outsideChargeNpr) ? Math.max(0, config.delivery.outsideChargeNpr) : 200,
      freeAboveNpr: Number.isFinite(config.delivery?.freeAboveNpr) ? Math.max(0, config.delivery.freeAboveNpr) : 5000,
      valleyEstimate: cleanStr(config.delivery?.valleyEstimate, 160),
      outsideEstimate: cleanStr(config.delivery?.outsideEstimate, 160),
      locations: cleanStr(config.delivery?.locations, 240),
      codAvailable: config.delivery?.codAvailable !== false,
      onlinePayments: Array.isArray(config.delivery?.onlinePayments)
        ? config.delivery.onlinePayments.map((p) => cleanStr(p, 40)).filter(Boolean).slice(0, 10)
        : ['eSewa', 'Khalti', 'Bank Transfer'],
      returnsPolicy: cleanStr(config.delivery?.returnsPolicy, 800),
    },
    ...(config.sizeCharts && typeof config.sizeCharts === 'object' ? { sizeCharts: config.sizeCharts } : {}),
  };
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const initialRoute = parseHashRoute();
  const [activePage, setActivePage] = useState<ActivePage>(initialRoute.page);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(initialRoute.productId);

  const [cloudProducts, setCloudProducts] = useState<Product[]>([]);
  const [cloudServices, setCloudServices] = useState<MakeupService[]>([]);
  const [cloudPortfolio, setCloudPortfolio] = useState<PortfolioItem[]>([]);
  const [cloudMockupTemplates, setCloudMockupTemplates] = useState<MockupTemplate[]>([]);
  const [cloudMockupProjects, setCloudMockupProjects] = useState<MockupProject[]>([]);
  const [cloudCollections, setCloudCollections] = useState<DesignCollectionRecord[]>([]);
  const [inventory, setInventory] = useState<InventoryRecord[]>([]);
  const [lookbook, setLookbook] = useState<LookbookItem[]>([]);
  const [liveSiteConfig, setLiveSiteConfig] = useState<SiteConfig>(DEFAULT_SITE_CONFIG);
  const [draftSiteConfig, setDraftSiteConfig] = useState<SiteConfig | null>(null);
  const [previewDraftMode, setPreviewDraftMode] = useState(false);
  const [previewOverrideConfig, setPreviewOverrideConfig] = useState<SiteConfig | null>(null);
  const [siteRevisions, setSiteRevisions] = useState<SiteRevision[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLogEntry[]>([]);

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [discounts, setDiscounts] = useState<DiscountCoupon[]>([]);
  const [mediaAssets, setMediaAssets] = useState<MediaAsset[]>([]);
  const [admins, setAdmins] = useState<AdminUserRecord[]>([]);

  const [localMockupProjects, setLocalMockupProjects] = useState<MockupProject[]>(() => {
    try {
      const raw = localStorage.getItem(LOCAL_PROJECTS_KEY);
      if (raw) return JSON.parse(raw) as MockupProject[];
    } catch {
      // ignore
    }
    return [];
  });
  const [bookings, setBookings] = useState<BookingEnquiry[]>([]);
  const [catalogSeeded, setCatalogSeeded] = useState(false);
  const [loadingCatalog, setLoadingCatalog] = useState(true);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdminDoc, setIsAdminDoc] = useState(false);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (raw) return JSON.parse(raw) as CartItem[];
    } catch {
      // ignore invalid storage
    }
    return [];
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [reviews, setReviews] = useState<ProductReview[]>([]);

  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed.filter((x): x is string => typeof x === 'string');
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(RECENTLY_VIEWED_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed.filter((x): x is string => typeof x === 'string');
      }
    } catch {
      // ignore
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore quota error
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlistIds));
    } catch {
      // ignore quota error
    }
  }, [wishlistIds]);

  useEffect(() => {
    try {
      localStorage.setItem(RECENTLY_VIEWED_KEY, JSON.stringify(recentlyViewedIds));
    } catch {
      // ignore quota error
    }
  }, [recentlyViewedIds]);

  const toggleWishlist = useCallback((itemId: string) => {
    setWishlistIds((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [itemId, ...prev].slice(0, 40)
    );
  }, []);

  const isWishlisted = useCallback(
    (itemId: string) => wishlistIds.includes(itemId),
    [wishlistIds]
  );

  const trackRecentlyViewed = useCallback((itemId: string) => {
    if (!itemId) return;
    setRecentlyViewedIds((prev) => [itemId, ...prev.filter((id) => id !== itemId)].slice(0, 12));
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const next = parseHashRoute();
      setActivePage(next.page);
      setSelectedProductId(next.productId);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((page: ActivePage, productId: string | null = null) => {
    setActivePage(page);
    setSelectedProductId(productId);
    const targetHash =
      page === 'landing'
        ? '#/'
        : page === 'product' && productId
          ? `#/product/${productId}`
          : page === 'design' && productId
            ? `#/design/${productId}`
            : `#/${page}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const isAdmin = useMemo(() => {
    if (!user || !user.emailVerified) return false;
    return isAuthorizedAdminEmail(user.email);
  }, [user]);

  const effectiveSiteConfig = useMemo(
    () =>
      isAdmin && previewOverrideConfig
        ? previewOverrideConfig
        : isAdmin && previewDraftMode && draftSiteConfig
          ? draftSiteConfig
          : liveSiteConfig,
    [isAdmin, previewOverrideConfig, previewDraftMode, draftSiteConfig, liveSiteConfig]
  );

  const hasDraftChanges = useMemo(() => Boolean(draftSiteConfig), [draftSiteConfig]);

  // Dynamic runtime SEO sync across routes
  useEffect(() => {
    const seo = effectiveSiteConfig.seo;
    let title = seo.siteTitle || DEFAULT_SITE_CONFIG.seo.siteTitle;
    let desc = seo.metaDescription || DEFAULT_SITE_CONFIG.seo.metaDescription;
    if (activePage === 'hellbound') {
      title = seo.hellboundTitle || title;
      desc = seo.hellboundDescription || desc;
    } else if (activePage === 'draken') {
      title = seo.drakenTitle || title;
      desc = seo.drakenDescription || desc;
    } else if (activePage === 'glasskin') {
      title = seo.glasskinTitle || title;
      desc = seo.glasskinDescription || desc;
    } else if (activePage === 'admin') {
      title = `Admin Dashboard — ${effectiveSiteConfig.collectiveName}`;
    }
    document.title = title;
    setMetaTag('meta[name="description"]', 'name', 'description', desc);
    setMetaTag('meta[name="keywords"]', 'name', 'keywords', seo.keywords || '');
    setMetaTag('meta[property="og:title"]', 'property', 'og:title', title);
    setMetaTag('meta[property="og:description"]', 'property', 'og:description', desc);
    if (seo.ogImageUrl) {
      setMetaTag('meta[property="og:image"]', 'property', 'og:image', seo.ogImageUrl);
    }
  }, [activePage, effectiveSiteConfig]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser && nextUser.emailVerified && isAuthorizedAdminEmail(nextUser.email)) {
        setIsAdminDoc(true);
      } else {
        setIsAdminDoc(false);
        setPreviewDraftMode(false);
        setPreviewOverrideConfig(null);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const refreshCatalog = useCallback(async () => {
    setLoadingCatalog(true);
    try {
      const templatesQuery = isAdmin
        ? query(collection(db, 'mockupTemplates'), limit(50))
        : query(collection(db, 'mockupTemplates'), where('active', '==', true), limit(50));

      const collectionsQuery = isAdmin
        ? query(collection(db, 'collections'), limit(100))
        : query(collection(db, 'collections'), where('visible', '==', true), limit(100));

      const [
        metaSnap,
        liveCfgSnap,
        hbSnap,
        gkSnap,
        drSnap,
        servSnap,
        portSnap,
        tplSnap,
        colSnap,
        invHbSnap,
        invGkSnap,
        invDrSnap,
        lookHbSnap,
        lookGkSnap,
        lookDrSnap,
        revHbSnap,
        revDrSnap,
        revGkSnap,
      ] = await Promise.all([
        getDoc(doc(db, 'meta', 'catalog')),
        getDoc(doc(db, 'siteConfig', 'live')),
        getDocs(query(collection(db, 'products'), where('brand', '==', 'hellbound'), limit(100))),
        getDocs(query(collection(db, 'products'), where('brand', '==', 'glasskin'), limit(100))),
        getDocs(query(collection(db, 'products'), where('brand', '==', 'draken'), limit(100))),
        getDocs(query(collection(db, 'services'), where('brand', '==', 'glasskin'), limit(100))),
        getDocs(query(collection(db, 'portfolio'), where('brand', '==', 'glasskin'), limit(100))),
        getDocs(templatesQuery),
        getDocs(collectionsQuery),
        getDocs(query(collection(db, 'inventory'), where('brand', '==', 'hellbound'), limit(200))),
        getDocs(query(collection(db, 'inventory'), where('brand', '==', 'glasskin'), limit(200))),
        getDocs(query(collection(db, 'inventory'), where('brand', '==', 'draken'), limit(200))),
        getDocs(query(collection(db, 'lookbook'), where('brand', '==', 'hellbound'), limit(100))),
        getDocs(query(collection(db, 'lookbook'), where('brand', '==', 'glasskin'), limit(100))),
        getDocs(query(collection(db, 'lookbook'), where('brand', '==', 'draken'), limit(100))),
        getDocs(query(collection(db, 'reviews'), where('brand', '==', 'hellbound'), limit(150))),
        getDocs(query(collection(db, 'reviews'), where('brand', '==', 'draken'), limit(150))),
        getDocs(query(collection(db, 'reviews'), where('brand', '==', 'glasskin'), limit(150))),
      ]);

      setCatalogSeeded(Boolean(metaSnap.exists() && metaSnap.data()?.seeded === true));
      if (liveCfgSnap.exists()) {
        setLiveSiteConfig(mergeSiteConfig(liveCfgSnap.data() as Partial<SiteConfig>));
      } else {
        setLiveSiteConfig(DEFAULT_SITE_CONFIG);
      }
      const allProdDocs = [...hbSnap.docs, ...gkSnap.docs, ...drSnap.docs];
      setCloudProducts(
        allProdDocs.map((d) => ({ ...(d.data() as Omit<Product, 'id'>), id: d.id }))
      );
      setCloudServices(
        servSnap.docs.map((d) => ({ ...(d.data() as Omit<MakeupService, 'id'>), id: d.id }))
      );
      setCloudPortfolio(
        portSnap.docs.map((d) => ({ ...(d.data() as Omit<PortfolioItem, 'id'>), id: d.id }))
      );
      setCloudMockupTemplates(
        tplSnap.docs.map((d) => ({ ...(d.data() as Omit<MockupTemplate, 'id'>), id: d.id }))
      );
      setCloudCollections(
        colSnap.docs.map((d) => ({ ...(d.data() as Omit<DesignCollectionRecord, 'id'>), id: d.id }))
      );
      setInventory(
        [...invHbSnap.docs, ...invGkSnap.docs, ...invDrSnap.docs].map((d) => ({
          ...(d.data() as Omit<InventoryRecord, 'id'>),
          id: d.id,
        }))
      );
      setLookbook(
        [...lookHbSnap.docs, ...lookGkSnap.docs, ...lookDrSnap.docs]
          .map((d) => ({ ...(d.data() as Omit<LookbookItem, 'id'>), id: d.id }))
          .sort((a, b) => a.order - b.order)
      );
      setReviews(
        [...revHbSnap.docs, ...revDrSnap.docs, ...revGkSnap.docs].map((d) => ({
          ...(d.data() as Omit<ProductReview, 'id'>),
          id: d.id,
        }))
      );
    } catch (err) {
      console.error('Failed loading catalog from Firestore:', err);
    } finally {
      setLoadingCatalog(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    void refreshCatalog();
  }, [refreshCatalog]);

  const loadBookings = useCallback(async () => {
    if (!authReady || !isAdmin) {
      setBookings([]);
      return;
    }
    try {
      const snap = await getDocs(query(collection(db, 'bookings'), limit(150)));
      const list = snap.docs
        .map((d) => ({ ...(d.data() as Omit<BookingEnquiry, 'id'>), id: d.id }))
        .sort((a, b) => {
          const tA = (a.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
          const tB = (b.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
          return tB - tA;
        });
      setBookings(list);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'bookings');
    }
  }, [authReady, isAdmin]);

  const loadOrders = useCallback(async () => {
    if (!authReady || !isAdmin) {
      setOrders([]);
      return;
    }
    try {
      const snap = await getDocs(query(collection(db, 'orders'), limit(200)));
      const list = snap.docs
        .map((d) => ({ ...(d.data() as Omit<OrderRecord, 'id'>), id: d.id }))
        .sort((a, b) => {
          const tA = (a.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
          const tB = (b.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
          return tB - tA;
        });
      setOrders(list);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'orders');
    }
  }, [authReady, isAdmin]);

  const loadDiscounts = useCallback(async () => {
    if (!authReady || !isAdmin) {
      setDiscounts([]);
      return;
    }
    try {
      const snap = await getDocs(query(collection(db, 'discounts'), limit(100)));
      setDiscounts(
        snap.docs.map((d) => ({ ...(d.data() as Omit<DiscountCoupon, 'id'>), id: d.id }))
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'discounts');
    }
  }, [authReady, isAdmin]);

  const loadMediaAssets = useCallback(async () => {
    if (!authReady || !isAdmin) {
      setMediaAssets([]);
      return;
    }
    try {
      const snap = await getDocs(query(collection(db, 'media'), limit(250)));
      const list = snap.docs
        .map((d) => ({ ...(d.data() as Omit<MediaAsset, 'id'>), id: d.id }))
        .sort((a, b) => {
          const tA = (a.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
          const tB = (b.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
          return tB - tA;
        });
      setMediaAssets(list);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'media');
    }
  }, [authReady, isAdmin]);

  const loadAdmins = useCallback(async () => {
    if (!authReady || !isAdmin) {
      setAdmins([]);
      return;
    }
    try {
      const snap = await getDocs(query(collection(db, 'admins'), limit(50)));
      setAdmins(
        snap.docs.map((d) => ({ ...(d.data() as Omit<AdminUserRecord, 'uid'>), uid: d.id }))
      );
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'admins');
    }
  }, [authReady, isAdmin]);

  const loadDraftConfig = useCallback(async () => {
    if (!authReady || !isAdmin) {
      setDraftSiteConfig(null);
      return;
    }
    try {
      const snap = await getDoc(doc(db, 'siteConfig', 'draft'));
      if (snap.exists()) {
        setDraftSiteConfig(mergeSiteConfig(snap.data() as Partial<SiteConfig>));
      } else {
        setDraftSiteConfig(null);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, 'siteConfig/draft');
    }
  }, [authReady, isAdmin]);

  const loadMockupProjects = useCallback(async () => {
    if (!authReady || !isAdmin) {
      setCloudMockupProjects([]);
      return;
    }
    try {
      const snap = await getDocs(query(collection(db, 'mockupProjects'), limit(100)));
      const list = snap.docs
        .map((d) => ({ ...(d.data() as Omit<MockupProject, 'id'>), id: d.id }))
        .sort((a, b) => {
          const tA = (a.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
          const tB = (b.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
          return tB - tA;
        });
      setCloudMockupProjects(list);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'mockupProjects');
    }
  }, [authReady, isAdmin]);

  const loadSiteRevisions = useCallback(async () => {
    if (!authReady || !isAdmin) {
      setSiteRevisions([]);
      return;
    }
    try {
      const snap = await getDocs(query(collection(db, 'siteRevisions'), limit(30)));
      const list = snap.docs
        .map((d) => {
          const raw = d.data() as Omit<SiteRevision, 'id'>;
          return {
            ...raw,
            id: d.id,
            config: mergeSiteConfig(raw.config),
          };
        })
        .sort((a, b) => {
          const tA = (a.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
          const tB = (b.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
          return tB - tA;
        });
      setSiteRevisions(list);
    } catch (err) {
      console.warn('Could not load revisions:', err);
    }
  }, [authReady, isAdmin]);

  const loadActivityLogs = useCallback(async () => {
    if (!authReady || !isAdmin) {
      setActivityLogs([]);
      return;
    }
    try {
      const snap = await getDocs(query(collection(db, 'activityLogs'), limit(80)));
      const list = snap.docs
        .map((d) => ({ ...(d.data() as Omit<ActivityLogEntry, 'id'>), id: d.id }))
        .sort((a, b) => {
          const tA = (a.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
          const tB = (b.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
          return tB - tA;
        });
      setActivityLogs(list);
    } catch (err) {
      console.warn('Could not load activity logs:', err);
    }
  }, [authReady, isAdmin]);

  const logAdminActivity = useCallback(
    async (action: string, section: string, summary: string) => {
      const currentUser = auth.currentUser;
      if (!currentUser || !currentUser.email || !isAuthorizedAdminEmail(currentUser.email)) return;
      try {
        const logId = makeSafeId('log');
        await setDoc(doc(db, 'activityLogs', logId), {
          actorEmail: currentUser.email.toLowerCase(),
          actorUid: currentUser.uid,
          action: action.trim().slice(0, 60) || 'update',
          section: section.trim().slice(0, 80) || 'system',
          summary: summary.trim().slice(0, 300) || 'Updated website configuration',
          createdAt: serverTimestamp(),
        });
        await loadActivityLogs();
      } catch (err) {
        console.warn('Could not record activity log:', err);
      }
    },
    [loadActivityLogs]
  );

  const refreshAdminData = useCallback(async () => {
    if (!authReady || !isAdmin) return;
    await Promise.all([
      loadBookings(),
      loadOrders(),
      loadDiscounts(),
      loadMediaAssets(),
      loadAdmins(),
      loadDraftConfig(),
      loadMockupProjects(),
      loadSiteRevisions(),
      loadActivityLogs(),
    ]);
  }, [
    authReady,
    isAdmin,
    loadBookings,
    loadOrders,
    loadDiscounts,
    loadMediaAssets,
    loadAdmins,
    loadDraftConfig,
    loadMockupProjects,
    loadSiteRevisions,
    loadActivityLogs,
  ]);

  useEffect(() => {
    if (authReady && isAdmin && (activePage === 'admin' || previewDraftMode)) {
      void refreshAdminData();
    }
  }, [activePage, authReady, isAdmin, previewDraftMode, refreshAdminData]);

  // Derived collections
  const products = useMemo(() => {
    if (catalogSeeded) return cloudProducts;
    const byId = new Map<string, Product>();
    for (const item of STARTER_PRODUCTS) byId.set(item.id, item);
    for (const item of cloudProducts) byId.set(item.id, item);
    return Array.from(byId.values());
  }, [catalogSeeded, cloudProducts]);

  const services = useMemo(() => {
    if (catalogSeeded) return cloudServices;
    const byId = new Map<string, MakeupService>();
    for (const item of STARTER_SERVICES) byId.set(item.id, item);
    for (const item of cloudServices) byId.set(item.id, item);
    return Array.from(byId.values());
  }, [catalogSeeded, cloudServices]);

  const portfolio = useMemo(() => {
    if (catalogSeeded) return cloudPortfolio;
    const byId = new Map<string, PortfolioItem>();
    for (const item of STARTER_PORTFOLIO) byId.set(item.id, item);
    for (const item of cloudPortfolio) byId.set(item.id, item);
    return Array.from(byId.values());
  }, [catalogSeeded, cloudPortfolio]);

  const mockupTemplates = useMemo(() => {
    const byId = new Map<string, MockupTemplate>();
    for (const tpl of STARTER_MOCKUP_TEMPLATES) byId.set(tpl.id, tpl);
    for (const tpl of cloudMockupTemplates) byId.set(tpl.id, tpl);
    return Array.from(byId.values());
  }, [cloudMockupTemplates]);

  const designCollections = useMemo(
    () => buildUnifiedCollections(cloudCollections, false),
    [cloudCollections]
  );

  const allDesignCollections = useMemo(
    () => buildUnifiedCollections(cloudCollections, true),
    [cloudCollections]
  );

  const mockupProjects = useMemo(() => {
    if (isAdmin && cloudMockupProjects.length > 0) {
      const ids = new Set(cloudMockupProjects.map((p) => p.id));
      return [...cloudMockupProjects, ...localMockupProjects.filter((p) => !ids.has(p.id))];
    }
    return isAdmin ? cloudMockupProjects : localMockupProjects;
  }, [isAdmin, cloudMockupProjects, localMockupProjects]);

  // --- Auth helpers ---
  const signInWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  }, []);

  const sendPasswordReset = useCallback(async (email: string) => {
    await sendPasswordResetEmail(auth, email.trim());
  }, []);

  const confirmResetCode = useCallback(async (oobCode: string, newPassword: string) => {
    await confirmPasswordReset(auth, oobCode.trim(), newPassword);
  }, []);

  const sendAdminVerificationEmail = useCallback(async () => {
    if (!auth.currentUser) throw new Error('Not signed in.');
    await sendEmailVerification(auth.currentUser);
  }, []);

  const signOutUser = useCallback(async () => {
    setPreviewDraftMode(false);
    await signOut(auth);
  }, []);

  const addAdminUser = useCallback(
    async (uid: string, email: string) => {
      const normalized = email.trim().toLowerCase();
      if (!(ALLOWED_ADMIN_EMAILS as readonly string[]).includes(normalized)) {
        throw new Error(
          `Only the authorized administrator emails (${ALLOWED_ADMIN_EMAILS.join(', ')}) are permitted.`
        );
      }
      const safeUid = uid.trim().replace(/[^a-zA-Z0-9_-]/g, '');
      if (!safeUid) throw new Error('Valid Firebase Auth UID is required.');
      try {
        await setDoc(doc(db, 'admins', safeUid), {
          email: normalized,
          role: 'admin',
          createdAt: serverTimestamp(),
        });
        await loadAdmins();
        await logAdminActivity('admin_add', 'settings', `Registered admin UID for ${normalized}`);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `admins/${safeUid}`);
      }
    },
    [loadAdmins, logAdminActivity]
  );

  const removeAdminUser = useCallback(
    async (uid: string) => {
      const safeUid = uid.trim().replace(/[^a-zA-Z0-9_-]/g, '');
      try {
        await deleteDoc(doc(db, 'admins', safeUid));
        await loadAdmins();
        await logAdminActivity('admin_remove', 'settings', `Removed admin record ${safeUid}`);
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `admins/${safeUid}`);
      }
    },
    [loadAdmins, logAdminActivity]
  );

  // --- Draft / Preview / Publish CMS + Revisions ---
  const saveDraftConfig = useCallback(
    async (config: SiteConfig, sectionLabel = 'Website CMS') => {
      try {
        const payload = serializeSiteConfigPayload(config);
        await setDoc(doc(db, 'siteConfig', 'draft'), {
          ...payload,
          updatedAt: serverTimestamp(),
        });
        setDraftSiteConfig(mergeSiteConfig(payload));
        await logAdminActivity('save_draft', sectionLabel, `Saved draft changes in ${sectionLabel}`);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'siteConfig/draft');
      }
    },
    [logAdminActivity]
  );

  const publishDraftConfig = useCallback(
    async (configOverride?: SiteConfig, revisionLabel?: string) => {
      const target = configOverride ?? draftSiteConfig ?? liveSiteConfig;
      try {
        const payload = serializeSiteConfigPayload(target);
        const batch = writeBatch(db);
        batch.set(doc(db, 'siteConfig', 'live'), {
          ...payload,
          updatedAt: serverTimestamp(),
        });
        if (draftSiteConfig) {
          batch.delete(doc(db, 'siteConfig', 'draft'));
        }
        const currentUser = auth.currentUser;
        if (currentUser?.email) {
          const revId = makeSafeId('rev');
          batch.set(doc(db, 'siteRevisions', revId), {
            label: (revisionLabel || `Published ${new Date().toLocaleString()}`).slice(0, 160),
            actorEmail: currentUser.email.toLowerCase(),
            actorUid: currentUser.uid,
            config: payload,
            createdAt: serverTimestamp(),
          });
        }
        await batch.commit();
        setLiveSiteConfig(mergeSiteConfig(payload));
        setDraftSiteConfig(null);
        setPreviewDraftMode(false);
        await Promise.all([
          loadSiteRevisions(),
          logAdminActivity(
            'publish',
            revisionLabel || 'Website CMS',
            `Published website updates live (${revisionLabel || 'Full Site'})`
          ),
        ]);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'siteConfig/live');
      }
    },
    [draftSiteConfig, liveSiteConfig, loadSiteRevisions, logAdminActivity]
  );

  const discardDraftConfig = useCallback(async () => {
    try {
      if (draftSiteConfig) {
        await deleteDoc(doc(db, 'siteConfig', 'draft'));
      }
      setDraftSiteConfig(null);
      setPreviewDraftMode(false);
      await logAdminActivity('discard_draft', 'Website CMS', 'Discarded unpublished draft changes');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, 'siteConfig/draft');
    }
  }, [draftSiteConfig, logAdminActivity]);

  const restoreSiteRevision = useCallback(
    async (revision: SiteRevision) => {
      try {
        const payload = serializeSiteConfigPayload(revision.config);
        await setDoc(doc(db, 'siteConfig', 'draft'), {
          ...payload,
          updatedAt: serverTimestamp(),
        });
        setDraftSiteConfig(mergeSiteConfig(payload));
        await logAdminActivity(
          'restore_revision',
          'revisions',
          `Restored version "${revision.label}" into Draft for preview & publish`
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'siteConfig/draft');
      }
    },
    [logAdminActivity]
  );

  const deleteSiteRevision = useCallback(
    async (revisionId: string) => {
      try {
        await deleteDoc(doc(db, 'siteRevisions', revisionId));
        await loadSiteRevisions();
        await logAdminActivity('delete_revision', 'revisions', `Deleted saved revision ${revisionId}`);
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `siteRevisions/${revisionId}`);
      }
    },
    [loadSiteRevisions, logAdminActivity]
  );

  // --- Design Collections CRUD ---
  const seedStarterCollectionsToCloud = useCallback(async () => {
    try {
      const batch = writeBatch(db);
      DESIGN_COLLECTIONS.forEach((d, idx) => {
        if (!cloudCollections.some((c) => c.id === d.id)) {
          const { id, ...fields } = toCollectionRecord(d, idx);
          batch.set(doc(db, 'collections', id), {
            ...fields,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      });
      await batch.commit();
      await refreshCatalog();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'collections');
    }
  }, [cloudCollections, refreshCatalog]);

  const saveCollection = useCallback(
    async (col: Omit<DesignCollectionRecord, 'createdAt' | 'updatedAt'>, isNew: boolean) => {
      const id = isNew
        ? (col.id || makeSafeId('col')).replace(/[^a-zA-Z0-9_-]/g, '')
        : col.id.replace(/[^a-zA-Z0-9_-]/g, '');
      const pathStr = `collections/${id}`;
      try {
        const sanitized = {
          primaryBrand: col.primaryBrand,
          name: col.name.trim().slice(0, 120),
          shortLabel: (col.shortLabel || col.name).trim().slice(0, 60),
          japaneseTitle: col.japaneseTitle.trim().slice(0, 80),
          category: col.category.trim().slice(0, 60) || 'Streetwear',
          tagline: col.tagline.trim().slice(0, 200),
          description: col.description.trim().slice(0, 1500),
          editionNote: col.editionNote.trim().slice(0, 300),
          accentHex: col.accentHex.trim().slice(0, 20) || '#c9a24d',
          recommendedSilhouette: col.recommendedSilhouette,
          defaultColorName: col.defaultColorName.trim().slice(0, 60) || 'Obsidian Black',
          coverImageUrl: col.coverImageUrl.trim().slice(0, 500),
          frontArtworkUrl: col.frontArtworkUrl.trim().slice(0, 500),
          backArtworkUrl: col.backArtworkUrl.trim().slice(0, 500),
          sleeveArtworkUrl: col.sleeveArtworkUrl.trim().slice(0, 500),
          order: Math.max(-100, Math.min(1000, Number(col.order) || 0)),
          visible: Boolean(col.visible),
          featured: Boolean(col.featured),
          compareAtPriceNpr: Math.max(0, Math.min(10000000, Math.round(Number(col.compareAtPriceNpr) || 0))),
          fabricDetails: (col.fabricDetails || '').trim().slice(0, 2000),
          fitNotes: (col.fitNotes || '').trim().slice(0, 1500),
          printingDetails: (col.printingDetails || '').trim().slice(0, 1500),
          careInstructions: (col.careInstructions || '').trim().slice(0, 1500),
          shippingInfo: (col.shippingInfo || '').trim().slice(0, 1500),
          returnsInfo: (col.returnsInfo || '').trim().slice(0, 1500),
          galleryPhotos: Array.isArray(col.galleryPhotos)
            ? col.galleryPhotos.map((u) => u.trim().slice(0, 500)).filter(Boolean).slice(0, 10)
            : [],
          availableSizes: Array.isArray(col.availableSizes)
            ? col.availableSizes.map((s) => s.trim().slice(0, 40)).filter(Boolean).slice(0, 12)
            : [],
          availableColors: Array.isArray(col.availableColors)
            ? col.availableColors.map((c) => c.trim().slice(0, 60)).filter(Boolean).slice(0, 20)
            : [],
          availableTypes: Array.isArray(col.availableTypes)
            ? col.availableTypes.slice(0, 12)
            : [],
        };
        const exists = cloudCollections.some((c) => c.id === id);
        if (isNew || !exists) {
          await setDoc(doc(db, 'collections', id), {
            ...sanitized,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          await updateDoc(doc(db, 'collections', id), {
            ...sanitized,
            updatedAt: serverTimestamp(),
          });
        }
        await refreshCatalog();
      } catch (err) {
        handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, pathStr);
      }
    },
    [cloudCollections, refreshCatalog]
  );

  const deleteCollection = useCallback(
    async (collectionId: string) => {
      const pathStr = `collections/${collectionId}`;
      try {
        const isBuiltin = DESIGN_COLLECTIONS.some((d) => d.id === collectionId);
        if (isBuiltin) {
          // Soft-hide built-in collection so it stays recoverable
          const builtinIdx = DESIGN_COLLECTIONS.findIndex((d) => d.id === collectionId);
          const builtin = DESIGN_COLLECTIONS[builtinIdx];
          const existing = cloudCollections.find((c) => c.id === collectionId);
          const payload = existing
            ? { ...existing, visible: false }
            : { ...toCollectionRecord(builtin, builtinIdx), visible: false };
          const { id: _id, createdAt: _c, updatedAt: _u, ...fields } = payload as DesignCollectionRecord;
          if (existing) {
            await updateDoc(doc(db, 'collections', collectionId), {
              ...fields,
              updatedAt: serverTimestamp(),
            });
          } else {
            await setDoc(doc(db, 'collections', collectionId), {
              ...fields,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } else {
          await deleteDoc(doc(db, 'collections', collectionId));
        }
        await refreshCatalog();
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, pathStr);
      }
    },
    [cloudCollections, refreshCatalog]
  );

  const reorderCollections = useCallback(
    async (orderedIds: string[]) => {
      try {
        const batch = writeBatch(db);
        const byId = new Map(allDesignCollections.map((c) => [c.id, c]));
        orderedIds.forEach((id, index) => {
          const item = byId.get(id);
          if (!item) return;
          const exists = cloudCollections.some((c) => c.id === id);
          if (exists) {
            batch.update(doc(db, 'collections', id), {
              order: index,
              updatedAt: serverTimestamp(),
            });
          } else {
            batch.set(doc(db, 'collections', id), {
              primaryBrand: item.primaryBrand,
              name: item.name,
              shortLabel: item.shortLabel,
              japaneseTitle: item.japaneseTitle,
              category: item.category,
              tagline: item.tagline,
              description: item.description,
              editionNote: item.editionNote,
              accentHex: item.accentHex,
              recommendedSilhouette: item.recommendedSilhouette,
              defaultColorName: item.defaultColorName,
              coverImageUrl: item.coverImageUrl,
              frontArtworkUrl: item.frontArtworkUrl,
              backArtworkUrl: item.backArtworkUrl,
              sleeveArtworkUrl: item.sleeveArtworkUrl,
              order: index,
              visible: item.visible,
              featured: item.featured,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        });
        await batch.commit();
        await refreshCatalog();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'collections');
      }
    },
    [allDesignCollections, cloudCollections, refreshCatalog]
  );

  // --- Orders & Automatic Inventory Deduction ---
  const submitOrder = useCallback(
    async (payload: {
      customerName: string;
      phone: string;
      email: string;
      address: string;
      items: OrderItem[];
      subtotalNpr: number;
      discountNpr: number;
      couponCode: string;
      paymentMethod: PaymentMethod;
      notes: string;
    }): Promise<OrderRecord> => {
      const id = makeSafeId('ord');
      const orderNumber = `HB-${Date.now().toString(36).toUpperCase().slice(-6)}`;
      const subtotal = Math.max(0, Math.round(payload.subtotalNpr));
      const discount = Math.max(0, Math.min(subtotal, Math.round(payload.discountNpr)));
      const total = subtotal - discount;

      const orderData = {
        orderNumber,
        customerName: payload.customerName.trim().slice(0, 120),
        phone: payload.phone.trim().slice(0, 30),
        email: payload.email.trim().slice(0, 200),
        address: payload.address.trim().slice(0, 300),
        items: payload.items.slice(0, 30).map((it) => ({
          productId: it.productId.slice(0, 128),
          brand: it.brand,
          name: it.name.slice(0, 180),
          size: it.size.slice(0, 40),
          color: it.color.slice(0, 60),
          quantity: Math.max(1, Math.min(50, Math.round(it.quantity))),
          unitPriceNpr: Math.max(0, Math.round(it.unitPriceNpr)),
        })),
        subtotalNpr: subtotal,
        discountNpr: discount,
        couponCode: payload.couponCode.trim().toUpperCase().slice(0, 40),
        totalNpr: total,
        paymentMethod: payload.paymentMethod,
        paymentStatus: 'unpaid' as PaymentStatus,
        status: 'pending' as OrderStatus,
        stockDeducted: false,
        notes: payload.notes.trim().slice(0, 1000),
      };

      try {
        await setDoc(doc(db, 'orders', id), {
          ...orderData,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        if (isAdmin) {
          await loadOrders();
        }
        return { id, ...orderData };
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `orders/${id}`);
      }
    },
    [isAdmin, loadOrders]
  );

  const updateOrder = useCallback(
    async (
      orderId: string,
      updates: {
        status?: OrderStatus;
        paymentStatus?: PaymentStatus;
        paymentMethod?: PaymentMethod;
        notes?: string;
      },
      deductInventoryNow = false
    ) => {
      const pathStr = `orders/${orderId}`;
      try {
        const current = orders.find((o) => o.id === orderId);
        const shouldDeduct = Boolean(
          current &&
            !current.stockDeducted &&
            (deductInventoryNow || updates.status === 'confirmed')
        );

        const batch = writeBatch(db);
        const patch: Record<string, unknown> = {
          updatedAt: serverTimestamp(),
        };
        if (updates.status !== undefined) patch.status = updates.status;
        if (updates.paymentStatus !== undefined) patch.paymentStatus = updates.paymentStatus;
        if (updates.paymentMethod !== undefined) patch.paymentMethod = updates.paymentMethod;
        if (updates.notes !== undefined) patch.notes = updates.notes.trim().slice(0, 1000);

        if (shouldDeduct && current) {
          patch.stockDeducted = true;
          for (const item of current.items) {
            const key = makeInventoryKey(item.productId, item.color, item.size);
            const invItem = inventory.find((v) => v.id === key);
            if (invItem) {
              batch.update(doc(db, 'inventory', key), {
                stock: Math.max(0, invItem.stock - item.quantity),
                updatedAt: serverTimestamp(),
              });
            }
          }
          if (current.couponCode) {
            const couponId = sanitizeCouponId(current.couponCode);
            const coupon = discounts.find((d) => d.id === couponId);
            if (coupon) {
              batch.update(doc(db, 'discounts', couponId), {
                usedCount: coupon.usedCount + 1,
                updatedAt: serverTimestamp(),
              });
            }
          }
        }

        batch.update(doc(db, 'orders', orderId), patch);
        await batch.commit();
        await Promise.all([loadOrders(), shouldDeduct ? refreshCatalog() : Promise.resolve()]);
        if (shouldDeduct) await loadDiscounts();
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, pathStr);
      }
    },
    [orders, inventory, discounts, loadOrders, refreshCatalog, loadDiscounts]
  );

  const deleteOrder = useCallback(
    async (orderId: string) => {
      try {
        await deleteDoc(doc(db, 'orders', orderId));
        await loadOrders();
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `orders/${orderId}`);
      }
    },
    [loadOrders]
  );

  // --- Inventory ---
  const getInventoryRecordForVariant = useCallback(
    (productId: string, color: string, size: string): InventoryRecord | null => {
      const key = makeInventoryKey(productId, color, size);
      return inventory.find((v) => v.id === key) ?? null;
    },
    [inventory]
  );

  const getStockForVariant = useCallback(
    (productId: string, color: string, size: string): number | null => {
      const found = getInventoryRecordForVariant(productId, color, size);
      return found ? found.stock : null;
    },
    [getInventoryRecordForVariant]
  );

  // --- Customer Reviews ---
  const uploadReviewPhoto = useCallback(async (file: File): Promise<string> => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      throw new Error('Only JPEG, PNG, and WebP photos are allowed.');
    }
    if (file.size > 2 * 1024 * 1024) {
      throw new Error('Review photo must be under 2 MB.');
    }
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Could not read photo file.'));
      reader.readAsDataURL(file);
    });
    const reviewUploadUrl = resolveApiUrl('/api/review-upload');
    const res = await fetch(reviewUploadUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dataUrl }),
    });
    if (res.status === 405) {
      throw new Error(buildStaticHost405Message('POST', reviewUploadUrl));
    }
    const json = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
    if (!res.ok || !json.url) {
      throw new Error(json.error || `Photo upload failed (HTTP ${res.status}).`);
    }
    return json.url;
  }, []);

  const submitReview = useCallback(
    async (payload: {
      productId: string;
      brand: BrandId;
      authorName: string;
      authorPhotoUrl?: string;
      rating: number;
      title: string;
      comment: string;
      photoUrls: string[];
    }): Promise<ProductReview> => {
      const id = makeSafeId('rev');
      const safeAvatar = payload.authorPhotoUrl ? payload.authorPhotoUrl.trim().slice(0, 500) : '';
      const sanitized = {
        productId: payload.productId.trim().slice(0, 128),
        brand: payload.brand,
        authorName: payload.authorName.trim().slice(0, 80),
        ...(safeAvatar ? { authorPhotoUrl: safeAvatar } : {}),
        rating: Math.max(1, Math.min(5, Math.round(Number(payload.rating) || 5))),
        title: payload.title.trim().slice(0, 120),
        comment: payload.comment.trim().slice(0, 1500),
        photoUrls: payload.photoUrls.map((u) => u.trim().slice(0, 500)).filter(Boolean).slice(0, 4),
        verifiedPurchase: false,
        helpfulCount: 0,
      };
      try {
        await setDoc(doc(db, 'reviews', id), {
          ...sanitized,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        const created: ProductReview = {
          id,
          ...sanitized,
          createdAt: { seconds: Math.floor(Date.now() / 1000) },
          updatedAt: { seconds: Math.floor(Date.now() / 1000) },
        };
        setReviews((prev) => [created, ...prev]);
        return created;
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `reviews/${id}`);
        throw err;
      }
    },
    []
  );

  const updateReview = useCallback(
    async (
      reviewId: string,
      updates: { verifiedPurchase?: boolean; title?: string; comment?: string }
    ) => {
      try {
        const clean: Record<string, unknown> = { updatedAt: serverTimestamp() };
        if (typeof updates.verifiedPurchase === 'boolean') {
          clean.verifiedPurchase = updates.verifiedPurchase;
        }
        if (typeof updates.title === 'string') clean.title = updates.title.trim().slice(0, 120);
        if (typeof updates.comment === 'string') clean.comment = updates.comment.trim().slice(0, 1500);
        await updateDoc(doc(db, 'reviews', reviewId), clean);
        setReviews((prev) =>
          prev.map((r) => (r.id === reviewId ? { ...r, ...updates } : r))
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `reviews/${reviewId}`);
      }
    },
    []
  );

  const deleteReview = useCallback(async (reviewId: string) => {
    try {
      await deleteDoc(doc(db, 'reviews', reviewId));
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `reviews/${reviewId}`);
    }
  }, []);

  const saveInventoryItem = useCallback(
    async (item: Omit<InventoryRecord, 'id' | 'updatedAt'>) => {
      const id = makeInventoryKey(item.productId, item.color, item.size);
      try {
        const sanitized = {
          productId: item.productId.trim().slice(0, 128),
          productName: item.productName.trim().slice(0, 160),
          brand: item.brand,
          color: item.color.trim().slice(0, 60),
          size: item.size.trim().slice(0, 40),
          stock: Math.max(0, Math.min(100000, Math.round(Number(item.stock) || 0))),
          lowStockThreshold: Math.max(0, Math.min(10000, Math.round(Number(item.lowStockThreshold) || 3))),
        };
        const exists = inventory.some((v) => v.id === id);
        if (exists) {
          await updateDoc(doc(db, 'inventory', id), {
            productName: sanitized.productName,
            stock: sanitized.stock,
            lowStockThreshold: sanitized.lowStockThreshold,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(doc(db, 'inventory', id), {
            ...sanitized,
            updatedAt: serverTimestamp(),
          });
        }
        await refreshCatalog();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `inventory/${id}`);
      }
    },
    [inventory, refreshCatalog]
  );

  const deleteInventoryItem = useCallback(
    async (variantKey: string) => {
      try {
        await deleteDoc(doc(db, 'inventory', variantKey));
        await refreshCatalog();
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `inventory/${variantKey}`);
      }
    },
    [refreshCatalog]
  );

  // --- Discounts / Promo Codes ---
  const validateCoupon = useCallback(
    async (codeRaw: string, subtotalNpr: number) => {
      const codeId = sanitizeCouponId(codeRaw);
      if (codeId.length < 2) {
        return { valid: false, discountNpr: 0, error: 'Enter a valid promo code.' };
      }
      try {
        const snap = await getDoc(doc(db, 'discounts', codeId));
        if (!snap.exists()) {
          return { valid: false, discountNpr: 0, error: 'Promo code not found.' };
        }
        const coupon = { ...(snap.data() as Omit<DiscountCoupon, 'id'>), id: snap.id };
        if (!coupon.active) {
          return { valid: false, discountNpr: 0, error: 'This promo code is inactive.' };
        }
        if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < Date.now()) {
          return { valid: false, discountNpr: 0, error: 'This promo code has expired.' };
        }
        if (coupon.maxUses > 0 && coupon.usedCount >= coupon.maxUses) {
          return { valid: false, discountNpr: 0, error: 'Usage limit reached for this code.' };
        }
        if (subtotalNpr < coupon.minPurchaseNpr) {
          return {
            valid: false,
            discountNpr: 0,
            error: `Minimum order NPR ${coupon.minPurchaseNpr.toLocaleString('en-NP')} required.`,
          };
        }
        const discountNpr =
          coupon.type === 'percent'
            ? Math.min(subtotalNpr, Math.round((subtotalNpr * coupon.value) / 100))
            : Math.min(subtotalNpr, Math.round(coupon.value));
        return { valid: true, coupon, discountNpr };
      } catch {
        return { valid: false, discountNpr: 0, error: 'Unable to validate promo code right now.' };
      }
    },
    []
  );

  const saveDiscount = useCallback(
    async (coupon: Omit<DiscountCoupon, 'id' | 'createdAt' | 'updatedAt'>, isNew: boolean) => {
      const id = sanitizeCouponId(coupon.code);
      if (id.length < 2) throw new Error('Promo code must be at least 2 alphanumeric characters.');
      try {
        const sanitized = {
          code: id,
          description: coupon.description.trim().slice(0, 200),
          type: coupon.type,
          value:
            coupon.type === 'percent'
              ? Math.max(1, Math.min(100, Number(coupon.value) || 1))
              : Math.max(1, Math.min(1000000, Math.round(Number(coupon.value) || 1))),
          minPurchaseNpr: Math.max(0, Math.round(Number(coupon.minPurchaseNpr) || 0)),
          maxUses: Math.max(0, Math.round(Number(coupon.maxUses) || 0)),
          usedCount: Math.max(0, Math.round(Number(coupon.usedCount) || 0)),
          expiresAt: coupon.expiresAt.trim().slice(0, 40),
          active: Boolean(coupon.active),
        };
        const exists = discounts.some((d) => d.id === id);
        if (isNew || !exists) {
          await setDoc(doc(db, 'discounts', id), {
            ...sanitized,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          await updateDoc(doc(db, 'discounts', id), {
            ...sanitized,
            updatedAt: serverTimestamp(),
          });
        }
        await loadDiscounts();
      } catch (err) {
        handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, `discounts/${id}`);
      }
    },
    [discounts, loadDiscounts]
  );

  const deleteDiscount = useCallback(
    async (codeId: string) => {
      try {
        await deleteDoc(doc(db, 'discounts', codeId));
        await loadDiscounts();
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `discounts/${codeId}`);
      }
    },
    [loadDiscounts]
  );

  // --- Lookbook CRUD ---
  const saveLookbookItem = useCallback(
    async (item: Omit<LookbookItem, 'createdAt' | 'updatedAt'>, isNew: boolean) => {
      const id = isNew ? makeSafeId('look') : item.id.replace(/[^a-zA-Z0-9_-]/g, '');
      try {
        const sanitized = {
          brand: item.brand,
          title: item.title.trim().slice(0, 120),
          category: item.category.trim().slice(0, 60) || 'Campaign',
          caption: item.caption.trim().slice(0, 500),
          imageUrl: item.imageUrl.trim().slice(0, 500),
          order: Math.max(-100, Math.min(1000, Number(item.order) || 0)),
          featured: Boolean(item.featured),
        };
        const exists = lookbook.some((l) => l.id === id);
        if (isNew || !exists) {
          await setDoc(doc(db, 'lookbook', id), {
            ...sanitized,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          await updateDoc(doc(db, 'lookbook', id), {
            ...sanitized,
            updatedAt: serverTimestamp(),
          });
        }
        await refreshCatalog();
      } catch (err) {
        handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, `lookbook/${id}`);
      }
    },
    [lookbook, refreshCatalog]
  );

  const deleteLookbookItem = useCallback(
    async (itemId: string) => {
      try {
        await deleteDoc(doc(db, 'lookbook', itemId));
        await refreshCatalog();
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `lookbook/${itemId}`);
      }
    },
    [refreshCatalog]
  );

  // --- Persistent Media Upload & Library (ImageKit + Server Fallback) ---
  const uploadToBackend = useCallback(
    async (
      file: File,
      onProgress?: (pct: number, label: string) => void
    ): Promise<UploadedFileResult> => {
      const currentUser = auth.currentUser;
      if (!currentUser) {
        throw new Error('Please sign in as Admin before uploading photos.');
      }

      onProgress?.(10, `Optimizing ${file.name}...`);
      const dataUrl = await compressImageToDataUrl(file);
      const uploadUrl = resolveApiUrl('/api/upload');

      const postOnce = async (forceRefreshToken: boolean) => {
        const idToken = await currentUser.getIdToken(forceRefreshToken);
        onProgress?.(35, `Uploading ${file.name} to server...`);
        const controller = new AbortController();
        const timeoutId = window.setTimeout(() => controller.abort(), 35000);
        try {
          const res = await fetch(uploadUrl, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
              Authorization: `Bearer ${idToken}`,
            },
            body: JSON.stringify({ dataUrl }),
            signal: controller.signal,
          });
          const rawText = await res.text();
          let json: Partial<UploadedFileResult> & { error?: string } = {};
          if (rawText) {
            try {
              json = JSON.parse(rawText) as Partial<UploadedFileResult> & { error?: string };
            } catch {
              if (res.status === 405) {
                throw new Error(buildStaticHost405Message('POST', uploadUrl));
              }
              if (res.status === 404) {
                throw new Error(
                  `HTTP 404 Not Found on POST ${uploadUrl}. Backend upload route is unavailable on this host.`
                );
              }
              if (res.status === 413) {
                throw new Error('Image payload is too large for the server (HTTP 413). Please upload a photo under 4 MB.');
              }
              throw new Error(`Upload server returned a non-JSON response (HTTP ${res.status}) from POST ${uploadUrl}.`);
            }
          }
          return { res, json };
        } catch (err) {
          if (err instanceof Error && err.name === 'AbortError') {
            throw new Error('Upload timed out after 35 seconds. Please check your connection and retry.');
          }
          throw err;
        } finally {
          window.clearTimeout(timeoutId);
        }
      };

      let { res, json } = await postOnce(false);
      if (res.status === 401) {
        ({ res, json } = await postOnce(true));
      }

      if (res.status === 405) {
        throw new Error(json.error || buildStaticHost405Message('POST', uploadUrl));
      }
      if (!res.ok || !json.url) {
        throw new Error(json.error || `Image upload failed (HTTP ${res.status}) on POST ${uploadUrl}.`);
      }

      onProgress?.(100, 'Upload complete');
      const fallbackName = json.url.split('/').pop() || 'upload.jpg';
      return {
        filename: json.filename || fallbackName,
        url: json.url,
        mimeType: json.mimeType || resolveUploadImageMime(file) || 'image/jpeg',
        sizeBytes: json.sizeBytes ?? file.size,
      };
    },
    []
  );

  const uploadToImageKit = useCallback(
    async (
      file: File,
      folder: string,
      onProgress?: (pct: number, label: string) => void
    ): Promise<UploadedFileResult> => {
      const currentUser = auth.currentUser;
      if (!currentUser) {
        throw new Error('Please sign in as Admin before uploading photos.');
      }

      const detectedMime = resolveUploadImageMime(file);
      if (!detectedMime) {
        throw new Error(`Unsupported image type for "${file.name}". Please choose a JPG, PNG, or WebP image.`);
      }
      if (file.size <= 0) {
        throw new Error(`Selected image "${file.name}" is empty.`);
      }
      if (file.size > MAX_RAW_UPLOAD_BYTES) {
        throw new Error(`"${file.name}" is too large (${(file.size / (1024 * 1024)).toFixed(1)} MB). Maximum allowed size is 25 MB.`);
      }

      const authUrl = resolveApiUrl('/api/imagekit-auth');
      onProgress?.(5, 'Requesting secure upload signature...');

      const fetchAuthOnce = async (forceRefreshToken: boolean) => {
        const idToken = await currentUser.getIdToken(forceRefreshToken);
        const controller = new AbortController();
        const timeoutId = window.setTimeout(() => controller.abort(), 15000);
        try {
          const res = await fetch(authUrl, {
            method: 'GET',
            headers: {
              Accept: 'application/json',
              Authorization: `Bearer ${idToken}`,
            },
            signal: controller.signal,
          });
          const rawText = await res.text();
          let json: Partial<ImageKitAuthPayload> & { error?: string; code?: string } = {};
          if (rawText) {
            try {
              json = JSON.parse(rawText) as Partial<ImageKitAuthPayload> & { error?: string; code?: string };
            } catch {
              if (res.status === 405) {
                throw new Error(buildStaticHost405Message('GET', authUrl));
              }
              if (res.status === 404) {
                throw new Error(
                  `HTTP 404 Not Found on GET ${authUrl}. ImageKit auth endpoint is not deployed at this origin.`
                );
              }
              throw new Error(`Auth endpoint GET ${authUrl} returned HTTP ${res.status} with non-JSON output.`);
            }
          }
          return { res, json };
        } catch (err) {
          if (err instanceof Error && err.name === 'AbortError') {
            throw new Error(`Timed out waiting for ImageKit auth endpoint (GET ${authUrl}).`);
          }
          throw err;
        } finally {
          window.clearTimeout(timeoutId);
        }
      };

      let { res: authRes, json: authJson } = await fetchAuthOnce(false);
      if (authRes.status === 401) {
        ({ res: authRes, json: authJson } = await fetchAuthOnce(true));
      }

      if (authRes.status === 405) {
        throw new Error(authJson.error || buildStaticHost405Message('GET', authUrl));
      }
      if (authRes.status === 503 && authJson.code === 'IMAGEKIT_NOT_CONFIGURED') {
        throw new ImageKitNotConfiguredError(
          authJson.error || 'ImageKit is not configured on the server.'
        );
      }
      if (
        !authRes.ok ||
        !authJson.token ||
        !authJson.signature ||
        !authJson.expire ||
        !authJson.publicKey
      ) {
        throw new Error(
          authJson.error || `ImageKit auth failed (HTTP ${authRes.status}) on GET ${authUrl}.`
        );
      }

      let uploadPayload: Blob = file;
      let uploadMime = detectedMime;
      if (file.size > 4 * 1024 * 1024) {
        onProgress?.(12, `Optimizing large photo ${file.name}...`);
        const compressedDataUrl = await compressImageToDataUrl(file);
        uploadPayload = dataUrlToBlob(compressedDataUrl);
        if (
          uploadPayload.type === 'image/jpeg' ||
          uploadPayload.type === 'image/png' ||
          uploadPayload.type === 'image/webp'
        ) {
          uploadMime = uploadPayload.type;
        }
      }

      const safeFileName = sanitizeImageKitFileName(file.name, uploadMime);
      const formData = new FormData();
      formData.append('file', uploadPayload, safeFileName);
      formData.append('fileName', safeFileName);
      formData.append('publicKey', authJson.publicKey);
      formData.append('signature', authJson.signature);
      formData.append('expire', String(authJson.expire));
      formData.append('token', authJson.token);
      formData.append('useUniqueFileName', 'true');
      formData.append('folder', folder);

      onProgress?.(18, `Uploading ${file.name} to ImageKit...`);

      const ikResult = await new Promise<{
        url?: string;
        fileId?: string;
        name?: string;
        size?: number;
        fileType?: string;
      }>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('POST', IMAGEKIT_UPLOAD_URL, true);
        xhr.timeout = 60000;
        xhr.setRequestHeader('Accept', 'application/json');

        xhr.upload.onprogress = (evt) => {
          if (evt.lengthComputable && evt.total > 0) {
            const pct = Math.min(96, Math.max(18, Math.round(18 + (evt.loaded / evt.total) * 78)));
            onProgress?.(pct, `Uploading ${file.name}... ${pct}%`);
          }
        };

        xhr.onerror = () => {
          reject(new Error(`Network error uploading to ImageKit (${IMAGEKIT_UPLOAD_URL}). Check your connection and try again.`));
        };
        xhr.ontimeout = () => {
          reject(new Error('ImageKit upload timed out after 60 seconds. Please retry on a stronger connection.'));
        };
        xhr.onload = () => {
          let parsed: {
            url?: string;
            fileId?: string;
            name?: string;
            size?: number;
            fileType?: string;
            message?: string;
            help?: string;
          } = {};
          try {
            parsed = JSON.parse(xhr.responseText || '{}');
          } catch {
            // Keep empty parsed object for status fallback below
          }
          if (xhr.status >= 200 && xhr.status < 300 && parsed.url) {
            resolve(parsed);
            return;
          }
          const detail = [parsed.message, parsed.help].filter(Boolean).join(' ');
          reject(
            new Error(
              detail
                ? `ImageKit upload failed (HTTP ${xhr.status}): ${detail}`
                : `ImageKit upload failed (HTTP ${xhr.status}).`
            )
          );
        };

        // Do NOT set Content-Type manually: browser adds multipart/form-data boundary for mobile Safari & Chrome.
        xhr.send(formData);
      });

      onProgress?.(100, 'Upload complete');
      return {
        filename: ikResult.fileId || ikResult.name || safeFileName,
        url: ikResult.url!,
        mimeType: uploadMime,
        sizeBytes: ikResult.size ?? uploadPayload.size,
      };
    },
    []
  );

  const uploadMediaAsset = useCallback(
    async (
      file: File,
      meta?: {
        label?: string;
        category?: MediaAsset['category'];
        brand?: MediaAsset['brand'];
        altText?: string;
      },
      onProgress?: (pct: number, label: string) => void
    ): Promise<MediaAsset> => {
      const folder = `/${meta?.brand || 'collective'}/${meta?.category || 'other'}`;
      let uploaded: UploadedFileResult;
      try {
        uploaded = await uploadToImageKit(file, folder, onProgress);
      } catch (err) {
        if (err instanceof ImageKitNotConfiguredError) {
          // ImageKit credentials are not configured on the backend yet; use existing server storage upload.
          console.warn('ImageKit not configured on server, using /api/upload fallback:', err.message);
          uploaded = await uploadToBackend(file, onProgress);
        } else {
          throw err;
        }
      }

      const id = makeSafeId('med');
      const label = (meta?.label || file.name.replace(/\.[^.]+$/, '') || 'Uploaded Photo')
        .trim()
        .slice(0, 120);
      const category = meta?.category || 'other';
      const brand = meta?.brand || 'collective';
      const altText = (meta?.altText || label).trim().slice(0, 200);

      try {
        await setDoc(doc(db, 'media', id), {
          filename: uploaded.filename,
          url: uploaded.url,
          label,
          category,
          brand,
          mimeType: uploaded.mimeType,
          sizeBytes: uploaded.sizeBytes,
          altText,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `media/${id}`);
      }

      // Refresh the library list & log activity without failing an already-completed upload.
      try {
        await Promise.all([
          loadMediaAssets(),
          logAdminActivity('upload_media', 'media', `Uploaded ${category} image "${label}"`),
        ]);
      } catch {
        // Non-fatal: file and metadata are already persisted.
      }

      return {
        id,
        filename: uploaded.filename,
        url: uploaded.url,
        label,
        category,
        brand,
        mimeType: uploaded.mimeType,
        sizeBytes: uploaded.sizeBytes,
        altText,
      };
    },
    [uploadToImageKit, uploadToBackend, loadMediaAssets, logAdminActivity]
  );

  const uploadImageFile = useCallback(
    async (file: File): Promise<string> => {
      const asset = await uploadMediaAsset(file, { category: 'product', brand: 'collective' });
      return asset.url;
    },
    [uploadMediaAsset]
  );

  const updateMediaAssetMeta = useCallback(
    async (
      mediaId: string,
      updates: Pick<MediaAsset, 'label' | 'category' | 'brand' | 'altText'>
    ) => {
      try {
        await updateDoc(doc(db, 'media', mediaId), {
          label: updates.label.trim().slice(0, 120),
          category: updates.category,
          brand: updates.brand,
          altText: updates.altText.trim().slice(0, 200),
          updatedAt: serverTimestamp(),
        });
        await loadMediaAssets();
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `media/${mediaId}`);
      }
    },
    [loadMediaAssets]
  );

  const deleteMediaAsset = useCallback(
    async (asset: MediaAsset) => {
      const currentUser = auth.currentUser;
      if (!currentUser) throw new Error('Admin sign-in required.');

      if (asset.url.includes('ik.imagekit.io') && /^[A-Za-z0-9_-]{6,128}$/.test(asset.filename)) {
        const idToken = await currentUser.getIdToken();
        const delUrl = resolveApiUrl(`/api/imagekit-file/${encodeURIComponent(asset.filename)}`);
        const res = await fetch(delUrl, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${idToken}` },
        });
        if (!res.ok) {
          const json = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(json.error || `Could not remove file from ImageKit (HTTP ${res.status}).`);
        }
      } else if (asset.url.includes('firebasestorage.googleapis.com') || asset.filename.startsWith('uploads/')) {
        try {
          await deleteObject(storageRef(storage, asset.filename));
        } catch (err) {
          console.warn('Could not delete object from Firebase Storage:', err);
        }
      } else if (asset.filename) {
        const idToken = await currentUser.getIdToken();
        const delUrl = resolveApiUrl(`/api/media/${encodeURIComponent(asset.filename)}`);
        const res = await fetch(delUrl, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${idToken}` },
        });
        if (!res.ok) {
          const json = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(json.error || `Could not remove file from server (HTTP ${res.status}).`);
        }
      }
      try {
        await deleteDoc(doc(db, 'media', asset.id));
        await Promise.all([
          loadMediaAssets(),
          logAdminActivity('delete_media', 'media', `Deleted media asset "${asset.label}"`),
        ]);
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `media/${asset.id}`);
      }
    },
    [loadMediaAssets, logAdminActivity]
  );

  const uploadDesignAsset = useCallback(
    async (file: File): Promise<string> => {
      if (isAdmin && auth.currentUser) {
        try {
          const uploaded = await uploadToBackend(file);
          return uploaded.url;
        } catch {
          // fallback to dataUrl when offline
        }
      }
      return compressImageToDataUrl(file);
    },
    [isAdmin, uploadToBackend]
  );

  // --- Existing Starter Seed & CRUD ---
  const ensureStarterSeededForMutation = useCallback(
    async (excludeProductId?: string, excludeServiceId?: string, excludePortfolioId?: string) => {
      if (catalogSeeded) return;
      const batch = writeBatch(db);
      for (const p of STARTER_PRODUCTS) {
        if (p.id === excludeProductId) continue;
        if (!cloudProducts.some((c) => c.id === p.id)) {
          const { id, ...rest } = p;
          batch.set(doc(db, 'products', id), {
            ...rest,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      }
      for (const s of STARTER_SERVICES) {
        if (s.id === excludeServiceId) continue;
        if (!cloudServices.some((c) => c.id === s.id)) {
          const { id, ...rest } = s;
          batch.set(doc(db, 'services', id), {
            ...rest,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      }
      for (const pt of STARTER_PORTFOLIO) {
        if (pt.id === excludePortfolioId) continue;
        if (!cloudPortfolio.some((c) => c.id === pt.id)) {
          const { id, ...rest } = pt;
          batch.set(doc(db, 'portfolio', id), {
            ...rest,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      }
      batch.set(doc(db, 'meta', 'catalog'), {
        seeded: true,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      setCatalogSeeded(true);
    },
    [catalogSeeded, cloudProducts, cloudServices, cloudPortfolio]
  );

  const seedStarterCatalogToCloud = useCallback(async () => {
    try {
      await ensureStarterSeededForMutation();
      await seedStarterCollectionsToCloud();
      await refreshCatalog();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'meta/catalog');
    }
  }, [ensureStarterSeededForMutation, seedStarterCollectionsToCloud, refreshCatalog]);

  const saveProduct = useCallback(
    async (product: Omit<Product, 'createdAt' | 'updatedAt'>, isNew: boolean) => {
      const id = isNew ? makeSafeId(product.brand.slice(0, 2)) : product.id.replace(/[^a-zA-Z0-9_-]/g, '');
      const pathStr = `products/${id}`;
      try {
        const sanitizedPayload = {
          brand: product.brand,
          name: product.name.trim().slice(0, 120),
          description: product.description.trim().slice(0, 2000),
          category: product.category.trim().slice(0, 80),
          priceNpr: Math.max(1, Math.round(Number(product.priceNpr))),
          discountedPriceNpr:
            product.discountedPriceNpr > 0 && product.discountedPriceNpr < product.priceNpr
              ? Math.round(Number(product.discountedPriceNpr))
              : 0,
          images: product.images
            .filter((u) => typeof u === 'string' && u.trim().length > 0 && u.trim().length <= 500)
            .map((u) => u.trim())
            .slice(0, 10),
          sizes: product.sizes.filter((s) => typeof s === 'string' && s.trim().length > 0).slice(0, 12),
          colors: product.colors.filter((c) => typeof c === 'string' && c.trim().length > 0).slice(0, 12),
          available: Boolean(product.available),
          featured: Boolean(product.featured),
          story: product.story.trim().slice(0, 1500),
          svgVariant: (product.svgVariant || `${product.brand}-custom`).slice(0, 60),
        };
        const productRef = doc(db, 'products', id);
        const existingSnap = isNew ? null : await getDoc(productRef);
        if (isNew || !existingSnap?.exists()) {
          await setDoc(productRef, {
            ...sanitizedPayload,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          await updateDoc(productRef, {
            ...sanitizedPayload,
            updatedAt: serverTimestamp(),
          });
        }
        await refreshCatalog();
      } catch (err) {
        handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, pathStr);
      }
    },
    [refreshCatalog]
  );

  const updateProductImages = useCallback(
    async (product: Omit<Product, 'createdAt' | 'updatedAt'>, images: string[]) => {
      const id = product.id.replace(/[^a-zA-Z0-9_-]/g, '');
      if (!id) return;
      const sanitizedImages = images
        .filter((u) => typeof u === 'string' && u.trim().length > 0 && u.trim().length <= 500)
        .map((u) => u.trim())
        .slice(0, 10);
      const pathStr = `products/${id}`;
      const productRef = doc(db, 'products', id);
      try {
        const snap = await getDoc(productRef);
        if (!snap.exists()) {
          await saveProduct({ ...product, id, images: sanitizedImages }, false);
          return;
        }
        await updateDoc(productRef, {
          images: sanitizedImages,
          updatedAt: serverTimestamp(),
        });
        await refreshCatalog();
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, pathStr);
      }
    },
    [saveProduct, refreshCatalog]
  );

  const deleteProduct = useCallback(
    async (productId: string) => {
      const pathStr = `products/${productId}`;
      try {
        if (!catalogSeeded) await ensureStarterSeededForMutation(productId);
        if (cloudProducts.some((c) => c.id === productId) || catalogSeeded) {
          await deleteDoc(doc(db, 'products', productId));
        }
        await refreshCatalog();
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, pathStr);
      }
    },
    [catalogSeeded, cloudProducts, ensureStarterSeededForMutation, refreshCatalog]
  );

  const saveService = useCallback(
    async (service: Omit<MakeupService, 'createdAt' | 'updatedAt'>, isNew: boolean) => {
      const id = isNew ? makeSafeId('srv') : service.id.replace(/[^a-zA-Z0-9_-]/g, '');
      const pathStr = `services/${id}`;
      try {
        const sanitizedPayload = {
          brand: 'glasskin' as const,
          name: service.name.trim().slice(0, 120),
          category: service.category.trim().slice(0, 80),
          description: service.description.trim().slice(0, 2000),
          priceNpr: Math.max(1, Math.round(Number(service.priceNpr))),
          discountedPriceNpr:
            service.discountedPriceNpr > 0 && service.discountedPriceNpr < service.priceNpr
              ? Math.round(Number(service.discountedPriceNpr))
              : 0,
          duration: service.duration.trim().slice(0, 60),
          includes: service.includes.filter((i) => i.trim().length > 0).slice(0, 12),
          images: service.images.filter((u) => u.trim().length > 0).slice(0, 10),
          available: Boolean(service.available),
        };
        const existingCloud = cloudServices.find((c) => c.id === id);
        if (isNew || !existingCloud) {
          await setDoc(doc(db, 'services', id), {
            ...sanitizedPayload,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          const { brand: _omitBrand, ...updateFields } = sanitizedPayload;
          await updateDoc(doc(db, 'services', id), {
            ...updateFields,
            updatedAt: serverTimestamp(),
          });
        }
        await refreshCatalog();
      } catch (err) {
        handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, pathStr);
      }
    },
    [cloudServices, refreshCatalog]
  );

  const deleteService = useCallback(
    async (serviceId: string) => {
      const pathStr = `services/${serviceId}`;
      try {
        if (!catalogSeeded) await ensureStarterSeededForMutation(undefined, serviceId);
        if (cloudServices.some((c) => c.id === serviceId) || catalogSeeded) {
          await deleteDoc(doc(db, 'services', serviceId));
        }
        await refreshCatalog();
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, pathStr);
      }
    },
    [catalogSeeded, cloudServices, ensureStarterSeededForMutation, refreshCatalog]
  );

  const savePortfolioItem = useCallback(
    async (item: Omit<PortfolioItem, 'createdAt' | 'updatedAt'>, isNew: boolean) => {
      const id = isNew ? makeSafeId('port') : item.id.replace(/[^a-zA-Z0-9_-]/g, '');
      const pathStr = `portfolio/${id}`;
      try {
        const sanitized = {
          brand: 'glasskin' as const,
          title: item.title.trim().slice(0, 120),
          category: item.category.trim().slice(0, 60),
          caption: item.caption.trim().slice(0, 1000),
          beforeImage: item.beforeImage.trim().slice(0, 500),
          afterImage: item.afterImage.trim().slice(0, 500),
        };
        const existingCloud = cloudPortfolio.find((c) => c.id === id);
        if (isNew || !existingCloud) {
          await setDoc(doc(db, 'portfolio', id), {
            ...sanitized,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          const { brand: _omitBrand, ...updateFields } = sanitized;
          await updateDoc(doc(db, 'portfolio', id), {
            ...updateFields,
            updatedAt: serverTimestamp(),
          });
        }
        await refreshCatalog();
      } catch (err) {
        handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, pathStr);
      }
    },
    [cloudPortfolio, refreshCatalog]
  );

  const deletePortfolioItem = useCallback(
    async (itemId: string) => {
      const pathStr = `portfolio/${itemId}`;
      try {
        if (!catalogSeeded) await ensureStarterSeededForMutation(undefined, undefined, itemId);
        if (cloudPortfolio.some((c) => c.id === itemId) || catalogSeeded) {
          await deleteDoc(doc(db, 'portfolio', itemId));
        }
        await refreshCatalog();
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, pathStr);
      }
    },
    [catalogSeeded, cloudPortfolio, ensureStarterSeededForMutation, refreshCatalog]
  );

  const submitBooking = useCallback(
    async (booking: Omit<BookingEnquiry, 'id' | 'status' | 'createdAt' | 'updatedAt'>) => {
      const id = makeSafeId('bk');
      const pathStr = `bookings/${id}`;
      try {
        await setDoc(doc(db, 'bookings', id), {
          brand: 'glasskin',
          serviceId: booking.serviceId.replace(/[^a-zA-Z0-9_-]/g, '') || 'custom',
          serviceName: booking.serviceName.trim().slice(0, 120),
          customerName: booking.customerName.trim().slice(0, 100),
          phone: booking.phone.trim().slice(0, 30),
          eventDate: booking.eventDate.trim().slice(0, 40),
          notes: booking.notes.trim().slice(0, 1000),
          status: 'pending',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        if (isAdmin) await loadBookings();
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, pathStr);
      }
    },
    [isAdmin, loadBookings]
  );

  const updateBookingStatus = useCallback(
    async (bookingId: string, status: BookingStatus) => {
      try {
        await updateDoc(doc(db, 'bookings', bookingId), {
          status,
          updatedAt: serverTimestamp(),
        });
        await loadBookings();
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `bookings/${bookingId}`);
      }
    },
    [loadBookings]
  );

  // --- Cart ---
  const addToCart = useCallback((item: Omit<CartItem, 'key'>) => {
    const key = `${item.productId}__${item.size}__${item.color}`;
    setCart((prev) => {
      const existingIdx = prev.findIndex((i) => i.key === key);
      if (existingIdx >= 0) {
        const next = [...prev];
        next[existingIdx] = {
          ...next[existingIdx],
          quantity: next[existingIdx].quantity + item.quantity,
        };
        return next;
      }
      return [...prev, { ...item, key }];
    });
    setCartOpen(true);
  }, []);

  const updateCartQty = useCallback((key: string, quantity: number) => {
    setCart((prev) => {
      if (quantity <= 0) return prev.filter((i) => i.key !== key);
      return prev.map((i) => (i.key === key ? { ...i, quantity } : i));
    });
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);
  const cartCount = useMemo(() => cart.reduce((acc, item) => acc + item.quantity, 0), [cart]);
  const cartTotalNpr = useMemo(
    () => cart.reduce((acc, item) => acc + item.priceNpr * item.quantity, 0),
    [cart]
  );

  // --- Mockup Templates & Projects ---
  const saveMockupTemplate = useCallback(
    async (tpl: Omit<MockupTemplate, 'createdAt' | 'updatedAt'>, isNew: boolean) => {
      const id = isNew ? makeSafeId('tpl') : tpl.id.replace(/[^a-zA-Z0-9_-]/g, '');
      const pathStr = `mockupTemplates/${id}`;
      try {
        const sanitized = {
          name: tpl.name.trim().slice(0, 80),
          silhouette: tpl.silhouette,
          description: tpl.description.trim().slice(0, 400),
          priceNpr: Math.max(1, Math.round(Number(tpl.priceNpr))),
          allowedFabrics: tpl.allowedFabrics.filter((f) => f.trim().length > 0).slice(0, 10),
          allowedColors: tpl.allowedColors.filter((c) => c.trim().length > 0).slice(0, 20),
          active: Boolean(tpl.active),
        };
        const existsInCloud = cloudMockupTemplates.some((c) => c.id === id);
        if (isNew || !existsInCloud) {
          await setDoc(doc(db, 'mockupTemplates', id), {
            ...sanitized,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          await updateDoc(doc(db, 'mockupTemplates', id), {
            ...sanitized,
            updatedAt: serverTimestamp(),
          });
        }
        await refreshCatalog();
      } catch (err) {
        handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, pathStr);
      }
    },
    [cloudMockupTemplates, refreshCatalog]
  );

  const deleteMockupTemplate = useCallback(
    async (templateId: string) => {
      const pathStr = `mockupTemplates/${templateId}`;
      try {
        if (cloudMockupTemplates.some((c) => c.id === templateId)) {
          await deleteDoc(doc(db, 'mockupTemplates', templateId));
        } else {
          const starter = STARTER_MOCKUP_TEMPLATES.find((t) => t.id === templateId);
          if (starter) {
            const { id: _omitId, ...starterFields } = starter;
            await setDoc(doc(db, 'mockupTemplates', templateId), {
              ...starterFields,
              active: false,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        }
        await refreshCatalog();
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, pathStr);
      }
    },
    [cloudMockupTemplates, refreshCatalog]
  );

  const saveMockupProject = useCallback(
    async (project: Omit<MockupProject, 'createdAt' | 'updatedAt'>, isNew: boolean) => {
      const id = isNew ? makeSafeId('prj') : project.id.replace(/[^a-zA-Z0-9_-]/g, '');
      const clampTransform = (t: MockupProject['frontTransform']) => ({
        x: Math.max(-100, Math.min(100, Number(t.x) || 0)),
        y: Math.max(-100, Math.min(100, Number(t.y) || 0)),
        scale: Math.max(0.1, Math.min(3, Number(t.scale) || 0.7)),
        rotation: Math.max(-360, Math.min(360, Number(t.rotation) || 0)),
        opacity: Math.max(0, Math.min(1, Number(t.opacity) || 1)),
      });
      const isPersistedUrl = (u: string) => u.length <= 500 && !u.startsWith('data:');
      const rawScene = project.studioScene ?? getDefaultStudioScene(project.brand);

      if (
        isAdmin &&
        isPersistedUrl(project.frontArtworkUrl) &&
        isPersistedUrl(project.backArtworkUrl) &&
        isPersistedUrl(project.chestLogoUrl) &&
        isPersistedUrl(project.sleeveArtworkUrl) &&
        isPersistedUrl(rawScene.customBackgroundUrl)
      ) {
        try {
          const sanitized = {
            brand: project.brand,
            title: project.title.trim().slice(0, 120),
            templateId: project.templateId.replace(/[^a-zA-Z0-9_-]/g, '') || 'tpl-tshirt',
            templateName: project.templateName.trim().slice(0, 80),
            colorName: project.colorName.trim().slice(0, 60),
            colorHex: project.colorHex.trim().slice(0, 20),
            fabric: project.fabric.trim().slice(0, 60),
            priceNpr: Math.max(1, Math.round(Number(project.priceNpr))),
            frontArtworkUrl: project.frontArtworkUrl.slice(0, 500),
            backArtworkUrl: project.backArtworkUrl.slice(0, 500),
            chestLogoUrl: project.chestLogoUrl.slice(0, 500),
            sleeveArtworkUrl: project.sleeveArtworkUrl.slice(0, 500),
            frontTransform: clampTransform(project.frontTransform),
            backTransform: clampTransform(project.backTransform),
            chestTransform: clampTransform(project.chestTransform),
            sleeveTransform: clampTransform(project.sleeveTransform),
            studioScene: {
              presentationMode: rawScene.presentationMode,
              cameraAngle: rawScene.cameraAngle,
              backgroundId: rawScene.backgroundId.slice(0, 80),
              customBackgroundUrl: rawScene.customBackgroundUrl.slice(0, 500),
              lightingPreset: rawScene.lightingPreset.slice(0, 80),
              bgBlur: Math.max(0, Math.min(30, Math.round(Number(rawScene.bgBlur) || 0))),
              bgBrightness: Math.max(20, Math.min(150, Math.round(Number(rawScene.bgBrightness) || 80))),
              exportAspect: rawScene.exportAspect,
            },
          };
          const existsInCloud = cloudMockupProjects.some((c) => c.id === id);
          if (isNew || !existsInCloud) {
            await setDoc(doc(db, 'mockupProjects', id), {
              ...sanitized,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          } else {
            await updateDoc(doc(db, 'mockupProjects', id), {
              ...sanitized,
              updatedAt: serverTimestamp(),
            });
          }
          await loadMockupProjects();
          return;
        } catch (err) {
          handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, `mockupProjects/${id}`);
        }
      }

      const localRecord: MockupProject = { ...project, id };
      setLocalMockupProjects((prev) => {
        const next = [localRecord, ...prev.filter((p) => p.id !== id)].slice(0, 20);
        try {
          localStorage.setItem(LOCAL_PROJECTS_KEY, JSON.stringify(next));
        } catch {
          // ignore quota limit
        }
        return next;
      });
    },
    [isAdmin, cloudMockupProjects, loadMockupProjects]
  );

  const deleteMockupProject = useCallback(
    async (projectId: string) => {
      if (isAdmin && cloudMockupProjects.some((c) => c.id === projectId)) {
        try {
          await deleteDoc(doc(db, 'mockupProjects', projectId));
          await loadMockupProjects();
        } catch (err) {
          handleFirestoreError(err, OperationType.DELETE, `mockupProjects/${projectId}`);
        }
      }
      setLocalMockupProjects((prev) => {
        const next = prev.filter((p) => p.id !== projectId);
        try {
          localStorage.setItem(LOCAL_PROJECTS_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
    },
    [isAdmin, cloudMockupProjects, loadMockupProjects]
  );

  const value: StoreContextValue = {
    activePage,
    selectedProductId,
    selectedDesignId: activePage === 'design' ? selectedProductId : null,
    navigate,
    products,
    services,
    portfolio,
    bookings,
    catalogSeeded,
    loadingCatalog,
    liveSiteConfig,
    draftSiteConfig,
    effectiveSiteConfig,
    hasDraftChanges,
    previewDraftMode,
    setPreviewDraftMode,
    previewOverrideConfig,
    setPreviewOverrideConfig,
    saveDraftConfig,
    publishDraftConfig,
    discardDraftConfig,
    siteRevisions,
    activityLogs,
    loadSiteRevisions,
    loadActivityLogs,
    logAdminActivity,
    restoreSiteRevision,
    deleteSiteRevision,
    cloudCollections,
    designCollections,
    allDesignCollections,
    saveCollection,
    deleteCollection,
    reorderCollections,
    seedStarterCollectionsToCloud,
    orders,
    submitOrder,
    updateOrder,
    deleteOrder,
    inventory,
    getStockForVariant,
    getInventoryRecordForVariant,
    saveInventoryItem,
    deleteInventoryItem,
    reviews,
    uploadReviewPhoto,
    submitReview,
    updateReview,
    deleteReview,
    discounts,
    validateCoupon,
    saveDiscount,
    deleteDiscount,
    lookbook,
    saveLookbookItem,
    deleteLookbookItem,
    mediaAssets,
    uploadImageFile,
    uploadMediaAsset,
    updateMediaAssetMeta,
    deleteMediaAsset,
    uploadDesignAsset,
    authReady,
    user,
    isAdmin,
    admins,
    signInWithGoogle,
    signInWithEmail,
    sendPasswordReset,
    confirmResetCode,
    sendAdminVerificationEmail,
    signOutUser,
    addAdminUser,
    removeAdminUser,
    refreshCatalog,
    refreshAdminData,
    seedStarterCatalogToCloud,
    saveProduct,
    updateProductImages,
    deleteProduct,
    saveService,
    deleteService,
    savePortfolioItem,
    deletePortfolioItem,
    submitBooking,
    updateBookingStatus,
    cart,
    cartOpen,
    setCartOpen,
    searchOpen,
    setSearchOpen,
    wishlistIds,
    wishlistOpen,
    setWishlistOpen,
    accountOpen,
    setAccountOpen,
    toggleWishlist,
    isWishlisted,
    recentlyViewedIds,
    trackRecentlyViewed,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    cartCount,
    cartTotalNpr,
    mockupTemplates,
    mockupProjects,
    saveMockupTemplate,
    deleteMockupTemplate,
    saveMockupProject,
    deleteMockupProject,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}

export function useBrandProducts(brand: BrandId): Product[] {
  const { products } = useStore();
  return useMemo(() => products.filter((p) => p.brand === brand), [products, brand]);
}
