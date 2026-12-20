import { useState } from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { MediaAsset } from '../../types/store';
import { resolveAssetUrl } from '../../utils/assetUrl';
import { ADMIN_INPUT_CLASS, ADMIN_LABEL_CLASS } from './adminTypes';

interface ImageFieldControlProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  category?: MediaAsset['category'];
  brand?: MediaAsset['brand'];
  hint?: string;
  allowClear?: boolean;
  previewAspect?: string;
}

export function ImageFieldControl({
  label,
  value,
  onChange,
  category = 'other',
  brand = 'collective',
  hint,
  allowClear = true,
  previewAspect = 'aspect-[16/10]',
}: ImageFieldControlProps) {
  const { uploadMediaAsset } = useStore();
  const [uploading, setUploading] = useState(false);
  const [progressLabel, setProgressLabel] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const handleFile = async (files: File[]) => {
    if (files.length === 0 || uploading) return;
    setUploading(true);
    setProgressLabel('Preparing...');
    setErr(null);
    try {
      const asset = await uploadMediaAsset(
        files[0],
        {
          label,
          category,
          brand,
        },
        (pct, statusLabel) => setProgressLabel(statusLabel || `Uploading ${pct}%...`)
      );
      onChange(asset.url);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Upload failed.');
    } finally {
      setUploading(false);
      setProgressLabel(null);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className={ADMIN_LABEL_CLASS + ' mb-0'}>{label}</span>
        {allowClear && value && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="text-[11px] text-zinc-500 hover:text-red-400 inline-flex items-center gap-1"
          >
            <Trash2 className="w-3 h-3" />
            <span>Clear</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start">
        <div
          className={`sm:col-span-4 ${previewAspect} bg-[#08080b] border border-white/10 overflow-hidden flex items-center justify-center`}
        >
          {value ? (
            <img
              src={resolveAssetUrl(value)}
              alt={label}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-[11px] text-zinc-600 px-2 text-center">No Image</span>
          )}
        </div>

        <div className="sm:col-span-8 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <label className="cursor-pointer inline-flex items-center gap-2 px-3.5 py-2 bg-white hover:bg-zinc-200 text-neutral-950 text-[11px] font-bold uppercase tracking-[0.14em] transition-colors">
              <ImagePlus className="w-3.5 h-3.5" />
              <span>{uploading ? progressLabel || 'Uploading...' : 'Upload Photo'}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/*"
                disabled={uploading}
                onChange={(e) => {
                  const snapshot = Array.from(e.target.files || []);
                  e.target.value = '';
                  if (snapshot.length > 0) {
                    void handleFile(snapshot);
                  }
                }}
                className="hidden"
              />
            </label>
            {hint && <span className="text-[11px] text-zinc-500">{hint}</span>}
          </div>

          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="https://ik.imagekit.io/... or /api/uploads/..."
            className={ADMIN_INPUT_CLASS + ' text-xs py-2'}
          />

          {err && <p className="text-xs text-red-400 break-words">{err}</p>}
        </div>
      </div>
    </div>
  );
}
