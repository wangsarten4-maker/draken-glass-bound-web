import { useMemo, useState } from 'react';
import { formatNpr } from '../../data/brandConfig';
import { useStore } from '../../context/StoreContext';
import { ADMIN_CARD_CLASS } from './adminTypes';

interface CustomerSummary {
  key: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  ordersCount: number;
  bookingsCount: number;
  totalSpentNpr: number;
  lastTimestamp: number;
}

export function AdminCustomersView() {
  const { orders, bookings } = useStore();
  const [query, setQuery] = useState('');

  const customers = useMemo<CustomerSummary[]>(() => {
    const map = new Map<string, CustomerSummary>();

    orders.forEach((o) => {
      const key = (o.phone || o.email || o.customerName).toLowerCase();
      const ts = (o.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
      const cur = map.get(key) ?? {
        key,
        name: o.customerName,
        phone: o.phone,
        email: o.email,
        address: o.address,
        ordersCount: 0,
        bookingsCount: 0,
        totalSpentNpr: 0,
        lastTimestamp: 0,
      };
      cur.ordersCount += 1;
      if (o.status !== 'cancelled') cur.totalSpentNpr += o.totalNpr;
      if (!cur.email && o.email) cur.email = o.email;
      if (!cur.address && o.address) cur.address = o.address;
      if (ts > cur.lastTimestamp) cur.lastTimestamp = ts;
      map.set(key, cur);
    });

    bookings.forEach((b) => {
      const key = (b.phone || b.customerName).toLowerCase();
      const ts = (b.createdAt as { seconds?: number } | undefined)?.seconds ?? 0;
      const cur = map.get(key) ?? {
        key,
        name: b.customerName,
        phone: b.phone,
        email: '',
        address: '',
        ordersCount: 0,
        bookingsCount: 0,
        totalSpentNpr: 0,
        lastTimestamp: 0,
      };
      cur.bookingsCount += 1;
      if (ts > cur.lastTimestamp) cur.lastTimestamp = ts;
      map.set(key, cur);
    });

    return Array.from(map.values()).sort((a, b) => b.totalSpentNpr - a.totalSpentNpr);
  }, [orders, bookings]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.address.toLowerCase().includes(q)
    );
  }, [customers, query]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#c9a24d]">
            Customer Directory
          </p>
          <h1 className="font-luxury text-3xl sm:text-4xl text-white mt-1">
            Customers ({customers.length})
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Automatically built from real store orders and makeup service enquiries.
          </p>
        </div>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name, phone, city..."
          className="px-3.5 py-2 bg-[#09090d] border border-white/15 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#c9a24d] w-full sm:w-64"
        />
      </div>

      <div className={ADMIN_CARD_CLASS}>
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-zinc-500">
            No customer records yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/10 text-[10px] uppercase tracking-[0.18em] text-zinc-500">
                <tr>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Contact</th>
                  <th className="px-5 py-3">Address</th>
                  <th className="px-5 py-3 text-right">Orders</th>
                  <th className="px-5 py-3 text-right">Bookings</th>
                  <th className="px-5 py-3 text-right">Lifetime Spend</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.map((c) => (
                  <tr key={c.key} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-3.5 font-medium text-white">{c.name}</td>
                    <td className="px-5 py-3.5 text-zinc-300">
                      <p>{c.phone}</p>
                      {c.email && <p className="text-zinc-500">{c.email}</p>}
                    </td>
                    <td className="px-5 py-3.5 text-zinc-400">{c.address || '—'}</td>
                    <td className="px-5 py-3.5 text-right tabular-nums text-zinc-200">
                      {c.ordersCount}
                    </td>
                    <td className="px-5 py-3.5 text-right tabular-nums text-zinc-400">
                      {c.bookingsCount}
                    </td>
                    <td className="px-5 py-3.5 text-right font-semibold tabular-nums text-[#c9a24d]">
                      {formatNpr(c.totalSpentNpr)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
