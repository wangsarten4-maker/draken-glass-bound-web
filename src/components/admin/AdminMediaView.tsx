import { useMemo, useState } from 'react';
import { Check, Copy, ImagePlus, Trash2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { MediaAsset } from '../../types/store';
import { resolveAssetUrl } from '../../utils/assetUrl';
import {
  ADMIN_CARD_CLASS,
  ADMIN_INPUT_CLASS,
  ADMIN_LABEL_CLASS,
  ADMIN_PRIMARY_BTN,
  AdminViewProps,
} from './adminTypes';

const CATEGORIES: MediaAsset['category'][] = [
  'product',
  'banner',
  'collection',
  'lookbook',
  'logo',
  'gallery',
  'artwork',
  'other',
];

export function AdminMediaView({ notify, setError }: AdminViewProps) {
  const { mediaAssets, uploadMediaAsset, deleteMediaAsset } = useStore();
  const [filterCat, setFilterCat] = useState<'all' | MediaAsset['category']>('all');
  const [filterBrand, setFilterBrand] = useState<'all' | MediaAsset['brand']>('all');
  const [uploadCategory, setUploadCategory] = useState<MediaAsset['category']>('product');
  const [uploadBrand, setUploadBrand] = useState<MediaAsset['brand']>('hellbound');
  const [uploadLabel, setUploadLabel] = useState('');
  const [pendingFile, setPendingFile] = useState<File | null>(null);
  const [pendingPreview, setPendingPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progressLabel, setProgressLabel] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered = useMemo(
    () =>
      mediaAssets.filter(
        (m) =>
          (filterCat === 'all' || m.category === filterCat) &&
          (filterBrand === 'all' || m.brand === filterBrand)
      ),
    [mediaAssets, filterCat, filterBrand]
  );

  const handleSelectFile = (files: File[]) => {
    if (files.length === 0) return;
    const f = files[0];
    setError(null);
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const lower = f.name.toLowerCase();
    if (!allowed.includes((f.type || '').toLowerCase()) && !/\.(jpe?g|png|webp)$/.test(lower)) {
      setError('Only JPEG, PNG, and WebP images are supported.');
      return;
    }
    setPendingFile(f);
    setUploadLabel(f.name.replace(/\.[^.]+$/, ''));
    const reader = new FileReader();
    reader.onerror = () => setError('Could not read the selected image file.');
    reader.onload = () => setPendingPreview(String(reader.result));
    reader.readAsDataURL(f);
  };

  const handleUploadSave = async () => {
    if (!pendingFile || uploading) return;
    setUploading(true);
    setProgressLabel('Preparing upload...');
    setError(null);
    try {
      await uploadMediaAsset(
        pendingFile,
        {
          label: uploadLabel.trim() || pendingFile.name,
          category: uploadCategory,
          brand: uploadBrand,
        },
        (pct, label) => setProgressLabel(label || `Uploading ${pct}%...`)
      );
      setPendingFile(null);
      setPendingPreview(null);
      setUploadLabel('');
      notify('Photo uploaded permanently to media library.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      setProgressLabel(null);
    }
  };

  const handleCopy = async (asset: MediaAsset) => {
    try {
      await navigator.clipboard.writeText(asset.url);
      setCopiedId(asset.id);
      notify('Image URL copied to clipboard.');
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setError('Could not copy URL.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#c9a24d]">
          Persistent Media Library
        </p>
        <h1 className="font-luxury text-3xl sm:text-4xl text-white mt-1">
          Photos &amp; Media Manager
        </h1>
        <p className="text-xs text-zinc-400 mt-1">
          Upload JPG, PNG, or WebP photos with live preview before saving. Every asset is stored persistently on the server and ready to use across products, banners, lookbook, and logos.
        </p>
      </div>

      {/* Upload Box with Preview */}
      <div className={`${ADMIN_CARD_CLASS} p-5 space-y-4`}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div className="lg:col-span-4 aspect-[16/10] bg-[#07070a] border border-dashed border-white/20 overflow-hidden flex items-center justify-center">
            {pendingPreview ? (
              <img src={pendingPreview} alt="Upload preview" className="w-full h-full object-contain" />
            ) : (
              <span className="text-xs text-zinc-500">Select JPG, PNG, or WebP to preview</span>
            )}
          </div>

          <div className="lg:col-span-8 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className={ADMIN_LABEL_CLASS}>Label</label>
                <input
                  value={uploadLabel}
                  onChange={(e) => setUploadLabel(e.target.value)}
                  placeholder="e.g. Dragon Hoodie Hero"
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
              <div>
                <label className={ADMIN_LABEL_CLASS}>Category</label>
                <select
                  value={uploadCategory}
                  onChange={(e) => setUploadCategory(e.target.value as MediaAsset['category'])}
                  className={ADMIN_INPUT_CLASS}
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={ADMIN_LABEL_CLASS}>Brand</label>
                <select
                  value={uploadBrand}
                  onChange={(e) => setUploadBrand(e.target.value as MediaAsset['brand'])}
                  className={ADMIN_INPUT_CLASS}
                >
                  <option value="hellbound">Hell Bound</option>
                  <option value="draken">Draken</option>
                  <option value="glasskin">Glasskin</option>
                  <option value="collective">Collective</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-zinc-200 text-neutral-950 text-xs font-bold uppercase tracking-wider">
                <ImagePlus className="w-4 h-4" />
                <span>{pendingFile ? 'Change File' : 'Choose Image'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/*"
                  disabled={uploading}
                  onChange={(e) => {
                    const snapshot = Array.from(e.target.files || []);
                    e.target.value = '';
                    if (snapshot.length > 0) {
                      handleSelectFile(snapshot);
                    }
                  }}
                  className="hidden"
                />
              </label>

              {pendingFile && (
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => void handleUploadSave()}
                  className={ADMIN_PRIMARY_BTN}
                >
                  {uploading ? progressLabel || 'Uploading...' : 'Save Photo Permanently'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <select
          value={filterBrand}
          onChange={(e) => setFilterBrand(e.target.value as 'all' | MediaAsset['brand'])}
          className="px-3 py-2 bg-[#09090d] border border-white/15 text-xs text-white"
        >
          <option value="all">All Brands</option>
          <option value="hellbound">Hell Bound</option>
          <option value="draken">Draken</option>
          <option value="glasskin">Glasskin</option>
          <option value="collective">Collective</option>
        </select>

        <select
          value={filterCat}
          onChange={(e) => setFilterCat(e.target.value as 'all' | MediaAsset['category'])}
          className="px-3 py-2 bg-[#09090d] border border-white/15 text-xs text-white"
        >
          <option value="all">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <span className="text-xs text-zinc-500 ml-auto tabular-nums">{filtered.length} photo(s)</span>
      </div>

      {/* Media Grid */}
      {filtered.length === 0 ? (
        <div className={`${ADMIN_CARD_CLASS} p-10 text-center text-sm text-zinc-500`}>
          No uploaded photos match this filter yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((asset) => (
            <div key={asset.id} className={`${ADMIN_CARD_CLASS} overflow-hidden flex flex-col`}>
              <div className="aspect-[4/3] bg-black border-b border-white/10 overflow-hidden">
                <img
                  src={resolveAssetUrl(asset.url)}
                  alt={asset.altText || asset.label}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-zinc-500">
                    {asset.brand} · {asset.category} · {Math.round(asset.sizeBytes / 1024)} KB
                  </p>
                  <p className="text-xs font-medium text-white truncate mt-0.5">{asset.label}</p>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => void handleCopy(asset)}
                    className="inline-flex items-center gap-1 text-[11px] text-[#c9a24d] hover:text-[#e3c278]"
                  >
                    {copiedId === asset.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedId === asset.id ? 'Copied' : 'Copy URL'}</span>
                  </button>

                  {confirmDeleteId === asset.id ? (
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await deleteMediaAsset(asset);
                          setConfirmDeleteId(null);
                          notify('Photo deleted from server.');
                        } catch (err) {
                          setError(err instanceof Error ? err.message : 'Delete failed.');
                        }
                      }}
                      className="px-2 py-0.5 bg-red-700 text-[10px] font-bold text-white"
                    >
                      Confirm
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(asset.id)}
                      aria-label={`Delete ${asset.label}`}
                      className="text-zinc-500 hover:text-red-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
