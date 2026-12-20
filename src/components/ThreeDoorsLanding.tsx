import { useState } from 'react';
import { ArrowRight, Lock, Search, ShoppingBag, User as UserIcon } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { BRAND_PROFILES } from '../data/brandConfig';
import { useStore } from '../context/StoreContext';
import { BrandId } from '../types/store';
import { resolveAssetUrl } from '../utils/assetUrl';
import { SakuraPetals } from './SakuraPetals';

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
    baseBg: 'bg-[#090807]',
    scrim:
      'bg-gradient-to-b from-[#0b0a09]/70 via-[#090807]/45 to-[#090807]/85 group-hover:from-[#0b0a09]/55 group-hover:via-[#090807]/35 group-hover:to-[#090807]/80 transition-colors duration-500',
    hoverBorder: 'group-hover:border-[#b89258]/80',
    doorDivider: 'lg:border-r lg:border-[#b89258]/20',
    kicker: 'Biker Clubhouse · Garage Couture',
    kickerColor: 'text-[#d4b078]',
    titleClass:
      'font-biker text-3xl sm:text-4xl xl:text-5xl font-extrabold uppercase tracking-[0.06em] text-[#f5efe6] leading-none',
    taglineClass: 'text-xs sm:text-sm uppercase tracking-[0.2em] text-[#b89258] font-semibold',
    descClass: 'text-xs sm:text-sm text-[#e0d7c8]/90 max-w-xs mx-auto leading-relaxed',
    detailText: 'Heavyweight Hoodies · Tees · Long Sleeves',
    buttonClass:
      'bg-[#b89258] hover:bg-[#cca468] text-[#0b0907] border border-[#e2c28b]/50 font-biker tracking-[0.18em] text-sm sm:text-base uppercase',
  },
  glasskin: {
    baseBg: 'bg-[#efe8da]',
    scrim:
      'bg-gradient-to-b from-[#231e16]/50 via-[#2a2318]/38 to-[#1f1a13]/72 group-hover:from-[#231e16]/35 group-hover:via-[#2a2318]/28 group-hover:to-[#1f1a13]/62 transition-colors duration-500',
    hoverBorder: 'group-hover:border-[#e6cfa0]/90',
    doorDivider: 'lg:border-r lg:border-[#b89b5e]/25',
    kicker: 'Luxury Zen Boutique · K-Beauty',
    kickerColor: 'text-[#f0dfc0]',
    titleClass:
      'font-luxury text-3xl sm:text-4xl xl:text-5xl font-semibold tracking-[0.04em] text-[#faf7f1] leading-none',
    taglineClass: 'font-luxury italic text-base sm:text-lg text-[#f3e5c5]',
    descClass: 'text-xs sm:text-sm text-[#f7f1e6]/90 max-w-xs mx-auto leading-relaxed',
    detailText: 'Skincare · Bridal Makeup · Zen Ceramics',
    buttonClass:
      'bg-[#faf7f1] hover:bg-[#f2e8d5] text-[#241e16] border border-[#d6be8a] font-semibold tracking-[0.16em] text-xs uppercase',
  },
  draken: {
    baseBg: 'bg-[#090608]',
    scrim:
      'bg-gradient-to-b from-[#16070a]/68 via-[#120608]/45 to-[#090608]/85 group-hover:from-[#16070a]/52 group-hover:via-[#120608]/35 group-hover:to-[#090608]/78 transition-colors duration-500',
    hoverBorder: 'group-hover:border-[#c9a24d]/85',
    doorDivider: '',
    kicker: 'Japanese Luxury Streetwear',
    kickerColor: 'text-[#e3c06e]',
    titleClass:
      'font-luxury text-3xl sm:text-4xl xl:text-5xl font-semibold uppercase tracking-[0.1em] text-[#f5eedc] leading-none',
    taglineClass: 'text-xs sm:text-sm uppercase tracking-[0.18em] text-[#c9a24d]',
    descClass: 'text-xs sm:text-sm text-[#e8dfd0]/90 max-w-xs mx-auto leading-relaxed',
    detailText: 'Dragons · Red Moon · Limited Editions',
    buttonClass:
      'bg-[#c9a24d] hover:bg-[#dab560] text-[#090608] border border-[#f2d896]/55 font-bold tracking-[0.16em] text-xs uppercase',
  },
};

