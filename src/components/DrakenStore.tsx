import { useMemo, useState } from 'react';
import { useStore } from '../context/StoreContext';
import { BrandHeader } from './BrandHeader';
import { ClothingProductCard } from './ClothingProductCard';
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
  const { navigate, products, effectiveSiteConfig, lookbook } = useStore();
  const brandCfg = effectiveSiteConfig.brands.draken;
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const brandProducts = useMemo(
    () => products.filter((p) => p.brand === 'draken'),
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
    () => lookbook.filter((item) => item.brand === 'draken'),
    [lookbook]
  );

  const heroImageUrl = useMemo(() => {
    const raw = (brandCfg.heroImage || '').trim();
    if (!raw || LEGACY_DRAKEN_HEROES.has(raw)) return DRAKEN_DEFAULT_HERO;
    return raw;
  }, [brandCfg.heroImage]);

  return (
    <div className="min-h-screen bg-[#090608] text-[#efe5d0] flex flex-col relative overflow-x-clip">
      <BrandHeader mode="draken" />

      {/* Compact Japanese Luxury Editorial Header Strip with Subtle Sakura (products remain immediately visible) */}
      <section className="relative w-full overflow-hidden border-b border-[#c9a24d]/20 bg-[#090608]">
        <img
          src={resolveAssetUrl(heroImageUrl)}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0d0508]/95 via-[#14070b]/82 to-[#090608]/68" />
        {effectiveSiteConfig.decoration.showSakura !== false && <SakuraPetals />}

        <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-8 py-6 sm:py-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <p className="text-[11px] uppercase tracking-[0.26em] text-[#e3c06e] font-medium">
              {brandCfg.heroKicker || 'Japanese Luxury Editorial · Kyoto Inspired'}
            </p>
            <h1 className="font-luxury text-3xl sm:text-4xl font-semibold text-[#f7f0de] leading-tight text-balance">
              {brandCfg.name}
            </h1>
            <p className="text-xs sm:text-sm text-[#d2c5b0] leading-relaxed">
              {brandCfg.tagline || 'Heavyweight silhouettes drawn from dragons, tigers, samurai, and traditional Japanese legends.'}
            </p>
          </div>

          <button
            type="button"
            onClick={() => document.getElementById('dr-chronicles')?.scrollIntoView({ behavior: 'smooth' })}
            className="self-start sm:self-end text-xs uppercase tracking-[0.16em] text-[#c9a24d] hover:text-[#f0d39a] transition-colors whitespace-nowrap shrink-0 pb-0.5 border-b border-[#c9a24d]/40"
          >
            {effectiveSiteConfig.buttonLabels.exploreStory || 'Our Story'}
          </button>
        </div>
      </section>

      {/* Primary Content: Actual Clothing Products */}
      <main id="dr-collection" className="relative max-w-[1440px] w-full mx-auto px-4 sm:px-8 py-10 sm:py-14 space-y-8 flex-1">
        {productCategories.length > 2 && (
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-b border-[#c9a24d]/20 pb-3">
            {productCategories.map((cat) => (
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
        )}

        {filteredProducts.length === 0 ? (
          <div className="border border-[#c9a24d]/20 bg-[#12080b] py-16 px-6 text-center space-y-3">
            <p className="font-luxury text-2xl text-[#f5eedc]">No products in this category yet</p>
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className="text-xs uppercase tracking-[0.16em] text-[#c9a24d] underline underline-offset-4"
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
                theme="draken"
                onViewProduct={(productId) => navigate('product', productId)}
              />
            ))}
          </div>
        )}
      </main>

      {/* Storytelling Behind the Brand */}
      <section id="dr-chronicles" className="border-t border-[#c9a24d]/20 bg-gradient-to-b from-[#12080b] to-[#090608]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-14 sm:py-16 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 aspect-[4/3] border border-[#c9a24d]/25 overflow-hidden bg-black">
              <img
                src={resolveAssetUrl(brandCfg.manifestoImage || './src/assets/images/draken_dragon_hoodie_1797315290729.jpg')}
                alt={`${brandCfg.name} editorial scroll`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="lg:col-span-7 space-y-4">
              <p className="text-[11px] uppercase tracking-[0.26em] text-[#c9a24d]">
                {brandCfg.manifestoKicker}
              </p>
              <h2 className="font-luxury text-3xl sm:text-4xl text-[#f5eedc] leading-tight text-balance">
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
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-14 space-y-8">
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
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 flex flex-col md:flex-row justify-between gap-6 text-xs text-[#b5a48f]">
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
