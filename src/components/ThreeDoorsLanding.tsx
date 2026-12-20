import { useState } from 'react';
import { ArrowRight, Lock, Search, ShoppingBag } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { BRAND_PROFILES } from '../data/brandConfig';
import { useStore } from '../context/StoreContext';
import { BrandId } from '../types/store';
import { resolveAssetUrl } from '../utils/assetUrl';

const DOOR_ORDER: BrandId[] = ['hellbound', 'glasskin', 'draken'];

const PANEL_STYLES: Record<
  BrandId,
  {
    baseBg: string;
    scrim: string;
    hoverBorder: string;
    doorDivider: string;
    kicker: string;
    kickerColor: string;
    titleClass: string;
    taglineClass: string;
    descClass: string;
    detailText: string;
    buttonClass: string;
  }
> = {
  hellbound: {
    baseBg: 'bg-[#09090b]',
    scrim:
      'bg-gradient-to-b from-black/65 via-black/55 to-black/80 group-hover:from-black/50 group-hover:via-black/45 group-hover:to-black/75 transition-colors duration-500',
    hoverBorder: 'group-hover:border-red-600/80',
    doorDivider: 'lg:border-r lg:border-white/15',
    kicker: 'Biker Culture · Streetwear',
    kickerColor: 'text-red-400',
    titleClass:
      'font-biker text-3xl sm:text-4xl xl:text-5xl font-extrabold uppercase tracking-[0.06em] text-white leading-none',
    taglineClass: 'text-xs sm:text-sm uppercase tracking-[0.2em] text-red-400 font-semibold',
    descClass: 'text-xs sm:text-sm text-zinc-200/90 max-w-xs mx-auto leading-relaxed',
    detailText: 'Heavyweight Tees · Hoodies · Riding Gear',
    buttonClass:
      'bg-red-700 hover:bg-red-600 text-white border border-red-500/60 font-biker tracking-[0.18em] text-sm sm:text-base uppercase',
  },
  glasskin: {
    baseBg: 'bg-[#ebe4d6]',
    scrim:
      'bg-gradient-to-b from-[#1e231e]/55 via-[#1e231e]/45 to-[#1e231e]/70 group-hover:from-[#1e231e]/40 group-hover:via-[#1e231e]/35 group-hover:to-[#1e231e]/60 transition-colors duration-500',
    hoverBorder: 'group-hover:border-[#e6d5ad]/90',
    doorDivider: 'lg:border-r lg:border-white/15',
    kicker: 'Korean Beauty · Zen Living',
    kickerColor: 'text-[#e8d9b5]',
    titleClass:
      'font-luxury text-3xl sm:text-4xl xl:text-5xl font-semibold tracking-[0.04em] text-[#faf8f4] leading-none',
    taglineClass: 'font-luxury italic text-base sm:text-lg text-[#f2e6ca]',
    descClass: 'text-xs sm:text-sm text-[#f4efe5]/90 max-w-xs mx-auto leading-relaxed',
    detailText: 'Skincare · Bridal Makeup · Cement Pots & Candles',
    buttonClass:
      'bg-[#faf8f4] hover:bg-[#efe8d8] text-[#1f241f] border border-[#e6d5ad] font-semibold tracking-[0.16em] text-xs uppercase',
  },
  draken: {
    baseBg: 'bg-[#090807]',
    scrim:
      'bg-gradient-to-b from-[#090807]/65 via-[#090807]/50 to-[#090807]/80 group-hover:from-[#090807]/50 group-hover:via-[#090807]/40 group-hover:to-[#090807]/75 transition-colors duration-500',
    hoverBorder: 'group-hover:border-[#c9a24d]/90',
    doorDivider: '',
    kicker: 'Ancient Japanese Mythology',
    kickerColor: 'text-[#c9a24d]',
    titleClass:
      'font-luxury text-3xl sm:text-4xl xl:text-5xl font-semibold uppercase tracking-[0.1em] text-[#f3ebd7] leading-none',
    taglineClass: 'text-xs sm:text-sm uppercase tracking-[0.18em] text-[#c9a24d]',
    descClass: 'text-xs sm:text-sm text-[#e5dec9]/90 max-w-xs mx-auto leading-relaxed',
    detailText: 'Dragons · Tigers · Limited Wearable Art',
    buttonClass:
      'bg-[#c9a24d] hover:bg-[#d8b463] text-[#090807] border border-[#f0d592]/50 font-bold tracking-[0.16em] text-xs uppercase',
  },
};

