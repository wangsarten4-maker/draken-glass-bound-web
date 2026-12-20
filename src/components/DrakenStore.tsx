import { useMemo, useState } from 'react';
import { DESIGN_CATEGORIES } from '../data/designCollections';
import { useStore } from '../context/StoreContext';
import { EXACT_CLOTHING_COLORS, getOrderedUnifiedDesigns } from '../utils/designAdapter';
import { BrandHeader } from './BrandHeader';
import { DesignCollectionCard } from './DesignCollectionCard';
import { SakuraPetals } from './SakuraPetals';
import { resolveAssetUrl } from '../utils/assetUrl';

const DRAKEN_DEFAULT_HERO = './src/assets/images/draken_sakura_temple_hero_1797775517379.jpg';
const LEGACY_DRAKEN_HEROES = new Set([
  './src/assets/images/draken_dragon_hoodie_1797315290729.jpg',
  '/assets/images/draken_dragon_hoodie_1797315290729.jpg',
  './src/assets/images/door_draken_studio_1797315289844.jpg',
  '/assets/images/door_draken_studio_1797315289844.jpg',
]);

const MYTH_CHRONICLES = [
  {
    index: 'I.',
    title: 'Ryu of the Cedar Clouds',
    subtitle: 'Celestial Dragons',
    text: 'In ancient scrolls, the ascending dragon represents mastery over turbulent elements — rendered in antique metallic gold across heavyweight sumi ink cotton.',
  },
  {
    index: 'II.',
    title: 'Byakko & Guardians',
    subtitle: 'Mythical Tigers',
    text: 'Inspired by Kyoto shrine screen paintings, fierce tiger motifs balance swift power with quiet geometric restraint.',
  },
  {
    index: 'III.',
    title: 'Torii & Red Moon',
    subtitle: 'Limited Editions',
    text: 'Small-run releases numbered by batch, translating carved timber temples, crimson moonlight, and falling sakura into collectible silhouettes.',
  },
];

