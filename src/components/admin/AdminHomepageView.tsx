import { ArrowDown, ArrowUp, Eye, EyeOff } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { SiteConfig } from '../../types/store';
import {
  ADMIN_CARD_CLASS,
  ADMIN_INPUT_CLASS,
  ADMIN_LABEL_CLASS,
  ADMIN_PRIMARY_BTN,
} from './adminTypes';
import { ImageFieldControl } from './ImageFieldControl';

interface AdminHomepageViewProps {
  workingConfig: SiteConfig;
  onChange: (next: SiteConfig) => void;
  onSaveDraft: () => Promise<void>;
  saving: boolean;
}

export function AdminHomepageView({
  workingConfig,
  onChange,
  onSaveDraft,
  saving,
}: AdminHomepageViewProps) {
  const { allDesignCollections } = useStore();

  const sortedSections = [...workingConfig.homepageSections].sort((a, b) => a.order - b.order);

  const toggleSection = (id: string) => {
    onChange({
      ...workingConfig,
      homepageSections: workingConfig.homepageSections.map((s) =>
        s.id === id ? { ...s, visible: !s.visible } : s
      ),
    });
  };

  const moveSection = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= sortedSections.length) return;
    const next = [...sortedSections];
    const [moved] = next.splice(idx, 1);
    next.splice(target, 0, moved);
    onChange({
      ...workingConfig,
      homepageSections: next.map((s, i) => ({ ...s, order: i })),
    });
  };

  const toggleFeaturedCollection = (colId: string) => {
    const exists = workingConfig.featuredCollectionIds.includes(colId);
    const next = exists
      ? workingConfig.featuredCollectionIds.filter((id) => id !== colId)
      : [...workingConfig.featuredCollectionIds, colId];
    onChange({ ...workingConfig, featuredCollectionIds: next });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#c9a24d]">
            Layout &amp; Hero Merchandising
          </p>
          <h1 className="font-luxury text-3xl sm:text-4xl text-white mt-1">
            Homepage Editor
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Control hero banners, promotional announcement bar, featured design collections, and show/hide or reorder homepage sections.
          </p>
        </div>

        <button type="button" disabled={saving} onClick={() => void onSaveDraft()} className={ADMIN_PRIMARY_BTN}>
          {saving ? 'Saving Draft...' : 'Save Homepage Draft'}
        </button>
      </div>

      {/* Promo Bar */}
      <div className={`${ADMIN_CARD_CLASS} p-6 space-y-4`}>
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#c9a24d]">
            Top Promotional Banner
          </h2>
          <label className="inline-flex items-center gap-2 text-xs text-zinc-200 cursor-pointer">
            <input
              type="checkbox"
              checked={workingConfig.promoBannerEnabled}
              onChange={(e) => onChange({ ...workingConfig, promoBannerEnabled: e.target.checked })}
              className="accent-[#c9a24d]"
            />
            <span>Display Across Storefront</span>
          </label>
        </div>
        <div>
          <label className={ADMIN_LABEL_CLASS}>Banner Text</label>
          <input
            value={workingConfig.promoBannerText}
            onChange={(e) => onChange({ ...workingConfig, promoBannerText: e.target.value })}
            className={ADMIN_INPUT_CLASS}
          />
        </div>
      </div>

      {/* Hero Banners */}
      <div className={`${ADMIN_CARD_CLASS} p-6 space-y-6`}>
        <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#c9a24d]">
          Hero &amp; Landing Door Imagery
        </h2>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <ImageFieldControl
            label="Hell Bound — Door Banner"
            value={workingConfig.brands.hellbound.doorImage}
            onChange={(url) =>
              onChange({
                ...workingConfig,
                brands: {
                  ...workingConfig.brands,
                  hellbound: { ...workingConfig.brands.hellbound, doorImage: url },
                },
              })
            }
            category="banner"
            brand="hellbound"
          />
          <ImageFieldControl
            label="Draken Studio — Door Banner"
            value={workingConfig.brands.draken.doorImage}
            onChange={(url) =>
              onChange({
                ...workingConfig,
                brands: {
                  ...workingConfig.brands,
                  draken: { ...workingConfig.brands.draken, doorImage: url },
                },
              })
            }
            category="banner"
            brand="draken"
          />
          <ImageFieldControl
            label="Hell Bound — Store Hero Image"
            value={workingConfig.brands.hellbound.heroImage}
            onChange={(url) =>
              onChange({
                ...workingConfig,
                brands: {
                  ...workingConfig.brands,
                  hellbound: { ...workingConfig.brands.hellbound, heroImage: url },
                },
              })
            }
            category="banner"
            brand="hellbound"
          />
          <ImageFieldControl
            label="Draken Studio — Store Hero Image"
            value={workingConfig.brands.draken.heroImage}
            onChange={(url) =>
              onChange({
                ...workingConfig,
                brands: {
                  ...workingConfig.brands,
                  draken: { ...workingConfig.brands.draken, heroImage: url },
                },
              })
            }
            category="banner"
            brand="draken"
          />
        </div>
      </div>

      {/* Section Visibility & Order */}
      <div className={`${ADMIN_CARD_CLASS} p-6 space-y-4`}>
        <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#c9a24d]">
          Storefront Section Visibility &amp; Order
        </h2>

        <div className="space-y-2">
          {sortedSections.map((sec, idx) => (
            <div
              key={sec.id}
              className="flex items-center justify-between gap-3 px-4 py-3 border border-white/10 bg-[#08080b]"
            >
              <div>
                <p className="text-sm font-medium text-white">{sec.label}</p>
                <p className="text-[10px] font-mono uppercase text-zinc-500">{sec.id}</p>
              </div>
              <div className="flex items-center gap-2">
                <div className="flex border border-white/10">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveSection(idx, -1)}
                    className="p-1.5 text-zinc-400 hover:text-white disabled:opacity-30"
                    aria-label="Move section up"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === sortedSections.length - 1}
                    onClick={() => moveSection(idx, 1)}
                    className="p-1.5 text-zinc-400 hover:text-white disabled:opacity-30 border-l border-white/10"
                    aria-label="Move section down"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => toggleSection(sec.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 border text-xs ${
                    sec.visible
                      ? 'border-emerald-700/60 text-emerald-300 bg-emerald-950/30'
                      : 'border-white/15 text-zinc-500'
                  }`}
                >
                  {sec.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{sec.visible ? 'Visible' : 'Hidden'}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Featured Collections */}
      <div className={`${ADMIN_CARD_CLASS} p-6 space-y-4`}>
        <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#c9a24d]">
          Featured Design Collections
        </h2>
        <div className="flex flex-wrap gap-2">
          {allDesignCollections.map((col) => {
            const active = workingConfig.featuredCollectionIds.includes(col.id);
            return (
              <button
                key={col.id}
                type="button"
                onClick={() => toggleFeaturedCollection(col.id)}
                className={`px-3.5 py-2 text-xs border transition-colors ${
                  active
                    ? 'border-[#c9a24d] bg-[#c9a24d]/15 text-[#f4d68c]'
                    : 'border-white/10 text-zinc-400 hover:text-white'
                }`}
              >
                {col.name}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
