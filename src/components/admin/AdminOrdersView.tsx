import { useMemo, useState } from 'react';
import { CheckCircle2, Star, Trash2 } from 'lucide-react';
import { formatNpr } from '../../data/brandConfig';
import { useStore } from '../../context/StoreContext';
import { BookingStatus, OrderStatus, PaymentStatus } from '../../types/store';
import { ADMIN_CARD_CLASS, AdminViewProps } from './adminTypes';

export function AdminOrdersView({ notify, setError }: AdminViewProps) {
  const {
    orders,
    bookings,
    reviews,
    updateOrder,
    deleteOrder,
    updateBookingStatus,
    updateReview,
    deleteReview,
  } = useStore();
  const [tab, setTab] = useState<'orders' | 'bookings' | 'reviews'>('orders');
  const [statusFilter, setStatusFilter] = useState<'all' | OrderStatus>('all');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const visibleOrders = useMemo(
    () => (statusFilter === 'all' ? orders : orders.filter((o) => o.status === statusFilter)),
    [orders, statusFilter]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#c9a24d]">
            Fulfillment &amp; Enquiries
          </p>
          <h1 className="font-luxury text-3xl sm:text-4xl text-white mt-1">
            Orders &amp; Bookings
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Confirming an order automatically decrements matching variant stock inside Inventory.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab('orders')}
            className={`px-4 py-2 text-xs uppercase tracking-wider border ${
              tab === 'orders'
                ? 'bg-white text-black border-white font-bold'
                : 'border-white/15 text-zinc-400 hover:text-white'
            }`}
          >
            Orders ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('bookings')}
            className={`px-4 py-2 text-xs uppercase tracking-wider border ${
              tab === 'bookings'
                ? 'bg-white text-black border-white font-bold'
                : 'border-white/15 text-zinc-400 hover:text-white'
            }`}
          >
            Makeup Bookings ({bookings.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('reviews')}
            className={`px-4 py-2 text-xs uppercase tracking-wider border ${
              tab === 'reviews'
                ? 'bg-white text-black border-white font-bold'
                : 'border-white/15 text-zinc-400 hover:text-white'
            }`}
          >
            Reviews ({reviews.length})
          </button>
        </div>
      </div>

      {tab === 'orders' && (
        <>
          <div className="flex flex-wrap gap-2">
            {(['all', 'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'] as const).map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 text-[11px] uppercase tracking-wider border ${
                    statusFilter === st
                      ? 'border-[#c9a24d] bg-[#c9a24d]/15 text-[#f4d68c]'
                      : 'border-white/10 text-zinc-400 hover:text-white'
                  }`}
                >
                  {st}
                </button>
              )
            )}
          </div>

          {visibleOrders.length === 0 ? (
            <div className={`${ADMIN_CARD_CLASS} p-10 text-center text-sm text-zinc-500`}>
              No orders in this status yet.
            </div>
          ) : (
            <div className="space-y-4">
              {visibleOrders.map((ord) => (
                <div key={ord.id} className={`${ADMIN_CARD_CLASS} p-5 space-y-4`}>
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 border-b border-white/10 pb-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2.5 text-xs">
                        <span className="font-mono font-bold text-[#c9a24d]">{ord.orderNumber}</span>
                        <span className="text-zinc-500">·</span>
                        <span className="uppercase text-zinc-400">{ord.paymentMethod}</span>
                        {ord.stockDeducted && (
                          <span className="px-2 py-0.5 text-[10px] uppercase tracking-wider border border-emerald-700/60 text-emerald-300 bg-emerald-950/30">
                            Stock Deducted
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-semibold text-white">
                        {ord.customerName} — {ord.phone}
                      </h3>
                      <p className="text-xs text-zinc-400">
                        {ord.address}
                        {ord.email ? ` · ${ord.email}` : ''}
                      </p>
                      {ord.notes && <p className="text-xs text-zinc-500 italic">Note: {ord.notes}</p>}
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider text-zinc-500 mb-1">
                          Payment
                        </label>
                        <select
                          disabled={busyId === ord.id}
                          value={ord.paymentStatus}
                          onChange={async (e) => {
                            setBusyId(ord.id);
                            try {
                              await updateOrder(ord.id, { paymentStatus: e.target.value as PaymentStatus });
                              notify(`Payment marked ${e.target.value}.`);
                            } catch (err) {
                              setError(err instanceof Error ? err.message : 'Update failed.');
                            } finally {
                              setBusyId(null);
                            }
                          }}
                          className="px-2.5 py-1.5 bg-[#08080b] border border-white/15 text-xs text-white"
                        >
                          <option value="unpaid">Unpaid</option>
                          <option value="paid">Paid</option>
                          <option value="refunded">Refunded</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[10px] uppercase tracking-wider text-zinc-500 mb-1">
                          Order Status
                        </label>
                        <select
                          disabled={busyId === ord.id}
                          value={ord.status}
                          onChange={async (e) => {
                            const nextStatus = e.target.value as OrderStatus;
                            setBusyId(ord.id);
                            try {
                              await updateOrder(ord.id, { status: nextStatus });
                              notify(
                                nextStatus === 'confirmed' && !ord.stockDeducted
                                  ? `Order ${ord.orderNumber} confirmed & inventory updated.`
                                  : `Order ${ord.orderNumber} set to ${nextStatus}.`
                              );
                            } catch (err) {
                              setError(err instanceof Error ? err.message : 'Status update failed.');
                            } finally {
                              setBusyId(null);
                            }
                          }}
                          className="px-2.5 py-1.5 bg-[#08080b] border border-white/15 text-xs text-white"
                        >
                          <option value="pending">Pending</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="processing">Processing</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </div>

                      {confirmDeleteId === ord.id ? (
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await deleteOrder(ord.id);
                              setConfirmDeleteId(null);
                              notify('Order deleted.');
                            } catch (err) {
                              setError(err instanceof Error ? err.message : 'Delete failed.');
                            }
                          }}
                          className="mt-4 px-2.5 py-1.5 bg-red-700 text-[10px] font-bold text-white"
                        >
                          Confirm
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(ord.id)}
                          aria-label={`Delete order ${ord.orderNumber}`}
                          className="mt-4 p-1.5 border border-white/10 hover:border-red-700 text-zinc-500 hover:text-red-400"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Items list */}
                  <div className="space-y-1.5 text-xs">
                    {ord.items.map((it, idx) => (
                      <div key={idx} className="flex items-center justify-between gap-2 text-zinc-300">
                        <span>
                          <span className="text-zinc-500 uppercase mr-1.5">[{it.brand}]</span>
                          {it.name} · {it.size} / {it.color} × {it.quantity}
                        </span>
                        <span className="tabular-nums text-white font-medium">
                          {formatNpr(it.unitPriceNpr * it.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/10 text-xs">
                    <span className="text-zinc-500">
                      Subtotal {formatNpr(ord.subtotalNpr)}
                      {ord.discountNpr > 0 ? ` · Discount -${formatNpr(ord.discountNpr)} (${ord.couponCode})` : ''}
                    </span>
                    <span className="text-base font-bold text-[#c9a24d] tabular-nums">
                      Total: {formatNpr(ord.totalNpr)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {tab === 'bookings' && (
        <div className="space-y-3">
          {bookings.length === 0 ? (
            <div className={`${ADMIN_CARD_CLASS} p-10 text-center text-sm text-zinc-500`}>
              No Glasskin makeup booking enquiries yet.
            </div>
          ) : (
            bookings.map((bk) => (
              <div
                key={bk.id}
                className={`${ADMIN_CARD_CLASS} p-5 flex flex-col md:flex-row md:items-center justify-between gap-4`}
              >
                <div className="space-y-1">
                  <p className="text-[11px] uppercase tracking-wider text-[#c9a24d]">
                    {bk.serviceName} · Event: {bk.eventDate}
                  </p>
                  <p className="text-base font-semibold text-white">
                    {bk.customerName} ({bk.phone})
                  </p>
                  {bk.notes && <p className="text-xs text-zinc-400">{bk.notes}</p>}
                </div>
                <select
                  value={bk.status}
                  onChange={async (e) => {
                    try {
                      await updateBookingStatus(bk.id, e.target.value as BookingStatus);
                      notify('Booking status updated.');
                    } catch (err) {
                      setError(err instanceof Error ? err.message : 'Update failed.');
                    }
                  }}
                  className="px-3 py-2 bg-[#08080b] border border-white/15 text-xs text-white"
                >
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'reviews' && (
        <div className="space-y-3">
          {reviews.length === 0 ? (
            <div className={`${ADMIN_CARD_CLASS} p-10 text-center text-sm text-zinc-500`}>
              No customer reviews submitted yet.
            </div>
          ) : (
            reviews.map((rev) => (
              <div
                key={rev.id}
                className={`${ADMIN_CARD_CLASS} p-5 flex flex-col md:flex-row md:items-start justify-between gap-4`}
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="uppercase text-[10px] tracking-wider px-1.5 py-0.5 bg-white/10 text-zinc-200">
                      {rev.brand}
                    </span>
                    <span className="text-zinc-400 font-mono">{rev.productId}</span>
                    <span className="inline-flex items-center gap-0.5 text-[#c9a24d]">
                      <Star className="w-3.5 h-3.5 fill-current" />
                      <span>{rev.rating}/5</span>
                    </span>
                    {rev.verifiedPurchase && (
                      <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-emerald-400">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Verified Purchase</span>
                      </span>
                    )}
                  </div>
                  <p className="text-sm font-semibold text-white">
                    {rev.title} — <span className="font-normal text-zinc-400">{rev.authorName}</span>
                  </p>
                  <p className="text-xs text-zinc-300 leading-relaxed max-w-3xl">{rev.comment}</p>
                  {rev.photoUrls && rev.photoUrls.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {rev.photoUrls.map((url) => (
                        <img
                          key={url}
                          src={url}
                          alt=""
                          className="w-12 h-12 object-cover border border-white/15 bg-black"
                        />
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={busyId === rev.id}
                    onClick={async () => {
                      setBusyId(rev.id);
                      try {
                        await updateReview(rev.id, { verifiedPurchase: !rev.verifiedPurchase });
                        notify(
                          !rev.verifiedPurchase
                            ? 'Marked as Verified Purchase.'
                            : 'Removed Verified Purchase label.'
                        );
                      } catch (err) {
                        setError(err instanceof Error ? err.message : 'Update failed.');
                      } finally {
                        setBusyId(null);
                      }
                    }}
                    className={`px-3 py-1.5 text-[11px] uppercase tracking-wider border ${
                      rev.verifiedPurchase
                        ? 'border-emerald-700/60 bg-emerald-950/30 text-emerald-300'
                        : 'border-white/15 text-zinc-300 hover:border-white/40'
                    }`}
                  >
                    {rev.verifiedPurchase ? 'Verified ✓' : 'Verify Purchase'}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await deleteReview(rev.id);
                        notify('Review deleted.');
                      } catch (err) {
                        setError(err instanceof Error ? err.message : 'Delete failed.');
                      }
                    }}
                    aria-label={`Delete review by ${rev.authorName}`}
                    className="p-2 border border-white/10 hover:border-red-700 text-zinc-500 hover:text-red-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
