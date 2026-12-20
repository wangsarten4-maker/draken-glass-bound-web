import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  Ruler,
  Star,
} from 'lucide-react';
import {
  buildSingleProductWhatsAppUrl,
  formatNpr,
} from '../data/brandConfig';
import { LIGHT_GARMENT_COLORS } from '../data/designCollections';
import {
  GARMENT_COLORS,
  STARTER_MOCKUP_TEMPLATES,
} from '../data/mockupConfig';
import { resolveBrandBackground } from '../data/studioEnvironments';
import { useStore } from '../context/StoreContext';
import { GarmentSilhouette } from '../types/store';
import { resolveAssetUrl } from '../utils/assetUrl';
import {
  DEFAULT_APPAREL_SIZES,
  DEFAULT_CORE_SILHOUETTES,
  UnifiedDesignCollection,
  normalizeApparelSizes,
} from '../utils/designAdapter';
import { BrandHeader } from './BrandHeader';
import { ProductGallery } from './pdp/ProductGallery';
import { ProductReviewsSection } from './pdp/ProductReviewsSection';
import { SizeGuideModal } from './SizeGuideModal';

const DISPLAY_TYPE_LABELS: Partial<Record<GarmentSilhouette, string>> = {
  tshirt: 'T-Shirt',
  'oversized-tee': 'Oversized Tee',
  hoodie: 'Hoodie',
  'oversized-hoodie': 'Oversized Hoodie',
  'cropped-hoodie': 'Cropped Hoodie',
  sweatshirt: 'Sweatshirt',
  longsleeve: 'Long Sleeve',
  polo: 'Polo Shirt',
};

interface AccordionSection {
  id: string;
  title: string;
  content: string;
}