export function ThreeDoorsLanding() {
  const {
    navigate,
    cartCount,
    setCartOpen,
    setSearchOpen,
    setAccountOpen,
    user,
    effectiveSiteConfig,
  } = useStore();
  const [enteringBrand, setEnteringBrand] = useState<BrandId | null>(null);

  const handleEnterDoor = (brand: BrandId) => {
    setEnteringBrand(brand);
    window.setTimeout(() => {
      navigate(brand);
      setEnteringBrand(null);
    }, 360);
  };

  return (
    <div className="relative w-full h-[100dvh] min-h-[620px] lg:min-h-0 lg:h-screen lg:overflow-hidden bg-[#070606] text-white select-none">
      {/* Minimal Floating 3-Zone Top Overlay Bar */}
      <header className="absolute top-0 inset-x-0 z-30 bg-gradient-to-b from-black/78 via-black/38 to-transparent">
        <div className="w-full px-4 sm:px-8 h-14 flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={() => navigate('landing')}
            className="font-luxury text-lg sm:text-xl tracking-[0.06em] text-[#faf5ea] whitespace-nowrap shrink-0"
          >
            {effectiveSiteConfig.collectiveName}
          </button>

          <nav className="hidden md:flex items-center gap-6 text-[11px] uppercase tracking-[0.18em] text-[#e5dccb]/90">
            <button
              type="button"
              onClick={() => navigate('about')}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {effectiveSiteConfig.navLabels.about}
            </button>
            <button
              type="button"
              onClick={() => navigate('community')}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Community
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

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search products"
              className="p-2 text-[#e5dccb] hover:text-white transition-colors"
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setAccountOpen(true)}
              aria-label="Account"
              className="p-2 text-[#e5dccb] hover:text-white transition-colors"
            >
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'Account'}
                  referrerPolicy="no-referrer"
                  className="w-5 h-5 rounded-full object-cover border border-[#c9a24d]/70"
                />
              ) : (
                <UserIcon className="w-4 h-4" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#faf6ee] hover:bg-white text-[#0d0b09] text-xs font-semibold tracking-wider uppercase transition-colors whitespace-nowrap shrink-0"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Bag ({cartCount})</span>
            </button>
          </div>
        </div>
      </header>

      {/* THREE FULL-HEIGHT VERTICAL DOOR PANELS (33.33% EACH ON DESKTOP, COMPACT STACK ON MOBILE) */}
      <h1 className="sr-only">Three Doors Collective — Hell Bound Merchandise, Glass Skin Nepal, Draken Studio</h1>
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
              className={`group relative w-full h-full overflow-hidden cursor-pointer flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#c9a24d] ${style.baseBg} ${style.doorDivider} ${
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

              {/* Subtle drifting sakura petals on Draken door */}
              {brandId === 'draken' && effectiveSiteConfig.decoration.showSakura !== false && <SakuraPetals />}

              {/* Subtle Architectural Inner Door Frame */}
              {effectiveSiteConfig.decoration.borderStyle !== 'none' && (
                <div
                  className={`pointer-events-none absolute inset-3 sm:inset-5 border transition-colors duration-500 ${
                    effectiveSiteConfig.decoration.borderStyle === 'gold'
                      ? 'border-[#c9a24d]/25 ' + style.hoverBorder
                      : 'border-white/15 ' + style.hoverBorder
                  }`}
                />
              )}

              {/* Centered Door Content */}
              <div className="relative z-10 px-6 sm:px-8 text-center flex flex-col items-center justify-center gap-2 sm:gap-3.5 max-w-md mx-auto">
                <span className={`text-[10px] sm:text-xs uppercase tracking-[0.26em] ${style.kickerColor}`}>
                  0{index + 1} {effectiveSiteConfig.decoration.dividerSymbol || '·'} {profile.kicker || style.kicker}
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
