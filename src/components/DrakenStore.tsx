import { useMemo, useState } from 'react';
import { DESIGN_CATEGORIES } from '../data/designCollections';
import { GARMENT_COLORS, STARTER_MOCKUP_TEMPLATES } from '../data/mockupConfig';
import { useStore } from '../context/StoreContext';
import { getOrderedUnifiedDesigns } from '../utils/designAdapter';
import { BrandHeader } from './BrandHeader';
import { DesignCollectionCard } from './DesignCollectionCard';
import { resolveAssetUrl } from '../utils/assetUrl';

const MYTH_CHRONICLES = [
  {
    index: 'I.',
    title: 'Ryu of the Cedar Clouds',
    subtitle: 'Celestial Dragons',
    text: 'In ancient scrolls, the ascending dragon represents mastery over turbulent elements — embroidered in antique metallic gold threads across heavyweight sumi ink cotton.',
  },
  {
    index: 'II.',
    title: 'Byakko & Guardians',
    subtitle: 'Mythical Tigers',
    text: 'Inspired by Kyoto shrine screen paintings, fierce tiger motifs balance swift power with quiet geometric restraint.',
  },
  {
    index: 'III.',
    title: 'Torii & Forgotten Temples',
    subtitle: 'Limited Editions',
    text: 'Small-run releases numbered by batch, translating carved timber architecture and weathered lacquer into collectible silhouettes.',
  },
];