export function DesignDetailPage() {
  const {
    selectedDesignId,
    selectedProductId,
    navigate,
    mockupTemplates,
    designCollections,
    getInventoryRecordForVariant,
    effectiveSiteConfig,
    reviews,
    isWishlisted,
    toggleWishlist,
    recentlyViewedIds,
    trackRecentlyViewed,
    addToCart,
    setCartOpen,
  } = useStore();

  const design = useMemo(() => {
    const targetId = selectedDesignId ?? selectedProductId;
    return (
      designCollections.find((d) => d.id === targetId) ?? designCollections[0]
    );
  }, [designCollections, selectedDesignId, selectedProductId]);

  const brand = design.primaryBrand;
  const isDraken = brand === 'draken';
  const delivery = effectiveSiteConfig.delivery;

  useEffect(() => {
    trackRecentlyViewed(design.id);
  }, [design.id, trackRecentlyViewed]);

  // Clothing types (strictly admin-allowed, defaulting to the 8 requested silhouettes)
  const activeTemplates = useMemo(() => {
    const source = mockupTemplates.length > 0 ? mockupTemplates : STARTER_MOCKUP_TEMPLATES;
    const bySilhouette = new Map(source.filter((t) => t.active).map((t) => [t.silhouette, t]));
    const allowedList =
      design.availableTypes && design.availableTypes.length > 0
        ? design.availableTypes
        : DEFAULT_CORE_SILHOUETTES;

    const mapped = allowedList.map((sil) => {
      const found =
        bySilhouette.get(sil) ??
        STARTER_MOCKUP_TEMPLATES.find((t) => t.silhouette === sil);
      if (!found) return null;
      return {
        ...found,
        displayName: DISPLAY_TYPE_LABELS[sil] ?? found.name,
      };
    });
    const valid = mapped.filter((t): t is NonNullable<typeof t> => t !== null);
    if (valid.length > 0) return valid;

    return DEFAULT_CORE_SILHOUETTES.map((sil) => {
      const found = STARTER_MOCKUP_TEMPLATES.find((t) => t.silhouette === sil)!;
      return {
        ...found,
        displayName: DISPLAY_TYPE_LABELS[sil] ?? found.name,
      };
    });
  }, [mockupTemplates, design.availableTypes]);

  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(() => {
    const preferred = activeTemplates.find((t) => t.silhouette === design.recommendedSilhouette);
    return (preferred ?? activeTemplates[0]).id;
  });

  const activeTemplate = useMemo(
    () =>
      activeTemplates.find((t) => t.id === selectedTemplateId) ??
      activeTemplates.find((t) => t.silhouette === design.recommendedSilhouette) ??
      activeTemplates[0],
    [activeTemplates, selectedTemplateId, design.recommendedSilhouette]
  );

  // Colors filtered by template & admin per-design settings
  const availableColors = useMemo(() => {
    const templateAllowed = new Set(activeTemplate.allowedColors);
    let filtered = GARMENT_COLORS.filter((c) => templateAllowed.has(c.name));
    if (design.availableColors && design.availableColors.length > 0) {
      const designAllowed = new Set(design.availableColors);
      const intersected = filtered.filter((c) => designAllowed.has(c.name));
      if (intersected.length > 0) {
        filtered = intersected;
      } else {
        const directMatch = GARMENT_COLORS.filter((c) => designAllowed.has(c.name));
        if (directMatch.length > 0) filtered = directMatch;
      }
    }
    return filtered.length > 0 ? filtered : GARMENT_COLORS;
  }, [activeTemplate, design.availableColors]);

  // Sizes STRICTLY limited to L, XL, XXL
  const availableSizes = useMemo(
    () => normalizeApparelSizes(design.availableSizes),
    [design.availableSizes]
  );

  const [selectedColorName, setSelectedColorName] = useState<string>(design.defaultColorName);
  const activeColor = useMemo(
    () =>
      availableColors.find((c) => c.name === selectedColorName) ??
      availableColors[0] ??
      GARMENT_COLORS[0],
    [availableColors, selectedColorName]
  );

  const [selectedSize, setSelectedSize] = useState<string>(() =>
    availableSizes.includes('L') ? 'L' : availableSizes[0] ?? 'L'
  );
  const [quantity, setQuantity] = useState<number>(1);
  const [sizeGuideOpen, setSizeGuideOpen] = useState<boolean>(false);
  const [addedNotice, setAddedNotice] = useState<boolean>(false);
  const [openAccordionId, setOpenAccordionId] = useState<string>('');

  useEffect(() => {
    const preferredTpl =
      activeTemplates.find((t) => t.silhouette === design.recommendedSilhouette) ??
      activeTemplates[0];
    setSelectedTemplateId(preferredTpl.id);
    setSelectedColorName(design.defaultColorName);
    setSelectedSize(availableSizes.includes('L') ? 'L' : availableSizes[0] ?? 'L');
    setQuantity(1);
    setAddedNotice(false);
    setOpenAccordionId('');
  }, [
    design.id,
    design.defaultColorName,
    design.recommendedSilhouette,
    activeTemplates,
    availableSizes,
  ]);

  const variantProductId = `${design.id}__${activeTemplate.silhouette}`;

  const resolveVariantRecord = (colorName: string, sizeName: string) =>
    getInventoryRecordForVariant(variantProductId, colorName, sizeName) ??
    getInventoryRecordForVariant(design.id, colorName, sizeName);

  const activeInventory = resolveVariantRecord(activeColor.name, selectedSize);
  const stockCount = activeInventory ? activeInventory.stock : null;
  const lowThreshold = activeInventory ? Math.max(1, activeInventory.lowStockThreshold || 5) : 5;
  const isOutOfStock = stockCount !== null && stockCount <= 0;
  const isLowStock = stockCount !== null && stockCount > 0 && stockCount <= lowThreshold;

  useEffect(() => {
    if (stockCount !== null && stockCount > 0 && quantity > stockCount) {
      setQuantity(stockCount);
    }
  }, [stockCount, quantity]);

  const isLightGarment = LIGHT_GARMENT_COLORS.has(activeColor.name);
  const artworks = useMemo(() => design.getArtworks(isLightGarment), [design, isLightGarment]);

  const unitPriceNpr = activeTemplate.priceNpr;
  const compareAtPrice =
    design.compareAtPriceNpr && design.compareAtPriceNpr > unitPriceNpr
      ? design.compareAtPriceNpr
      : 0;
  const discountPercent =
    compareAtPrice > 0
      ? Math.round(((compareAtPrice - unitPriceNpr) / compareAtPrice) * 100)
      : 0;

  const designReviews = useMemo(
    () => reviews.filter((r) => r.productId === design.id),
    [reviews, design.id]
  );
  const reviewCount = designReviews.length;
  const avgRating =
    reviewCount > 0
      ? designReviews.reduce((acc, r) => acc + r.rating, 0) / reviewCount
      : 0;

  const wishlisted = isWishlisted(design.id);

  const isColorSoldOut = (colorName: string): boolean => {
    const recs = DEFAULT_APPAREL_SIZES.map((sz) => resolveVariantRecord(colorName, sz));
    const tracked = recs.filter((r): r is NonNullable<typeof r> => r !== null);
    if (tracked.length === 0) return false;
    return tracked.every((r) => r.stock <= 0);
  };

  const isSizeSoldOut = (sizeName: string): boolean => {
    const rec = resolveVariantRecord(activeColor.name, sizeName);
    return rec !== null && rec.stock <= 0;
  };

  const handleAddToCart = (openDrawerAfter = false) => {
    if (isOutOfStock) return;
    addToCart({
      productId: variantProductId,
      brand,
      name: `${design.name} — ${activeTemplate.displayName}`,
      image: artworks.frontUrl,
      svgVariant: `${brand}-${activeTemplate.silhouette}`,
      priceNpr: unitPriceNpr,
      size: selectedSize,
      color: activeColor.name,
      quantity: Math.max(1, quantity),
    });
    if (openDrawerAfter) {
      setCartOpen(true);
    } else {
      setAddedNotice(true);
      window.setTimeout(() => setAddedNotice(false), 2200);
    }
  };

  // Expandable Delivery, Description, Fabric, Care & Returns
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

  const accordions: AccordionSection[] = useMemo(
    () => [
      {
        id: 'description',
        title: 'Product Description',
        content: `${design.description}\n\n${design.editionNote}`,
      },
      {
        id: 'fabric',
        title: 'Fabric & Material',
        content: design.fabricDetails,
      },
      {
        id: 'care',
        title: 'Care Instructions',
        content: design.careInstructions,
      },
      {
        id: 'delivery',
        title: 'Delivery & Payment',
        content: deliverySummaryText,
      },
      {
        id: 'returns',
        title: 'Returns & Exchanges',
        content: design.returnsInfo || delivery.returnsPolicy,
      },
    ],
    [design, deliverySummaryText, delivery.returnsPolicy]
  );

  // Calm curated related items (max 4)
  const youMayAlsoLike = useMemo(() => {
    const others = designCollections.filter((d) => d.id !== design.id);
    const sameCategory = others.filter((d) => d.category === design.category);
    const sameBrand = others.filter(
      (d) => d.primaryBrand === brand && d.category !== design.category
    );
    const rest = others.filter((d) => d.primaryBrand !== brand);
    return [...sameCategory, ...sameBrand, ...rest].slice(0, 4);
  }, [designCollections, design.id, design.category, brand]);

  const recentlyViewedDesigns = useMemo(
    () =>
      recentlyViewedIds
        .filter((id) => id !== design.id)
        .map((id) => designCollections.find((d) => d.id === id))
        .filter((d): d is UnifiedDesignCollection => Boolean(d))
        .slice(0, 4),
    [recentlyViewedIds, design.id, designCollections]
  );

  const pageShell = isDraken ? 'bg-[#090807] text-[#e5dec9]' : 'bg-[#09090b] text-zinc-100';
  const accentText = isDraken ? 'text-[#c9a24d]' : 'text-red-500';
  const dividerColor = isDraken ? 'border-[#2b2315]' : 'border-zinc-800/80';

  const primaryBtn = isDraken
    ? 'bg-[#c9a24d] hover:bg-[#d8b463] text-[#090807] font-semibold'
    : 'bg-red-700 hover:bg-red-600 text-white font-semibold';

  const selectedOptionStyle = isDraken
    ? 'border-[#c9a24d] text-[#f3ebd7] bg-[#16120c]'
    : 'border-red-600 text-white bg-[#171214]';

  const idleOptionStyle = isDraken
    ? 'border-[#2b2315] text-[#b7ae97] hover:border-[#6e5a32] hover:text-[#f3ebd7]'
    : 'border-zinc-800 text-zinc-400 hover:border-zinc-500 hover:text-white';

  const whatsappUrl = buildSingleProductWhatsAppUrl({
    brand,
    productName: `${design.name} — ${activeTemplate.displayName} (Qty ${quantity})`,
    size: selectedSize,
    color: activeColor.name,
    priceNpr: unitPriceNpr * quantity,
  }).replace(
    /wa\.me\/\d+/,
    `wa.me/${effectiveSiteConfig.brands[brand].whatsappNumber}`
  );

  const renderMinimalCard = (item: UnifiedDesignCollection) => {
    const bgId =
      item.primaryBrand === 'hellbound' ? 'hb-underground-garage' : 'dr-japanese-street';
    const thumbBg = resolveBrandBackground(item.primaryBrand, bgId);
    const thumbArt = item.getArtworks(false);
    const itemPrice =
      mockupTemplates.find((t) => t.silhouette === item.recommendedSilhouette)?.priceNpr ??
      activeTemplate.priceNpr;

    return (
      <button
        key={item.id}
        type="button"
        onClick={() => navigate('design', item.id)}
        className="group text-left flex flex-col gap-3 focus-visible:outline-none"
      >
        <div className="relative aspect-[4/4.3] w-full bg-[#0e0e11] overflow-hidden">
          {thumbBg.photoUrl && (
            <img
              src={resolveAssetUrl(thumbBg.photoUrl)}
              alt=""
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:scale-105 transition-transform duration-500"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/35" />
          <img
            src={resolveAssetUrl(item.coverImageUrl) || thumbArt.frontUrl}
            alt={item.name}
            referrerPolicy="no-referrer"
            className="relative z-10 w-full h-full object-contain p-6 group-hover:scale-105 transition-transform duration-500"
          />
        </div>
        <div className="space-y-1">
          <p className="text-[11px] uppercase tracking-[0.16em] opacity-55">
            {item.category}
          </p>
          <h3 className="text-sm sm:text-base font-medium group-hover:underline underline-offset-4">
            {item.name}
          </h3>
          <p className={`text-sm tabular-nums ${accentText}`}>From {formatNpr(itemPrice)}</p>
        </div>
      </button>
    );
  };

  return (
    <div className={`min-h-screen flex flex-col ${pageShell}`}>
      <BrandHeader
        mode={brand}
        navLinks={[
          {
            label: isDraken ? 'Draken Studio' : 'Hell Bound',
            onClick: () => navigate(brand),
            active: true,
          },
          {
            label: isDraken ? 'Hell Bound' : 'Draken Studio',
            onClick: () => navigate(isDraken ? 'hellbound' : 'draken'),
          },
          { label: 'Glasskin Nepal', onClick: () => navigate('glasskin') },
          { label: 'About', onClick: () => navigate('about') },
        ]}
      />

      <main className="max-w-[1320px] w-full mx-auto px-5 sm:px-10 pt-8 sm:pt-12 pb-24 lg:pb-20 space-y-20 flex-1">
        {/* Quiet Breadcrumb */}
        <div>
          <button
            type="button"
            onClick={() => navigate(brand)}
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] opacity-65 hover:opacity-100 transition-opacity"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to {isDraken ? 'Draken Studio' : 'Hell Bound'}</span>
          </button>
        </div>

        {/* Spacious Two-Column Shopping Workspace (Single Column Ordered 1→9 on Mobile) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-16 items-start">
          {/* 1. Mobile-Only Title & Price Header (appears BEFORE gallery on mobile!) */}
          <div className="lg:hidden space-y-2.5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className={`text-[11px] uppercase tracking-[0.2em] ${accentText}`}>
                  {design.category} · {design.japaneseTitle}
                </p>
                <h1
                  className={`mt-1 ${
                    isDraken
                      ? 'font-luxury text-3xl sm:text-4xl'
                      : 'font-biker text-3xl sm:text-4xl uppercase'
                  } font-semibold leading-tight text-balance`}
                >
                  {design.name}
                </h1>
              </div>
              <button
                type="button"
                onClick={() => toggleWishlist(design.id)}
                aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                className="p-2 opacity-80 hover:opacity-100"
              >
                <Heart className={`w-5 h-5 ${wishlisted ? `fill-current ${accentText}` : ''}`} />
              </button>
            </div>
            <div className="flex flex-wrap items-baseline gap-3 tabular-nums">
              <span className="text-2xl font-semibold">{formatNpr(unitPriceNpr)}</span>
              {compareAtPrice > 0 && (
                <>
                  <span className="text-sm line-through opacity-45">
                    {formatNpr(compareAtPrice)}
                  </span>
                  <span className={`text-xs uppercase tracking-[0.14em] font-semibold ${accentText}`}>
                    {discountPercent}% Off
                  </span>
                </>
              )}
            </div>
          </div>

          {/* 2. Large Product Gallery & 3D Preview (Left on Desktop) */}
          <div className="lg:col-span-7 lg:sticky lg:top-24">
            <ProductGallery
              brand={brand}
              designName={design.name}
              silhouette={activeTemplate.silhouette}
              silhouetteLabel={activeTemplate.displayName}
              colorName={activeColor.name}
              colorHex={activeColor.hex}
              frontArtworkUrl={artworks.frontUrl}
              backArtworkUrl={artworks.backUrl}
              sleeveArtworkUrl={artworks.sleeveUrl}
              extraPhotos={design.galleryPhotos}
            />
          </div>

          {/* 1 (Desktop) + 3–9: Clean Unboxed Product Selection Column */}
          <div className="lg:col-span-5 space-y-8">
            {/* Desktop Product Name & Price */}
            <div className={`hidden lg:block space-y-3 pb-6 border-b ${dividerColor}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <p className={`text-[11px] uppercase tracking-[0.22em] ${accentText}`}>
                    {design.category} · {design.japaneseTitle}
                  </p>
                  <h1
                    className={`${
                      isDraken
                        ? 'font-luxury text-4xl xl:text-[2.75rem]'
                        : 'font-biker text-4xl xl:text-[2.85rem] uppercase'
                    } font-semibold tracking-tight leading-[1.04] text-balance`}
                  >
                    {design.name}
                  </h1>
                </div>
                <button
                  type="button"
                  onClick={() => toggleWishlist(design.id)}
                  aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                  className="p-2 opacity-75 hover:opacity-100 transition-opacity shrink-0"
                >
                  <Heart className={`w-5 h-5 ${wishlisted ? `fill-current ${accentText}` : ''}`} />
                </button>
              </div>

              <div className="flex flex-wrap items-baseline gap-3 pt-1 tabular-nums">
                <span className="text-2xl sm:text-3xl font-semibold">
                  {formatNpr(unitPriceNpr)}
                </span>
                {compareAtPrice > 0 && (
                  <>
                    <span className="text-base line-through opacity-45">
                      {formatNpr(compareAtPrice)}
                    </span>
                    <span className={`text-xs uppercase tracking-[0.14em] font-semibold ${accentText}`}>
                      {discountPercent}% Off
                    </span>
                  </>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs pt-1 opacity-75">
                <span
                  className={
                    isOutOfStock
                      ? 'text-red-400 font-medium'
                      : isLowStock
                        ? 'text-amber-400 font-medium'
                        : 'text-emerald-400 font-medium'
                  }
                >
                  {isOutOfStock
                    ? 'Out of Stock'
                    : isLowStock
                      ? `Low Stock · ${stockCount} left`
                      : 'In Stock'}
                </span>
                <span aria-hidden="true" className="opacity-40">·</span>
                <a
                  href="#reviews"
                  className="inline-flex items-center gap-1.5 hover:underline underline-offset-4"
                >
                  <Star className={`w-3.5 h-3.5 ${reviewCount > 0 ? `fill-current ${accentText}` : 'opacity-40'}`} />
                  <span className="tabular-nums">
                    {reviewCount > 0
                      ? `${avgRating.toFixed(1)} (${reviewCount})`
                      : 'No reviews yet'}
                  </span>
                </a>
              </div>
            </div>

            {/* 3. Select Clothing Type (simple evenly spaced cards with price underneath) */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="uppercase tracking-[0.18em] font-medium opacity-90">
                  Clothing Type
                </span>
                <span className="opacity-60">{activeTemplate.displayName}</span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {activeTemplates.map((tpl) => {
                  const selected = tpl.id === activeTemplate.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => setSelectedTemplateId(tpl.id)}
                      className={`px-3.5 py-3 border text-left transition-colors ${
                        selected ? selectedOptionStyle : idleOptionStyle
                      }`}
                    >
                      <span className="block text-xs sm:text-sm font-medium leading-tight">
                        {tpl.displayName}
                      </span>
                      <span className="block text-xs tabular-nums opacity-65 mt-1">
                        {formatNpr(tpl.priceNpr)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4. Select Color (small clean visual swatches + selected name) */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="uppercase tracking-[0.18em] font-medium opacity-90">Color</span>
                <span className="opacity-70">{activeColor.name}</span>
              </div>
              <div className="flex flex-wrap gap-3">
                {availableColors.map((col) => {
                  const selected = col.name === activeColor.name;
                  const soldOut = isColorSoldOut(col.name);
                  return (
                    <button
                      key={col.name}
                      type="button"
                      title={soldOut ? `${col.name} (Unavailable)` : col.name}
                      aria-label={`Color ${col.name}${soldOut ? ' unavailable' : ''}`}
                      onClick={() => setSelectedColorName(col.name)}
                      className={`relative w-8 h-8 rounded-full transition-transform focus-visible:outline-none ${
                        selected
                          ? isDraken
                            ? 'ring-2 ring-offset-2 ring-offset-[#090807] ring-[#c9a24d]'
                            : 'ring-2 ring-offset-2 ring-offset-[#09090b] ring-red-600'
                          : 'ring-1 ring-white/25 hover:scale-105'
                      } ${soldOut ? 'opacity-35' : ''}`}
                      style={{ backgroundColor: col.hex }}
                    >
                      {soldOut && (
                        <span className="absolute inset-0 flex items-center justify-center">
                          <span className="block w-full h-[1.5px] bg-red-500 rotate-45" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 5. Select Size (L, XL, XXL ONLY — three clean buttons in one row) */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="uppercase tracking-[0.18em] font-medium opacity-90">Size</span>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className={`inline-flex items-center gap-1.5 underline underline-offset-4 opacity-80 hover:opacity-100 ${accentText}`}
                >
                  <Ruler className="w-3.5 h-3.5" />
                  <span>Size Guide</span>
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {availableSizes.map((sz) => {
                  const selected = selectedSize === sz;
                  const soldOut = isSizeSoldOut(sz);
                  return (
                    <button
                      key={sz}
                      type="button"
                      disabled={soldOut}
                      onClick={() => setSelectedSize(sz)}
                      className={`min-h-[46px] text-xs font-semibold uppercase tracking-[0.18em] border transition-colors ${
                        soldOut
                          ? 'opacity-30 line-through cursor-not-allowed border-zinc-800'
                          : selected
                            ? selectedOptionStyle
                            : idleOptionStyle
                      }`}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 6. Quantity Selector */}
            <div className="flex items-center justify-between pt-1">
              <span className="text-xs uppercase tracking-[0.18em] font-medium opacity-90">
                Quantity
              </span>
              <div className={`inline-flex items-center border ${dividerColor}`}>
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  disabled={quantity <= 1 || isOutOfStock}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-3 hover:bg-white/5 disabled:opacity-35 transition-colors"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-11 text-center text-sm font-medium tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  disabled={isOutOfStock || (stockCount !== null && quantity >= stockCount)}
                  onClick={() =>
                    setQuantity((q) =>
                      stockCount !== null ? Math.min(stockCount, q + 1) : Math.min(20, q + 1)
                    )
                  }
                  className="p-3 hover:bg-white/5 disabled:opacity-35 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* 7 & 8. Two Clean Purchase Buttons + Small Secondary WhatsApp Link */}
            <div className="space-y-3 pt-2">
              <button
                type="button"
                disabled={isOutOfStock}
                onClick={() => handleAddToCart(false)}
                className={`w-full py-4 px-6 uppercase tracking-[0.18em] text-xs inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${primaryBtn}`}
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
                onClick={() => handleAddToCart(true)}
                className="w-full py-4 px-6 border border-current/35 hover:border-current text-xs font-semibold uppercase tracking-[0.18em] transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Buy Now — {formatNpr(unitPriceNpr * quantity)}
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

            {/* 9. Clean Expandable Sections (Description, Fabric, Care, Delivery & Payment, Returns) */}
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
            </div>
          </div>
        </div>

        {/* Customer Reviews */}
        <ProductReviewsSection
          productId={design.id}
          brand={brand}
          designName={design.name}
        />

        {/* Calm Curated Recommendations */}
        {youMayAlsoLike.length > 0 && (
          <section className={`border-t pt-14 space-y-8 ${dividerColor}`}>
            <h2
              className={`${
                isDraken ? 'font-luxury text-3xl' : 'font-biker text-3xl uppercase'
              } font-semibold`}
            >
              You May Also Like
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
              {youMayAlsoLike.map((item) => renderMinimalCard(item))}
            </div>
          </section>
        )}

        {recentlyViewedDesigns.length > 0 && (
          <section className={`border-t pt-14 space-y-8 ${dividerColor}`}>
            <h2
              className={`${
                isDraken ? 'font-luxury text-3xl' : 'font-biker text-3xl uppercase'
              } font-semibold`}
            >
              Recently Viewed
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
              {recentlyViewedDesigns.map((item) => renderMinimalCard(item))}
            </div>
          </section>
        )}
      </main>

      <SizeGuideModal
        open={sizeGuideOpen}
        onClose={() => setSizeGuideOpen(false)}
        brand={brand}
        productCategory={activeTemplate.silhouette}
        productName={`${design.name} — ${activeTemplate.displayName}`}
        availableSizes={availableSizes}
        selectedSize={selectedSize}
        onSelectSize={(sz) => setSelectedSize(sz)}
      />
    </div>
  );
}
