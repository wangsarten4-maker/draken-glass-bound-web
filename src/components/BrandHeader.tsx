import { ArrowLeft, Heart, Lock, Search, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ActivePage, BrandId } from '../types/store';

interface BrandHeaderProps {
  mode: BrandId | 'about' | 'admin';
  navLinks: { label: string; onClick: () => void; active?: boolean }[];
}

const HEADER_THEME: Record<
  BrandId | 'about' | 'admin',
  {
    wrapper: string;
    brandTitle: string;
    titleFont: string;
    link: string;
    cta: string;
  }
> = {
  hellbound: {
    wrapper: 'bg-[#0b0b0e]/95 border-zinc-800 text-zinc-100',
    brandTitle: 'HELL BOUND',
    titleFont: 'font-biker tracking-[0.12em] uppercase text-2xl font-extrabold text-white',
    link: 'text-zinc-400 hover:text-white',
    cta: 'bg-red-700 hover:bg-red-600 text-white font-biker tracking-[0.12em] uppercase text-sm',
  },
  glasskin: {
    wrapper: 'bg-[#faf8f4]/95 border-[#e2dac8] text-[#1f241f]',
    brandTitle: 'GLASSKIN NEPAL',
    titleFont: 'font-luxury tracking-[0.06em] text-2xl font-semibold text-[#1f241f]',
    link: 'text-[#5b665c] hover:text-[#1f241f]',
    cta: 'bg-[#1f241f] hover:bg-[#313831] text-[#faf8f4] text-xs uppercase tracking-[0.14em]',
  },
  draken: {
    wrapper: 'bg-[#090807]/95 border-[#382d18] text-[#e5dec9]',
    brandTitle: 'DRAKEN STUDIO',
    titleFont: 'font-luxury tracking-[0.12em] uppercase text-2xl font-semibold text-[#e5dec9]',
    link: 'text-[#a89c80] hover:text-[#c9a24d]',
    cta: 'bg-[#c9a24d] hover:bg-[#d8b463] text-[#090807] text-xs font-semibold uppercase tracking-[0.14em]',
  },
  about: {
    wrapper: 'bg-[#0b0b0d]/95 border-neutral-800 text-neutral-100',
    brandTitle: 'Three Doors Collective',
    titleFont: 'font-luxury tracking-[0.06em] text-2xl text-white',
    link: 'text-neutral-400 hover:text-white',
    cta: 'bg-white text-neutral-950 hover:bg-neutral-200 text-xs font-semibold uppercase tracking-wider',
  },
  admin: {
    wrapper: 'bg-neutral-950 border-neutral-800 text-neutral-100',
    brandTitle: 'Collective Admin',
    titleFont: 'font-luxury tracking-[0.05em] text-2xl text-white',
    link: 'text-neutral-400 hover:text-white',
    cta: 'bg-white text-neutral-950 hover:bg-neutral-200 text-xs font-semibold uppercase tracking-wider',
  },
};

export function BrandHeader({ mode, navLinks }: BrandHeaderProps) {
  const {
    navigate,
    cartCount,
    setCartOpen,
    setSearchOpen,
    wishlistIds,
    setWishlistOpen,
    effectiveSiteConfig,
  } = useStore();
  const t = HEADER_THEME[mode];
  const brandCfg =
    mode === 'hellbound' || mode === 'glasskin' || mode === 'draken'
      ? effectiveSiteConfig.brands[mode]
      : null;
  const displayTitle = brandCfg?.shortName
    ? mode === 'glasskin' || mode === 'draken'
      ? brandCfg.name
      : brandCfg.shortName
    : mode === 'about'
      ? effectiveSiteConfig.collectiveName
      : t.brandTitle;

  return (
    <header className={`sticky top-0 z-40 border-b backdrop-blur-md ${t.wrapper}`}>
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand wordmark + Return to Three Doors */}
        <div className="flex items-center gap-4 shrink-0">
          <button
            type="button"
            onClick={() => navigate('landing')}
            title="Back to Three Doors"
            aria-label="Back to Three Doors"
            className={`p-2 border border-current/20 hover:border-current/50 transition-colors ${t.link}`}
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => navigate((mode === 'about' || mode === 'admin' ? mode : mode) as ActivePage)}
            className={`inline-flex items-center gap-2.5 ${t.titleFont} whitespace-nowrap shrink-0`}
          >
            {brandCfg?.logoUrl && (
              <img
                src={brandCfg.logoUrl}
                alt=""
                referrerPolicy="no-referrer"
                className="h-7 w-auto max-w-[120px] object-contain"
              />
            )}
            <span>{displayTitle}</span>
          </button>
        </div>

        {/* Zone 2: 4-5 concise single-line nav links */}
        <nav className="hidden lg:flex items-center gap-6 text-sm">
          {navLinks.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.onClick}
              className={`transition-colors whitespace-nowrap shrink-0 ${
                item.active ? 'underline underline-offset-8 font-medium' : t.link
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Search + Primary Cart Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search store"
            className={`p-2 transition-colors ${t.link}`}
          >
            <Search className="w-4 h-4" />
          </button>
          {mode !== 'admin' && (
            <button
              type="button"
              onClick={() => setWishlistOpen(true)}
              aria-label={`Wishlist (${wishlistIds.length} saved)`}
              title="Wishlist"
              className={`relative p-2 transition-colors ${t.link}`}
            >
              <Heart className={`w-4 h-4 ${wishlistIds.length > 0 ? 'fill-current' : ''}`} />
              {wishlistIds.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 bg-red-700 text-white text-[9px] font-bold leading-4 text-center tabular-nums">
                  {wishlistIds.length}
                </span>
              )}
            </button>
          )}
          <button
            type="button"
            onClick={() => navigate('admin')}
            aria-label="Admin Dashboard"
            className={`hidden sm:inline-flex p-2 transition-colors ${t.link}`}
            title="Admin Dashboard"
          >
            <Lock className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className={`inline-flex items-center gap-2 px-4 py-2 transition-colors whitespace-nowrap shrink-0 ${t.cta}`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>Bag ({cartCount})</span>
          </button>
        </div>
      </div>
    </header>
  );
}
