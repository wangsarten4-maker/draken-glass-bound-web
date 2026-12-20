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
} from 'lucide-react';
import {
  BRAND_PROFILES,
  buildSingleProductWhatsAppUrl,
  formatNpr,
  getEffectivePrice,
} from '../data/brandConfig';
import { GARMENT_COLORS } from '../data/mockupConfig';
import { useStore } from '../context/StoreContext';
import { DEFAULT_APPAREL_SIZES } from '../utils/designAdapter';
import { BrandHeader } from './BrandHeader';
import { ProductArtwork } from './ProductArtwork';
import { SizeGuideModal } from './SizeGuideModal';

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
  } = useStore();

  const product = products.find((p) => p.id === selectedProductId) ?? null;

  const isApparelBrand = product ? product.brand === 'hellbound' || product.brand === 'draken' : false;

  // Enforce strict L, XL, XXL ONLY for clothing — and never display XS, S, M anywhere
  const visibleSizes = useMemo(() => {
    if (!product) return [];
    const cleaned = product.sizes.filter(
      (s) => !EXCLUDED_SMALL_SIZES.has(s.trim().toUpperCase())
    );
    if (isApparelBrand && product.category !== 'Accessories') {
      const onlyLPlus = DEFAULT_APPAREL_SIZES.filter((sz) =>
        cleaned.some((c) => c.trim().toUpperCase() === sz)
      );
      return onlyLPlus.length > 0 ? onlyLPlus : [...DEFAULT_APPAREL_SIZES];
    }
    return cleaned.length > 0 ? cleaned : ['Standard'];
  }, [product, isApparelBrand]);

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
      setSelectedColor(product.colors[0] || 'Natural');
      setQuantity(1);
      setAddedNotice(false);
      setSizeGuideOpen(false);
      setOpenAccordionId('');
    }
  }, [product?.id, visibleSizes]);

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
    ? 'bg-[#faf8f4] text-[#1f241f]'
    : isDraken
      ? 'bg-[#090807] text-[#e5dec9]'
      : 'bg-[#09090b] text-zinc-100';

  const dividerColor = isLight
    ? 'border-[#e3dccb]'
    : isDraken
      ? 'border-[#2b2315]'
      : 'border-zinc-800/80';

  const accentText = isLight
    ? 'text-[#6b7f6e]'
    : isDraken
      ? 'text-[#c9a24d]'
      : 'text-red-500';

  const primaryBtn = isLight
    ? 'bg-[#1f241f] hover:bg-[#313831] text-[#faf8f4] font-medium'
    : isDraken
      ? 'bg-[#c9a24d] hover:bg-[#d8b463] text-[#090807] font-semibold'
      : 'bg-red-700 hover:bg-red-600 text-white font-semibold';

  const selectedOptionStyle = isLight
    ? 'border-[#1f241f] text-[#1f241f] bg-[#f1ebe0]'
    : isDraken
      ? 'border-[#c9a24d] text-[#f3ebd7] bg-[#16120c]'
      : 'border-red-600 text-white bg-[#171214]';

  const idleOptionStyle = isLight
    ? 'border-[#dcd4c3] text-[#576057] hover:border-[#1f241f] hover:text-[#1f241f]'
    : isDraken
      ? 'border-[#2b2315] text-[#b7ae97] hover:border-[#6e5a32] hover:text-[#f3ebd7]'
      : 'border-zinc-800 text-zinc-400 hover:border-zinc-500 hover:text-white';

  const activePhoto = product.images[activeImageIdx] || '';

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
          { label: profile.shortName, onClick: () => navigate(product.brand), active: true },
          { label: 'Three Doors', onClick: () => navigate('landing') },
          { label: 'About', onClick: () => navigate('about') },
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

          {/* 2. Large Product Gallery + Neat Wrapping Thumbnails */}
          <div className="lg:col-span-7 space-y-4 lg:sticky lg:top-24">
            <div
              className={`aspect-[4/4.2] max-h-[600px] overflow-hidden ${
                isLight ? 'bg-[#f1ebe0]' : 'bg-[#0c0c10]'
              }`}
            >
              <ProductArtwork
                brand={product.brand}
                imageUrl={activePhoto}
                svgVariant={product.svgVariant}
                alt={product.name}
                className="w-full h-full"
                hoverZoom={false}
              />
            </div>

            {product.images.length > 1 && (
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
                {product.images.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`aspect-square overflow-hidden border-b-2 transition-opacity ${
                      idx === activeImageIdx
                        ? isLight
                          ? 'border-[#1f241f] opacity-100'
                          : isDraken
                            ? 'border-[#c9a24d] opacity-100'
                            : 'border-red-600 opacity-100'
                        : 'border-transparent opacity-55 hover:opacity-90'
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${product.name} view ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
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

              <p
                className={`text-xs font-medium ${
                  isOutOfStock
                    ? 'text-red-500'
                    : isLowStock
                      ? 'text-amber-500'
                      : isLight
                        ? 'text-[#4c614f]'
                        : 'text-emerald-400'
                }`}
              >
                {isOutOfStock
                  ? 'Out of Stock'
                  : isLowStock
                    ? `Low Stock · ${stockCount} left`
                    : 'In Stock'}
              </p>
            </div>

            {/* Color Swatches */}
            {product.colors.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="uppercase tracking-[0.18em] font-medium opacity-90">
                    {isLight ? 'Finish / Shade' : 'Color'}
                  </span>
                  <span className="opacity-70">{selectedColor}</span>
                </div>
                <div className="flex flex-wrap gap-3">
                  {product.colors.map((color) => {
                    const selected = selectedColor === color;
                    const unavailable = isColorUnavailable(color);
                    const swatchHex = resolveColorSwatch(color);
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
                                : 'ring-2 ring-offset-2 ring-offset-[#09090b] ring-red-600'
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
