import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Heart,
  Layers,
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
  EXACT_CLOTHING_COLORS,
  UnifiedDesignCollection,
  normalizeApparelSizes,
} from '../utils/designAdapter';
import { BrandHeader } from './BrandHeader';
import { ProductGallery } from './pdp/ProductGallery';
import { ProductReviewsSection } from './pdp/ProductReviewsSection';
import { SizeGuideModal } from './SizeGuideModal';

const EXACT_SILHOUETTES: GarmentSilhouette[] = ['hoodie', 'tshirt', 'longsleeve'];

const DISPLAY_TYPE_LABELS: Partial<Record<GarmentSilhouette, string>> = {
  hoodie: 'Hoodie',
  tshirt: 'T-shirt',
  longsleeve: 'Long Sleeve',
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

  // Clothing types STRICTLY limited to: Hoodie, T-shirt, Long Sleeve
  const activeTemplates = useMemo(() => {
    const source = mockupTemplates.length > 0 ? mockupTemplates : STARTER_MOCKUP_TEMPLATES;
    const bySilhouette = new Map(source.filter((t) => t.active).map((t) => [t.silhouette, t]));

    return EXACT_SILHOUETTES.map((sil) => {
      const found =
        bySilhouette.get(sil) ??
        STARTER_MOCKUP_TEMPLATES.find((t) => t.silhouette === sil)!;
      return {
        ...found,
        displayName: DISPLAY_TYPE_LABELS[sil] ?? found.name,
      };
    });
  }, [mockupTemplates]);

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

  // Colors STRICTLY limited to: Black, White, Grey
  const availableColors = useMemo(() => {
    const exactOrder = EXACT_CLOTHING_COLORS.map((name) => {
      const lower = name.toLowerCase();
      const matched = GARMENT_COLORS.find((c) => {
        const cl = c.name.toLowerCase();
        if (lower === 'black') return cl.includes('black');
        if (lower === 'white') return cl.includes('white') || cl.includes('bone');
        return cl.includes('grey') || cl.includes('gray') || cl.includes('ash') || cl.includes('charcoal');
      });
      if (matched) {
        return { ...matched, name };
      }
      return {
        name,
        hex: lower === 'black' ? '#121214' : lower === 'white' ? '#f4f4f2' : '#6c6f75',
      };
    });
    return exactOrder;
  }, []);

  // Sizes STRICTLY limited to L, XL, XXL
  const availableSizes = useMemo(
    () => normalizeApparelSizes(design.availableSizes),
    [design.availableSizes]
  );

  const [selectedColorName, setSelectedColorName] = useState<string>('Black');
  const activeColor = useMemo(
    () =>
      availableColors.find((c) => c.name === selectedColorName) ??
      availableColors[0],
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
    const defaultColLower = (design.defaultColorName || '').toLowerCase();
    setSelectedColorName(
      defaultColLower.includes('white')
        ? 'White'
        : defaultColLower.includes('grey') || defaultColLower.includes('gray')
          ? 'Grey'
          : 'Black'
    );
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

  const isLightGarment =
    activeColor.name === 'White' || LIGHT_GARMENT_COLORS.has(activeColor.name);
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

  const productBenefits = useMemo(
    () => [
      {
        icon: Layers,
        text: activeTemplate.silhouette === 'hoodie'
          ? 'Heavyweight brushed cotton fleece construction'
          : 'Combed heavyweight cotton jersey built to hold shape',
      },
      {
        icon: Sparkles,
        text: 'High-definition archival artwork resistant to cracking',
      },
      {
        icon: ShieldCheck,
        text: 'Double-needle reinforced seams & pre-shrunk finish',
      },
      {
        icon: Truck,
        text: `Ships from Kathmandu · ${delivery.valleyEstimate}`,
      },
    ],
    [activeTemplate.silhouette, delivery.valleyEstimate]
  );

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

  const pageShell = isDraken
    ? 'bg-gradient-to-b from-[#090608] via-[#10070a] to-[#090608] text-[#efe5d0]'
    : 'bg-[#080706] text-[#ece6dc]';
  const accentText = isDraken ? 'text-[#c9a24d]' : 'text-[#d4b078]';
  const dividerColor = isDraken ? 'border-[#c9a24d]/20' : 'border-[#b89258]/20';

  const primaryBtn = isDraken
    ? 'bg-[#c9a24d] hover:bg-[#dab560] text-[#090608] font-bold'
    : 'bg-[#b89258] hover:bg-[#cca468] text-[#090807] font-bold';

  const selectedOptionStyle = isDraken
    ? 'border-[#c9a24d] text-[#f5eedc] bg-[#1b0c10]'
    : 'border-[#b89258] text-[#f5efe6] bg-[#17120d]';

  const idleOptionStyle = isDraken
    ? 'border-[#c9a24d]/25 text-[#c0b09a] hover:border-[#c9a24d]/70 hover:text-[#f5eedc]'
    : 'border-[#b89258]/20 text-[#b4a895] hover:border-[#b89258]/65 hover:text-[#f5efe6]';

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
      activeTemplates.find((t) => t.silhouette === item.recommendedSilhouette)?.priceNpr ??
      activeTemplate.priceNpr;

    return (
      <div
        key={item.id}
        className={`group flex flex-col gap-3 border p-2.5 transition-colors ${
          isDraken
            ? 'border-[#c9a24d]/15 bg-[#12080b]/70 hover:border-[#c9a24d]/45'
            : 'border-[#b89258]/15 bg-[#0f0d0b] hover:border-[#b89258]/45'
        }`}
      >
        <button
          type="button"
          onClick={() => navigate('design', item.id)}
          className="relative aspect-[4/4.3] w-full bg-[#0a0808] overflow-hidden focus-visible:outline-none"
        >
          {thumbBg.photoUrl && (
            <img
              src={resolveAssetUrl(thumbBg.photoUrl)}
              alt=""
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-45 group-hover:scale-105 transition-transform duration-500"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/35" />
          <img
            src={resolveAssetUrl(item.coverImageUrl) || thumbArt.frontUrl}
            alt={item.name}
            referrerPolicy="no-referrer"
            className="relative z-10 w-full h-full object-contain p-5 group-hover:scale-105 transition-transform duration-500"
          />
        </button>
        <div className="space-y-1 px-1 pb-1">
          <p className="text-[10px] uppercase tracking-[0.18em] opacity-55">
            {item.category}
          </p>
          <button
            type="button"
            onClick={() => navigate('design', item.id)}
            className="text-left block w-full"
          >
            <h3 className="text-sm sm:text-base font-medium group-hover:underline underline-offset-4 line-clamp-1">
              {item.name}
            </h3>
          </button>
          <div className="flex items-center justify-between gap-2 pt-1.5">
            <p className={`text-xs sm:text-sm font-semibold tabular-nums ${accentText}`}>
              {formatNpr(itemPrice)}
            </p>
            <button
              type="button"
              onClick={() => navigate('design', item.id)}
              className={`px-3 py-1.5 border text-[10px] uppercase tracking-[0.14em] transition-colors ${idleOptionStyle}`}
            >
              View
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className={`min-h-screen flex flex-col ${pageShell}`}>
      <BrandHeader
        mode={brand}
        navLinks={[
          { label: 'Home', onClick: () => navigate('landing') },
          { label: 'Shop', onClick: () => navigate(brand), active: true },
          { label: 'Collections', onClick: () => navigate(brand) },
          { label: 'About Us', onClick: () => navigate('about') },
          { label: 'Community', onClick: () => navigate('community') },
        ]}
      />

      <main className="max-w-[1360px] w-full mx-auto px-5 sm:px-10 pt-8 sm:pt-12 pb-24 lg:pb-20 space-y-16 flex-1">
        {/* Quiet Breadcrumb */}
        <div>
          <button
            type="button"
            onClick={() => navigate(brand)}
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] opacity-65 hover:opacity-100 transition-opacity"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to {isDraken ? 'Draken Studio' : 'Hell Bound Merchandise'}</span>
          </button>
        </div>

        {/* Spacious Two-Column Shopping Workspace */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-14 items-start">
          {/* Mobile-Only Title & Price Header */}
          <div className="lg:hidden space-y-2.5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className={`text-[11px] uppercase tracking-[0.22em] ${accentText}`}>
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

          {/* Left Column: Vertical Thumbnails + Large Main Product Visual */}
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

          {/* Right Column: Clean Luxury Product Information & Selection */}
          <div className="lg:col-span-5 space-y-7">
            {/* Desktop Title, Rating & Price */}
            <div className={`hidden lg:block space-y-3 pb-6 border-b ${dividerColor}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <p className={`text-[11px] uppercase tracking-[0.24em] ${accentText}`}>
                    {design.category} · {design.japaneseTitle}
                  </p>
                  <h1
                    className={`${
                      isDraken
                        ? 'font-luxury text-4xl xl:text-[2.7rem]'
                        : 'font-biker text-4xl xl:text-[2.8rem] uppercase'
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

              <div className="flex flex-wrap items-center gap-3 text-xs pt-0.5 opacity-80">
                <a
                  href="#reviews"
                  className="inline-flex items-center gap-1.5 hover:underline underline-offset-4"
                >
                  <Star className={`w-3.5 h-3.5 ${reviewCount > 0 ? `fill-current ${accentText}` : 'opacity-40'}`} />
                  <span className="tabular-nums">
                    {reviewCount > 0
                      ? `${avgRating.toFixed(1)} (${reviewCount} ${reviewCount === 1 ? 'review' : 'reviews'})`
                      : 'No reviews yet'}
                  </span>
                </a>
                <span aria-hidden="true" className="opacity-35">·</span>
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
            </div>

            {/* Product Description + 4 Icon Benefits */}
            <div className="space-y-4">
              <p className="text-sm opacity-80 leading-relaxed">
                {design.description}
              </p>
              <ul className="grid grid-cols-1 gap-2.5">
                {productBenefits.map(({ icon: Icon, text }) => (
                  <li key={text} className="flex items-center gap-2.5 text-xs opacity-85">
                    <Icon className={`w-4 h-4 shrink-0 ${accentText}`} />
                    <span>{text}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Clothing Type: STRICTLY Hoodie, T-shirt, Long Sleeve */}
            <div className="space-y-3 pt-1">
              <div className="flex items-center justify-between text-xs">
                <span className="uppercase tracking-[0.18em] font-medium opacity-90">
                  Clothing Type
                </span>
                <span className="opacity-65">{activeTemplate.displayName}</span>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {activeTemplates.map((tpl) => {
                  const selected = tpl.id === activeTemplate.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => setSelectedTemplateId(tpl.id)}
                      className={`px-3 py-3 border text-center transition-colors ${
                        selected ? selectedOptionStyle : idleOptionStyle
                      }`}
                    >
                      <span className="block text-xs font-semibold leading-tight">
                        {tpl.displayName}
                      </span>
                      <span className="block text-[11px] tabular-nums opacity-70 mt-1">
                        {formatNpr(tpl.priceNpr)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Color: STRICTLY Black, White, Grey */}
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
                      onClick={() => setSelectedColorName(col.name)}
                      className={`inline-flex items-center gap-2.5 px-3.5 py-2 border text-xs transition-colors ${
                        selected ? selectedOptionStyle : idleOptionStyle
                      } ${soldOut ? 'opacity-40' : ''}`}
                    >
                      <span
                        className="w-4 h-4 rounded-full border border-white/30 shrink-0"
                        style={{ backgroundColor: col.hex }}
                      />
                      <span className="font-medium">{col.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Size: STRICTLY L, XL, XXL */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="uppercase tracking-[0.18em] font-medium opacity-90">Size</span>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className={`inline-flex items-center gap-1.5 underline underline-offset-4 opacity-85 hover:opacity-100 ${accentText}`}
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

            {/* Quantity Selector */}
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

            {/* Purchase Buttons */}
            <div className="space-y-3 pt-1">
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
                className={`w-full py-4 px-6 border text-xs font-semibold uppercase tracking-[0.18em] transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${idleOptionStyle}`}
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

            {/* Expandable Product Details Accordions */}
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
                Hassle-free size exchange within 7 days of delivery on unworn items.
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

        {/* Customer Reviews with Helpful Likes & Replies */}
        <ProductReviewsSection
          productId={design.id}
          brand={brand}
          designName={design.name}
        />

        {/* You May Also Like */}
        {youMayAlsoLike.length > 0 && (
          <section className={`border-t pt-14 space-y-8 ${dividerColor}`}>
            <h2
              className={`${
                isDraken ? 'font-luxury text-3xl' : 'font-biker text-3xl uppercase'
              } font-semibold`}
            >
              You May Also Like
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-7">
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
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-7">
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
