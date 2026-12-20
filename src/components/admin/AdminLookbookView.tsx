import { useState } from 'react';
import { Edit3, Plus, Trash2, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { BrandId, LookbookItem } from '../../types/store';
import {
  ADMIN_CARD_CLASS,
  ADMIN_INPUT_CLASS,
  ADMIN_LABEL_CLASS,
  ADMIN_PRIMARY_BTN,
  ADMIN_SECONDARY_BTN,
  AdminViewProps,
} from './adminTypes';
import { ImageFieldControl } from './ImageFieldControl';

const EMPTY_LOOK: Omit<LookbookItem, 'createdAt' | 'updatedAt'> = {
  id: '',
  brand: 'hellbound',
  title: '',
  category: 'Campaign',
  caption: '',
  imageUrl: '',
  order: 0,
  featured: true,
};

export function AdminLookbookView({ notify, setError }: AdminViewProps) {
  const { lookbook, saveLookbookItem, deleteLookbookItem } = useStore();
  const [editing, setEditing] = useState<Omit<LookbookItem, 'createdAt' | 'updatedAt'> | null>(null);
  const [isNew, setIsNew] = useState(true);
  const [busy, setBusy] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#c9a24d]">
            Editorial Photography
          </p>
          <h1 className="font-luxury text-3xl sm:text-4xl text-white mt-1">
            Lookbook &amp; Gallery
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Upload campaign imagery, outfit collections, and promo visuals displayed on your live brand pages.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditing({ ...EMPTY_LOOK, order: lookbook.length });
            setIsNew(true);
          }}
          className={ADMIN_PRIMARY_BTN}
        >
          <Plus className="w-4 h-4" />
          <span>Add Lookbook Photo</span>
        </button>
      </div>

      {lookbook.length === 0 ? (
        <div className={`${ADMIN_CARD_CLASS} p-10 text-center text-sm text-zinc-500`}>
          No lookbook photos uploaded yet. Items you add will appear in the editorial gallery section on Hell Bound and Draken pages.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {lookbook.map((item) => (
            <div key={item.id} className={`${ADMIN_CARD_CLASS} overflow-hidden flex flex-col`}>
              <div className="aspect-[4/3] bg-black border-b border-white/10 overflow-hidden">
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-[#c9a24d]">
                    {item.brand} · {item.category}
                  </p>
                  <h3 className="text-sm font-semibold text-white mt-0.5">{item.title}</h3>
                  {item.caption && <p className="text-xs text-zinc-400 line-clamp-2 mt-1">{item.caption}</p>}
                </div>
                <div className="flex justify-end gap-2 pt-2 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => {
                      const { createdAt: _c, updatedAt: _u, ...rest } = item;
                      setEditing(rest);
                      setIsNew(false);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1 border border-white/15 hover:border-white text-xs"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await deleteLookbookItem(item.id);
                        notify('Lookbook item deleted.');
                      } catch (err) {
                        setError(err instanceof Error ? err.message : 'Delete failed.');
                      }
                    }}
                    className="p-1.5 border border-white/10 hover:border-red-700 text-zinc-500 hover:text-red-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#0d0d11] border border-white/15 max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="font-luxury text-2xl text-white">
                {isNew ? 'Add Lookbook Photo' : 'Edit Lookbook Photo'}
              </h2>
              <button type="button" onClick={() => setEditing(null)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!editing.imageUrl.trim()) {
                  setError('Upload or paste an image URL.');
                  return;
                }
                setBusy(true);
                try {
                  await saveLookbookItem(editing, isNew);
                  setEditing(null);
                  notify('Lookbook photo saved.');
                } catch (err) {
                  setError(err instanceof Error ? err.message : 'Save failed.');
                } finally {
                  setBusy(false);
                }
              }}
              className="space-y-4"
            >
              <ImageFieldControl
                label="Campaign / Lookbook Image"
                value={editing.imageUrl}
                onChange={(url) => setEditing((l) => (l ? { ...l, imageUrl: url } : l))}
                category="lookbook"
                brand={editing.brand}
              />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={ADMIN_LABEL_CLASS}>Brand</label>
                  <select
                    value={editing.brand}
                    onChange={(e) => setEditing((l) => (l ? { ...l, brand: e.target.value as BrandId } : l))}
                    className={ADMIN_INPUT_CLASS}
                  >
                    <option value="hellbound">Hell Bound</option>
                    <option value="draken">Draken Studio</option>
                    <option value="glasskin">Glasskin Nepal</option>
                  </select>
                </div>
                <div>
                  <label className={ADMIN_LABEL_CLASS}>Category</label>
                  <input
                    required
                    value={editing.category}
                    onChange={(e) => setEditing((l) => (l ? { ...l, category: e.target.value } : l))}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className={ADMIN_LABEL_CLASS}>Title</label>
                  <input
                    required
                    value={editing.title}
                    onChange={(e) => setEditing((l) => (l ? { ...l, title: e.target.value } : l))}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={ADMIN_LABEL_CLASS}>Order</label>
                  <input
                    type="number"
                    value={editing.order}
                    onChange={(e) => setEditing((l) => (l ? { ...l, order: Number(e.target.value) } : l))}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
              </div>
              <div>
                <label className={ADMIN_LABEL_CLASS}>Caption</label>
                <textarea
                  rows={2}
                  value={editing.caption}
                  onChange={(e) => setEditing((l) => (l ? { ...l, caption: e.target.value } : l))}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
              <div className="flex justify-end gap-3 pt-3 border-t border-white/10">
                <button type="button" onClick={() => setEditing(null)} className={ADMIN_SECONDARY_BTN}>
                  Cancel
                </button>
                <button type="submit" disabled={busy} className={ADMIN_PRIMARY_BTN}>
                  Save Photo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
