import { useState } from 'react';
import { Edit3, Plus, Trash2, X } from 'lucide-react';
import { formatNpr } from '../../data/brandConfig';
import { ALL_COLOR_NAMES, GARMENT_COLORS, SILHOUETTE_LABELS } from '../../data/mockupConfig';
import { useStore } from '../../context/StoreContext';
import { GarmentSilhouette, MockupTemplate } from '../../types/store';
import {
  ADMIN_CARD_CLASS,
  ADMIN_INPUT_CLASS,
  ADMIN_LABEL_CLASS,
  ADMIN_PRIMARY_BTN,
  ADMIN_SECONDARY_BTN,
  AdminViewProps,
} from './adminTypes';

const EMPTY_TEMPLATE: Omit<MockupTemplate, 'createdAt' | 'updatedAt'> = {
  id: '',
  name: '',
  silhouette: 'hoodie',
  description: '',
  priceNpr: 3800,
  allowedFabrics: ['420 GSM Cotton Fleece'],
  allowedColors: ALL_COLOR_NAMES,
  active: true,
};

export function AdminCustomizerView({ notify, setError }: AdminViewProps) {
  const { mockupTemplates, saveMockupTemplate, deleteMockupTemplate } = useStore();
  const [editing, setEditing] = useState<Omit<MockupTemplate, 'createdAt' | 'updatedAt'> | null>(null);
  const [isNew, setIsNew] = useState(true);
  const [busy, setBusy] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const toggleColor = (colorName: string) => {
    setEditing((prev) => {
      if (!prev) return prev;
      const exists = prev.allowedColors.includes(colorName);
      const next = exists
        ? prev.allowedColors.filter((c) => c !== colorName)
        : [...prev.allowedColors, colorName];
      return { ...prev, allowedColors: next };
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#c9a24d]">
            Connected to Live 3D Stage
          </p>
          <h1 className="font-luxury text-3xl sm:text-4xl text-white mt-1">
            3D Customizer Settings
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Update prices, descriptions, available garment colors, and visibility for every clothing cut in the 3D customizer.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditing({ ...EMPTY_TEMPLATE });
            setIsNew(true);
          }}
          className={ADMIN_PRIMARY_BTN}
        >
          <Plus className="w-4 h-4" />
          <span>Add Clothing Cut</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {mockupTemplates.map((tpl) => (
          <div key={tpl.id} className={`${ADMIN_CARD_CLASS} flex flex-col justify-between`}>
            <div className="p-5 space-y-2.5">
              <div className="flex items-center justify-between text-[11px] uppercase tracking-wider">
                <span className="text-zinc-400">{SILHOUETTE_LABELS[tpl.silhouette]}</span>
                <span className="text-[#c9a24d] font-bold tabular-nums">
                  {formatNpr(tpl.priceNpr)}
                </span>
              </div>
              <h3 className="text-base font-semibold text-white">{tpl.name}</h3>
              <p className="text-xs text-zinc-400 line-clamp-2">{tpl.description}</p>
              <div className="flex flex-wrap gap-1.5 pt-2">
                {tpl.allowedColors.slice(0, 8).map((c) => {
                  const hex = GARMENT_COLORS.find((gc) => gc.name === c)?.hex ?? '#222';
                  return (
                    <span
                      key={c}
                      title={c}
                      className="w-4 h-4 border border-white/25"
                      style={{ backgroundColor: hex }}
                    />
                  );
                })}
                {tpl.allowedColors.length > 8 && (
                  <span className="text-[10px] text-zinc-500 self-center">
                    +{tpl.allowedColors.length - 8}
                  </span>
                )}
              </div>
            </div>

            <div className="px-5 py-3 border-t border-white/10 bg-[#08080b] flex items-center justify-between gap-2">
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  try {
                    const { createdAt: _c, updatedAt: _u, ...rest } = tpl;
                    await saveMockupTemplate({ ...rest, active: !tpl.active }, false);
                    notify(`${tpl.name} ${!tpl.active ? 'enabled' : 'hidden'}.`);
                  } catch (err) {
                    setError(err instanceof Error ? err.message : 'Update failed.');
                  } finally {
                    setBusy(false);
                  }
                }}
                className={`px-2.5 py-1 text-[10px] uppercase tracking-wider font-semibold border ${
                  tpl.active
                    ? 'border-emerald-700/60 text-emerald-300 bg-emerald-950/30'
                    : 'border-white/15 text-zinc-500'
                }`}
              >
                {tpl.active ? 'Active' : 'Hidden'}
              </button>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    const { createdAt: _c, updatedAt: _u, ...rest } = tpl;
                    setEditing(rest);
                    setIsNew(false);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 border border-white/15 hover:border-[#c9a24d] text-xs text-white"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                {confirmDeleteId === tpl.id ? (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={async () => {
                      setBusy(true);
                      try {
                        await deleteMockupTemplate(tpl.id);
                        setConfirmDeleteId(null);
                        notify('Clothing cut removed.');
                      } catch (err) {
                        setError(err instanceof Error ? err.message : 'Delete failed.');
                      } finally {
                        setBusy(false);
                      }
                    }}
                    className="px-2.5 py-1.5 bg-red-700 hover:bg-red-600 text-[10px] font-bold text-white"
                  >
                    Confirm
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(tpl.id)}
                    className="p-1.5 border border-white/10 hover:border-red-700 text-zinc-500 hover:text-red-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#0d0d11] border border-white/15 max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="font-luxury text-2xl text-white">
                {isNew ? 'Add Clothing Cut' : `Edit ${editing.name}`}
              </h2>
              <button type="button" onClick={() => setEditing(null)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (editing.allowedColors.length === 0) {
                  setError('Enable at least one clothing color.');
                  return;
                }
                setBusy(true);
                try {
                  await saveMockupTemplate(editing, isNew);
                  setEditing(null);
                  notify('3D clothing cut saved.');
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
                  <label className={ADMIN_LABEL_CLASS}>Display Name</label>
                  <input
                    required
                    value={editing.name}
                    onChange={(e) => setEditing((t) => (t ? { ...t, name: e.target.value } : t))}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={ADMIN_LABEL_CLASS}>3D Garment Silhouette</label>
                  <select
                    value={editing.silhouette}
                    onChange={(e) =>
                      setEditing((t) => (t ? { ...t, silhouette: e.target.value as GarmentSilhouette } : t))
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
              </div>

              <div>
                <label className={ADMIN_LABEL_CLASS}>Base Price (NPR)</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={editing.priceNpr}
                  onChange={(e) => setEditing((t) => (t ? { ...t, priceNpr: Number(e.target.value) } : t))}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div>
                <label className={ADMIN_LABEL_CLASS}>Description</label>
                <textarea
                  rows={2}
                  value={editing.description}
                  onChange={(e) => setEditing((t) => (t ? { ...t, description: e.target.value } : t))}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div className="space-y-2">
                <span className={ADMIN_LABEL_CLASS}>
                  Available Garment Colors ({editing.allowedColors.length})
                </span>
                <div className="flex flex-wrap gap-2">
                  {GARMENT_COLORS.map((col) => {
                    const checked = editing.allowedColors.includes(col.name);
                    return (
                      <button
                        key={col.name}
                        type="button"
                        onClick={() => toggleColor(col.name)}
                        className={`inline-flex items-center gap-2 px-2.5 py-1.5 border text-xs transition-colors ${
                          checked
                            ? 'border-[#c9a24d] bg-[#c9a24d]/15 text-white'
                            : 'border-white/10 text-zinc-500 hover:text-zinc-300'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 border border-white/30"
                          style={{ backgroundColor: col.hex }}
                        />
                        <span>{col.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-zinc-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.active}
                  onChange={(e) => setEditing((t) => (t ? { ...t, active: e.target.checked } : t))}
                  className="accent-[#c9a24d]"
                />
                <span>Show this clothing cut in live Design Customizer</span>
              </label>

              <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
                <button type="button" onClick={() => setEditing(null)} className={ADMIN_SECONDARY_BTN}>
                  Cancel
                </button>
                <button type="submit" disabled={busy} className={ADMIN_PRIMARY_BTN}>
                  Save Cut
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
