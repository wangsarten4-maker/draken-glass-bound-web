import { useMemo, useState } from 'react';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { ALL_COLOR_NAMES } from '../../data/mockupConfig';
import { useStore } from '../../context/StoreContext';
import { BrandId, InventoryRecord } from '../../types/store';
import {
  ADMIN_CARD_CLASS,
  ADMIN_INPUT_CLASS,
  ADMIN_LABEL_CLASS,
  ADMIN_PRIMARY_BTN,
  AdminViewProps,
} from './adminTypes';

const DEFAULT_SIZES = ['L', 'XL', 'XXL'];

export function AdminInventoryView({ notify, setError }: AdminViewProps) {
  const { inventory, designCollections, products, saveInventoryItem, deleteInventoryItem } = useStore();
  const [brandFilter, setBrandFilter] = useState<'all' | BrandId>('all');
  const [busyKey, setBusyKey] = useState<string | null>(null);

  const [form, setForm] = useState<Omit<InventoryRecord, 'id' | 'updatedAt'>>({
    productId: designCollections[0]?.id ?? '',
    productName: designCollections[0]?.name ?? '',
    brand: designCollections[0]?.primaryBrand ?? 'hellbound',
    color: 'Obsidian Black',
    size: 'L',
    stock: 10,
    lowStockThreshold: 3,
  });

  const itemChoices = useMemo(() => {
    const list: { id: string; name: string; brand: BrandId; label: string }[] = [];
    designCollections.forEach((d) => {
      list.push({
        id: d.id,
        name: d.name,
        brand: d.primaryBrand,
        label: `[Design] ${d.name} (${d.primaryBrand})`,
      });
    });
    products.forEach((p) => {
      list.push({
        id: p.id,
        name: p.name,
        brand: p.brand,
        label: `[Product] ${p.name} (${p.brand})`,
      });
    });
    return list;
  }, [designCollections, products]);

  const filtered = useMemo(
    () => (brandFilter === 'all' ? inventory : inventory.filter((i) => i.brand === brandFilter)),
    [inventory, brandFilter]
  );

  const handleAdjust = async (rec: InventoryRecord, delta: number) => {
    setBusyKey(rec.id);
    try {
      await saveInventoryItem({
        productId: rec.productId,
        productName: rec.productName,
        brand: rec.brand,
        color: rec.color,
        size: rec.size,
        stock: Math.max(0, rec.stock + delta),
        lowStockThreshold: rec.lowStockThreshold,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Stock adjustment failed.');
    } finally {
      setBusyKey(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#c9a24d]">
          Variant Stock Tracking
        </p>
        <h1 className="font-luxury text-3xl sm:text-4xl text-white mt-1">
          Inventory Management
        </h1>
        <p className="text-xs text-zinc-400 mt-1">
          Track exact quantities by product/design, color, and size (L, XL, XXL). Stock automatically decreases when an order is marked Confirmed.
        </p>
      </div>

      {/* Add / Update Variant Form */}
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          if (!form.productId || !form.productName) {
            setError('Select a product or design.');
            return;
          }
          setBusyKey('new');
          try {
            await saveInventoryItem(form);
            notify(`Stock saved for ${form.productName} (${form.color} / ${form.size}: ${form.stock}).`);
          } catch (err) {
            setError(err instanceof Error ? err.message : 'Could not save stock.');
          } finally {
            setBusyKey(null);
          }
        }}
        className={`${ADMIN_CARD_CLASS} p-5 space-y-4`}
      >
        <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#c9a24d]">
          Add or Update Stock Entry
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-4">
            <label className={ADMIN_LABEL_CLASS}>Product / Design</label>
            <select
              value={form.productId}
              onChange={(e) => {
                const found = itemChoices.find((c) => c.id === e.target.value);
                if (found) {
                  setForm((f) => ({
                    ...f,
                    productId: found.id,
                    productName: found.name,
                    brand: found.brand,
                  }));
                }
              }}
              className={ADMIN_INPUT_CLASS}
            >
              {itemChoices.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label className={ADMIN_LABEL_CLASS}>Color</label>
            <input
              list="inv-colors"
              required
              value={form.color}
              onChange={(e) => setForm((f) => ({ ...f, color: e.target.value }))}
              className={ADMIN_INPUT_CLASS}
            />
            <datalist id="inv-colors">
              {ALL_COLOR_NAMES.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>

          <div className="md:col-span-2">
            <label className={ADMIN_LABEL_CLASS}>Size</label>
            <input
              list="inv-sizes"
              required
              value={form.size}
              onChange={(e) => setForm((f) => ({ ...f, size: e.target.value }))}
              className={ADMIN_INPUT_CLASS}
            />
            <datalist id="inv-sizes">
              {DEFAULT_SIZES.map((s) => (
                <option key={s} value={s} />
              ))}
              <option value="Standard" />
            </datalist>
          </div>

          <div className="md:col-span-1">
            <label className={ADMIN_LABEL_CLASS}>Qty</label>
            <input
              type="number"
              min={0}
              required
              value={form.stock}
              onChange={(e) => setForm((f) => ({ ...f, stock: Number(e.target.value) }))}
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div className="md:col-span-1">
            <label className={ADMIN_LABEL_CLASS}>Alert</label>
            <input
              type="number"
              min={0}
              value={form.lowStockThreshold}
              onChange={(e) => setForm((f) => ({ ...f, lowStockThreshold: Number(e.target.value) }))}
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div className="md:col-span-2">
            <button type="submit" disabled={busyKey === 'new'} className={ADMIN_PRIMARY_BTN + ' w-full'}>
              Save Stock
            </button>
          </div>
        </div>
      </form>

      {/* Filter Bar */}
      <div className="flex flex-wrap gap-2">
        {(['all', 'hellbound', 'draken', 'glasskin'] as const).map((b) => (
          <button
            key={b}
            type="button"
            onClick={() => setBrandFilter(b)}
            className={`px-3.5 py-1.5 text-xs uppercase tracking-wider border ${
              brandFilter === b
                ? 'border-[#c9a24d] bg-[#c9a24d]/15 text-[#f4d68c]'
                : 'border-white/10 text-zinc-400 hover:text-white'
            }`}
          >
            {b}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className={ADMIN_CARD_CLASS}>
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-zinc-500">
            No variant stock entries yet. Use the form above to track exact counts per color and size.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/10 text-[10px] uppercase tracking-[0.18em] text-zinc-500">
                <tr>
                  <th className="px-5 py-3">Item</th>
                  <th className="px-5 py-3">Brand</th>
                  <th className="px-5 py-3">Color / Size</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Stock Level</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.map((rec) => {
                  const isOut = rec.stock <= 0;
                  const isLow = !isOut && rec.stock <= rec.lowStockThreshold;
                  return (
                    <tr key={rec.id} className="hover:bg-white/[0.02]">
                      <td className="px-5 py-3.5 font-medium text-white">{rec.productName}</td>
                      <td className="px-5 py-3.5 uppercase text-zinc-400">{rec.brand}</td>
                      <td className="px-5 py-3.5 text-zinc-200">
                        {rec.color} / <span className="font-semibold text-white">{rec.size}</span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`px-2 py-0.5 text-[10px] uppercase tracking-wider font-semibold border ${
                            isOut
                              ? 'border-red-700/60 text-red-300 bg-red-950/30'
                              : isLow
                                ? 'border-amber-700/60 text-amber-300 bg-amber-950/30'
                                : 'border-emerald-700/60 text-emerald-300 bg-emerald-950/30'
                          }`}
                        >
                          {isOut ? 'Out of Stock' : isLow ? 'Low Stock' : 'In Stock'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            disabled={busyKey === rec.id || rec.stock <= 0}
                            onClick={() => void handleAdjust(rec, -1)}
                            className="p-1 border border-white/15 hover:border-white disabled:opacity-30"
                            aria-label="Decrease stock"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-8 text-center font-bold tabular-nums text-white">
                            {rec.stock}
                          </span>
                          <button
                            type="button"
                            disabled={busyKey === rec.id}
                            onClick={() => void handleAdjust(rec, 1)}
                            className="p-1 border border-white/15 hover:border-white disabled:opacity-30"
                            aria-label="Increase stock"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await deleteInventoryItem(rec.id);
                              notify('Stock entry removed.');
                            } catch (err) {
                              setError(err instanceof Error ? err.message : 'Delete failed.');
                            }
                          }}
                          className="text-zinc-500 hover:text-red-400"
                          aria-label={`Delete ${rec.productName} ${rec.color} ${rec.size}`}
                        >
                          <Trash2 className="w-3.5 h-3.5 inline" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