export function DrakenStore() {
  const { navigate, mockupTemplates, designCollections, effectiveSiteConfig, lookbook } = useStore();
  const brandCfg = effectiveSiteConfig.brands.draken;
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
    () => getOrderedUnifiedDesigns(designCollections, 'draken'),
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
    () => lookbook.filter((item) => item.brand === 'draken'),
    [lookbook]
  );

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#090807] text-[#e5dec9] flex flex-col relative">
      <BrandHeader
        mode="draken"
        navLinks={[
          { label: navLabels.designCollection || 'Design Collection', onClick: () => scrollToSection('dr-collection'), active: true },
          { label: navLabels.mythology || 'Mythology', onClick: () => scrollToSection('dr-chronicles') },
          { label: effectiveSiteConfig.brands.hellbound.shortName || 'Hell Bound', onClick: () => navigate('hellbound') },
          { label: effectiveSiteConfig.brands.glasskin.name || 'Glasskin Nepal', onClick: () => navigate('glasskin') },
          { label: navLabels.about || 'About', onClick: () => navigate('about') },
        ]}
      />

      {/* Dramatic Japanese Mythology Hero */}
      <section className="relative border-b border-[#342a18] overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.06] pointer-events-none"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='80' height='40' viewBox='0 0 80 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 40a40 40 0 0 1 80 0M10 40a30 30 0 0 1 60 0M20 40a20 20 0 0 1 40 0M30 40a10 10 0 0 1 20 0' fill='none' stroke='%23c9a24d' stroke-width='1'/%3E%3C/svg%3E")`,
          }}
        />
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-[540px] relative z-10">
          <div className="lg:col-span-6 px-4 sm:px-8 py-14 lg:py-20 flex flex-col justify-center space-y-6">
            <p className="text-xs uppercase tracking-[0.28em] text-[#c9a24d]">
              {brandCfg.heroKicker}
            </p>
            <h1 className="font-luxury text-5xl sm:text-6xl xl:text-7xl font-semibold text-[#f3ebd7] leading-[1.02] text-balance">
              {brandCfg.heroHeadline}
            </h1>
            <p className="text-sm sm:text-base text-[#b7ae97] max-w-xl leading-relaxed">
              {brandCfg.description}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => scrollToSection('dr-collection')}
                className="px-7 py-3.5 bg-[#c9a24d] hover:bg-[#d8b463] text-[#090807] text-xs font-bold uppercase tracking-[0.18em] transition-colors whitespace-nowrap shrink-0"
              >
                {brandCfg.heroPrimaryCta || 'Browse Design Collections'}
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('dr-chronicles')}
                className="px-6 py-3.5 border border-[#4a3b20] hover:border-[#c9a24d] text-[#e5dec9] text-xs uppercase tracking-[0.18em] transition-colors whitespace-nowrap shrink-0"
              >
                {brandCfg.heroSecondaryCta || 'Read the Legends'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 relative min-h-[340px] lg:min-h-full bg-[#0e0c0a]">
            <img
              src={resolveAssetUrl(brandCfg.heroImage || './src/assets/images/draken_dragon_hoodie_1797315290729.jpg')}
              alt={`${brandCfg.name} antique gold dragon embroidered hoodie`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover lg:absolute lg:inset-0"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#090807] via-transparent to-transparent" />
          </div>
        </div>
      </section>

      {/* Unified Design-Based Clothing Collection */}
      <section id="dr-collection" className="max-w-[1320px] w-full mx-auto px-5 sm:px-10 py-16 sm:py-20 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#2c2416] pb-6">
          <div>
            <p className="text-[11px] uppercase tracking-[0.24em] text-[#c9a24d]">
              Scroll I · Archive
            </p>
            <h2 className="mt-1 font-luxury text-3xl sm:text-4xl font-medium text-[#f3ebd7]">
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
                    ? 'border-[#c9a24d] text-[#f3ebd7]'
                    : 'border-transparent text-[#8e836a] hover:text-[#e5dec9]'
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
              theme="draken"
              startingPriceNpr={startingPriceNpr}
              cutCount={activeTemplates.length}
              colorCount={GARMENT_COLORS.length}
              onSelect={(designId) => navigate('design', designId)}
            />
          ))}
        </div>
      </section>

      {/* Storytelling Behind Each Collection */}
      <section id="dr-chronicles" className="border-t border-[#2c2416] bg-[#0c0b09]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-14 space-y-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 aspect-[4/3] border border-[#3a2f1c] overflow-hidden">
              <img
                src={resolveAssetUrl(brandCfg.manifestoImage || './src/assets/images/door_draken_studio_1797315289844.jpg')}
                alt={`${brandCfg.name} editorial scroll`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="lg:col-span-7 space-y-4">
              <p className="text-xs uppercase tracking-[0.24em] text-[#c9a24d]">
                {brandCfg.manifestoKicker}
              </p>
              <h2 className="font-luxury text-3xl sm:text-5xl text-[#f3ebd7] leading-tight text-balance">
                {brandCfg.manifestoHeadline}
              </h2>
              <p className="text-sm sm:text-base text-[#b7ae97] leading-relaxed max-w-2xl">
                {brandCfg.manifestoBody}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {MYTH_CHRONICLES.map((c) => (
              <div key={c.index} className="border border-[#2e2618] bg-[#110f0d] p-6 space-y-2.5">
                <div className="flex items-center justify-between text-xs text-[#c9a24d]">
                  <span className="font-luxury text-lg">{c.index}</span>
                  <span className="uppercase tracking-[0.16em]">{c.subtitle}</span>
                </div>
                <h3 className="font-luxury text-2xl text-[#f3ebd7]">{c.title}</h3>
                <p className="text-xs sm:text-sm text-[#a89c80] leading-relaxed">{c.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Optional Editorial Lookbook Gallery */}
      {showLookbook && brandLookbook.length > 0 && (
        <section className="border-t border-[#2c2416] bg-[#090807]">
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-14 space-y-8">
            <div className="border-b border-[#2c2416] pb-4">
              <p className="text-xs uppercase tracking-[0.24em] text-[#c9a24d]">Archive Gallery</p>
              <h2 className="mt-1 font-luxury text-3xl sm:text-4xl font-semibold text-[#f3ebd7]">
                Draken Studio Lookbook
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {brandLookbook.map((item) => (
                <figure key={item.id} className="group border border-[#2e2618] bg-[#110f0d] overflow-hidden">
                  <div className="aspect-[4/5] overflow-hidden bg-black">
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <figcaption className="p-4 space-y-1">
                    <h3 className="font-luxury text-xl text-[#f3ebd7]">{item.title}</h3>
                    {item.caption && <p className="text-xs text-[#a89c80] leading-relaxed">{item.caption}</p>}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Dedicated Draken Footer */}
      <footer className="border-t border-[#2c2416] bg-[#070605] mt-auto">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 flex flex-col md:flex-row justify-between gap-6 text-xs text-[#a89c80]">
          <div className="space-y-1.5">
            <p className="font-luxury text-2xl uppercase tracking-[0.12em] text-[#e5dec9]">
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
              className="hover:text-[#c9a24d] underline underline-offset-4"
            >
              Instagram {brandCfg.instagramHandle}
            </a>
            {brandCfg.facebookUrl && (
              <a
                href={brandCfg.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#c9a24d] underline underline-offset-4"
              >
                Facebook
              </a>
            )}
            <button
              type="button"
              onClick={() => navigate('landing')}
              className="hover:text-[#c9a24d] underline underline-offset-4"
            >
              Switch Brand Door
            </button>
            <button
              type="button"
              onClick={() => navigate('about')}
              className="hover:text-[#c9a24d] underline underline-offset-4"
            >
              About Collective
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
