import { useMemo, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { DESIGN_CATEGORIES } from '../data/designCollections';
import { useStore } from '../context/StoreContext';
import { EXACT_CLOTHING_COLORS, getOrderedUnifiedDesigns } from '../utils/designAdapter';
import { BrandHeader } from './BrandHeader';
import { DesignCollectionCard } from './DesignCollectionCard';
import { resolveAssetUrl } from '../utils/assetUrl';

const HELLBOUND_DEFAULT_HERO = './src/assets/images/hellbound_clubhouse_hero_1797775517092.jpg';
const LEGACY_HELLBOUND_HEROES = new Set([
  './src/assets/images/door_hell_bound_1797315289349.jpg',
  '/assets/images/door_hell_bound_1797315289349.jpg',
]);

export function HellBoundStore() {
  const { navigate, mockupTemplates, designCollections, effectiveSiteConfig, lookbook } = useStore();
  const brandCfg = effectiveSiteConfig.brands.hellbound;
  const navLabels = effectiveSiteConfig.navLabels;
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const activeTemplates = useMemo(() => {
    return mockupTemplates.filter((t) =>
      t.active && ['hoodie', 'tshirt', 'longsleeve'].includes(t.silhouette)
    );
  }, [mockupTemplates]);

  const startingPriceNpr = useMemo(() => {
    if (activeTemplates.length === 0) return 1899;
    return Math.min(...activeTemplates.map((t) => t.priceNpr));
  }, [activeTemplates]);

  const orderedDesigns = useMemo(
    () => getOrderedUnifiedDesigns(designCollections, 'hellbound'),
    [designCollections]
  );

  const categories = useMemo(() => {
    const extras = orderedDesigns
      .map((d) => d.category)
      .filter((c) => !DESIGN_CATEGORIES.includes(c as (typeof DESIGN_CATEGORIES)[number]));
    return [...DESIGN_CATEGORIES, ...Array.from(new Set(extras))];
  }, [orderedDesigns]);

  const filteredDesigns = useMemo(() => {
    if (selectedCategory === 'All') return orderedDesigns;
    return orderedDesigns.filter((d) => d.category === selectedCategory);
  }, [orderedDesigns, selectedCategory]);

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

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#080706] text-[#ece6dc] flex flex-col">
      <BrandHeader
        mode="hellbound"
        navLinks={[
          { label: 'Home', onClick: () => navigate('landing') },
          { label: 'Shop', onClick: () => scrollToSection('hb-collection'), active: true },
          { label: 'Collections', onClick: () => scrollToSection('hb-manifesto') },
          { label: navLabels.about || 'About Us', onClick: () => navigate('about') },
          { label: 'Community', onClick: () => navigate('community') },
        ]}
      />

      {/* Full-Width Immersive Biker Clubhouse Hero */}
      <section className="relative w-full min-h-[560px] lg:min-h-[680px] flex items-end lg:items-center overflow-hidden border-b border-[#b89258]/25 bg-[#080706]">
        <img
          src={resolveAssetUrl(heroImageUrl)}
          alt={`${brandCfg.name} industrial biker clubhouse`}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#080706]/95 via-[#080706]/70 to-[#080706]/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#080706] via-transparent to-[#080706]/35" />

        <div className="relative z-10 w-full max-w-[1360px] mx-auto px-5 sm:px-10 py-16 lg:py-24">
          <div className="max-w-xl space-y-6">
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#d4b078] font-semibold">
              {brandCfg.heroKicker || 'Biker Clubhouse · Garage Couture'}
            </p>
            <h1 className="font-biker text-5xl sm:text-6xl xl:text-7xl font-extrabold uppercase tracking-[0.04em] text-[#f5efe6] leading-[0.94] text-balance">
              {brandCfg.heroHeadline}
            </h1>
            <p className="text-sm sm:text-base text-[#d5ccbe] max-w-lg leading-relaxed">
              {brandCfg.description}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => scrollToSection('hb-collection')}
                className="px-7 py-3.5 bg-[#b89258] hover:bg-[#cca468] text-[#090807] font-biker tracking-[0.18em] uppercase text-base font-bold transition-colors whitespace-nowrap shrink-0"
              >
                {brandCfg.heroPrimaryCta || 'Shop Collection'}
              </button>
              <a
                href={`https://wa.me/${brandCfg.whatsappNumber}?text=${encodeURIComponent(`Hello ${brandCfg.name}, I want to enquire about custom biker apparel.`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3.5 border border-[#b89258]/50 hover:border-[#d4b078] bg-black/35 backdrop-blur-sm text-[#f0e7d8] text-xs uppercase tracking-[0.16em] font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <MessageCircle className="w-4 h-4 text-[#d4b078]" />
                <span>{brandCfg.heroSecondaryCta || 'WhatsApp Concierge'}</span>
              </a>
            </div>
            <div className="pt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] uppercase tracking-[0.2em] text-[#c3b69e]">
              <span>Hoodie · T-Shirt · Long Sleeve</span>
              <span aria-hidden="true" className="text-[#b89258]">·</span>
              <span>Black · White · Grey</span>
              <span aria-hidden="true" className="text-[#b89258]">·</span>
              <span>L · XL · XXL</span>
            </div>
          </div>
        </div>
      </section>

      {/* Unified Design-Based Clothing Collection */}
      <section id="hb-collection" className="max-w-[1360px] w-full mx-auto px-5 sm:px-10 py-16 sm:py-24 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#b89258]/20 pb-6">
          <div>
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#d4b078]">
              Garage Archive
            </p>
            <h2 className="mt-1.5 font-biker text-3xl sm:text-5xl uppercase tracking-wide text-[#f5efe6] font-bold">
              Design Collection
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {categories.map((cat) => (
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
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-14">
          {filteredDesigns.map((design) => (
            <DesignCollectionCard
              key={design.id}
              design={design}
              theme="hellbound"
              startingPriceNpr={startingPriceNpr}
              cutCount={3}
              colorCount={EXACT_CLOTHING_COLORS.length}
              onSelect={(designId) => navigate('design', designId)}
            />
          ))}
        </div>
      </section>

      {/* Manifesto / Rider Culture */}
      <section id="hb-manifesto" className="border-t border-[#b89258]/20 bg-[#0d0b09]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-10 py-16 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 aspect-[4/3] border border-[#b89258]/25 overflow-hidden bg-black">
            <img
              src={resolveAssetUrl(brandCfg.manifestoImage || './src/assets/images/hellbound_hero_tee_1797315289101.jpg')}
              alt={`${brandCfg.name} editorial`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-7 space-y-5">
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#d4b078]">{brandCfg.manifestoKicker}</p>
            <h2 className="font-biker text-3xl sm:text-5xl uppercase font-bold text-[#f5efe6] leading-tight text-balance">
              {brandCfg.manifestoHeadline}
            </h2>
            <p className="text-sm sm:text-base text-[#cfc6b7] leading-relaxed max-w-2xl">
              {brandCfg.manifestoBody}
            </p>
            <div className="pt-2 flex flex-wrap gap-5 text-xs uppercase tracking-[0.18em] text-[#a99c85]">
              <span>Heavyweight Cotton Fleece</span>
              <span aria-hidden="true" className="text-[#b89258]">·</span>
              <span>Small-Batch Screen Prints</span>
              <span aria-hidden="true" className="text-[#b89258]">·</span>
              <span>Kathmandu &amp; Nationwide Delivery</span>
            </div>
          </div>
        </div>
      </section>

      {/* Optional Editorial Lookbook Gallery */}
      {showLookbook && brandLookbook.length > 0 && (
        <section className="border-t border-[#b89258]/20 bg-[#080706]">
          <div className="max-w-[1360px] mx-auto px-5 sm:px-10 py-16 space-y-8">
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
        <div className="max-w-[1360px] mx-auto px-5 sm:px-10 py-10 flex flex-col md:flex-row justify-between gap-6 text-xs text-[#a99c85]">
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
