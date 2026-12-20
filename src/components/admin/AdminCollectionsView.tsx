import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CloudUpload,
  Edit3,
  Eye,
  EyeOff,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { ALL_COLOR_NAMES, SILHOUETTE_LABELS } from '../../data/mockupConfig';
import { useStore } from '../../context/StoreContext';
import { DesignCollectionRecord, GarmentSilhouette } from '../../types/store';
import {
  DEFAULT_APPAREL_SIZES,
  DEFAULT_CORE_SILHOUETTES,
  UnifiedDesignCollection,
} from '../../utils/designAdapter';
import {
  ADMIN_CARD_CLASS,
  ADMIN_INPUT_CLASS,
  ADMIN_LABEL_CLASS,
  ADMIN_PRIMARY_BTN,
  ADMIN_SECONDARY_BTN,
  AdminViewProps,
} from './adminTypes';
import { ImageFieldControl } from './ImageFieldControl';

const EMPTY_COLLECTION: Omit<DesignCollectionRecord, 'createdAt' | 'updatedAt'> = {
  id: '',
  primaryBrand: 'draken',
  name: '',
  shortLabel: '',
  japaneseTitle: '',
  category: 'Dragons',
  tagline: '',
  description: '',
  editionNote: 'Limited Small-Batch Run · Printed in Kathmandu',
  accentHex: '#c9a24d',
  recommendedSilhouette: 'hoodie',
  defaultColorName: 'Obsidian Black',
  coverImageUrl: '',
  frontArtworkUrl: '',
  backArtworkUrl: '',
  sleeveArtworkUrl: '',
  order: 10,
  visible: true,
  featured: false,
  compareAtPriceNpr: 0,
  fabricDetails: '',
  fitNotes: '',
  printingDetails: '',
  careInstructions: '',
  shippingInfo: '',
  returnsInfo: '',
  galleryPhotos: [],
  availableSizes: [...DEFAULT_APPAREL_SIZES],
  availableColors: [],
  availableTypes: [...DEFAULT_CORE_SILHOUETTES],
};

