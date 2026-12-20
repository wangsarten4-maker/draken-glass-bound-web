import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Heart, Menu, MoreHorizontal, Search, ShoppingBag, User, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ActivePage, BrandId } from '../types/store';
import { resolveAssetUrl } from '../utils/assetUrl';

interface BrandHeaderProps {
  mode: BrandId | 'about' | 'community' | 'admin';
  navLinks?: { label: string; onClick: () => void; active?: boolean }[];
}

const HEADER_THEME: Record<
  BrandId | 'about' | 'community' | 'admin',
  {
    wrapper: string;
    brandTitle: string;
    titleFont: string;
    link: string;
    activeLink: string;
    cta: string;
    mobileBg: string;
  }
> = {
  hellbound: {
    wrapper: 'bg-[#09090b]/92 border-[#b89258]/20 text-zinc-100',
    brandTitle: 'HELL BOUND',
    titleFont: 'font-biker tracking-[0.12em] uppercase text-xl sm:text-2xl font-extrabold text-white',
    link: 'text-zinc-400 hover:text-[#d8b47c]',
    activeLink: 'text-[#d8b47c] border-b border-[#b89258]',
    cta: 'bg-[#b89258] hover:bg-[#cba468] text-[#09090b] font-semibold text-xs uppercase tracking-[0.14em]',
    mobileBg: 'bg-[#0b0b0e] border-zinc-800 text-zinc-100',
  },
  glasskin: {
    wrapper: 'bg-[#faf7f1]/94 border-[#d8cbb2] text-[#1f241f]',
    brandTitle: 'GLASSKIN NEPAL',
    titleFont: 'font-luxury tracking-[0.08em] uppercase text-xl sm:text-2xl font-semibold text-[#1f241f]',
    link: 'text-[#625c50] hover:text-[#1f241f]',
    activeLink: 'text-[#1f241f] border-b border-[#b89b5e]',
    cta: 'bg-[#1f241f] hover:bg-[#313831] text-[#faf7f1] text-xs uppercase tracking-[0.14em]',
    mobileBg: 'bg-[#faf7f1] border-[#d8cbb2] text-[#1f241f]',
  },
  draken: {
    wrapper: 'bg-[#090708]/92 border-[#c9a24d]/25 text-[#f0e6d2]',
    brandTitle: 'DRAKEN STUDIO',
    titleFont: 'font-luxury tracking-[0.12em] uppercase text-xl sm:text-2xl font-semibold text-[#f3ebd7]',
    link: 'text-[#b5a790] hover:text-[#c9a24d]',
    activeLink: 'text-[#c9a24d] border-b border-[#c9a24d]',
    cta: 'bg-[#c9a24d] hover:bg-[#d8b463] text-[#090708] text-xs font-semibold uppercase tracking-[0.14em]',
    mobileBg: 'bg-[#0e090a] border-[#3d291e] text-[#f0e6d2]',
  },
  about: {
    wrapper: 'bg-[#09090b]/94 border-zinc-800 text-neutral-100',
    brandTitle: 'Three Doors Collective',
    titleFont: 'font-luxury tracking-[0.06em] text-xl sm:text-2xl text-white',
    link: 'text-neutral-400 hover:text-white',
    activeLink: 'text-white border-b border-[#c9a24d]',
    cta: 'bg-[#c9a24d] hover:bg-[#d8b463] text-[#09090b] text-xs font-semibold uppercase tracking-[0.14em]',
    mobileBg: 'bg-[#0b0b0e] border-zinc-800 text-neutral-100',
  },
  community: {
    wrapper: 'bg-[#09090b]/94 border-[#c9a24d]/25 text-neutral-100',
    brandTitle: 'Three Doors Collective',
    titleFont: 'font-luxury tracking-[0.06em] text-xl sm:text-2xl text-white',
    link: 'text-neutral-400 hover:text-[#c9a24d]',
    activeLink: 'text-[#c9a24d] border-b border-[#c9a24d]',
    cta: 'bg-[#c9a24d] hover:bg-[#d8b463] text-[#09090b] text-xs font-semibold uppercase tracking-[0.14em]',
    mobileBg: 'bg-[#0b0b0e] border-zinc-800 text-neutral-100',
  },
  admin: {
    wrapper: 'bg-neutral-950 border-neutral-800 text-neutral-100',
    brandTitle: 'Collective Admin',
    titleFont: 'font-luxury tracking-[0.05em] text-xl sm:text-2xl text-white',
    link: 'text-neutral-400 hover:text-white',
    activeLink: 'text-white border-b border-white',
    cta: 'bg-white text-neutral-950 hover:bg-neutral-200 text-xs font-semibold uppercase tracking-wider',
    mobileBg: 'bg-neutral-950 border-neutral-800 text-neutral-100',
  },
};

