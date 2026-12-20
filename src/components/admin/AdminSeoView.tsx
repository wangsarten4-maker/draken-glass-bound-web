import { SiteConfig } from '../../types/store';
import {
  ADMIN_CARD_CLASS,
  ADMIN_INPUT_CLASS,
  ADMIN_LABEL_CLASS,
  ADMIN_PRIMARY_BTN,
} from './adminTypes';
import { ImageFieldControl } from './ImageFieldControl';

interface AdminSeoViewProps {
  workingConfig: SiteConfig;
  onChange: (next: SiteConfig) => void;
  onSaveDraft: () => Promise<void>;
  saving: boolean;
}

export function AdminSeoView({
  workingConfig,
  onChange,
  onSaveDraft,
  saving,
}: AdminSeoViewProps) {
  const s = workingConfig.seo;
  const updateSeo = (patch: Partial<SiteConfig['seo']>) =>
    onChange({ ...workingConfig, seo: { ...s, ...patch } });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#c9a24d]">
            Search &amp; Social Sharing
          </p>
          <h1 className="font-luxury text-3xl sm:text-4xl text-white mt-1">
            SEO Settings
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Browser titles, meta descriptions, search keywords, and social sharing preview image update dynamically on every route.
          </p>
        </div>

        <button type="button" disabled={saving} onClick={() => void onSaveDraft()} className={ADMIN_PRIMARY_BTN}>
          {saving ? 'Saving Draft...' : 'Save SEO Draft'}
        </button>
      </div>

      {/* Live Search Snippet Preview */}
      <div className={`${ADMIN_CARD_CLASS} p-6 space-y-2`}>
        <p className="text-[10px] uppercase tracking-[0.2em] text-zinc-500">Search Preview</p>
        <p className="text-lg text-blue-400 font-medium leading-snug">{s.siteTitle}</p>
        <p className="text-xs text-zinc-400 max-w-2xl leading-relaxed">{s.metaDescription}</p>
      </div>

      <div className={`${ADMIN_CARD_CLASS} p-6 space-y-5`}>
        <div>
          <label className={ADMIN_LABEL_CLASS}>Global Site Title</label>
          <input
            value={s.siteTitle}
            onChange={(e) => updateSeo({ siteTitle: e.target.value })}
            className={ADMIN_INPUT_CLASS}
          />
        </div>
        <div>
          <label className={ADMIN_LABEL_CLASS}>Global Meta Description</label>
          <textarea
            rows={2}
            value={s.metaDescription}
            onChange={(e) => updateSeo({ metaDescription: e.target.value })}
            className={ADMIN_INPUT_CLASS}
          />
        </div>
        <div>
          <label className={ADMIN_LABEL_CLASS}>Search Keywords (comma-separated)</label>
          <input
            value={s.keywords}
            onChange={(e) => updateSeo({ keywords: e.target.value })}
            className={ADMIN_INPUT_CLASS}
          />
        </div>
        <ImageFieldControl
          label="Social Sharing (OpenGraph) Preview Image"
          value={s.ogImageUrl}
          onChange={(url) => updateSeo({ ogImageUrl: url })}
          category="banner"
          brand="collective"
        />
      </div>

      <div className={`${ADMIN_CARD_CLASS} p-6 space-y-5`}>
        <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#c9a24d]">
          Per-Brand SEO Overrides
        </h2>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="space-y-3">
            <p className="text-xs font-semibold text-white">Hell Bound Merchandise</p>
            <div>
              <label className={ADMIN_LABEL_CLASS}>Page Title</label>
              <input
                value={s.hellboundTitle}
                onChange={(e) => updateSeo({ hellboundTitle: e.target.value })}
                className={ADMIN_INPUT_CLASS + ' text-xs'}
              />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLASS}>Meta Description</label>
              <textarea
                rows={3}
                value={s.hellboundDescription}
                onChange={(e) => updateSeo({ hellboundDescription: e.target.value })}
                className={ADMIN_INPUT_CLASS + ' text-xs'}
              />
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-semibold text-white">Draken Studio</p>
            <div>
              <label className={ADMIN_LABEL_CLASS}>Page Title</label>
              <input
                value={s.drakenTitle}
                onChange={(e) => updateSeo({ drakenTitle: e.target.value })}
                className={ADMIN_INPUT_CLASS + ' text-xs'}
              />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLASS}>Meta Description</label>
              <textarea
                rows={3}
                value={s.drakenDescription}
                onChange={(e) => updateSeo({ drakenDescription: e.target.value })}
                className={ADMIN_INPUT_CLASS + ' text-xs'}
              />
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-semibold text-white">Glasskin Nepal</p>
            <div>
              <label className={ADMIN_LABEL_CLASS}>Page Title</label>
              <input
                value={s.glasskinTitle}
                onChange={(e) => updateSeo({ glasskinTitle: e.target.value })}
                className={ADMIN_INPUT_CLASS + ' text-xs'}
              />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLASS}>Meta Description</label>
              <textarea
                rows={3}
                value={s.glasskinDescription}
                onChange={(e) => updateSeo({ glasskinDescription: e.target.value })}
                className={ADMIN_INPUT_CLASS + ' text-xs'}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
