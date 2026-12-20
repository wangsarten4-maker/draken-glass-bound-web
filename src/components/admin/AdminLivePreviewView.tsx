import { useState } from 'react';
import { Monitor, Smartphone } from 'lucide-react';
import { SiteConfig } from '../../types/store';
import { resolveAssetUrl } from '../../utils/assetUrl';
import { ADMIN_CARD_CLASS } from './adminTypes';
import { SectionActionBar } from './SectionActionBar';

interface AdminLivePreviewViewProps {
  workingConfig: SiteConfig;
  onSave: () => Promise<void>;
  onPublish: () => Promise<void>;
  onCancel: () => void;
  onOpenFullPreview: () => Promise<void>;
  saving: boolean;
  publishing: boolean;
  hasUnsaved: boolean;
}

type PreviewPage = 'landing' | 'hellbound' | 'draken' | 'about';

export function AdminLivePreviewView({
  workingConfig,
  onSave,
  onPublish,
  onCancel,
  onOpenFullPreview,
  saving,
  publishing,
  hasUnsaved,
}: AdminLivePreviewViewProps) {
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [page, setPage] = useState<PreviewPage>('landing');

  const accent = workingConfig.theme.primaryAccentHex || '#c9a24d';
  const displayFont = `'${workingConfig.theme.displayFont || 'Cormorant Garamond'}', Georgia, serif`;
  const bodyFont = `'${workingConfig.theme.bodyFont || 'Plus Jakarta Sans'}', system-ui, sans-serif`;
  const bikerFont = `'${workingConfig.theme.bikerFont || 'Barlow Condensed'}', system-ui, sans-serif`;

  return (
    <div className="space-y-6">
      <SectionActionBar
        kicker="Visual Preview Before Publishing"
        sectionTitle="Live Website Preview"
        subtitle="Inspect your unsaved draft edits across desktop and mobile sizes, or launch the interactive full-screen storefront preview."
        saving={saving}
        publishing={publishing}
        hasUnsaved={hasUnsaved}
        onSave={onSave}
        onPublish={onPublish}
        onCancel={onCancel}
        onPreview={() => void onOpenFullPreview()}
      />

      {/* Preview toolbar */}
      <div className={`${ADMIN_CARD_CLASS} p-3 flex flex-wrap items-center justify-between gap-3`}>
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['landing', 'Three Doors Home'],
              ['hellbound', 'Hell Bound'],
              ['draken', 'Draken Studio'],
              ['about', 'About & Bio'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setPage(id)}
              className={`px-3 py-1.5 text-xs uppercase tracking-wider border transition-colors ${
                page === id
                  ? 'bg-white text-black border-white font-bold'
                  : 'border-white/15 text-zinc-400 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center border border-white/15">
          <button
            type="button"
            onClick={() => setDevice('desktop')}
            className={`px-3 py-1.5 inline-flex items-center gap-1.5 text-xs ${
              device === 'desktop' ? 'bg-[#c9a24d] text-[#090807] font-semibold' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>Desktop</span>
          </button>
          <button
            type="button"
            onClick={() => setDevice('mobile')}
            className={`px-3 py-1.5 inline-flex items-center gap-1.5 text-xs border-l border-white/15 ${
              device === 'mobile' ? 'bg-[#c9a24d] text-[#090807] font-semibold' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Mobile</span>
          </button>
        </div>
      </div>

      {/* Preview Canvas */}
      <div className="flex justify-center bg-[#040406] border border-white/10 p-4 sm:p-6 overflow-x-auto">
        <div
          className={`border border-white/15 shadow-2xl overflow-hidden transition-all ${
            device === 'mobile' ? 'w-[375px]' : 'w-full max-w-[1160px]'
          }`}
          style={{
            backgroundColor: workingConfig.theme.surfaceBgHex,
            color: workingConfig.theme.textHex,
            fontFamily: bodyFont,
          }}
        >
          {/* Announcement Bar */}
          {workingConfig.announcement.enabled && (
            <div
              className="px-3 py-1.5 text-center text-[10px] uppercase tracking-[0.18em]"
              style={{
                backgroundColor: workingConfig.announcement.bgHex,
                color: workingConfig.announcement.textHex,
              }}
            >
              {workingConfig.announcement.text}
            </div>
          )}

          {/* Header Preview */}
          <div className="px-5 h-12 flex items-center justify-between border-b border-white/10 bg-black/70">
            <span className="text-sm font-semibold tracking-wider" style={{ fontFamily: displayFont }}>
              {page === 'hellbound'
                ? workingConfig.brands.hellbound.shortName
                : page === 'draken'
                  ? workingConfig.brands.draken.name
                  : workingConfig.collectiveName}
            </span>
            {device === 'desktop' && (
              <div className="flex items-center gap-5 text-[10px] uppercase tracking-[0.18em] opacity-80">
                <span>{workingConfig.navLabels.home || 'Home'}</span>
                <span>{workingConfig.navLabels.shop || 'Shop'}</span>
                <span>{workingConfig.navLabels.about}</span>
                <span>{workingConfig.navLabels.account || 'Account'}</span>
                <span style={{ color: accent }}>{workingConfig.navLabels.cart || 'Cart'} (0)</span>
              </div>
            )}
          </div>

          {page === 'landing' && (
            <div className={`grid ${device === 'mobile' ? 'grid-cols-1' : 'grid-cols-3'} min-h-[360px]`}>
              {(['hellbound', 'glasskin', 'draken'] as const).map((brandId, idx) => {
                const b = workingConfig.brands[brandId];
                return (
                  <div
                    key={brandId}
                    className="relative min-h-[260px] flex items-center justify-center p-6 text-center border-r border-white/10 last:border-r-0 overflow-hidden"
                  >
                    <img
                      src={resolveAssetUrl(b.doorImage)}
                      alt={b.name}
                      className="absolute inset-0 w-full h-full object-cover opacity-55"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/40 to-black/80" />
                    <div className="relative z-10 space-y-2">
                      <p className="text-[10px] uppercase tracking-[0.22em]" style={{ color: accent }}>
                        0{idx + 1} {workingConfig.decoration.dividerSymbol} {b.kicker}
                      </p>
                      <h3
                        className="text-2xl font-semibold text-white"
                        style={{ fontFamily: brandId === 'hellbound' ? bikerFont : displayFont }}
                      >
                        {b.name}
                      </h3>
                      <p className="text-[11px] text-white/80 line-clamp-2">{b.tagline}</p>
                      <span
                        className="inline-block mt-2 px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em]"
                        style={{ backgroundColor: accent, color: '#090807' }}
                      >
                        {b.buttonLabel || workingConfig.buttonLabels.enterStore}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {(page === 'hellbound' || page === 'draken') && (() => {
            const b = workingConfig.brands[page];
            return (
              <div className="space-y-6 pb-8">
                <div className="relative px-6 py-10 overflow-hidden border-b border-white/10">
                  <img
                    src={resolveAssetUrl(b.heroImage)}
                    alt=""
                    className="absolute inset-0 w-full h-full object-cover opacity-30"
                  />
                  <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/75 to-black/50" />
                  <div className="relative z-10 space-y-2 max-w-lg">
                    <p className="text-[10px] uppercase tracking-[0.24em]" style={{ color: accent }}>
                      {b.heroKicker}
                    </p>
                    <h2
                      className="text-3xl font-bold text-white"
                      style={{ fontFamily: page === 'hellbound' ? bikerFont : displayFont }}
                    >
                      {b.name}
                    </h2>
                    <p className="text-xs text-zinc-300">{b.tagline}</p>
                    <p className="text-[10px] uppercase tracking-[0.2em] pt-2 opacity-75">
                      {workingConfig.decoration.decorativeWords}
                    </p>
                  </div>
                </div>
                <div className="px-6 space-y-2">
                  <p className="text-[10px] uppercase tracking-[0.2em]" style={{ color: accent }}>
                    {b.manifestoKicker}
                  </p>
                  <h3 className="text-xl text-white" style={{ fontFamily: displayFont }}>
                    {b.manifestoHeadline}
                  </h3>
                  <p className="text-xs text-zinc-300 leading-relaxed max-w-2xl">{b.manifestoBody}</p>
                </div>
              </div>
            );
          })()}

          {page === 'about' && (
            <div className="p-8 space-y-6">
              <div className="space-y-2">
                <p className="text-[10px] uppercase tracking-[0.24em]" style={{ color: accent }}>
                  {workingConfig.about.kicker}
                </p>
                <h2 className="text-3xl text-white" style={{ fontFamily: displayFont }}>
                  {workingConfig.about.headline}
                </h2>
                <p className="text-xs text-zinc-300 leading-relaxed max-w-2xl">{workingConfig.about.body}</p>
              </div>
              <div className="pt-5 border-t border-white/10 space-y-1.5">
                <p className="text-xs font-semibold text-white">{workingConfig.biography.title}</p>
                <p className="text-[11px] text-zinc-400">
                  {workingConfig.biography.founderName} · Est. {workingConfig.biography.foundedYear}
                </p>
                <p className="text-xs text-zinc-300 leading-relaxed max-w-2xl">{workingConfig.biography.story}</p>
              </div>
              <div className="pt-4 border-t border-white/10 text-[11px] text-zinc-400 space-y-1">
                <p>{workingConfig.contact.address}</p>
                <p>
                  {workingConfig.contact.phone} · {workingConfig.contact.email}
                </p>
              </div>
            </div>
          )}

          {/* Footer Preview */}
          <div className="px-6 py-4 border-t border-white/10 bg-black/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[10px] text-zinc-400">
            <span>{workingConfig.footerNote}</span>
            <span>{workingConfig.decoration.footerTagline}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
