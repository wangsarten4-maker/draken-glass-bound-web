import { useState } from 'react';
import { BrandId, SiteConfig } from '../../types/store';
import {
  ADMIN_CARD_CLASS,
  ADMIN_INPUT_CLASS,
  ADMIN_LABEL_CLASS,
  ADMIN_PRIMARY_BTN,
} from './adminTypes';

interface AdminTextEditorViewProps {
  workingConfig: SiteConfig;
  onChange: (next: SiteConfig) => void;
  onSaveDraft: () => Promise<void>;
  saving: boolean;
}

export function AdminTextEditorView({
  workingConfig,
  onChange,
  onSaveDraft,
  saving,
}: AdminTextEditorViewProps) {
  const [brandTab, setBrandTab] = useState<BrandId>('hellbound');
  const b = workingConfig.brands[brandTab];

  const updateBrand = (patch: Partial<SiteConfig['brands'][BrandId]>) => {
    onChange({
      ...workingConfig,
      brands: {
        ...workingConfig.brands,
        [brandTab]: { ...b, ...patch },
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#c9a24d]">
            Live Copywriting CMS
          </p>
          <h1 className="font-luxury text-3xl sm:text-4xl text-white mt-1">
            Website Text Editor
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Edit headings, navigation labels, button text, promo banners, About Us content, and footer copy. Save as Draft to preview before publishing live.
          </p>
        </div>

        <button type="button" disabled={saving} onClick={() => void onSaveDraft()} className={ADMIN_PRIMARY_BTN}>
          {saving ? 'Saving Draft...' : 'Save Text Draft'}
        </button>
      </div>

      {/* Global Copy */}
      <div className={`${ADMIN_CARD_CLASS} p-6 space-y-5`}>
        <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#c9a24d]">
          Global Navigation, Promo Banner &amp; Footer
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={ADMIN_LABEL_CLASS}>Collective Header Name</label>
            <input
              value={workingConfig.collectiveName}
              onChange={(e) => onChange({ ...workingConfig, collectiveName: e.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label className={ADMIN_LABEL_CLASS}>Global Contact Email</label>
            <input
              value={workingConfig.contactEmail}
              onChange={(e) => onChange({ ...workingConfig, contactEmail: e.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className={ADMIN_LABEL_CLASS + ' mb-0'}>Announcement Promo Banner</label>
            <label className="inline-flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={workingConfig.promoBannerEnabled}
                onChange={(e) =>
                  onChange({ ...workingConfig, promoBannerEnabled: e.target.checked })
                }
                className="accent-[#c9a24d]"
              />
              <span>Show Banner</span>
            </label>
          </div>
          <input
            value={workingConfig.promoBannerText}
            onChange={(e) => onChange({ ...workingConfig, promoBannerText: e.target.value })}
            className={ADMIN_INPUT_CLASS}
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {(
            [
              ['about', 'About Link'],
              ['admin', 'Admin Link'],
              ['designCollection', 'Collection Tab'],
              ['culture', 'Culture Tab'],
              ['mythology', 'Mythology Tab'],
            ] as const
          ).map(([key, label]) => (
            <div key={key}>
              <label className={ADMIN_LABEL_CLASS}>{label}</label>
              <input
                value={workingConfig.navLabels[key]}
                onChange={(e) =>
                  onChange({
                    ...workingConfig,
                    navLabels: { ...workingConfig.navLabels, [key]: e.target.value },
                  })
                }
                className={ADMIN_INPUT_CLASS + ' text-xs'}
              />
            </div>
          ))}
        </div>

        <div>
          <label className={ADMIN_LABEL_CLASS}>Footer Note</label>
          <input
            value={workingConfig.footerNote}
            onChange={(e) => onChange({ ...workingConfig, footerNote: e.target.value })}
            className={ADMIN_INPUT_CLASS}
          />
        </div>
      </div>

      {/* About Us */}
      <div className={`${ADMIN_CARD_CLASS} p-6 space-y-4`}>
        <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#c9a24d]">
          About Us Page Content
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={ADMIN_LABEL_CLASS}>About Kicker</label>
            <input
              value={workingConfig.about.kicker}
              onChange={(e) =>
                onChange({ ...workingConfig, about: { ...workingConfig.about, kicker: e.target.value } })
              }
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label className={ADMIN_LABEL_CLASS}>About Headline</label>
            <input
              value={workingConfig.about.headline}
              onChange={(e) =>
                onChange({ ...workingConfig, about: { ...workingConfig.about, headline: e.target.value } })
              }
              className={ADMIN_INPUT_CLASS}
            />
          </div>
        </div>
        <div>
          <label className={ADMIN_LABEL_CLASS}>About Body Copy</label>
          <textarea
            rows={3}
            value={workingConfig.about.body}
            onChange={(e) =>
              onChange({ ...workingConfig, about: { ...workingConfig.about, body: e.target.value } })
            }
            className={ADMIN_INPUT_CLASS}
          />
        </div>
      </div>

      {/* Brand Storefront Copy */}
      <div className={`${ADMIN_CARD_CLASS} p-6 space-y-5`}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#c9a24d]">
            Storefront Headlines &amp; Button Text
          </h2>
          <div className="flex gap-2">
            {(['hellbound', 'draken', 'glasskin'] as BrandId[]).map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setBrandTab(id)}
                className={`px-3.5 py-1.5 text-xs uppercase tracking-wider border ${
                  brandTab === id
                    ? 'bg-white text-black border-white font-bold'
                    : 'border-white/15 text-zinc-400 hover:text-white'
                }`}
              >
                {workingConfig.brands[id].shortName}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={ADMIN_LABEL_CLASS}>Door Kicker</label>
            <input
              value={b.kicker}
              onChange={(e) => updateBrand({ kicker: e.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label className={ADMIN_LABEL_CLASS}>Door Enter Button Text</label>
            <input
              value={b.buttonLabel}
              onChange={(e) => updateBrand({ buttonLabel: e.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label className={ADMIN_LABEL_CLASS}>Hero Kicker</label>
            <input
              value={b.heroKicker}
              onChange={(e) => updateBrand({ heroKicker: e.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label className={ADMIN_LABEL_CLASS}>Hero Headline</label>
            <input
              value={b.heroHeadline}
              onChange={(e) => updateBrand({ heroHeadline: e.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label className={ADMIN_LABEL_CLASS}>Primary CTA Button</label>
            <input
              value={b.heroPrimaryCta}
              onChange={(e) => updateBrand({ heroPrimaryCta: e.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label className={ADMIN_LABEL_CLASS}>Secondary CTA Button</label>
            <input
              value={b.heroSecondaryCta}
              onChange={(e) => updateBrand({ heroSecondaryCta: e.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
        </div>

        <div className="space-y-4 pt-4 border-t border-white/10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={ADMIN_LABEL_CLASS}>Story / Manifesto Kicker</label>
              <input
                value={b.manifestoKicker}
                onChange={(e) => updateBrand({ manifestoKicker: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLASS}>Story / Manifesto Headline</label>
              <input
                value={b.manifestoHeadline}
                onChange={(e) => updateBrand({ manifestoHeadline: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </div>
          <div>
            <label className={ADMIN_LABEL_CLASS}>Story / Manifesto Body</label>
            <textarea
              rows={3}
              value={b.manifestoBody}
              onChange={(e) => updateBrand({ manifestoBody: e.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
