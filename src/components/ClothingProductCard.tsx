import { useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { formatNpr, getEffectivePrice } from '../data/brandConfig';
import { useStore } from '../context/StoreContext';
import { Product } from '../types/store';
import { DEFAULT_APPAREL_SIZES, EXACT_CLOTHING_COLORS } from '../utils/designAdapter';
import { ProductArtwork } from './ProductArtwork';

const STRICT_COLOR_HEX: Record<(typeof EXACT_CLOTHING_COLORS)[number], string> = {
  Black: '#121215',
  White: '#f0ece4',
  Grey: '#6b7280',
};

interface ClothingProductCardProps {
  product: Product;
  theme: 'hellbound' | 'draken';
  onViewProduct: (productId: string) => void;
}

export function ClothingProductCard({
  product,
  theme,
  onViewProduct,
}: ClothingProductCardProps) {
  const { addToCart, getInventoryRecordForVariant } = useStore();
  const isDraken = theme === 'draken';
  const isAccessory = product.category === 'Accessories';

  const colors = useMemo(() => {
    if (isAccessory) return product.colors.length > 0 ? product.colors : ['Standard'];
    return [...EXACT_CLOTHING_COLORS];
  }, [isAccessory, product.colors]);

  const sizes = useMemo(() => {
    if (isAccessory) return product.sizes.length > 0 ? product.sizes : ['One Size'];
    return [...DEFAULT_APPAREL_SIZES];
  }, [isAccessory, product.sizes]);

  const [selectedColor, setSelectedColor] = useState<string>(colors[0]);
  const [selectedSize, setSelectedSize] = useState<string>(sizes[0]);
  const [added, setAdded] = useState(false);

  const effective = getEffectivePrice(product.priceNpr, product.discountedPriceNpr);
  const hasDiscount =
    product.discountedPriceNpr > 0 && product.discountedPriceNpr < product.priceNpr;

  const activeInv = getInventoryRecordForVariant(
    product.id,
    selectedColor || colors[0],
    selectedSize || sizes[0]
  );
  const isOutOfStock = !product.available || (activeInv !== null && activeInv.stock <= 0);

  const accentText = isDraken ? 'text-[#c9a24d]' : 'text-[#d4b078]';
  const dividerClass = isDraken ? 'border-[#c9a24d]/20' : 'border-[#b89258]/20';
  const surfaceClass = isDraken ? 'bg-[#10090c]' : 'bg-[#0e0c0a]';
  const titleClass = isDraken
    ? 'font-luxury text-xl sm:text-[1.35rem] font-medium text-[#f5eedc] leading-snug'
    : 'font-biker text-xl sm:text-[1.4rem] uppercase tracking-[0.04em] font-bold text-[#f5efe6] leading-tight';
  const primaryBtn = isDraken
    ? 'bg-[#c9a24d] hover:bg-[#dab560] text-[#090608] font-bold'
    : 'bg-[#b89258] hover:bg-[#cca468] text-[#090807] font-bold';
  const secondaryBtn = isDraken
    ? 'border-[#c9a24d]/35 hover:border-[#c9a24d] text-[#f3ebd7]'
    : 'border-[#b89258]/35 hover:border-[#d4b078] text-[#f0e7d8]';

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addToCart({
      productId: product.id,
      brand: product.brand,
      name: product.name,
      image: product.images[0] || '',
      svgVariant: product.svgVariant,
      priceNpr: effective,
      size: selectedSize || sizes[0],
      color: selectedColor || colors[0],
      quantity: 1,
    });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  };

  const resolveSwatchHex = (colorName: string) => {
    if (colorName === 'Black' || colorName === 'White' || colorName === 'Grey') {
      return STRICT_COLOR_HEX[colorName];
    }
    const lower = colorName.toLowerCase();
    if (lower.includes('silver') || lower.includes('steel')) return '#9ca3af';
    if (lower.includes('gunmetal') || lower.includes('charcoal')) return '#4b5563';
    return '#18181b';
  };

  return (
    <article
      className={`group flex flex-col border ${dividerClass} ${surfaceClass} transition-transform duration-200 hover:-translate-y-0.5`}
    >
      {/* Dominant Clothing Photography Frame */}
      <button
        type="button"
        onClick={() => onViewProduct(product.id)}
        className="block w-full aspect-[4/4.6] overflow-hidden bg-[#0a0808] relative text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#c9a24d]"
      >
        <ProductArtwork
          brand={product.brand}
          imageUrl={product.images[0]}
          svgVariant={product.svgVariant}
          alt={product.name}
          className="w-full h-full"
          hoverZoom
        />
        {!product.available && (
          <span className="absolute top-3 left-3 bg-black/85 text-zinc-200 px-2.5 py-1 text-[10px] uppercase tracking-[0.18em]">
            Sold Out
          </span>
        )}
      </button>

      {/* Clean Spacious Info & Selection */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2.5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <p className={`text-[11px] uppercase tracking-[0.18em] truncate ${accentText}`}>
                {product.category}
              </p>
              <button
                type="button"
                onClick={() => onViewProduct(product.id)}
                className="text-left block hover:underline underline-offset-4"
              >
                <h3 className={`line-clamp-2 ${titleClass}`}>{product.name}</h3>
              </button>
            </div>
          </div>

          <div className="flex items-baseline gap-2.5 tabular-nums">
            <span className="text-base font-semibold text-white">{formatNpr(effective)}</span>
            {hasDiscount && (
              <span className="text-xs opacity-45 line-through">{formatNpr(product.priceNpr)}</span>
            )}
          </div>

          {/* Available Colors & Sizes */}
          <div className={`pt-2.5 border-t ${dividerClass} flex flex-wrap items-center justify-between gap-3`}>
            <div className="flex items-center gap-2" aria-label="Available colors">
              {colors.map((color) => {
                const isSelected = selectedColor === color;
                return (
                  <button
                    key={color}
                    type="button"
                    title={color}
                    aria-label={`Select color ${color}`}
                    onClick={() => setSelectedColor(color)}
                    className={`w-5 h-5 rounded-full transition-transform ${
                      isSelected
                        ? isDraken
                          ? 'ring-2 ring-offset-2 ring-offset-[#10090c] ring-[#c9a24d]'
                          : 'ring-2 ring-offset-2 ring-offset-[#0e0c0a] ring-[#b89258]'
                        : 'ring-1 ring-white/25 hover:scale-110'
                    }`}
                    style={{ backgroundColor: resolveSwatchHex(color) }}
                  />
                );
              })}
            </div>

            <div className="flex items-center gap-1.5" aria-label="Available sizes">
              {sizes.map((size) => {
                const isSelected = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`px-2 py-0.5 text-[11px] font-medium uppercase tracking-[0.1em] transition-colors whitespace-nowrap shrink-0 border-b ${
                      isSelected
                        ? isDraken
                          ? 'border-[#c9a24d] text-[#f5eedc]'
                          : 'border-[#b89258] text-[#f5efe6]'
                        : 'border-transparent opacity-55 hover:opacity-100'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Actions: View Product & Add to Cart */}
        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => onViewProduct(product.id)}
            className={`min-h-[42px] px-3 py-2 border text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors whitespace-nowrap ${secondaryBtn}`}
          >
            View Product
          </button>
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleAddToCart}
            className={`min-h-[42px] px-3 py-2 text-[11px] uppercase tracking-[0.14em] inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap disabled:opacity-40 disabled:cursor-not-allowed ${primaryBtn}`}
          >
            {added && <Check className="w-3.5 h-3.5 shrink-0" />}
            <span>{isOutOfStock ? 'Sold Out' : added ? 'Added' : 'Add to Cart'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
