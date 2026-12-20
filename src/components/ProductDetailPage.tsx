import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Box,
  Check,
  ChevronDown,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  RotateCcw,
  Ruler,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
} from 'lucide-react';
import {
  BRAND_PROFILES,
  buildSingleProductWhatsAppUrl,
  formatNpr,
  getEffectivePrice,
} from '../data/brandConfig';
import { GARMENT_COLORS } from '../data/mockupConfig';
import { useStore } from '../context/StoreContext';
import { GarmentSilhouette } from '../types/store';
import { DEFAULT_APPAREL_SIZES, EXACT_CLOTHING_COLORS } from '../utils/designAdapter';
import { resolveAssetUrl } from '../utils/assetUrl';
import { BrandHeader } from './BrandHeader';
import { Garment3DStage } from './Garment3DStage';
import { ProductArtwork } from './ProductArtwork';
import { ProductReviewsSection } from './pdp/ProductReviewsSection';
import { SizeGuideModal } from './SizeGuideModal';

const STRICT_CLOTHING_SWATCHES: Record<(typeof EXACT_CLOTHING_COLORS)[number], string> = {
  Black: '#121215',
  White: '#f0ece4',
  Grey: '#6b7280',
};

function inferSilhouette(name: string, category: string): GarmentSilhouette {
  const combined = `${name} ${category}`.toLowerCase();
  if (combined.includes('hoodie') || combined.includes('crewneck') || combined.includes('sweatshirt')) {
    return 'hoodie';
  }
  if (combined.includes('long sleeve') || combined.includes('noragi') || combined.includes('jacket') || combined.includes('shell')) {
    return 'longsleeve';
  }
  return 'tshirt';
}

function resolveColorSwatch(colorName: string): string {
  const match = GARMENT_COLORS.find(
    (c) => c.name.toLowerCase() === colorName.toLowerCase()
  );
  if (match) return match.hex;
  const lower = colorName.toLowerCase();
  if (lower.includes('black') || lower.includes('obsidian') || lower.includes('sumi')) return '#121215';
  if (lower.includes('white') || lower.includes('ivory') || lower.includes('cream') || lower.includes('parchment')) return '#efeae0';
  if (lower.includes('charcoal') || lower.includes('slate') || lower.includes('grey') || lower.includes('gray')) return '#4a4c52';
  if (lower.includes('red') || lower.includes('crimson') || lower.includes('oxblood')) return '#6e1c20';
  if (lower.includes('gold') || lower.includes('amber') || lower.includes('bronze')) return '#b5924c';
  if (lower.includes('sage') || lower.includes('olive') || lower.includes('green')) return '#6b7f6e';
  if (lower.includes('stone') || lower.includes('sand') || lower.includes('natural') || lower.includes('beige')) return '#c8beae';
  if (lower.includes('brown') || lower.includes('earth')) return '#5e4738';
  return '#7c766d';
}

const EXCLUDED_SMALL_SIZES = new Set(['XS', 'S', 'M']);

