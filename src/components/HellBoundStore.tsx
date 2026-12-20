import { useMemo, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BrandHeader } from './BrandHeader';
import { ClothingProductCard } from './ClothingProductCard';
import { resolveAssetUrl } from '../utils/assetUrl';

const HELLBOUND_DEFAULT_HERO = './src/assets/images/hellbound_clubhouse_hero_1797775517092.jpg';
const LEGACY_HELLBOUND_HEROES = new Set([
  './src/assets/images/door_hell_bound_1797315289349.jpg',
  '/assets/images/door_hell_bound_1797315289349.jpg',
]);

export function HellBoundStore() {
  const { navigate, products, effectiveSiteConfig, lookbook } = useStore();
  const brandCfg = effectiveSiteConfig.brands.hellbound;
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const brandProducts = useMemo(
    () => products.filter((p) => p.brand === 'hellbound'),
    [products]
  );

  const productCategories = useMemo(() => {
    const cats = Array.from(new Set(brandProducts.map((p) => p.category).filter(Boolean)));
    return ['All', ...cats];
  }, [brandProducts]);

  const filteredProducts = useMemo(() => {
    if (selectedCategory === 'All') return brandProducts;
    return brandProducts.filter((p) => p.category === selectedCategory);
  }, [brandProducts, selectedCategory]);

  const showLookbook = useMemo(() => {
    const section = effectiveSiteConfig.homepageSections.find((s) => s.id === 'lookbook');
    return section ? section.visible : true;
  }, [effectiveSiteConfig.homepageSections]);

  const brandLookbook = useMemo(
    () => lookbook.filter((item) => item.brand === 'hellbound'),
    [lookbook]
  );

  const heroImageUrl = useMemo(() => {
    const raw = (brandCfg.heroImage || '').trim();
    if (!raw || LEGACY_HELLBOUND_HEROES.has(raw)) return HELLBOUND_DEFAULT_HERO;
    return raw;
  }, [brandCfg.heroImage]);

  return (
    <div className="min-h-screen bg-[#080706] text-[#ece6dc] flex flex-col">
      <BrandHeader mode="hellbound" />

      {/* Compact Industrial Garage Atmosphere Header (products remain immediately visible) */}
      <section className="relative w-full overflow-hidden border-b border-[#b89258]/20 bg-[#080706]">
        <img
          src={resolveAssetUrl(heroImageUrl)}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-28"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#080706]/95 via-[#080706]/82 to-[#080706]/65" />

        <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 py-6 sm:py-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#d4b078] font-medium">
              {brandCfg.heroKicker || 'Hell Bound Merchandise · Garage Apparel'}
            </p>
            <h1 className="font-biker text-3xl sm:text-4xl font-extrabold uppercase tracking-[0.05em] text-[#f5efe6] leading-none text-balance">
              {brandCfg.name}
            </h1>
            <p className="text-xs sm:text-sm text-[#cfc5b5] leading-relaxed">
              {brandCfg.tagline || 'Heavyweight biker clothing built for long rides, open roads, and night runs.'}
            </p>
          </div>

          <a
            href={`https://wa.me/${brandCfg.whatsappNumber}?text=${encodeURIComponent(`Hello ${brandCfg.name}, I want to enquire about your clothing.`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 self-start sm:self-end text-xs uppercase tracking-[0.16em] text-[#d4b078] hover:text-[#f0d39a] transition-colors whitespace-nowrap shrink-0 pb-0.5 border-b border-[#b89258]/40"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>{effectiveSiteConfig.buttonLabels.whatsappConcierge || 'WhatsApp Concierge'}</span>
          </a>
        </div>
      </section>

      {/* Primary Content: Actual Clothing Products */}
      <main id="hb-collection" className="max-w-[1440px] w-full mx-auto px-4 sm:px-8 py-10 sm:py-14 space-y-8 flex-1">
        {productCategories.length > 2 && (
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-[#b89258]/20 pb-3">
            {productCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`pb-1.5 text-xs font-medium tracking-[0.14em] uppercase transition-colors whitespace-nowrap shrink-0 border-b ${
                  selectedCategory === cat
                    ? 'border-[#b89258] text-[#f5efe6]'
                    : 'border-transparent text-[#9d927f] hover:text-[#e6dccb]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {filteredProducts.length === 0 ? (
          <div className="border border-[#b89258]/20 bg-[#0d0b09] py-16 px-6 text-center space-y-3">
            <p className="font-biker text-2xl uppercase text-[#f5efe6]">No products in this category yet</p>
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className="text-xs uppercase tracking-[0.16em] text-[#d4b078] underline underline-offset-4"
            >
              Show all products
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {filteredProducts.map((product) => (
              <ClothingProductCard
                key={product.id}
                product={product}
                theme="hellbound"
                onViewProduct={(productId) => navigate('product', productId)}
              />
            ))}
          </div>
        )}
      </main>

      {/* Manifesto / Rider Culture */}
      <section id="hb-manifesto" className="border-t border-[#b89258]/20 bg-[#0d0b09]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-14 sm:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 aspect-[4/3] border border-[#b89258]/25 overflow-hidden bg-black">
            <img
              src={resolveAssetUrl(brandCfg.manifestoImage || './src/assets/images/hellbound_hero_tee_1797315289101.jpg')}
              alt={`${brandCfg.name} editorial`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-7 space-y-4">
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#d4b078]">{brandCfg.manifestoKicker}</p>
            <h2 className="font-biker text-3xl sm:text-4xl uppercase font-bold text-[#f5efe6] leading-tight text-balance">
              {brandCfg.manifestoHeadline}
            </h2>
            <p className="text-sm sm:text-base text-[#cfc6b7] leading-relaxed max-w-2xl">
              {brandCfg.manifestoBody}
            </p>
            <div className="pt-2 flex flex-wrap gap-4 text-xs uppercase tracking-[0.16em] text-[#a99c85]">
              <span>Heavyweight Cotton Fleece</span>
              <span aria-hidden="true" className="text-[#b89258]">·</span>
              <span>Small-Batch Prints</span>
              <span aria-hidden="true" className="text-[#b89258]">·</span>
              <span>Kathmandu &amp; Nationwide Delivery</span>
            </div>
          </div>
        </div>
      </section>

      {/* Optional Editorial Lookbook Gallery */}
      {showLookbook && brandLookbook.length > 0 && (
        <section className="border-t border-[#b89258]/20 bg-[#080706]">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-14 space-y-8">
            <div className="border-b border-[#b89258]/20 pb-4">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#d4b078]">Campaign Editorial</p>
              <h2 className="mt-1 font-biker text-3xl sm:text-4xl uppercase font-bold text-[#f5efe6]">
                Hell Bound Lookbook
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {brandLookbook.map((item) => (
                <figure key={item.id} className="group border border-[#b89258]/20 bg-[#0f0d0b] overflow-hidden">
                  <div className="aspect-[4/5] overflow-hidden bg-black">
                    <img
                      src={resolveAssetUrl(item.imageUrl)}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <figcaption className="p-4 space-y-1">
                    <h3 className="font-biker text-lg uppercase tracking-wide text-[#f5efe6]">{item.title}</h3>
                    {item.caption && <p className="text-xs text-[#a99c85] leading-relaxed">{item.caption}</p>}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Dedicated Hell Bound Footer */}
      <footer className="border-t border-[#b89258]/20 bg-[#060505] mt-auto">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 flex flex-col md:flex-row justify-between gap-6 text-xs text-[#a99c85]">
          <div className="space-y-1.5">
            <p className="font-biker text-xl uppercase tracking-[0.14em] text-[#f5efe6]">
              {brandCfg.name}
            </p>
            <p>{brandCfg.location}</p>
            <p>{brandCfg.email}</p>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <a
              href={brandCfg.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#d4b078] underline underline-offset-4"
            >
              Instagram {brandCfg.instagramHandle}
            </a>
            {brandCfg.facebookUrl && (
              <a
                href={brandCfg.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#d4b078] underline underline-offset-4"
              >
                Facebook
              </a>
            )}
            <button
              type="button"
              onClick={() => navigate('community')}
              className="hover:text-[#d4b078] underline underline-offset-4"
            >
              Community
            </button>
            <button
              type="button"
              onClick={() => navigate('landing')}
              className="hover:text-[#d4b078] underline underline-offset-4"
            >
              Switch Brand Door
            </button>
            <button
              type="button"
              onClick={() => navigate('about')}
              className="hover:text-[#d4b078] underline underline-offset-4"
            >
              About Collective
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
