import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { BRAND_PROFILES, formatNpr, getEffectivePrice } from '../data/brandConfig';
import { DESIGN_COLLECTIONS } from '../data/designCollections';
import { STARTER_MOCKUP_TEMPLATES } from '../data/mockupConfig';
import { resolveBrandBackground } from '../data/studioEnvironments';
import { useStore } from '../context/StoreContext';
import { BrandId } from '../types/store';
import { ProductArtwork } from './ProductArtwork';
import { resolveAssetUrl } from '../utils/assetUrl';

export function SearchModal() {
  const { searchOpen, setSearchOpen, products, services, mockupTemplates, navigate } = useStore();
  const [queryText, setQueryText] = useState('');
  const [brandFilter, setBrandFilter] = useState<'all' | BrandId>('all');

  const startingApparelPrice = useMemo(() => {
    const active = mockupTemplates.filter((t) => t.active);
    const pool = active.length > 0 ? active : STARTER_MOCKUP_TEMPLATES;
    return Math.min(...pool.map((t) => t.priceNpr));
  }, [mockupTemplates]);

  const matchingDesigns = useMemo(() => {
    if (brandFilter === 'glasskin') return [];
    const q = queryText.trim().toLowerCase();
    return DESIGN_COLLECTIONS.filter((d) =>
      brandFilter === 'all' ? true : d.primaryBrand === brandFilter
    ).filter((d) => {
      if (!q) return true;
      return (
        d.name.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q) ||
        d.tagline.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q) ||
        't-shirt hoodie cropped hoodie sweatshirt long sleeve polo'.includes(q)
      );
    });
  }, [queryText, brandFilter]);

  const results = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return products
      .filter((p) => (brandFilter === 'all' ? p.brand === 'glasskin' : p.brand === brandFilter))
      .filter((p) => {
        if (!q) return true;
        return (
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.story.toLowerCase().includes(q)
        );
      })
      .slice(0, 10);
  }, [products, queryText, brandFilter]);

  const matchingServices = useMemo(() => {
    if (brandFilter !== 'all' && brandFilter !== 'glasskin') return [];
    const q = queryText.trim().toLowerCase();
    if (!q) return [];
    return services.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q)
    );
  }, [services, queryText, brandFilter]);

  if (!searchOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-start justify-center p-4 sm:pt-16">
      <div className="bg-[#0d0d10] border border-neutral-800 text-neutral-100 w-full max-w-3xl max-h-[82vh] flex flex-col">
        <div className="p-4 sm:p-5 border-b border-neutral-800 flex items-center gap-3">
          <Search className="w-4 h-4 text-neutral-400 shrink-0" />
          <input
            type="text"
            autoFocus
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Search Dragon, Tiger, Yakuza, Skull, Samurai, Hoodie, Skincare, Candles..."
            className="flex-1 bg-transparent text-sm text-white placeholder:text-neutral-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label="Close search"
            className="p-2 text-neutral-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-4 sm:px-5 py-3 border-b border-neutral-800 flex flex-wrap items-center gap-2">
          {(['all', 'hellbound', 'glasskin', 'draken'] as const).map((b) => (
            <button
              key={b}
              type="button"
              onClick={() => setBrandFilter(b)}
              className={`px-3 py-1.5 text-xs uppercase tracking-wider border transition-colors whitespace-nowrap shrink-0 ${
                brandFilter === b
                  ? 'bg-white text-neutral-950 border-white font-semibold'
                  : 'border-neutral-800 text-neutral-400 hover:text-white'
              }`}
            >
              {b === 'all' ? 'All Brands' : BRAND_PROFILES[b].shortName}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
          {matchingDesigns.length > 0 && (
            <div className="space-y-2.5">
              <p className="text-xs uppercase tracking-[0.18em] text-neutral-400">
                Design-Based Clothing Collections
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {matchingDesigns.map((design) => {
                  const bg = resolveBrandBackground(design.primaryBrand, design.defaultBackgroundId);
                  const art = design.getArtworks(false);
                  return (
                    <button
                      key={design.id}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        navigate('design', design.id);
                      }}
                      className="text-left p-3 border border-neutral-800 hover:border-neutral-500 bg-neutral-900/50 flex items-center gap-3.5 transition-colors"
                    >
                      <div className="w-16 h-16 shrink-0 border border-neutral-800 bg-black relative overflow-hidden">
                        {bg.photoUrl && (
                          <img
                            src={resolveAssetUrl(bg.photoUrl)}
                            alt=""
                            referrerPolicy="no-referrer"
                            className="absolute inset-0 w-full h-full object-cover opacity-50"
                          />
                        )}
                        <img
                          src={art.frontUrl}
                          alt={design.name}
                          className="relative z-10 w-full h-full object-contain p-1.5"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] uppercase tracking-[0.14em] text-neutral-400 truncate">
                          {BRAND_PROFILES[design.primaryBrand].shortName} · {design.category}
                        </p>
                        <p className="text-sm font-medium text-white truncate">{design.name}</p>
                        <p className="text-xs font-semibold tabular-nums text-neutral-200 mt-0.5">
                          From {formatNpr(startingApparelPrice)}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {matchingServices.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.18em] text-neutral-400">
                Glasskin Makeup Services
              </p>
              {matchingServices.map((srv) => (
                <button
                  key={srv.id}
                  type="button"
                  onClick={() => {
                    setSearchOpen(false);
                    navigate('glasskin');
                  }}
                  className="w-full text-left p-3 border border-neutral-800 hover:border-neutral-600 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-sm font-medium text-white">{srv.name}</p>
                    <p className="text-xs text-neutral-400">
                      {srv.category} · {srv.duration}
                    </p>
                  </div>
                  <span className="text-sm font-semibold tabular-nums text-white">
                    {formatNpr(getEffectivePrice(srv.priceNpr, srv.discountedPriceNpr))}
                  </span>
                </button>
              ))}
            </div>
          )}

          {results.length > 0 && (
            <div className="space-y-2.5">
              <p className="text-xs uppercase tracking-[0.18em] text-neutral-400">
                Glasskin &amp; Archive Items
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {results.map((product) => (
                  <button
                    key={product.id}
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      navigate('product', product.id);
                    }}
                    className="text-left p-3 border border-neutral-800 hover:border-neutral-500 bg-neutral-900/50 flex items-center gap-3.5 transition-colors"
                  >
                    <div className="w-16 h-16 shrink-0 border border-neutral-800">
                      <ProductArtwork
                        brand={product.brand}
                        imageUrl={product.images[0]}
                        svgVariant={product.svgVariant}
                        alt={product.name}
                        className="w-full h-full"
                        hoverZoom={false}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] uppercase tracking-[0.14em] text-neutral-400">
                        {BRAND_PROFILES[product.brand].shortName} · {product.category}
                      </p>
                      <p className="text-sm font-medium text-white truncate">{product.name}</p>
                      <p className="text-xs font-semibold tabular-nums text-neutral-200 mt-0.5">
                        {formatNpr(getEffectivePrice(product.priceNpr, product.discountedPriceNpr))}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {matchingDesigns.length === 0 && results.length === 0 && matchingServices.length === 0 && (
            <p className="py-10 text-center text-sm text-neutral-500">
              No matching designs or products found.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
