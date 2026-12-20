import { useState } from 'react';
import { Edit3, Plus, Trash2, X } from 'lucide-react';
import { formatNpr } from '../../data/brandConfig';
import { useStore } from '../../context/StoreContext';
import { DiscountCoupon, DiscountType } from '../../types/store';
import {
  ADMIN_CARD_CLASS,
  ADMIN_INPUT_CLASS,
  ADMIN_LABEL_CLASS,
  ADMIN_PRIMARY_BTN,
  ADMIN_SECONDARY_BTN,
  AdminViewProps,
} from './adminTypes';

const EMPTY_COUPON: Omit<DiscountCoupon, 'id' | 'createdAt' | 'updatedAt'> = {
  code: '',
  description: '',
  type: 'percent',
  value: 10,
  minPurchaseNpr: 0,
  maxUses: 100,
  usedCount: 0,
  expiresAt: '',
  active: true,
};

export function AdminDiscountsView({ notify, setError }: AdminViewProps) {
  const { discounts, saveDiscount, deleteDiscount } = useStore();
  const [editing, setEditing] = useState<Omit<DiscountCoupon, 'id' | 'createdAt' | 'updatedAt'> | null>(null);
  const [isNew, setIsNew] = useState(true);
  const [busy, setBusy] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#c9a24d]">
            Promotions &amp; Coupons
          </p>
          <h1 className="font-luxury text-3xl sm:text-4xl text-white mt-1">
            Discounts &amp; Promo Codes
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Customers can enter active promo codes inside the Shopping Bag during checkout.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditing({ ...EMPTY_COUPON });
            setIsNew(true);
          }}
          className={ADMIN_PRIMARY_BTN}
        >
          <Plus className="w-4 h-4" />
          <span>Create Coupon</span>
        </button>
      </div>

      {discounts.length === 0 ? (
        <div className={`${ADMIN_CARD_CLASS} p-10 text-center text-sm text-zinc-500`}>
          No promo codes created yet. Create one like <span className="font-mono text-zinc-300">DRAKEN10</span> or <span className="font-mono text-zinc-300">RIDER500</span>.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {discounts.map((d) => {
            const expired = d.expiresAt && new Date(d.expiresAt).getTime() < Date.now();
            return (
              <div key={d.id} className={`${ADMIN_CARD_CLASS} p-5 flex flex-col justify-between gap-4`}>
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-lg font-bold tracking-wider text-[#c9a24d]">
                      {d.code}
                    </span>
                    <span
                      className={`px-2 py-0.5 text-[10px] uppercase font-semibold border ${
                        d.active && !expired
                          ? 'border-emerald-700/60 text-emerald-300 bg-emerald-950/30'
                          : 'border-white/15 text-zinc-500'
                      }`}
                    >
                      {expired ? 'Expired' : d.active ? 'Active' : 'Paused'}
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-white">
                    {d.type === 'percent' ? `${d.value}% off` : `${formatNpr(d.value)} off`}
                  </p>
                  {d.description && <p className="text-xs text-zinc-400">{d.description}</p>}
                  <div className="text-[11px] text-zinc-500 space-y-0.5 pt-1 tabular-nums">
                    <p>Min order: {d.minPurchaseNpr > 0 ? formatNpr(d.minPurchaseNpr) : 'None'}</p>
                    <p>
                      Uses: {d.usedCount} / {d.maxUses > 0 ? d.maxUses : 'Unlimited'}
                    </p>
                    {d.expiresAt && <p>Expires: {d.expiresAt}</p>}
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => {
                      const { id: _i, createdAt: _c, updatedAt: _u, ...rest } = d;
                      setEditing(rest);
                      setIsNew(false);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 border border-white/15 hover:border-white text-xs"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await deleteDiscount(d.id);
                        notify(`Coupon ${d.code} deleted.`);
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
            );
          })}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#0d0d11] border border-white/15 max-w-lg w-full p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="font-luxury text-2xl text-white">
                {isNew ? 'Create Promo Code' : `Edit ${editing.code}`}
              </h2>
              <button type="button" onClick={() => setEditing(null)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setBusy(true);
                try {
                  await saveDiscount(editing, isNew);
                  setEditing(null);
                  notify(`Promo code ${editing.code.toUpperCase()} saved.`);
                } catch (err) {
                  setError(err instanceof Error ? err.message : 'Save failed.');
                } finally {
                  setBusy(false);
                }
              }}
              className="space-y-4"
            >
              <div>
                <label className={ADMIN_LABEL_CLASS}>Promo Code</label>
                <input
                  required
                  disabled={!isNew}
                  value={editing.code}
                  onChange={(e) => setEditing((d) => (d ? { ...d, code: e.target.value.toUpperCase() } : d))}
                  placeholder="e.g. HELLBOUND15"
                  className={ADMIN_INPUT_CLASS + ' font-mono uppercase'}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={ADMIN_LABEL_CLASS}>Discount Type</label>
                  <select
                    value={editing.type}
                    onChange={(e) => setEditing((d) => (d ? { ...d, type: e.target.value as DiscountType } : d))}
                    className={ADMIN_INPUT_CLASS}
                  >
                    <option value="percent">Percentage (%)</option>
                    <option value="fixed">Fixed Amount (NPR)</option>
                  </select>
                </div>
                <div>
                  <label className={ADMIN_LABEL_CLASS}>
                    Value ({editing.type === 'percent' ? '%' : 'NPR'})
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={editing.type === 'percent' ? 100 : 1000000}
                    required
                    value={editing.value}
                    onChange={(e) => setEditing((d) => (d ? { ...d, value: Number(e.target.value) } : d))}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={ADMIN_LABEL_CLASS}>Min Purchase (NPR)</label>
                  <input
                    type="number"
                    min={0}
                    value={editing.minPurchaseNpr}
                    onChange={(e) => setEditing((d) => (d ? { ...d, minPurchaseNpr: Number(e.target.value) } : d))}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={ADMIN_LABEL_CLASS}>Max Uses (0 = unlimited)</label>
                  <input
                    type="number"
                    min={0}
                    value={editing.maxUses}
                    onChange={(e) => setEditing((d) => (d ? { ...d, maxUses: Number(e.target.value) } : d))}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
              </div>
              <div>
                <label className={ADMIN_LABEL_CLASS}>Expiry Date (optional)</label>
                <input
                  type="date"
                  value={editing.expiresAt}
                  onChange={(e) => setEditing((d) => (d ? { ...d, expiresAt: e.target.value } : d))}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
              <div>
                <label className={ADMIN_LABEL_CLASS}>Description</label>
                <input
                  value={editing.description}
                  onChange={(e) => setEditing((d) => (d ? { ...d, description: e.target.value } : d))}
                  placeholder="Launch drop exclusive discount"
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
              <label className="inline-flex items-center gap-2 text-xs text-zinc-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.active}
                  onChange={(e) => setEditing((d) => (d ? { ...d, active: e.target.checked } : d))}
                  className="accent-[#c9a24d]"
                />
                <span>Coupon is active</span>
              </label>

              <div className="flex justify-end gap-3 pt-3 border-t border-white/10">
                <button type="button" onClick={() => setEditing(null)} className={ADMIN_SECONDARY_BTN}>
                  Cancel
                </button>
                <button type="submit" disabled={busy} className={ADMIN_PRIMARY_BTN}>
                  Save Coupon
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
