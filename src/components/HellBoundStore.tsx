import { useMemo, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { DESIGN_CATEGORIES } from '../data/designCollections';
import { GARMENT_COLORS, STARTER_MOCKUP_TEMPLATES } from '../data/mockupConfig';
import { useStore } from '../context/StoreContext';
import { getOrderedUnifiedDesigns } from '../utils/designAdapter';
import { BrandHeader } from './BrandHeader';
import { DesignCollectionCard } from './DesignCollectionCard';
import { resolveAssetUrl } from '../utils/assetUrl';

export function HellBoundStore() {
  const { navigate, mockupTemplates, designCollections, effectiveSiteConfig, lookbook } = useStore();
  const brandCfg = effectiveSiteConfig.brands.hellbound;
  const navLabels = effectiveSiteConfig.navLabels;
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const activeTemplates = useMemo(() => {
    const active = mockupTemplates.filter((t) => t.active);
    return active.length > 0 ? active : STARTER_MOCKUP_TEMPLATES;
  }, [mockupTemplates]);

  const startingPriceNpr = useMemo(
    () => Math.min(...activeTemplates.map((t) => t.priceNpr)),
    [activeTemplates]
  );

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

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col">
      <BrandHeader
        mode="hellbound"
        navLinks={[
          { label: navLabels.designCollection || 'Design Collection', onClick: () => scrollToSection('hb-collection'), active: true },
          { label: navLabels.culture || 'Culture', onClick: () => scrollToSection('hb-manifesto') },
          { label: effectiveSiteConfig.brands.draken.name || 'Draken Studio', onClick: () => navigate('draken') },
          { label: effectiveSiteConfig.brands.glasskin.name || 'Glasskin Nepal', onClick: () => navigate('glasskin') },
          { label: navLabels.about || 'About', onClick: () => navigate('about') },
        ]}
      />

      {/* Cinematic Biker Hero */}
      <section className="relative overflow-hidden border-b border-zinc-800/80">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-[520px]">
          <div className="lg:col-span-6 px-4 sm:px-8 py-14 lg:py-20 flex flex-col justify-center space-y-6 bg-[#0b0b0e]">
            <p className="text-xs uppercase tracking-[0.26em] text-red-500 font-semibold">
              {brandCfg.heroKicker}
            </p>
            <h1 className="font-biker text-5xl sm:text-6xl xl:text-7xl font-extrabold uppercase tracking-tight text-white leading-[0.95] text-balance">
              {brandCfg.heroHeadline}
            </h1>
            <p className="text-sm sm:text-base text-zinc-300 max-w-xl leading-relaxed">
              {brandCfg.description}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => scrollToSection('hb-collection')}
                className="px-7 py-3.5 bg-red-700 hover:bg-red-600 text-white font-biker tracking-[0.16em] uppercase text-base transition-colors whitespace-nowrap shrink-0"
              >
                {brandCfg.heroPrimaryCta || 'Explore Clothing Designs'}
              </button>
              <a
                href={`https://wa.me/${brandCfg.whatsappNumber}?text=${encodeURIComponent(`Hello ${brandCfg.name}, I want to enquire about custom biker apparel.`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3.5 border border-zinc-700 hover:border-zinc-400 text-zinc-200 text-xs uppercase tracking-[0.16em] font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <MessageCircle className="w-4 h-4 text-red-500" />
                <span>{brandCfg.heroSecondaryCta || 'WhatsApp Concierge'}</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 relative min-h-[340px] lg:min-h-full bg-zinc-950">
            <img
              src={resolveAssetUrl(brandCfg.heroImage || './src/assets/images/door_hell_bound_1797315289349.jpg')}
              alt={`${brandCfg.name} motorcycle highway editorial`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover lg:absolute lg:inset-0"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0b0b0e] via-transparent to-transparent lg:via-[#0b0b0e]/20" />
          </div>
        </div>
      </section>

      {/* Unified Design-Based Clothing Collection */}
      <section id="hb-collection" className="max-w-[1320px] w-full mx-auto px-5 sm:px-10 py-16 sm:py-20 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-zinc-800/80 pb-6">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-red-500">
              Apparel Archive
            </p>
            <h2 className="mt-1 font-biker text-3xl sm:text-4xl uppercase tracking-wide text-white font-bold">
              Design Collection
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`pb-1 text-xs font-medium tracking-[0.14em] uppercase transition-colors whitespace-nowrap shrink-0 border-b ${
                  selectedCategory === cat
                    ? 'border-red-600 text-white'
                    : 'border-transparent text-zinc-500 hover:text-zinc-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
          {filteredDesigns.map((design) => (
            <DesignCollectionCard
              key={design.id}
              design={design}
              theme="hellbound"
              startingPriceNpr={startingPriceNpr}
              cutCount={activeTemplates.length}
              colorCount={GARMENT_COLORS.length}
              onSelect={(designId) => navigate('design', designId)}
            />
          ))}
        </div>
      </section>

      {/* Manifesto / Rider Culture */}
      <section id="hb-manifesto" className="border-t border-zinc-800 bg-[#0d0d11]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 aspect-[4/3] border border-zinc-800 overflow-hidden">
            <img
              src={resolveAssetUrl(brandCfg.manifestoImage || './src/assets/images/hellbound_hero_tee_1797315289101.jpg')}
              alt={`${brandCfg.name} editorial`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs uppercase tracking-[0.24em] text-red-500">{brandCfg.manifestoKicker}</p>
            <h2 className="font-biker text-3xl sm:text-5xl uppercase font-bold text-white leading-tight text-balance">
              {brandCfg.manifestoHeadline}
            </h2>
            <p className="text-sm sm:text-base text-zinc-300 leading-relaxed max-w-2xl">
              {brandCfg.manifestoBody}
            </p>
            <div className="pt-2 flex flex-wrap gap-6 text-xs uppercase tracking-[0.18em] text-zinc-400">
              <span>320–480 GSM Fabrics</span>
              <span aria-hidden="true">·</span>
              <span>Small-Batch Screen Prints</span>
              <span aria-hidden="true">·</span>
              <span>Kathmandu &amp; Nationwide Delivery</span>
            </div>
          </div>
        </div>
      </section>

      {/* Optional Editorial Lookbook Gallery */}
      {showLookbook && brandLookbook.length > 0 && (
        <section className="border-t border-zinc-800 bg-[#09090b]">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-14 space-y-8">
            <div className="border-b border-zinc-800 pb-4">
              <p className="text-xs uppercase tracking-[0.24em] text-red-500">Campaign Editorial</p>
              <h2 className="mt-1 font-biker text-3xl sm:text-4xl uppercase font-bold text-white">
                Hell Bound Lookbook
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {brandLookbook.map((item) => (
                <figure key={item.id} className="group border border-zinc-800 bg-[#121216] overflow-hidden">
                  <div className="aspect-[4/5] overflow-hidden bg-black">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <figcaption className="p-4 space-y-1">
                    <h3 className="font-biker text-lg uppercase tracking-wide text-white">{item.title}</h3>
                    {item.caption && <p className="text-xs text-zinc-400 leading-relaxed">{item.caption}</p>}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Dedicated Hell Bound Footer */}
      <footer className="border-t border-zinc-800 bg-[#070709] mt-auto">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 flex flex-col md:flex-row justify-between gap-6 text-xs text-zinc-400">
          <div className="space-y-1.5">
            <p className="font-biker text-xl uppercase tracking-[0.14em] text-white">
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
              className="hover:text-white underline underline-offset-4"
            >
              Instagram {brandCfg.instagramHandle}
            </a>
            {brandCfg.facebookUrl && (
              <a
                href={brandCfg.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white underline underline-offset-4"
              >
                Facebook
              </a>
            )}
            <button
              type="button"
              onClick={() => navigate('landing')}
              className="hover:text-white underline underline-offset-4"
            >
              Switch Brand Door
            </button>
            <button
              type="button"
              onClick={() => navigate('about')}
              className="hover:text-white underline underline-offset-4"
            >
              About Collective
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