export function ThreeDoorsLanding() {
  const { navigate, cartCount, setCartOpen, setSearchOpen, effectiveSiteConfig } = useStore();
  const [enteringBrand, setEnteringBrand] = useState<BrandId | null>(null);

  const handleEnterDoor = (brand: BrandId) => {
    setEnteringBrand(brand);
    window.setTimeout(() => {
      navigate(brand);
      setEnteringBrand(null);
    }, 360);
  };

  return (
    <div className="relative w-full h-[100dvh] min-h-[620px] lg:min-h-0 lg:h-screen lg:overflow-hidden bg-[#070709] text-white select-none">
      {/* Minimal Floating 3-Zone Top Overlay Bar */}
      <header className="absolute top-0 inset-x-0 z-30 bg-gradient-to-b from-black/75 via-black/35 to-transparent">
        <div className="w-full px-4 sm:px-8 h-14 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => navigate('landing')}
            className="font-luxury text-lg sm:text-xl tracking-[0.06em] text-white whitespace-nowrap shrink-0"
          >
            {effectiveSiteConfig.collectiveName}
          </button>

          <nav className="hidden md:flex items-center gap-6 text-xs uppercase tracking-[0.16em] text-neutral-200/90">
            <button
              type="button"
              onClick={() => navigate('about')}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {effectiveSiteConfig.navLabels.about}
            </button>
            <button
              type="button"
              onClick={() => navigate('admin')}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5"
            >
              <Lock className="w-3 h-3" />
              <span>{effectiveSiteConfig.navLabels.admin}</span>
            </button>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search products"
              className="p-2 text-neutral-200 hover:text-white transition-colors"
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => navigate('admin')}
              aria-label="Admin Dashboard"
              className="md:hidden p-2 text-neutral-200 hover:text-white transition-colors"
            >
              <Lock className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-white/95 hover:bg-white text-neutral-950 text-xs font-semibold tracking-wider uppercase transition-colors whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Bag ({cartCount})</span>
            </button>
          </div>
        </div>
      </header>

      {/* THREE FULL-HEIGHT VERTICAL DOOR PANELS (33.33% EACH ON DESKTOP, COMPACT STACK ON MOBILE) */}
      <h1 className="sr-only">Three Doors Collective — Hell Bound Merchandise, Glasskin Nepal, Draken Studio</h1>
      <main className="w-full h-full grid grid-cols-1 grid-rows-3 lg:grid-cols-3 lg:grid-rows-1">
        {DOOR_ORDER.map((brandId, index) => {
          const profile = effectiveSiteConfig.brands[brandId] ?? BRAND_PROFILES[brandId];
          const style = PANEL_STYLES[brandId];

          return (
            <section
              key={brandId}
              role="button"
              tabIndex={0}
              aria-label={`Enter ${profile.name}`}
              onClick={() => handleEnterDoor(brandId)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleEnterDoor(brandId);
                }
              }}
              className={`group relative w-full h-full overflow-hidden cursor-pointer flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-400 ${style.baseBg} ${style.doorDivider} ${
                index === 0 ? 'pt-10 lg:pt-0' : ''
              }`}
            >
              {/* Full-Height Background Image with Subtle Hover Enlarge */}
              <img
                src={resolveAssetUrl(profile.doorImage)}
                alt={profile.name}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
              />

              {/* Measured Contrast Scrim */}
              <div className={`absolute inset-0 ${style.scrim}`} />

              {/* Subtle Architectural Inner Door Frame */}
              <div
                className={`pointer-events-none absolute inset-3 sm:inset-5 border border-white/15 transition-colors duration-500 ${style.hoverBorder}`}
              />

              {/* Centered Door Content */}
              <div className="relative z-10 px-6 sm:px-8 text-center flex flex-col items-center justify-center gap-2 sm:gap-3.5 max-w-md mx-auto">
                <span className={`text-[10px] sm:text-xs uppercase tracking-[0.26em] ${style.kickerColor}`}>
                  0{index + 1} · {profile.kicker || style.kicker}
                </span>

                <h2 className={style.titleClass}>{profile.name}</h2>

                <p className={style.taglineClass}>{profile.tagline}</p>

                <p className={`hidden sm:block ${style.descClass} line-clamp-2`}>
                  {profile.description}
                </p>

                {/* Additional visual details revealed on hover (compositor-only opacity + transform) */}
                <div className="hidden lg:block overflow-hidden">
                  <p className="text-[11px] uppercase tracking-[0.2em] text-white/85 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                    {profile.detailText || style.detailText}
                  </p>
                </div>

                <div className="pt-1 sm:pt-2">
                  <span
                    className={`inline-flex items-center justify-center gap-2.5 px-5 sm:px-7 py-2.5 sm:py-3.5 transition-all duration-300 whitespace-nowrap shrink-0 ${style.buttonClass}`}
                  >
                    <span>{profile.buttonLabel}</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </span>
                </div>
              </div>
            </section>
          );
        })}
      </main>

      {/* Smooth Portal Transition Overlay */}
      <AnimatePresence>
        {enteringBrand && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
            className={`fixed inset-0 z-50 flex items-center justify-center ${
              enteringBrand === 'glasskin'
                ? 'bg-[#faf8f4] text-[#1f241f]'
                : enteringBrand === 'draken'
                  ? 'bg-[#090807] text-[#c9a24d]'
                  : 'bg-[#09090b] text-white'
            }`}
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.22 }}
              className="text-center space-y-2 px-6"
            >
              <p className="text-xs uppercase tracking-[0.28em] opacity-70">Entering</p>
              <p className="font-luxury text-3xl sm:text-5xl tracking-wide">
                {effectiveSiteConfig.brands[enteringBrand]?.name ?? BRAND_PROFILES[enteringBrand].name}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