export function BrandHeader({ mode, navLinks }: BrandHeaderProps) {
  const {
    navigate,
    activePage,
    cartCount,
    setCartOpen,
    setSearchOpen,
    setAccountOpen,
    wishlistIds,
    setWishlistOpen,
    user,
    effectiveSiteConfig,
  } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const moreMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileMenuOpen(false);
    setMoreMenuOpen(false);
  }, [activePage]);

  useEffect(() => {
    if (!moreMenuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target as Node)) {
        setMoreMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [moreMenuOpen]);

  const isMinimalClothingHeader = mode === 'hellbound' || mode === 'draken';
  const t = HEADER_THEME[mode];
  const brandCfg =
    mode === 'hellbound' || mode === 'glasskin' || mode === 'draken'
      ? effectiveSiteConfig.brands[mode]
      : null;
  const displayTitle = brandCfg?.shortName
    ? mode === 'glasskin' || mode === 'draken'
      ? brandCfg.name
      : brandCfg.shortName
    : mode === 'about' || mode === 'community'
      ? effectiveSiteConfig.collectiveName
      : t.brandTitle;

  const isBrandMode = mode === 'hellbound' || mode === 'glasskin' || mode === 'draken';

  const scrollOrNavigate = (brand: BrandId, sectionId: string) => {
    setMobileMenuOpen(false);
    if (activePage === brand) {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate(brand);
      window.setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 120);
    }
  };

  const defaultLinks: { label: string; onClick: () => void; active?: boolean }[] = isMinimalClothingHeader
    ? [
        {
          label: effectiveSiteConfig.navLabels.home || 'Home',
          onClick: () => navigate('landing'),
        },
        {
          label: effectiveSiteConfig.navLabels.shop || 'Shop',
          onClick: () =>
            scrollOrNavigate(mode, mode === 'hellbound' ? 'hb-collection' : 'dr-collection'),
          active: activePage === mode || activePage === 'product',
        },
        {
          label: effectiveSiteConfig.navLabels.about || 'About',
          onClick: () => navigate('about'),
        },
      ]
    : mode === 'glasskin'
      ? [
          {
            label: 'Home',
            onClick: () => navigate('landing'),
          },
          {
            label: 'Shop',
            onClick: () => scrollOrNavigate('glasskin', 'gk-showcase'),
            active: activePage === 'glasskin',
          },
          {
            label: 'Collections',
            onClick: () => scrollOrNavigate('glasskin', 'gk-showcase'),
          },
          {
            label: 'About Us',
            onClick: () => navigate('about'),
          },
          {
            label: 'Community',
            onClick: () => navigate('community'),
          },
        ]
      : navLinks && navLinks.length > 0
        ? navLinks
        : [
            { label: 'Home', onClick: () => navigate('landing') },
            { label: 'Hell Bound', onClick: () => navigate('hellbound') },
            { label: 'Glasskin', onClick: () => navigate('glasskin') },
            { label: 'Draken', onClick: () => navigate('draken') },
            { label: 'About Us', onClick: () => navigate('about'), active: activePage === 'about' },
            { label: 'Community', onClick: () => navigate('community'), active: activePage === 'community' },
          ];

  return (
    <header className={`sticky top-0 z-40 border-b backdrop-blur-md ${t.wrapper}`}>
      <div
        className={`max-w-[1440px] mx-auto px-4 sm:px-8 ${
          isMinimalClothingHeader ? 'h-14' : 'h-16'
        } flex items-center justify-between gap-6`}
      >
        {/* Zone 1: Brand Logo & Wordmark */}
        <div className="flex items-center gap-2.5 shrink-0">
          {mode !== 'admin' && !isMinimalClothingHeader && (
            <button
              type="button"
              onClick={() => navigate('landing')}
              title="All Three Stores"
              aria-label="Back to Three Doors Home"
              className={`hidden sm:inline-flex p-1.5 opacity-70 hover:opacity-100 transition-opacity ${t.link}`}
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() =>
              navigate(
                (mode === 'community' ? 'landing' : mode) as ActivePage
              )
            }
            className={`inline-flex items-center gap-2 ${
              isMinimalClothingHeader
                ? mode === 'hellbound'
                  ? 'font-biker tracking-[0.14em] uppercase text-lg sm:text-xl font-extrabold text-white'
                  : 'font-luxury tracking-[0.14em] uppercase text-lg sm:text-xl font-semibold text-[#f3ebd7]'
                : t.titleFont
            } whitespace-nowrap shrink-0`}
          >
            {brandCfg?.logoUrl && (
              <img
                src={resolveAssetUrl(brandCfg.logoUrl)}
                alt=""
                referrerPolicy="no-referrer"
                className={`${isMinimalClothingHeader ? 'h-6 max-w-[92px]' : 'h-7 max-w-[110px]'} w-auto object-contain`}
              />
            )}
            <span>{displayTitle}</span>
          </button>
        </div>

        {/* Zone 2: Clean Single-Line Navigation */}
        <nav className="hidden lg:flex items-center gap-7 text-xs uppercase tracking-[0.16em]">
          {defaultLinks.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.onClick}
              className={`pb-1 transition-colors whitespace-nowrap shrink-0 ${
                item.active ? t.activeLink : t.link
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Search, Account, Cart & Secondary Menu */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {!isMinimalClothingHeader && (
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search store"
              title="Search"
              className={`p-2 transition-colors ${t.link}`}
            >
              <Search className="w-4 h-4" />
            </button>
          )}

          {mode !== 'admin' && !isMinimalClothingHeader && (
            <button
              type="button"
              onClick={() => setWishlistOpen(true)}
              aria-label={`Wishlist (${wishlistIds.length} saved)`}
              title="Wishlist"
              className={`hidden sm:inline-flex relative p-2 transition-colors ${t.link}`}
            >
              <Heart className={`w-4 h-4 ${wishlistIds.length > 0 ? 'fill-current' : ''}`} />
              {wishlistIds.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 bg-[#b89258] text-[#09090b] text-[9px] font-bold leading-4 text-center tabular-nums">
                  {wishlistIds.length}
                </span>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => setAccountOpen(true)}
            aria-label="Account"
            title={user ? user.displayName || user.email || 'Account' : 'Account'}
            className={`inline-flex items-center gap-1.5 p-2 transition-colors ${t.link}`}
          >
            {user?.photoURL ? (
              <img
                src={user.photoURL}
                alt=""
                referrerPolicy="no-referrer"
                className="w-5 h-5 rounded-full object-cover ring-1 ring-current/40"
              />
            ) : (
              <User className="w-4 h-4" />
            )}
            {isMinimalClothingHeader && (
              <span className="hidden md:inline text-[11px] uppercase tracking-[0.14em] whitespace-nowrap">
                {effectiveSiteConfig.navLabels.account || 'Account'}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className={`inline-flex items-center gap-1.5 ${
              isMinimalClothingHeader ? 'px-3 sm:px-3.5 py-1.5' : 'px-3.5 sm:px-4 py-2'
            } transition-colors whitespace-nowrap shrink-0 ${t.cta}`}
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span className="tabular-nums">
              {isMinimalClothingHeader
                ? `${effectiveSiteConfig.navLabels.cart || 'Cart'} (${cartCount})`
                : `Bag (${cartCount})`}
            </span>
          </button>

          {isMinimalClothingHeader && (
            <div ref={moreMenuRef} className="hidden lg:block relative">
              <button
                type="button"
                aria-label="More options"
                aria-expanded={moreMenuOpen}
                onClick={() => setMoreMenuOpen((v) => !v)}
                className={`p-2 transition-colors ${t.link}`}
              >
                <MoreHorizontal className="w-4 h-4" />
              </button>
              {moreMenuOpen && (
                <div
                  className={`absolute right-0 mt-2 w-48 border shadow-2xl py-1.5 z-50 ${t.mobileBg}`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setMoreMenuOpen(false);
                      setSearchOpen(true);
                    }}
                    className="w-full px-4 py-2 text-left text-[11px] uppercase tracking-[0.16em] opacity-85 hover:opacity-100 hover:bg-white/5 flex items-center gap-2.5"
                  >
                    <Search className="w-3.5 h-3.5" />
                    <span>Search</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMoreMenuOpen(false);
                      setWishlistOpen(true);
                    }}
                    className="w-full px-4 py-2 text-left text-[11px] uppercase tracking-[0.16em] opacity-85 hover:opacity-100 hover:bg-white/5 flex items-center gap-2.5"
                  >
                    <Heart className={`w-3.5 h-3.5 ${wishlistIds.length > 0 ? 'fill-current' : ''}`} />
                    <span className="tabular-nums">Wishlist ({wishlistIds.length})</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMoreMenuOpen(false);
                      navigate('community');
                    }}
                    className="w-full px-4 py-2 text-left text-[11px] uppercase tracking-[0.16em] opacity-85 hover:opacity-100 hover:bg-white/5"
                  >
                    Community
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMoreMenuOpen(false);
                      navigate('landing');
                    }}
                    className="w-full px-4 py-2 text-left text-[11px] uppercase tracking-[0.16em] opacity-85 hover:opacity-100 hover:bg-white/5 border-t border-white/10 mt-1 pt-2.5 flex items-center gap-2"
                  >
                    <ArrowLeft className="w-3 h-3" />
                    <span>All Three Stores</span>
                  </button>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className={`lg:hidden p-2 transition-colors ${t.link}`}
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className={`lg:hidden border-t px-5 py-4 space-y-2 ${t.mobileBg}`}>
          {defaultLinks.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                item.onClick();
              }}
              className="block w-full text-left py-2.5 text-xs uppercase tracking-[0.18em] opacity-85 hover:opacity-100"
            >
              {item.label}
            </button>
          ))}
          {isMinimalClothingHeader && (
            <>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setSearchOpen(true);
                }}
                className="block w-full text-left py-2.5 text-xs uppercase tracking-[0.18em] opacity-85 hover:opacity-100 border-t border-current/10 mt-2 pt-3"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate('community');
                }}
                className="block w-full text-left py-2.5 text-xs uppercase tracking-[0.18em] opacity-85 hover:opacity-100"
              >
                Community
              </button>
            </>
          )}
          {mode !== 'admin' && (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setWishlistOpen(true);
              }}
              className={`block w-full text-left py-2.5 text-xs uppercase tracking-[0.18em] opacity-85 hover:opacity-100 ${
                isMinimalClothingHeader ? '' : 'border-t border-current/10 mt-2 pt-3'
              }`}
            >
              Wishlist ({wishlistIds.length})
            </button>
          )}
          {isMinimalClothingHeader && (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate('landing');
              }}
              className="block w-full text-left py-2.5 text-xs uppercase tracking-[0.18em] opacity-70 hover:opacity-100 border-t border-current/10 mt-2 pt-3"
            >
              All Three Stores
            </button>
          )}
        </div>
      )}
    </header>
  );
}