export function DrakenStore() {
  const { navigate, mockupTemplates, designCollections, effectiveSiteConfig, lookbook } = useStore();
  const brandCfg = effectiveSiteConfig.brands.draken;
  const navLabels = effectiveSiteConfig.navLabels;
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const activeTemplates = useMemo(() => {
    return mockupTemplates.filter((t) =>
      t.active && ['hoodie', 'tshirt', 'longsleeve'].includes(t.silhouette)
    );
  }, [mockupTemplates]);

  const startingPriceNpr = useMemo(() => {
    if (activeTemplates.length === 0) return 1999;
    return Math.min(...activeTemplates.map((t) => t.priceNpr));
  }, [activeTemplates]);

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

  const heroImageUrl = useMemo(() => {
    const raw = (brandCfg.heroImage || '').trim();
    if (!raw || LEGACY_DRAKEN_HEROES.has(raw)) return DRAKEN_DEFAULT_HERO;
    return raw;
  }, [brandCfg.heroImage]);

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#090608] text-[#efe5d0] flex flex-col relative overflow-x-clip">
      <BrandHeader
        mode="draken"
        navLinks={[
          { label: 'Home', onClick: () => navigate('landing') },
          { label: 'Shop', onClick: () => scrollToSection('dr-collection'), active: true },
          { label: 'Collections', onClick: () => scrollToSection('dr-chronicles') },
          { label: navLabels.about || 'About Us', onClick: () => navigate('about') },
          { label: 'Community', onClick: () => navigate('community') },
        ]}
      />

      {/* Full-Width Japanese Luxury Streetwear Hero with Red Moon, Cedar Temple & Drifting Sakura */}
      <section className="relative w-full min-h-[560px] lg:min-h-[680px] flex items-end lg:items-center overflow-hidden border-b border-[#c9a24d]/25 bg-[#090608]">
        <img
          src={resolveAssetUrl(heroImageUrl)}
          alt={`${brandCfg.name} red moon Japanese temple courtyard with sakura blossoms`}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0d0508]/94 via-[#16080c]/64 to-[#090608]/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#090608] via-transparent to-[#16080c]/30" />

        {/* Subtle drifting sakura petals */}
        <SakuraPetals />

        <div className="relative z-10 w-full max-w-[1360px] mx-auto px-5 sm:px-10 py-16 lg:py-24">
          <div className="max-w-xl space-y-6">
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#e3c06e] font-semibold">
              {brandCfg.heroKicker || 'Japanese Luxury Streetwear · Kyoto Inspired'}
            </p>
            <h1 className="font-luxury text-5xl sm:text-6xl xl:text-7xl font-semibold text-[#f7f0de] leading-[1.02] text-balance">
              {brandCfg.heroHeadline}
            </h1>
            <p className="text-sm sm:text-base text-[#d2c5b0] max-w-lg leading-relaxed">
              {brandCfg.description}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => scrollToSection('dr-collection')}
                className="px-7 py-3.5 bg-[#c9a24d] hover:bg-[#dab560] text-[#090608] text-xs font-bold uppercase tracking-[0.18em] transition-colors whitespace-nowrap shrink-0"
              >
                {brandCfg.heroPrimaryCta || 'Explore Collection'}
              </button>
              <button
                type="button"
                onClick={() => scrollToSection('dr-chronicles')}
                className="px-6 py-3.5 border border-[#c9a24d]/45 hover:border-[#c9a24d] bg-[#16080c]/55 backdrop-blur-sm text-[#f3ebd7] text-xs uppercase tracking-[0.18em] transition-colors whitespace-nowrap shrink-0"
              >
                {brandCfg.heroSecondaryCta || 'Read the Legends'}
              </button>
            </div>
            <div className="pt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] uppercase tracking-[0.2em] text-[#c7b392]">
              <span>Hoodie · T-Shirt · Long Sleeve</span>
              <span aria-hidden="true" className="text-[#c9a24d]">·</span>
              <span>Black · White · Grey</span>
              <span aria-hidden="true" className="text-[#c9a24d]">·</span>
              <span>L · XL · XXL</span>
            </div>
          </div>
        </div>
      </section>

      {/* Unified Design-Based Clothing Collection */}
      <section id="dr-collection" className="relative max-w-[1360px] w-full mx-auto px-5 sm:px-10 py-16 sm:py-24 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#c9a24d]/20 pb-6">
          <div>
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#c9a24d]">
              Scroll I · Archive
            </p>
            <h2 className="mt-1.5 font-luxury text-3xl sm:text-5xl font-medium text-[#f5eedc]">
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
                    ? 'border-[#c9a24d] text-[#f5eedc]'
                    : 'border-transparent text-[#9d8c78] hover:text-[#f0e6d2]'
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
              theme="draken"
              startingPriceNpr={startingPriceNpr}
              cutCount={3}
              colorCount={EXACT_CLOTHING_COLORS.length}
              onSelect={(designId) => navigate('design', designId)}
            />
          ))}
        </div>
      </section>

      {/* Storytelling Behind Each Collection */}
      <section id="dr-chronicles" className="border-t border-[#c9a24d]/20 bg-gradient-to-b from-[#12080b] to-[#090608]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-10 py-16 sm:py-20 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 aspect-[4/3] border border-[#c9a24d]/25 overflow-hidden bg-black">
              <img
                src={resolveAssetUrl(brandCfg.manifestoImage || './src/assets/images/draken_dragon_hoodie_1797315290729.jpg')}
                alt={`${brandCfg.name} editorial scroll`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="lg:col-span-7 space-y-5">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#c9a24d]">
                {brandCfg.manifestoKicker}
              </p>
              <h2 className="font-luxury text-3xl sm:text-5xl text-[#f5eedc] leading-tight text-balance">
                {brandCfg.manifestoHeadline}
              </h2>
              <p className="text-sm sm:text-base text-[#cbbda7] leading-relaxed max-w-2xl">
                {brandCfg.manifestoBody}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {MYTH_CHRONICLES.map((c) => (
              <div key={c.index} className="border border-[#c9a24d]/20 bg-[#140a0d]/80 p-6 space-y-2.5">
                <div className="flex items-center justify-between text-xs text-[#c9a24d]">
                  <span className="font-luxury text-lg">{c.index}</span>
                  <span className="uppercase tracking-[0.16em]">{c.subtitle}</span>
                </div>
                <h3 className="font-luxury text-2xl text-[#f5eedc]">{c.title}</h3>
                <p className="text-xs sm:text-sm text-[#baa994] leading-relaxed">{c.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Optional Editorial Lookbook Gallery */}
      {showLookbook && brandLookbook.length > 0 && (
        <section className="border-t border-[#c9a24d]/20 bg-[#090608]">
          <div className="max-w-[1360px] mx-auto px-5 sm:px-10 py-16 space-y-8">
            <div className="border-b border-[#c9a24d]/20 pb-4">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#c9a24d]">Archive Gallery</p>
              <h2 className="mt-1 font-luxury text-3xl sm:text-4xl font-semibold text-[#f5eedc]">
                Draken Studio Lookbook
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {brandLookbook.map((item) => (
                <figure key={item.id} className="group border border-[#c9a24d]/20 bg-[#130a0c] overflow-hidden">
                  <div className="aspect-[4/5] overflow-hidden bg-black">
                    <img
                      src={resolveAssetUrl(item.imageUrl)}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <figcaption className="p-4 space-y-1">
                    <h3 className="font-luxury text-xl text-[#f5eedc]">{item.title}</h3>
                    {item.caption && <p className="text-xs text-[#baa994] leading-relaxed">{item.caption}</p>}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Dedicated Draken Footer */}
      <footer className="border-t border-[#c9a24d]/20 bg-[#070506] mt-auto">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-10 py-10 flex flex-col md:flex-row justify-between gap-6 text-xs text-[#b5a48f]">
          <div className="space-y-1.5">
            <p className="font-luxury text-2xl uppercase tracking-[0.12em] text-[#f5eedc]">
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
              onClick={() => navigate('community')}
              className="hover:text-[#c9a24d] underline underline-offset-4"
            >
              Community
            </button>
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