export function AdminCollectionsView({ notify, setError }: AdminViewProps) {
  const {
    allDesignCollections,
    cloudCollections,
    saveCollection,
    deleteCollection,
    reorderCollections,
    seedStarterCollectionsToCloud,
  } = useStore();

  const [editing, setEditing] = useState<Omit<DesignCollectionRecord, 'createdAt' | 'updatedAt'> | null>(null);
  const [isNew, setIsNew] = useState(true);
  const [busy, setBusy] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [newGalleryUrl, setNewGalleryUrl] = useState('');

  const openEdit = (col: UnifiedDesignCollection) => {
    setEditing({
      id: col.id,
      primaryBrand: col.primaryBrand,
      name: col.name,
      shortLabel: col.shortLabel,
      japaneseTitle: col.japaneseTitle,
      category: col.category,
      tagline: col.tagline,
      description: col.description,
      editionNote: col.editionNote,
      accentHex: col.accentHex,
      recommendedSilhouette: col.recommendedSilhouette,
      defaultColorName: col.defaultColorName,
      coverImageUrl: col.coverImageUrl,
      frontArtworkUrl: col.frontArtworkUrl,
      backArtworkUrl: col.backArtworkUrl,
      sleeveArtworkUrl: col.sleeveArtworkUrl,
      order: col.order,
      visible: col.visible,
      featured: col.featured,
      compareAtPriceNpr: col.compareAtPriceNpr ?? 0,
      fabricDetails: col.fabricDetails ?? '',
      fitNotes: col.fitNotes ?? '',
      printingDetails: col.printingDetails ?? '',
      careInstructions: col.careInstructions ?? '',
      shippingInfo: col.shippingInfo ?? '',
      returnsInfo: col.returnsInfo ?? '',
      galleryPhotos: [...(col.galleryPhotos ?? [])],
      availableSizes:
        col.availableSizes && col.availableSizes.length > 0
          ? [...col.availableSizes]
          : [...DEFAULT_APPAREL_SIZES],
      availableColors: [...(col.availableColors ?? [])],
      availableTypes:
        col.availableTypes && col.availableTypes.length > 0
          ? [...col.availableTypes]
          : [...DEFAULT_CORE_SILHOUETTES],
    });
    setIsNew(false);
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= allDesignCollections.length) return;
    const ids = allDesignCollections.map((c) => c.id);
    const [moved] = ids.splice(index, 1);
    ids.splice(target, 0, moved);
    setBusy(true);
    try {
      await reorderCollections(ids);
      notify('Collection display order updated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Reorder failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleVisible = async (col: UnifiedDesignCollection) => {
    setBusy(true);
    try {
      await saveCollection(
        {
          id: col.id,
          primaryBrand: col.primaryBrand,
          name: col.name,
          shortLabel: col.shortLabel,
          japaneseTitle: col.japaneseTitle,
          category: col.category,
          tagline: col.tagline,
          description: col.description,
          editionNote: col.editionNote,
          accentHex: col.accentHex,
          recommendedSilhouette: col.recommendedSilhouette,
          defaultColorName: col.defaultColorName,
          coverImageUrl: col.coverImageUrl,
          frontArtworkUrl: col.frontArtworkUrl,
          backArtworkUrl: col.backArtworkUrl,
          sleeveArtworkUrl: col.sleeveArtworkUrl,
          order: col.order,
          visible: !col.visible,
          featured: col.featured,
          compareAtPriceNpr: col.compareAtPriceNpr,
          fabricDetails: col.fabricDetails,
          fitNotes: col.fitNotes,
          printingDetails: col.printingDetails,
          careInstructions: col.careInstructions,
          shippingInfo: col.shippingInfo,
          returnsInfo: col.returnsInfo,
          galleryPhotos: col.galleryPhotos,
          availableSizes: col.availableSizes,
          availableColors: col.availableColors,
          availableTypes: col.availableTypes,
        },
        false
      );
      notify(`${col.name} ${!col.visible ? 'shown on storefront' : 'hidden from storefront'}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update visibility.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#c9a24d]">
            Apparel Design Archive
          </p>
          <h1 className="font-luxury text-3xl sm:text-4xl text-white mt-1">
            Design Collections
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Manage Dragon, Tiger, Samurai, Yakuza, Skull, Hellbound, Streetwear, or add new custom collections with uploaded artwork.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {cloudCollections.length < 7 && (
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  await seedStarterCollectionsToCloud();
                  notify('Starter design collections synced to cloud.');
                } catch (err) {
                  setError(err instanceof Error ? err.message : 'Sync failed.');
                } finally {
                  setBusy(false);
                }
              }}
              className={ADMIN_SECONDARY_BTN}
            >
              <CloudUpload className="w-4 h-4" />
              <span>Sync Starters</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setEditing({ ...EMPTY_COLLECTION, order: allDesignCollections.length });
              setIsNew(true);
            }}
            className={ADMIN_PRIMARY_BTN}
          >
            <Plus className="w-4 h-4" />
            <span>Add Design Collection</span>
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {allDesignCollections.map((col, idx) => {
          const preview = col.coverImageUrl || col.frontArtworkUrl || col.getArtworks(false).frontUrl;
          return (
            <div
              key={col.id}
              className={`${ADMIN_CARD_CLASS} p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                !col.visible ? 'opacity-55' : ''
              }`}
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-16 h-16 shrink-0 bg-black border border-white/10 p-1.5 flex items-center justify-center">
                  {preview ? (
                    <img src={preview} alt={col.name} className="w-full h-full object-contain" />
                  ) : (
                    <span className="text-[10px] text-zinc-600">Art</span>
                  )}
                </div>

                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-wider">
                    <span
                      className="px-1.5 py-0.5 font-bold"
                      style={{
                        backgroundColor: col.primaryBrand === 'hellbound' ? '#7f1d1d' : '#3a2c12',
                        color: col.primaryBrand === 'hellbound' ? '#fecaca' : '#f4d68c',
                      }}
                    >
                      {col.primaryBrand}
                    </span>
                    <span className="text-zinc-400">{col.category}</span>
                    {col.japaneseTitle && <span className="text-zinc-500">{col.japaneseTitle}</span>}
                    {col.featured && <span className="text-[#c9a24d]">Featured</span>}
                  </div>
                  <h3 className="text-base font-semibold text-white truncate">{col.name}</h3>
                  <p className="text-xs text-zinc-500 line-clamp-1">{col.description}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <div className="flex items-center border border-white/10">
                  <button
                    type="button"
                    disabled={busy || idx === 0}
                    onClick={() => void handleMove(idx, -1)}
                    aria-label="Move up"
                    className="p-2 text-zinc-400 hover:text-white disabled:opacity-30"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={busy || idx === allDesignCollections.length - 1}
                    onClick={() => void handleMove(idx, 1)}
                    aria-label="Move down"
                    className="p-2 text-zinc-400 hover:text-white disabled:opacity-30 border-l border-white/10"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleToggleVisible(col)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 border border-white/15 hover:border-white/40 text-xs text-zinc-300"
                >
                  {col.visible ? <Eye className="w-3.5 h-3.5 text-emerald-400" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{col.visible ? 'Visible' : 'Hidden'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => openEdit(col)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 border border-white/15 hover:border-[#c9a24d] text-xs text-white"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>

                {confirmDeleteId === col.id ? (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={async () => {
                      setBusy(true);
                      try {
                        await deleteCollection(col.id);
                        setConfirmDeleteId(null);
                        notify(col.isCustom ? 'Custom collection deleted.' : 'Built-in collection hidden.');
                      } catch (err) {
                        setError(err instanceof Error ? err.message : 'Remove failed.');
                      } finally {
                        setBusy(false);
                      }
                    }}
                    className="px-3 py-2 bg-red-700 hover:bg-red-600 text-xs font-bold text-white"
                  >
                    Confirm
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(col.id)}
                    aria-label={`Remove ${col.name}`}
                    className="p-2 border border-white/10 hover:border-red-700 text-zinc-500 hover:text-red-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Editor Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#0d0d11] border border-white/15 max-w-2xl w-full max-h-[92vh] overflow-y-auto p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="font-luxury text-2xl text-white">
                {isNew ? 'Add Design Collection' : `Edit ${editing.name}`}
              </h2>
              <button type="button" onClick={() => setEditing(null)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setBusy(true);
                setError(null);
                try {
                  await saveCollection(editing, isNew);
                  setEditing(null);
                  notify(isNew ? 'Design collection created.' : 'Design collection updated.');
                } catch (err) {
                  setError(err instanceof Error ? err.message : 'Save failed.');
                } finally {
                  setBusy(false);
                }
              }}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={ADMIN_LABEL_CLASS}>Primary Brand</label>
                  <select
                    value={editing.primaryBrand}
                    onChange={(e) =>
                      setEditing((c) => (c ? { ...c, primaryBrand: e.target.value as 'hellbound' | 'draken' } : c))
                    }
                    className={ADMIN_INPUT_CLASS}
                  >
                    <option value="draken">Draken Studio</option>
                    <option value="hellbound">Hell Bound Merchandise</option>
                  </select>
                </div>
                <div>
                  <label className={ADMIN_LABEL_CLASS}>Category</label>
                  <input
                    required
                    value={editing.category}
                    onChange={(e) => setEditing((c) => (c ? { ...c, category: e.target.value } : c))}
                    className={ADMIN_INPUT_CLASS}
                    placeholder="Dragons / Tigers / Biker / Skull..."
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={ADMIN_LABEL_CLASS}>Collection Name</label>
                  <input
                    required
                    value={editing.name}
                    onChange={(e) => setEditing((c) => (c ? { ...c, name: e.target.value } : c))}
                    className={ADMIN_INPUT_CLASS}
                    placeholder="e.g. Phoenix Rising Design"
                  />
                </div>
                <div>
                  <label className={ADMIN_LABEL_CLASS}>Japanese / Sub Title</label>
                  <input
                    value={editing.japaneseTitle}
                    onChange={(e) => setEditing((c) => (c ? { ...c, japaneseTitle: e.target.value } : c))}
                    className={ADMIN_INPUT_CLASS}
                    placeholder="e.g. 鳳凰 · Legend Series"
                  />
                </div>
              </div>

              <div>
                <label className={ADMIN_LABEL_CLASS}>Tagline</label>
                <input
                  value={editing.tagline}
                  onChange={(e) => setEditing((c) => (c ? { ...c, tagline: e.target.value } : c))}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div>
                <label className={ADMIN_LABEL_CLASS}>Description</label>
                <textarea
                  rows={3}
                  value={editing.description}
                  onChange={(e) => setEditing((c) => (c ? { ...c, description: e.target.value } : c))}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className={ADMIN_LABEL_CLASS}>Default Cut</label>
                  <select
                    value={editing.recommendedSilhouette}
                    onChange={(e) =>
                      setEditing((c) =>
                        c ? { ...c, recommendedSilhouette: e.target.value as GarmentSilhouette } : c
                      )
                    }
                    className={ADMIN_INPUT_CLASS}
                  >
                    {(Object.keys(SILHOUETTE_LABELS) as GarmentSilhouette[]).map((sil) => (
                      <option key={sil} value={sil}>
                        {SILHOUETTE_LABELS[sil]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={ADMIN_LABEL_CLASS}>Default Color</label>
                  <select
                    value={editing.defaultColorName}
                    onChange={(e) => setEditing((c) => (c ? { ...c, defaultColorName: e.target.value } : c))}
                    className={ADMIN_INPUT_CLASS}
                  >
                    {ALL_COLOR_NAMES.map((colName) => (
                      <option key={colName} value={colName}>
                        {colName}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={ADMIN_LABEL_CLASS}>Accent Color</label>
                  <input
                    type="color"
                    value={editing.accentHex}
                    onChange={(e) => setEditing((c) => (c ? { ...c, accentHex: e.target.value } : c))}
                    className="w-full h-[42px] bg-[#09090d] border border-white/15 p-1 cursor-pointer"
                  />
                </div>
              </div>

              <div className="space-y-4 pt-2 border-t border-white/10">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#c9a24d]">
                  Custom Artwork Overrides (Optional for built-in collections)
                </p>
                <ImageFieldControl
                  label="Front Artwork PNG/WebP"
                  value={editing.frontArtworkUrl}
                  onChange={(url) => setEditing((c) => (c ? { ...c, frontArtworkUrl: url } : c))}
                  category="artwork"
                  brand={editing.primaryBrand}
                  hint="Applied to front chest of 3D garment"
                />
                <ImageFieldControl
                  label="Back Artwork PNG/WebP"
                  value={editing.backArtworkUrl}
                  onChange={(url) => setEditing((c) => (c ? { ...c, backArtworkUrl: url } : c))}
                  category="artwork"
                  brand={editing.primaryBrand}
                />
                <ImageFieldControl
                  label="Sleeve Artwork (Optional)"
                  value={editing.sleeveArtworkUrl}
                  onChange={(url) => setEditing((c) => (c ? { ...c, sleeveArtworkUrl: url } : c))}
                  category="artwork"
                  brand={editing.primaryBrand}
                />
              </div>

              {/* Pricing & Discount */}
              <div className="space-y-4 pt-3 border-t border-white/10">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#c9a24d]">
                  Discount &amp; Gallery Photos
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={ADMIN_LABEL_CLASS}>Original / Compare-at Price (NPR, 0 = no discount)</label>
                    <input
                      type="number"
                      min={0}
                      max={1000000}
                      value={editing.compareAtPriceNpr ?? 0}
                      onChange={(e) =>
                        setEditing((c) =>
                          c ? { ...c, compareAtPriceNpr: Math.max(0, Number(e.target.value) || 0) } : c
                        )
                      }
                      className={ADMIN_INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={ADMIN_LABEL_CLASS}>Edition Note</label>
                    <input
                      value={editing.editionNote}
                      onChange={(e) => setEditing((c) => (c ? { ...c, editionNote: e.target.value } : c))}
                      className={ADMIN_INPUT_CLASS}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className={ADMIN_LABEL_CLASS}>Additional Gallery Photos</label>
                  <div className="space-y-2">
                    <ImageFieldControl
                      label="Upload New Gallery Photo"
                      value={newGalleryUrl}
                      onChange={(url) => setNewGalleryUrl(url)}
                      category="product"
                      brand={editing.primaryBrand}
                      hint="Click Add Photo to append to PDP gallery"
                    />
                    <button
                      type="button"
                      disabled={!newGalleryUrl.trim()}
                      onClick={() => {
                        const clean = newGalleryUrl.trim();
                        if (!clean) return;
                        setEditing((c) =>
                          c
                            ? {
                                ...c,
                                galleryPhotos: [...(c.galleryPhotos ?? []), clean],
                              }
                            : c
                        );
                        setNewGalleryUrl('');
                      }}
                      className={ADMIN_SECONDARY_BTN}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Photo to Gallery</span>
                    </button>
                  </div>
                  {(editing.galleryPhotos ?? []).length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-2">
                      {(editing.galleryPhotos ?? []).map((url, idx) => (
                        <div key={`${url}-${idx}`} className="relative w-20 h-20 border border-white/15 bg-black">
                          <img src={url} alt="" className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() =>
                              setEditing((c) =>
                                c
                                  ? {
                                      ...c,
                                      galleryPhotos: (c.galleryPhotos ?? []).filter((_, i) => i !== idx),
                                    }
                                  : c
                              )
                            }
                            aria-label="Remove gallery photo"
                            className="absolute -top-2 -right-2 p-1 bg-black border border-white/25 text-zinc-200 hover:text-red-400"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Allowed Silhouettes, Sizes & Colors */}
              <div className="space-y-4 pt-3 border-t border-white/10">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#c9a24d]">
                  Available Customization Options
                </p>

                <div className="space-y-2">
                  <span className={ADMIN_LABEL_CLASS}>Allowed Clothing Types</span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {DEFAULT_CORE_SILHOUETTES.map((sil) => {
                      const list = editing.availableTypes ?? DEFAULT_CORE_SILHOUETTES;
                      const checked = list.includes(sil);
                      return (
                        <label
                          key={sil}
                          className="inline-flex items-center gap-2 text-xs text-zinc-300 border border-white/10 px-2.5 py-2 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => {
                              setEditing((c) => {
                                if (!c) return c;
                                const cur = c.availableTypes ?? [...DEFAULT_CORE_SILHOUETTES];
                                const next = e.target.checked
                                  ? Array.from(new Set([...cur, sil]))
                                  : cur.filter((x) => x !== sil);
                                return {
                                  ...c,
                                  availableTypes: next.length > 0 ? next : [sil],
                                };
                              });
                            }}
                            className="accent-[#c9a24d]"
                          />
                          <span className="truncate">{SILHOUETTE_LABELS[sil]}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2">
                  <span className={ADMIN_LABEL_CLASS}>Available Sizes</span>
                  <div className="flex flex-wrap gap-2">
                    {DEFAULT_APPAREL_SIZES.map((sz) => {
                      const list = editing.availableSizes ?? DEFAULT_APPAREL_SIZES;
                      const checked = list.includes(sz);
                      return (
                        <label
                          key={sz}
                          className="inline-flex items-center gap-2 text-xs text-zinc-300 border border-white/10 px-3 py-1.5 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => {
                              setEditing((c) => {
                                if (!c) return c;
                                const cur = c.availableSizes ?? [...DEFAULT_APPAREL_SIZES];
                                const next = e.target.checked
                                  ? DEFAULT_APPAREL_SIZES.filter((s) => cur.includes(s) || s === sz)
                                  : cur.filter((x) => x !== sz);
                                return {
                                  ...c,
                                  availableSizes: next.length > 0 ? next : [sz],
                                };
                              });
                            }}
                            className="accent-[#c9a24d]"
                          />
                          <span>{sz}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2">
                  <span className={ADMIN_LABEL_CLASS}>
                    Available Colors (Leave all unchecked to allow every template color)
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {ALL_COLOR_NAMES.map((colName) => {
                      const list = editing.availableColors ?? [];
                      const checked = list.includes(colName);
                      return (
                        <label
                          key={colName}
                          className="inline-flex items-center gap-1.5 text-xs text-zinc-300 border border-white/10 px-2.5 py-1.5 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) => {
                              setEditing((c) => {
                                if (!c) return c;
                                const cur = c.availableColors ?? [];
                                const next = e.target.checked
                                  ? Array.from(new Set([...cur, colName]))
                                  : cur.filter((x) => x !== colName);
                                return { ...c, availableColors: next };
                              });
                            }}
                            className="accent-[#c9a24d]"
                          />
                          <span>{colName}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Accordion Details Copy */}
              <div className="space-y-3 pt-3 border-t border-white/10">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#c9a24d]">
                  Product Details Accordions
                </p>
                <div>
                  <label className={ADMIN_LABEL_CLASS}>Fabric &amp; Material</label>
                  <textarea
                    rows={2}
                    value={editing.fabricDetails ?? ''}
                    onChange={(e) => setEditing((c) => (c ? { ...c, fabricDetails: e.target.value } : c))}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={ADMIN_LABEL_CLASS}>Fit &amp; Sizing Notes</label>
                  <textarea
                    rows={2}
                    value={editing.fitNotes ?? ''}
                    onChange={(e) => setEditing((c) => (c ? { ...c, fitNotes: e.target.value } : c))}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={ADMIN_LABEL_CLASS}>Printing Details</label>
                  <textarea
                    rows={2}
                    value={editing.printingDetails ?? ''}
                    onChange={(e) => setEditing((c) => (c ? { ...c, printingDetails: e.target.value } : c))}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={ADMIN_LABEL_CLASS}>Care Instructions</label>
                  <textarea
                    rows={2}
                    value={editing.careInstructions ?? ''}
                    onChange={(e) => setEditing((c) => (c ? { ...c, careInstructions: e.target.value } : c))}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className={ADMIN_LABEL_CLASS}>Shipping Information</label>
                    <textarea
                      rows={2}
                      value={editing.shippingInfo ?? ''}
                      onChange={(e) => setEditing((c) => (c ? { ...c, shippingInfo: e.target.value } : c))}
                      className={ADMIN_INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={ADMIN_LABEL_CLASS}>Returns &amp; Exchanges</label>
                    <textarea
                      rows={2}
                      value={editing.returnsInfo ?? ''}
                      onChange={(e) => setEditing((c) => (c ? { ...c, returnsInfo: e.target.value } : c))}
                      className={ADMIN_INPUT_CLASS}
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-6">
                <label className="inline-flex items-center gap-2 text-xs text-zinc-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.visible}
                    onChange={(e) => setEditing((c) => (c ? { ...c, visible: e.target.checked } : c))}
                    className="accent-[#c9a24d]"
                  />
                  <span>Visible on Storefront</span>
                </label>
                <label className="inline-flex items-center gap-2 text-xs text-zinc-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editing.featured}
                    onChange={(e) => setEditing((c) => (c ? { ...c, featured: e.target.checked } : c))}
                    className="accent-[#c9a24d]"
                  />
                  <span>Featured Collection</span>
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
                <button type="button" onClick={() => setEditing(null)} className={ADMIN_SECONDARY_BTN}>
                  Cancel
                </button>
                <button type="submit" disabled={busy} className={ADMIN_PRIMARY_BTN}>
                  {busy ? 'Saving...' : 'Save Collection'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
