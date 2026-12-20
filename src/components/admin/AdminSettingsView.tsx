import { useEffect, useState } from 'react';
import { CloudUpload, KeyRound, Plus, Ruler, Save, ShieldCheck, Trash2, Truck } from 'lucide-react';
import { APPAREL_SIZE_CHARTS, ApparelGuideId } from '../../data/sizeGuideData';
import { useStore } from '../../context/StoreContext';
import { ADMIN_EMAIL } from '../../firebase';
import { DeliveryConfig, SizeMeasurementRowData } from '../../types/store';
import {
  ADMIN_CARD_CLASS,
  ADMIN_INPUT_CLASS,
  ADMIN_LABEL_CLASS,
  ADMIN_PRIMARY_BTN,
  ADMIN_SECONDARY_BTN,
  AdminViewProps,
} from './adminTypes';

export function AdminSettingsView({ notify, setError }: AdminViewProps) {
  const {
    user,
    admins,
    catalogSeeded,
    seedStarterCatalogToCloud,
    sendPasswordReset,
    addAdminUser,
    removeAdminUser,
    effectiveSiteConfig,
    publishDraftConfig,
  } = useStore();

  const [tab, setTab] = useState<'access' | 'delivery' | 'sizes'>('access');
  const [newUid, setNewUid] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [busy, setBusy] = useState(false);

  // Delivery & Payments form
  const [deliveryForm, setDeliveryForm] = useState<DeliveryConfig>(() => ({
    ...effectiveSiteConfig.delivery,
  }));
  const [paymentsText, setPaymentsText] = useState(() =>
    effectiveSiteConfig.delivery.onlinePayments.join(', ')
  );

  // Size chart overrides form
  const [activeChartId, setActiveChartId] = useState<ApparelGuideId>('hoodie');
  const [sizeRows, setSizeRows] = useState<SizeMeasurementRowData[]>([]);

  useEffect(() => {
    setDeliveryForm({ ...effectiveSiteConfig.delivery });
    setPaymentsText(effectiveSiteConfig.delivery.onlinePayments.join(', '));
  }, [effectiveSiteConfig.delivery]);

  useEffect(() => {
    const base =
      APPAREL_SIZE_CHARTS.find((c) => c.id === activeChartId) ?? APPAREL_SIZE_CHARTS[0];
    const override = effectiveSiteConfig.sizeCharts?.[activeChartId];
    const merged = base.rows.map((r) => {
      const match = override?.find((o) => o.size.toUpperCase() === r.size);
      return match
        ? { ...match }
        : {
            size: r.size,
            chestCm: r.chestCm,
            lengthCm: r.lengthCm,
            shoulderCm: r.shoulderCm,
            sleeveCm: r.sleeveCm,
            hemCm: r.hemCm,
          };
    });
    setSizeRows(merged);
  }, [activeChartId, effectiveSiteConfig.sizeCharts]);

  const handleSaveDelivery = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const onlinePayments = paymentsText
        .split(',')
        .map((p) => p.trim())
        .filter(Boolean);
      const nextConfig = {
        ...effectiveSiteConfig,
        delivery: {
          ...deliveryForm,
          onlinePayments: onlinePayments.length > 0 ? onlinePayments : ['eSewa', 'Khalti'],
        },
      };
      await publishDraftConfig(nextConfig);
      notify('Delivery & payment settings published live.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save delivery settings.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveSizeChart = async () => {
    setBusy(true);
    setError(null);
    try {
      const nextConfig = {
        ...effectiveSiteConfig,
        sizeCharts: {
          ...(effectiveSiteConfig.sizeCharts ?? {}),
          [activeChartId]: sizeRows,
        },
      };
      await publishDraftConfig(nextConfig);
      notify(`Size measurements saved for ${activeChartId}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save size measurements.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#c9a24d]">
            Security &amp; Store Configuration
          </p>
          <h1 className="font-luxury text-3xl sm:text-4xl text-white mt-1">
            Admin Settings
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab('access')}
            className={`px-4 py-2 text-xs uppercase tracking-wider border inline-flex items-center gap-2 ${
              tab === 'access'
                ? 'bg-white text-black border-white font-bold'
                : 'border-white/15 text-zinc-400 hover:text-white'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Admin Access</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('delivery')}
            className={`px-4 py-2 text-xs uppercase tracking-wider border inline-flex items-center gap-2 ${
              tab === 'delivery'
                ? 'bg-white text-black border-white font-bold'
                : 'border-white/15 text-zinc-400 hover:text-white'
            }`}
          >
            <Truck className="w-3.5 h-3.5" />
            <span>Delivery &amp; Payments</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('sizes')}
            className={`px-4 py-2 text-xs uppercase tracking-wider border inline-flex items-center gap-2 ${
              tab === 'sizes'
                ? 'bg-white text-black border-white font-bold'
                : 'border-white/15 text-zinc-400 hover:text-white'
            }`}
          >
            <Ruler className="w-3.5 h-3.5" />
            <span>Size Measurements</span>
          </button>
        </div>
      </div>

      {tab === 'access' && (
        <>
          <div className={`${ADMIN_CARD_CLASS} p-6 space-y-4`}>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs text-[#c9a24d] uppercase tracking-wider">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Authenticated Administrator</span>
                </div>
                <p className="text-base font-semibold text-white">{user?.email}</p>
                <p className="text-xs text-zinc-500 font-mono">UID: {user?.uid}</p>
              </div>

              <button
                type="button"
                disabled={busy || !user?.email}
                onClick={async () => {
                  if (!user?.email) return;
                  setBusy(true);
                  try {
                    await sendPasswordReset(user.email);
                    notify(`Password reset email sent to ${user.email}.`);
                  } catch (err) {
                    setError(err instanceof Error ? err.message : 'Could not send reset email.');
                  } finally {
                    setBusy(false);
                  }
                }}
                className={ADMIN_SECONDARY_BTN}
              >
                <KeyRound className="w-4 h-4" />
                <span>Send Password Reset Email</span>
              </button>
            </div>

            <p className="text-xs text-zinc-400 border-t border-white/10 pt-4 leading-relaxed">
              To enable or manage Email/Password accounts directly, visit your Firebase Console → Authentication → Sign-in method → Email/Password. Additional admin emails permitted to upload server media can be set in the <span className="font-mono text-zinc-200">ADMIN_EMAILS</span> environment secret.
            </p>
          </div>

          {!catalogSeeded && (
            <div className={`${ADMIN_CARD_CLASS} p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-[#c9a24d]/40`}>
              <div>
                <h2 className="text-sm font-semibold text-white">Sync Starter Catalog &amp; Designs to Cloud</h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  One-click initialization of all starter products, services, portfolio items, and the 7 design collections into Firestore.
                </p>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  try {
                    await seedStarterCatalogToCloud();
                    notify('Starter catalog and collections synced to cloud database.');
                  } catch (err) {
                    setError(err instanceof Error ? err.message : 'Sync failed.');
                  } finally {
                    setBusy(false);
                  }
                }}
                className={ADMIN_PRIMARY_BTN}
              >
                <CloudUpload className="w-4 h-4" />
                <span>Sync Starters</span>
              </button>
            </div>
          )}

          <div className={`${ADMIN_CARD_CLASS} p-6 space-y-5`}>
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#c9a24d]">
                Authorized Admin Roles
              </h2>
              <p className="text-xs text-zinc-400 mt-1">
                Primary owner email: <span className="text-white font-mono">{ADMIN_EMAIL}</span> (always authorized when verified).
              </p>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setBusy(true);
                try {
                  await addAdminUser(newUid, newEmail);
                  setNewUid('');
                  setNewEmail('');
                  notify('Admin user added to Firestore RBAC list.');
                } catch (err) {
                  setError(err instanceof Error ? err.message : 'Could not add admin.');
                } finally {
                  setBusy(false);
                }
              }}
              className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
            >
              <div className="md:col-span-5">
                <label className={ADMIN_LABEL_CLASS}>Firebase Auth UID</label>
                <input
                  required
                  value={newUid}
                  onChange={(e) => setNewUid(e.target.value)}
                  placeholder="Paste user UID from Firebase Auth"
                  className={ADMIN_INPUT_CLASS + ' font-mono text-xs'}
                />
              </div>
              <div className="md:col-span-5">
                <label className={ADMIN_LABEL_CLASS}>Verified Email</label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="manager@example.com"
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
              <div className="md:col-span-2">
                <button type="submit" disabled={busy} className={ADMIN_PRIMARY_BTN + ' w-full'}>
                  <Plus className="w-4 h-4" />
                  <span>Add</span>
                </button>
              </div>
            </form>

            <div className="divide-y divide-white/5 border border-white/10">
              {admins.length === 0 ? (
                <div className="p-4 text-xs text-zinc-500">
                  No secondary admin accounts added yet.
                </div>
              ) : (
                admins.map((a) => (
                  <div key={a.uid} className="px-4 py-3 flex items-center justify-between gap-4 text-xs">
                    <div className="min-w-0">
                      <p className="text-white font-medium truncate">{a.email}</p>
                      <p className="text-zinc-500 font-mono truncate">{a.uid}</p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await removeAdminUser(a.uid);
                          notify(`Removed ${a.email} from admin list.`);
                        } catch (err) {
                          setError(err instanceof Error ? err.message : 'Remove failed.');
                        }
                      }}
                      className="text-zinc-500 hover:text-red-400"
                      aria-label={`Remove ${a.email}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}

      {tab === 'delivery' && (
        <form onSubmit={handleSaveDelivery} className={`${ADMIN_CARD_CLASS} p-6 space-y-5`}>
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#c9a24d]">
              Storefront Delivery &amp; Payment Configuration
            </h2>
            <p className="text-xs text-zinc-400 mt-1">
              Changes appear immediately inside the Delivery Information box on every product details page.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className={ADMIN_LABEL_CLASS}>Inside Valley Charge (NPR)</label>
              <input
                type="number"
                min={0}
                value={deliveryForm.valleyChargeNpr}
                onChange={(e) =>
                  setDeliveryForm((d) => ({ ...d, valleyChargeNpr: Math.max(0, Number(e.target.value) || 0) }))
                }
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLASS}>Outside Valley Charge (NPR)</label>
              <input
                type="number"
                min={0}
                value={deliveryForm.outsideChargeNpr}
                onChange={(e) =>
                  setDeliveryForm((d) => ({ ...d, outsideChargeNpr: Math.max(0, Number(e.target.value) || 0) }))
                }
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLASS}>Free Shipping Above (NPR)</label>
              <input
                type="number"
                min={0}
                value={deliveryForm.freeAboveNpr}
                onChange={(e) =>
                  setDeliveryForm((d) => ({ ...d, freeAboveNpr: Math.max(0, Number(e.target.value) || 0) }))
                }
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={ADMIN_LABEL_CLASS}>Valley Delivery Estimate</label>
              <input
                value={deliveryForm.valleyEstimate}
                onChange={(e) => setDeliveryForm((d) => ({ ...d, valleyEstimate: e.target.value }))}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <div>
              <label className={ADMIN_LABEL_CLASS}>Outside Valley Estimate</label>
              <input
                value={deliveryForm.outsideEstimate}
                onChange={(e) => setDeliveryForm((d) => ({ ...d, outsideEstimate: e.target.value }))}
                className={ADMIN_INPUT_CLASS}
              />
            </div>
          </div>

          <div>
            <label className={ADMIN_LABEL_CLASS}>Delivery Locations</label>
            <input
              value={deliveryForm.locations}
              onChange={(e) => setDeliveryForm((d) => ({ ...d, locations: e.target.value }))}
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div>
              <label className={ADMIN_LABEL_CLASS}>Online Payment Methods (comma-separated)</label>
              <input
                value={paymentsText}
                onChange={(e) => setPaymentsText(e.target.value)}
                placeholder="eSewa, Khalti, Bank Transfer"
                className={ADMIN_INPUT_CLASS}
              />
            </div>
            <label className="inline-flex items-center gap-2 text-xs text-zinc-200 cursor-pointer pt-5">
              <input
                type="checkbox"
                checked={deliveryForm.codAvailable}
                onChange={(e) => setDeliveryForm((d) => ({ ...d, codAvailable: e.target.checked }))}
                className="accent-[#c9a24d]"
              />
              <span>Cash on Delivery (COD) Available</span>
            </label>
          </div>

          <div>
            <label className={ADMIN_LABEL_CLASS}>Returns &amp; Exchange Policy</label>
            <textarea
              rows={3}
              value={deliveryForm.returnsPolicy}
              onChange={(e) => setDeliveryForm((d) => ({ ...d, returnsPolicy: e.target.value }))}
              className={ADMIN_INPUT_CLASS}
            />
          </div>

          <div className="flex justify-end pt-3 border-t border-white/10">
            <button type="submit" disabled={busy} className={ADMIN_PRIMARY_BTN}>
              <Save className="w-4 h-4" />
              <span>{busy ? 'Saving...' : 'Save & Publish Delivery Info'}</span>
            </button>
          </div>
        </form>
      )}

      {tab === 'sizes' && (
        <div className={`${ADMIN_CARD_CLASS} p-6 space-y-5`}>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#c9a24d]">
                Editable Size Guide Measurements (cm)
              </h2>
              <p className="text-xs text-zinc-400 mt-1">
                Customize Chest, Length, Shoulder, Sleeve, and Hem flat garment measurements. Inches are calculated automatically for shoppers.
              </p>
            </div>
            <select
              value={activeChartId}
              onChange={(e) => setActiveChartId(e.target.value as ApparelGuideId)}
              className="px-3 py-2 bg-[#08080b] border border-white/15 text-xs text-white"
            >
              {APPAREL_SIZE_CHARTS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-x-auto border border-white/10">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-white/10 bg-white/[0.03] uppercase tracking-wider text-zinc-400">
                  <th className="py-3 px-3">Size</th>
                  <th className="py-3 px-3">Chest (cm)</th>
                  <th className="py-3 px-3">Length (cm)</th>
                  <th className="py-3 px-3">Shoulder (cm)</th>
                  <th className="py-3 px-3">Sleeve (cm)</th>
                  <th className="py-3 px-3">Hem (cm)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {sizeRows.map((row, idx) => (
                  <tr key={row.size}>
                    <td className="py-2 px-3 font-semibold text-white">{row.size}</td>
                    {(['chestCm', 'lengthCm', 'shoulderCm', 'sleeveCm', 'hemCm'] as const).map((field) => (
                      <td key={field} className="py-2 px-2">
                        <input
                          type="number"
                          step="0.5"
                          min={0}
                          value={row[field]}
                          onChange={(e) => {
                            const val = Math.max(0, Number(e.target.value) || 0);
                            setSizeRows((prev) =>
                              prev.map((r, i) => (i === idx ? { ...r, [field]: val } : r))
                            );
                          }}
                          className="w-20 px-2 py-1.5 bg-[#08080b] border border-white/15 text-xs text-white tabular-nums"
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end pt-2">
            <button type="button" disabled={busy} onClick={() => void handleSaveSizeChart()} className={ADMIN_PRIMARY_BTN}>
              <Save className="w-4 h-4" />
              <span>{busy ? 'Saving...' : 'Save Size Chart Live'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