export function ProductDetailPage() {
  const {
    products,
    selectedProductId,
    navigate,
    addToCart,
    setCartOpen,
    isWishlisted,
    toggleWishlist,
    getInventoryRecordForVariant,
    effectiveSiteConfig,
    reviews,
  } = useStore();

  const product = products.find((p) => p.id === selectedProductId) ?? null;

  const isApparelBrand = product ? product.brand === 'hellbound' || product.brand === 'draken' : false;
  const isClothingItem = Boolean(product && isApparelBrand && product.category !== 'Accessories');

  // Enforce strict L, XL, XXL ONLY for clothing — and never display XS, S, M anywhere
  const visibleSizes = useMemo(() => {
    if (!product) return [];
    const cleaned = product.sizes.filter(
      (s) => !EXCLUDED_SMALL_SIZES.has(s.trim().toUpperCase())
    );
    if (isClothingItem) {
      const onlyLPlus = DEFAULT_APPAREL_SIZES.filter((sz) =>
        cleaned.some((c) => c.trim().toUpperCase() === sz)
      );
      return onlyLPlus.length > 0 ? onlyLPlus : [...DEFAULT_APPAREL_SIZES];
    }
    return cleaned.length > 0 ? cleaned : ['Standard'];
  }, [product, isClothingItem]);

  // Enforce strict Black, White, Grey ONLY for Hell Bound & Draken clothing
  const visibleColors = useMemo(() => {
    if (!product) return [];
    if (isClothingItem) return [...EXACT_CLOTHING_COLORS];
    return product.colors;
  }, [product, isClothingItem]);

  const clothingSilhouette = useMemo<GarmentSilhouette>(() => {
    if (!product) return 'tshirt';
    return inferSilhouette(product.name, product.category);
  }, [product]);

  const gallerySlides = useMemo(() => {
    if (!product) return [];
    if (!isClothingItem) {
      return product.images.map((url, idx) => ({
        id: `photo-${idx}`,
        label: `View ${idx + 1}`,
        kind: 'photo' as const,
        imageUrl: url,
      }));
    }
    const uploaded = product.images
      .filter((u) => Boolean(u && u.trim()))
      .map((url, idx) => ({
        id: `photo-${idx}`,
        label: product.images.length > 1 ? `Photo ${idx + 1}` : 'Product Photo',
        kind: 'photo' as const,
        imageUrl: url,
      }));
    return [
      ...uploaded,
      {
        id: 'front-view',
        label: 'Front View',
        kind: 'mockup-front' as const,
        imageUrl: './assets/hoodie_clean_front.png',
      },
      {
        id: 'back-view',
        label: 'Back View',
        kind: 'mockup-back' as const,
        imageUrl: './assets/hoodie_clean_back.png',
      },
      {
        id: '360-view',
        label: '360° View',
        kind: '3d' as const,
        imageUrl: '',
      },
    ];
  }, [product, isClothingItem]);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [addedNotice, setAddedNotice] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [openAccordionId, setOpenAccordionId] = useState('');

  useEffect(() => {
    if (product) {
      setActiveImageIdx(0);
      setSelectedSize(visibleSizes[0] || 'Standard');
      setSelectedColor(visibleColors[0] || 'Natural');
      setQuantity(1);
      setAddedNotice(false);
      setSizeGuideOpen(false);
      setOpenAccordionId('');
    }
  }, [product?.id, visibleSizes, visibleColors]);

  if (!product) {
    return (
      <div className="min-h-screen bg-[#0b0b0d] text-white flex flex-col items-center justify-center p-6 space-y-4">
        <p className="font-luxury text-3xl">Product not found</p>
        <button
          type="button"
          onClick={() => navigate('landing')}
          className="px-6 py-2.5 bg-white text-black text-xs font-semibold uppercase tracking-wider"
        >
          Return to Three Doors
        </button>
      </div>
    );
  }

  const profile = BRAND_PROFILES[product.brand];
  const delivery = effectiveSiteConfig.delivery;
  const effective = getEffectivePrice(product.priceNpr, product.discountedPriceNpr);
  const hasDiscount = product.discountedPriceNpr > 0 && product.discountedPriceNpr < product.priceNpr;
  const isLight = product.brand === 'glasskin';
  const isDraken = product.brand === 'draken';
  const wishlisted = isWishlisted(product.id);

  const activeInv = getInventoryRecordForVariant(
    product.id,
    selectedColor || 'Signature',
    selectedSize || 'Standard'
  );
  const stockCount = activeInv ? activeInv.stock : null;
  const isOutOfStock = !product.available || (stockCount !== null && stockCount <= 0);
  const isLowStock = stockCount !== null && stockCount > 0 && stockCount <= (activeInv?.lowStockThreshold || 5);

  const isColorUnavailable = (colorName: string) => {
    const tracked = visibleSizes
      .map((sz) => getInventoryRecordForVariant(product.id, colorName, sz))
      .filter((r): r is NonNullable<typeof r> => r !== null);
    if (tracked.length === 0) return false;
    return tracked.every((r) => r.stock <= 0);
  };

  const isSizeUnavailable = (sz: string) => {
    const rec = getInventoryRecordForVariant(product.id, selectedColor || 'Signature', sz);
    return rec !== null && rec.stock <= 0;
  };

  const bgClass = isLight
    ? 'bg-[#faf7f1] text-[#221d15]'
    : isDraken
      ? 'bg-gradient-to-b from-[#090608] via-[#10070a] to-[#090608] text-[#efe5d0]'
      : 'bg-[#080706] text-[#ece6dc]';

  const dividerColor = isLight
    ? 'border-[#dfd3bc]'
    : isDraken
      ? 'border-[#c9a24d]/20'
      : 'border-[#b89258]/20';

  const accentText = isLight
    ? 'text-[#8d733e]'
    : isDraken
      ? 'text-[#c9a24d]'
      : 'text-[#d4b078]';

  const primaryBtn = isLight
    ? 'bg-[#221d15] hover:bg-[#383022] text-[#faf7f1] font-semibold'
    : isDraken
      ? 'bg-[#c9a24d] hover:bg-[#dab560] text-[#090608] font-bold'
      : 'bg-[#b89258] hover:bg-[#cca468] text-[#090807] font-bold';

  const selectedOptionStyle = isLight
    ? 'border-[#b89b5e] text-[#221d15] bg-[#f1e9d9]'
    : isDraken
      ? 'border-[#c9a24d] text-[#f5eedc] bg-[#1b0c10]'
      : 'border-[#b89258] text-[#f5efe6] bg-[#17120d]';

  const idleOptionStyle = isLight
    ? 'border-[#d8cbb2] text-[#5e5444] hover:border-[#b89b5e] hover:text-[#221d15]'
    : isDraken
      ? 'border-[#c9a24d]/25 text-[#c0b09a] hover:border-[#c9a24d]/70 hover:text-[#f5eedc]'
      : 'border-[#b89258]/20 text-[#b4a895] hover:border-[#b89258]/65 hover:text-[#f5efe6]';

  const productReviews = reviews.filter((r) => r.productId === product.id);
  const reviewCount = productReviews.length;
  const avgRating =
    reviewCount > 0
      ? productReviews.reduce((acc, r) => acc + r.rating, 0) / reviewCount
      : 0;

  const relatedProducts = products
    .filter((p) => p.id !== product.id && p.brand === product.brand)
    .slice(0, 4);

  const activePhoto = product.images[activeImageIdx] || product.images[0] || '';
  const activeSlide = gallerySlides[activeImageIdx] || gallerySlides[0];
  const selectedColorHex =
    selectedColor === 'Black' || selectedColor === 'White' || selectedColor === 'Grey'
      ? STRICT_CLOTHING_SWATCHES[selectedColor]
      : resolveColorSwatch(selectedColor);

  const deliverySummaryText = [
    `Delivery across Nepal (${delivery.locations}).`,
    `Kathmandu Valley: ${formatNpr(delivery.valleyChargeNpr)} (${delivery.valleyEstimate}).`,
    `Outside Valley: ${formatNpr(delivery.outsideChargeNpr)} (${delivery.outsideEstimate}).`,
    delivery.freeAboveNpr > 0
      ? `Free delivery on orders above ${formatNpr(delivery.freeAboveNpr)}.`
      : '',
    `Payments: ${delivery.codAvailable ? 'Cash on Delivery, ' : ''}${delivery.onlinePayments.join(', ')}.`,
  ]
    .filter(Boolean)
    .join('\n');

  const accordions = [
    {
      id: 'description',
      title: 'Product Description',
      content: product.description,
    },
    ...(product.story
      ? [
          {
            id: 'story',
            title: isLight ? 'Ingredients & Ritual' : 'Craft & Details',
            content: product.story,
          },
        ]
      : []),
    {
      id: 'delivery',
      title: 'Delivery & Payment',
      content: deliverySummaryText,
    },
    {
      id: 'returns',
      title: 'Returns & Exchanges',
      content: delivery.returnsPolicy,
    },
  ];

  const handleAdd = (openDrawerAfter = false) => {
    if (isOutOfStock) return;
    addToCart({
      productId: product.id,
      brand: product.brand,
      name: product.name,
      image: product.images[0] || '',
      svgVariant: product.svgVariant,
      priceNpr: effective,
      size: selectedSize || 'Standard',
      color: selectedColor || 'Natural',
      quantity,
    });
    if (openDrawerAfter) {
      setCartOpen(true);
    } else {
      setAddedNotice(true);
      window.setTimeout(() => setAddedNotice(false), 2200);
    }
  };

  const whatsappUrl = buildSingleProductWhatsAppUrl({
    brand: product.brand,
    productName: product.name,
    size: selectedSize || 'Standard',
    color: selectedColor || 'Natural',
    priceNpr: effective,
    quantity,
  }).replace(
    /wa\.me\/\d+/,
    `wa.me/${effectiveSiteConfig.brands[product.brand].whatsappNumber}`
  );

  return (
    <div className={`min-h-screen flex flex-col ${bgClass}`}>
      <BrandHeader
        mode={product.brand}
        navLinks={[
          { label: 'Home', onClick: () => navigate('landing') },
          { label: 'Shop', onClick: () => navigate(product.brand), active: true },
          { label: 'Collections', onClick: () => navigate(product.brand) },
          { label: 'About Us', onClick: () => navigate('about') },
          { label: 'Community', onClick: () => navigate('community') },
        ]}
      />

      <main className="max-w-[1320px] w-full mx-auto px-5 sm:px-10 py-8 sm:py-12 flex-1 space-y-10">
        <button
          type="button"
          onClick={() => navigate(product.brand)}
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] opacity-65 hover:opacity-100 transition-opacity"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to {profile.name}</span>
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-16 items-start">
          {/* 1. Mobile Product Name & Price (before gallery on mobile) */}
          <div className="lg:hidden space-y-2">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className={`text-[11px] uppercase tracking-[0.2em] ${accentText}`}>
                  {product.category}
                </p>
                <h1
                  className={`mt-1 text-3xl sm:text-4xl leading-tight text-balance ${
                    product.brand === 'hellbound'
                      ? 'font-biker uppercase font-bold tracking-wide'
                      : 'font-luxury font-medium'
                  }`}
                >
                  {product.name}
                </h1>
              </div>
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                className="p-2 opacity-75 hover:opacity-100"
              >
                <Heart className={`w-5 h-5 ${wishlisted ? `fill-current ${accentText}` : ''}`} />
              </button>
            </div>
            <div className="flex items-baseline gap-3 tabular-nums">
              <span className="text-2xl font-semibold">{formatNpr(effective)}</span>
              {hasDiscount && (
                <span className="text-sm opacity-45 line-through">
                  {formatNpr(product.priceNpr)}
                </span>
              )}
            </div>
          </div>

          {/* 2. Large Product Gallery + Vertical Left Thumbnails on Desktop */}
          <div className="lg:col-span-7 lg:sticky lg:top-24">
            <div className="flex flex-col-reverse md:flex-row gap-3.5 sm:gap-4 items-start">
              {gallerySlides.length > 1 && (
                <div className="w-full md:w-[96px] shrink-0 grid grid-cols-4 md:flex md:flex-col gap-2.5">
                  {gallerySlides.map((slide, idx) => (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => setActiveImageIdx(idx)}
                      className={`group flex flex-col items-center gap-1 border p-1 transition-all ${
                        idx === activeImageIdx
                          ? isLight
                            ? 'border-[#b89b5e] opacity-100'
                            : isDraken
                              ? 'border-[#c9a24d] opacity-100 bg-[#140b0e]'
                              : 'border-[#b89258] opacity-100 bg-[#14110e]'
                          : 'border-current/15 opacity-60 hover:opacity-95'
                      }`}
                    >
                      <div className="w-full aspect-square overflow-hidden bg-[#0c0a09] flex items-center justify-center">
                        {slide.kind === '3d' ? (
                          <div className="flex flex-col items-center justify-center gap-1 text-[10px] uppercase tracking-wider opacity-85">
                            <Box className={`w-5 h-5 ${accentText}`} />
                            <span>360°</span>
                          </div>
                        ) : (
                          <img
                            src={resolveAssetUrl(slide.imageUrl)}
                            alt={`${product.name} ${slide.label}`}
                            referrerPolicy="no-referrer"
                            className={`w-full h-full ${
                              slide.kind === 'photo' ? 'object-cover' : 'object-contain p-1.5'
                            }`}
                          />
                        )}
                      </div>
                      {isClothingItem && (
                        <span className="text-[10px] uppercase tracking-[0.12em] leading-tight truncate w-full text-center">
                          {slide.label}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}

              <div
                className={`flex-1 w-full aspect-[4/4.2] max-h-[600px] overflow-hidden border relative ${
                  isLight ? 'bg-[#f1ebe0] border-[#dfd3bc]' : 'bg-[#0c0a09] border-white/10'
                }`}
              >
                {isClothingItem && activeSlide?.kind === '3d' ? (
                  <Garment3DStage
                    brand={product.brand as 'hellbound' | 'draken'}
                    designName={product.name}
                    silhouette={clothingSilhouette}
                    silhouetteLabel={product.category}
                    colorName={selectedColor || 'Black'}
                    colorHex={selectedColorHex}
                    frontArtworkUrl={resolveAssetUrl(product.images[0] || '')}
                    backArtworkUrl={resolveAssetUrl(product.images[1] || product.images[0] || '')}
                    sleeveArtworkUrl=""
                  />
                ) : isClothingItem && (activeSlide?.kind === 'mockup-front' || activeSlide?.kind === 'mockup-back') ? (
                  <div className="w-full h-full relative flex items-center justify-center p-8 bg-[#0b0909]">
                    <img
                      src={resolveAssetUrl(activeSlide.imageUrl)}
                      alt={`${product.name} ${activeSlide.label}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain transition-all duration-200"
                      style={{
                        filter:
                          selectedColor === 'White'
                            ? 'brightness(1.22) contrast(0.95)'
                            : selectedColor === 'Grey'
                              ? 'brightness(0.72) saturate(0.1)'
                              : 'brightness(0.24) contrast(1.15)',
                      }}
                    />
                    <span className="absolute bottom-4 left-4 text-[11px] uppercase tracking-[0.18em] bg-black/75 px-3 py-1 text-[#f3ebd7]">
                      {activeSlide.label} · {selectedColor || 'Black'}
                    </span>
                  </div>
                ) : (
                  <ProductArtwork
                    brand={product.brand}
                    imageUrl={activeSlide?.imageUrl || activePhoto}
                    svgVariant={product.svgVariant}
                    alt={product.name}
                    className="w-full h-full"
                    hoverZoom={false}
                  />
                )}
              </div>
            </div>
          </div>

          {/* 1 (Desktop) + 3–9 Clean Unboxed Selection Panel */}
          <div className="lg:col-span-5 space-y-8">
            <div className={`hidden lg:block space-y-3 pb-6 border-b ${dividerColor}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <p className={`text-[11px] uppercase tracking-[0.22em] ${accentText}`}>
                    {profile.shortName} · {product.category}
                  </p>
                  <h1
                    className={`text-4xl xl:text-[2.75rem] leading-[1.06] text-balance ${
                      product.brand === 'hellbound'
                        ? 'font-biker uppercase font-bold tracking-wide'
                        : 'font-luxury font-medium'
                    }`}
                  >
                    {product.name}
                  </h1>
                </div>
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                  className="p-2 opacity-75 hover:opacity-100 shrink-0"
                >
                  <Heart className={`w-5 h-5 ${wishlisted ? `fill-current ${accentText}` : ''}`} />
                </button>
              </div>

              <div className="flex items-baseline gap-3 pt-1 tabular-nums">
                <span className="text-2xl sm:text-3xl font-semibold">
                  {formatNpr(effective)}
                </span>
                {hasDiscount && (
                  <span className="text-base opacity-45 line-through">
                    {formatNpr(product.priceNpr)}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs opacity-80">
                <a
                  href="#reviews"
                  className="inline-flex items-center gap-1.5 hover:underline underline-offset-4"
                >
                  <Star
                    className={`w-3.5 h-3.5 ${
                      reviewCount > 0 ? `fill-current ${accentText}` : 'opacity-35'
                    }`}
                  />
                  <span className="tabular-nums">
                    {reviewCount > 0
                      ? `${avgRating.toFixed(1)} (${reviewCount} ${reviewCount === 1 ? 'review' : 'reviews'})`
                      : 'No reviews yet'}
                  </span>
                </a>
                <span aria-hidden="true" className="opacity-35">·</span>
                <span
                  className={`font-medium ${
                    isOutOfStock
                      ? 'text-red-500'
                      : isLowStock
                        ? 'text-amber-500'
                        : isLight
                          ? 'text-emerald-700'
                          : 'text-emerald-400'
                  }`}
                >
                  {isOutOfStock
                    ? 'Out of Stock'
                    : isLowStock
                      ? `Low Stock · ${stockCount} left`
                      : 'In Stock'}
                </span>
              </div>
            </div>

            {/* Product Description & 3 Icon Benefits */}
            <div className="space-y-4">
              <p className="text-sm opacity-80 leading-relaxed">{product.description}</p>
              <ul className="grid grid-cols-1 gap-2.5 text-xs opacity-85">
                <li className="flex items-center gap-2.5">
                  <Sparkles className={`w-4 h-4 shrink-0 ${accentText}`} />
                  <span>
                    {isLight
                      ? 'Curated luxury quality inspired by Korean Zen rituals'
                      : 'Small-batch archival quality & finish'}
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <ShieldCheck className={`w-4 h-4 shrink-0 ${accentText}`} />
                  <span>Inspected and carefully packaged in Kathmandu</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Truck className={`w-4 h-4 shrink-0 ${accentText}`} />
                  <span>Delivery across Nepal · {delivery.valleyEstimate}</span>
                </li>
              </ul>
            </div>

            {/* Color Swatches (Strictly Black, White, Grey for Hell Bound & Draken clothing) */}
            {visibleColors.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="uppercase tracking-[0.18em] font-medium opacity-90">
                    {isLight ? 'Finish / Shade' : 'Color'}
                  </span>
                  <span className="opacity-70">{selectedColor}</span>
                </div>
                <div className="flex flex-wrap gap-3">
                  {visibleColors.map((color) => {
                    const selected = selectedColor === color;
                    const unavailable = isColorUnavailable(color);
                    const swatchHex =
                      color === 'Black' || color === 'White' || color === 'Grey'
                        ? STRICT_CLOTHING_SWATCHES[color]
                        : resolveColorSwatch(color);
                    return (
                      <button
                        key={color}
                        type="button"
                        title={unavailable ? `${color} (Unavailable)` : color}
                        aria-label={`${color}${unavailable ? ' unavailable' : ''}`}
                        onClick={() => setSelectedColor(color)}
                        className={`relative w-8 h-8 rounded-full transition-transform ${
                          selected
                            ? isLight
                              ? 'ring-2 ring-offset-2 ring-offset-[#faf8f4] ring-[#1f241f]'
                              : isDraken
                                ? 'ring-2 ring-offset-2 ring-offset-[#090807] ring-[#c9a24d]'
                                : 'ring-2 ring-offset-2 ring-offset-[#09090b] ring-[#b89258]'
                            : 'ring-1 ring-current/25 hover:scale-105'
                        } ${unavailable ? 'opacity-35' : ''}`}
                        style={{ backgroundColor: swatchHex }}
                      >
                        {unavailable && (
                          <span className="absolute inset-0 flex items-center justify-center">
                            <span className="block w-full h-[1.5px] bg-red-500 rotate-45" />
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Size Selection (Strictly L, XL, XXL in one row for apparel!) */}
            {visibleSizes.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="uppercase tracking-[0.18em] font-medium opacity-90">
                    {isLight ? 'Size / Format' : 'Size'}
                  </span>
                  {isApparelBrand && product.category !== 'Accessories' && (
                    <button
                      type="button"
                      onClick={() => setSizeGuideOpen(true)}
                      className={`inline-flex items-center gap-1.5 underline underline-offset-4 opacity-80 hover:opacity-100 ${accentText}`}
                    >
                      <Ruler className="w-3.5 h-3.5" />
                      <span>Size Guide</span>
                    </button>
                  )}
                </div>
                <div
                  className={`grid gap-2.5 ${
                    visibleSizes.length <= 3 ? 'grid-cols-3' : 'grid-cols-2 sm:grid-cols-3'
                  }`}
                >
                  {visibleSizes.map((size) => {
                    const selected = selectedSize === size;
                    const unavailable = isSizeUnavailable(size);
                    return (
                      <button
                        key={size}
                        type="button"
                        disabled={unavailable}
                        onClick={() => setSelectedSize(size)}
                        className={`min-h-[46px] px-3 text-xs font-semibold uppercase tracking-[0.16em] border transition-colors ${
                          unavailable
                            ? 'opacity-30 line-through cursor-not-allowed border-current/15'
                            : selected
                              ? selectedOptionStyle
                              : idleOptionStyle
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div className="flex items-center justify-between pt-1">
              <span className="text-xs uppercase tracking-[0.18em] font-medium opacity-90">
                Quantity
              </span>
              <div className={`inline-flex items-center border ${dividerColor}`}>
                <button
                  type="button"
                  disabled={quantity <= 1 || isOutOfStock}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="p-3 hover:bg-current/5 disabled:opacity-35 transition-colors"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-11 text-center text-sm font-medium tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  disabled={isOutOfStock || (stockCount !== null && quantity >= stockCount)}
                  onClick={() =>
                    setQuantity((q) =>
                      stockCount !== null ? Math.min(stockCount, q + 1) : Math.min(20, q + 1)
                    )
                  }
                  aria-label="Increase quantity"
                  className="p-3 hover:bg-current/5 disabled:opacity-35 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Two Primary Buttons + Secondary WhatsApp Text Link */}
            <div className="space-y-3 pt-2">
              <button
                type="button"
                disabled={isOutOfStock}
                onClick={() => handleAdd(false)}
                className={`w-full py-4 px-6 uppercase tracking-[0.18em] text-xs inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-40 ${primaryBtn}`}
              >
                {addedNotice && <Check className="w-4 h-4" />}
                <span>
                  {isOutOfStock
                    ? 'Out of Stock'
                    : addedNotice
                      ? 'Added to Cart'
                      : 'Add to Cart'}
                </span>
              </button>

              <button
                type="button"
                disabled={isOutOfStock}
                onClick={() => handleAdd(true)}
                className="w-full py-4 px-6 border border-current/35 hover:border-current text-xs font-semibold uppercase tracking-[0.18em] transition-colors disabled:opacity-40"
              >
                Buy Now — {formatNpr(effective * quantity)}
              </button>

              <div className="pt-1 text-center">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs opacity-65 hover:opacity-100 underline underline-offset-4 transition-opacity"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Prefer to order via WhatsApp?</span>
                </a>
              </div>
            </div>

            {/* Expandable Information Accordions */}
            <div className={`divide-y border-t border-b pt-1 ${dividerColor}`}>
              {accordions.map((item) => {
                const isOpen = openAccordionId === item.id;
                return (
                  <div key={item.id} className={dividerColor}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenAccordionId(isOpen ? '' : item.id)}
                      className="w-full py-4 flex items-center justify-between gap-4 text-left hover:opacity-90 transition-opacity"
                    >
                      <span className="text-xs font-medium uppercase tracking-[0.16em]">
                        {item.title}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 opacity-100' : 'opacity-50'
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="pb-5 text-sm opacity-75 leading-relaxed whitespace-pre-line">
                        {item.content}
                      </div>
                    )}
                  </div>
                );
              })}

              {isApparelBrand && product.category !== 'Accessories' && (
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="w-full py-4 flex items-center justify-between gap-4 text-left hover:opacity-90 transition-opacity"
                >
                  <span className="text-xs font-medium uppercase tracking-[0.16em]">
                    Size Guide (L, XL, XXL)
                  </span>
                  <Ruler className="w-4 h-4 opacity-50" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* 3 Horizontal Shopping Benefit Items */}
        <section className={`border-t border-b py-8 grid grid-cols-1 md:grid-cols-3 gap-6 ${dividerColor}`}>
          <div className="flex items-start gap-3.5">
            <RotateCcw className={`w-5 h-5 shrink-0 mt-0.5 ${accentText}`} />
            <div className="space-y-1">
              <h3 className="text-xs font-semibold uppercase tracking-[0.16em]">Easy Returns</h3>
              <p className="text-xs opacity-70 leading-relaxed">
                Simple exchange support within 7 days for eligible unopened items.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <Truck className={`w-5 h-5 shrink-0 mt-0.5 ${accentText}`} />
            <div className="space-y-1">
              <h3 className="text-xs font-semibold uppercase tracking-[0.16em]">
                {delivery.freeAboveNpr > 0
                  ? `Free Shipping Above ${formatNpr(delivery.freeAboveNpr)}`
                  : 'Reliable Nepal Delivery'}
              </h3>
              <p className="text-xs opacity-70 leading-relaxed">
                Valley: {delivery.valleyEstimate} ({formatNpr(delivery.valleyChargeNpr)}) · Outside: {delivery.outsideEstimate}.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <ShieldCheck className={`w-5 h-5 shrink-0 mt-0.5 ${accentText}`} />
            <div className="space-y-1">
              <h3 className="text-xs font-semibold uppercase tracking-[0.16em]">Secure Checkout</h3>
              <p className="text-xs opacity-70 leading-relaxed">
                {delivery.codAvailable ? 'Cash on Delivery & ' : ''}verified digital payments via {delivery.onlinePayments.join(', ')}.
              </p>
            </div>
          </div>
        </section>

        {/* Customer Reviews */}
        <ProductReviewsSection
          productId={product.id}
          brand={product.brand}
          designName={product.name}
        />

        {/* You May Also Like */}
        {relatedProducts.length > 0 && (
          <section className={`border-t pt-14 space-y-8 ${dividerColor}`}>
            <h2
              className={`${
                product.brand === 'hellbound' ? 'font-biker uppercase' : 'font-luxury'
              } text-3xl font-semibold`}
            >
              You May Also Like
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-7">
              {relatedProducts.map((rel) => {
                const relPrice = getEffectivePrice(rel.priceNpr, rel.discountedPriceNpr);
                return (
                  <div
                    key={rel.id}
                    className={`group flex flex-col gap-3 border p-2.5 transition-colors ${
                      isLight
                        ? 'border-[#dfd3bc] bg-[#f4eee3] hover:border-[#b89b5e]'
                        : isDraken
                          ? 'border-[#c9a24d]/15 bg-[#12080b]/70 hover:border-[#c9a24d]/45'
                          : 'border-[#b89258]/15 bg-[#0f0d0b] hover:border-[#b89258]/45'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => navigate('product', rel.id)}
                      className={`aspect-[4/4.2] w-full overflow-hidden ${
                        isLight ? 'bg-[#ebe2d2]' : 'bg-[#0a0808]'
                      }`}
                    >
                      <ProductArtwork
                        brand={rel.brand}
                        imageUrl={rel.images[0]}
                        svgVariant={rel.svgVariant}
                        alt={rel.name}
                        className="w-full h-full"
                      />
                    </button>
                    <div className="space-y-1 px-1 pb-1">
                      <p className="text-[10px] uppercase tracking-[0.16em] opacity-55">
                        {rel.category}
                      </p>
                      <button
                        type="button"
                        onClick={() => navigate('product', rel.id)}
                        className="text-left block w-full"
                      >
                        <h3 className="text-sm sm:text-base font-medium group-hover:underline underline-offset-4 line-clamp-1">
                          {rel.name}
                        </h3>
                      </button>
                      <div className="flex items-center justify-between gap-2 pt-1.5">
                        <span className={`text-xs sm:text-sm font-semibold tabular-nums ${accentText}`}>
                          {formatNpr(relPrice)}
                        </span>
                        <button
                          type="button"
                          onClick={() => navigate('product', rel.id)}
                          className={`px-3 py-1.5 border text-[10px] uppercase tracking-[0.14em] transition-colors ${idleOptionStyle}`}
                        >
                          View
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </main>

      <SizeGuideModal
        open={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        brand={product.brand}
        productCategory={product.category}
        productName={product.name}
        availableSizes={visibleSizes}
        selectedSize={selectedSize}
        onSelectSize={(sz) => setSelectedSize(sz)}
      />
    </div>
  );
}
