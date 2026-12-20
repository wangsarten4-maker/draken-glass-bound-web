import { useState } from 'react';
import { BrandId, SiteConfig } from '../../types/store';
import {
  ADMIN_CARD_CLASS,
  ADMIN_INPUT_CLASS,
  ADMIN_LABEL_CLASS,
  ADMIN_PRIMARY_BTN,
} from './adminTypes';
import { ImageFieldControl } from './ImageFieldControl';

interface AdminBrandsViewProps {
  workingConfig: SiteConfig;
  onChange: (next: SiteConfig) => void;
  onSaveDraft: () => Promise<void>;
  saving: boolean;
}

export function AdminBrandsView({
  workingConfig,
  onChange,
  onSaveDraft,
  saving,
}: AdminBrandsViewProps) {
  const [selectedBrand, setSelectedBrand] = useState<BrandId>('hellbound');
  const b = workingConfig.brands[selectedBrand];

  const updateBrand = (patch: Partial<SiteConfig['brands'][BrandId]>) => {
    onChange({
      ...workingConfig,
      brands: {
        ...workingConfig.brands,
        [selectedBrand]: { ...b, ...patch },
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#c9a24d]">
            Brand Identity &amp; Social Channels
          </p>
          <h1 className="font-luxury text-3xl sm:text-4xl text-white mt-1">
            Brand Settings
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Manage logos, taglines, door &amp; hero images, social links, WhatsApp ordering numbers, and contact info independently for each brand.
          </p>
        </div>

        <button type="button" disabled={saving} onClick={() => void onSaveDraft()} className={ADMIN_PRIMARY_BTN}>
          {saving ? 'Saving Draft...' : 'Save Brand Draft'}
        </button>
      </div>

      {/* Brand tabs */}
      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
        {(['hellbound', 'draken', 'glasskin'] as BrandId[]).map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => setSelectedBrand(id)}
            className={`px-4 py-2 text-xs uppercase tracking-wider border transition-colors ${
              selectedBrand === id
                ? 'bg-white text-black border-white font-bold'
                : 'border-white/15 text-zinc-400 hover:text-white'
            }`}
          >
            {workingConfig.brands[id].shortName}
          </button>
        ))}
      </div>

      <div className={`${ADMIN_CARD_CLASS} p-6 space-y-6`}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className={ADMIN_LABEL_CLASS}>Brand Display Name</label>
            <input
              value={b.name}
              onChange={(e) => updateBrand({ name: e.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label className={ADMIN_LABEL_CLASS}>Short Header Name</label>
            <input
              value={b.shortName}
              onChange={(e) => updateBrand({ shortName: e.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label className={ADMIN_LABEL_CLASS}>Tagline</label>
            <input
              value={b.tagline}
              onChange={(e) => updateBrand({ tagline: e.target.value })}
              className={ADMIN_INPUT_CLASS}
            />
          </div>
          <div>
            <label className={ADMIN_LABEL_CLASS}>Accent Theme Color</label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={b.accentHex}
                onChange={(e) => updateBrand({ accentHex: e.target.value })}
                className="w-12 h-[42px] bg-[#09090d] border border-white/15 p-1 cursor-pointer"
              />
              <input
                value={b.accentHex}
                onChange={(e) => updateBrand({ accentHex: e.target.value })}
                className={ADMIN_INPUT_CLASS + ' font-mono'}
              />
            </div>
          </div>
        </div>

        <div>
          <label className={ADMIN_LABEL_CLASS}>Brand Description</label>
          <textarea
            rows={3}
            value={b.description}
            onChange={(e) => updateBrand({ description: e.target.value })}
            className={ADMIN_INPUT_CLASS}
          />
        </div>

        <div className="space-y-5 pt-4 border-t border-white/10">
          <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#c9a24d]">
            Brand Visuals &amp; Logo
          </h3>
          <ImageFieldControl
            label="Brand Logo (PNG/WebP with transparency recommended)"
            value={b.logoUrl}
            onChange={(url) => updateBrand({ logoUrl: url })}
            category="logo"
            brand={selectedBrand}
            previewAspect="aspect-[16/9]"
          />
          <ImageFieldControl
            label="Landing Door Background Image"
            value={b.doorImage}
            onChange={(url) => updateBrand({ doorImage: url })}
            category="banner"
            brand={selectedBrand}
          />
          <ImageFieldControl
            label="Store Hero Banner Image"
            value={b.heroImage}
            onChange={(url) => updateBrand({ heroImage: url })}
            category="banner"
            brand={selectedBrand}
          />
          <ImageFieldControl
            label="Story / Manifesto Photo"
            value={b.manifestoImage}
            onChange={(url) => updateBrand({ manifestoImage: url })}
            category="gallery"
            brand={selectedBrand}
          />
        </div>

        <div className="space-y-4 pt-4 border-t border-white/10">
          <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#c9a24d]">
            Social Media &amp; Contact Information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={ADMIN_LABEL_CLASS}>Instagram Handle</label>
              <input
                value={b.instagramHandle}
                onChange={(e) => updateBrand({ instagramHandle: e.target.value })}
                placeholder="@hellbound.merchandise"
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLASS}>Instagram URL</label>
              <input
                value={b.instagramUrl}
                onChange={(e) => updateBrand({ instagramUrl: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLASS}>Facebook URL</label>
              <input
                value={b.facebookUrl}
                onChange={(e) => updateBrand({ facebookUrl: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLASS}>WhatsApp Number (digits only w/ country code)</label>
              <input
                value={b.whatsappNumber}
                onChange={(e) => updateBrand({ whatsappNumber: e.target.value.replace(/[^0-9]/g, '') })}
                placeholder="9779801001101"
                className={ADMIN_INPUT_CLASS + ' font-mono'}
              />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLASS}>Contact Email</label>
              <input
                type="email"
                value={b.email}
                onChange={(e) => updateBrand({ email: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLASS}>Studio Location</label>
              <input
                value={b.location}
                onChange={(e) => updateBrand({ location: e.target.value })}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
