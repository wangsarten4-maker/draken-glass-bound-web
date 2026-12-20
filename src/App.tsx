/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { AboutPage } from './components/AboutPage';
import { AccountDrawer } from './components/AccountDrawer';
import { AdminDashboard } from './components/AdminDashboard';
import { CartDrawer } from './components/CartDrawer';
import { CommunityPage } from './components/CommunityPage';
import { ConciergeDrawer } from './components/ConciergeDrawer';
import { DesignDetailPage } from './components/DesignDetailPage';
import { DrakenStore } from './components/DrakenStore';
import { ErrorBoundary } from './components/ErrorBoundary';
import { GlasskinStore } from './components/GlasskinStore';
import { HellBoundStore } from './components/HellBoundStore';
import { ProductDetailPage } from './components/ProductDetailPage';
import { SearchModal } from './components/SearchModal';
import { ThreeDoorsLanding } from './components/ThreeDoorsLanding';
import { WishlistDrawer } from './components/WishlistDrawer';
import { StoreProvider, useStore } from './context/StoreContext';

function StoreRouter() {
  const {
    activePage,
    isAdmin,
    previewDraftMode,
    setPreviewDraftMode,
    publishDraftConfig,
    effectiveSiteConfig,
    navigate,
  } = useStore();

  const showPromo =
    activePage !== 'admin' &&
    effectiveSiteConfig.promoBannerEnabled &&
    Boolean(effectiveSiteConfig.promoBannerText.trim());

  return (
    <>
      {isAdmin && previewDraftMode && activePage !== 'admin' && (
        <div className="bg-[#c9a24d] text-[#090807] px-4 py-2 text-xs flex flex-wrap items-center justify-between gap-3 sticky top-0 z-50 font-semibold">
          <span className="uppercase tracking-[0.14em]">
            Previewing Unpublished Draft Changes
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void publishDraftConfig()}
              className="px-3 py-1 bg-[#090807] text-[#f4d68c] text-[11px] uppercase tracking-wider hover:bg-zinc-900"
            >
              Publish Live
            </button>
            <button
              type="button"
              onClick={() => setPreviewDraftMode(false)}
              className="px-3 py-1 border border-[#090807]/40 text-[11px] uppercase tracking-wider hover:bg-black/10"
            >
              Exit Preview
            </button>
            <button
              type="button"
              onClick={() => navigate('admin')}
              className="px-3 py-1 border border-[#090807]/40 text-[11px] uppercase tracking-wider hover:bg-black/10"
            >
              Back to Admin
            </button>
          </div>
        </div>
      )}

      {showPromo && (
        <div className="bg-[#111114] border-b border-white/10 text-[#f3ebd7] px-4 py-1.5 text-center text-[11px] uppercase tracking-[0.18em]">
          {effectiveSiteConfig.promoBannerText}
        </div>
      )}

      {activePage === 'landing' && <ThreeDoorsLanding />}
      {activePage === 'hellbound' && <HellBoundStore />}
      {activePage === 'glasskin' && <GlasskinStore />}
      {activePage === 'draken' && <DrakenStore />}
      {activePage === 'product' && <ProductDetailPage />}
      {activePage === 'about' && <AboutPage />}
      {activePage === 'community' && <CommunityPage />}
      {activePage === 'admin' && <AdminDashboard />}
      {activePage === 'design' && <DesignDetailPage />}
      <CartDrawer />
      <WishlistDrawer />
      <AccountDrawer />
      <SearchModal />
      <ConciergeDrawer />
    </>
  );
}

export default function App() {
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  return (
    <ErrorBoundary>
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      <StoreProvider>
        <StoreRouter />
      </StoreProvider>
    </ErrorBoundary>
  );
}
