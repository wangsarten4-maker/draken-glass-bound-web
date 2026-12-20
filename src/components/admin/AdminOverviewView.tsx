import { useMemo } from 'react';
import {
  ArrowRight,
  Boxes,
  Clock,
  DollarSign,
  Package,
  ShoppingBag,
  Users,
} from 'lucide-react';
import { formatNpr } from '../../data/brandConfig';
import { useStore } from '../../context/StoreContext';
import { ADMIN_CARD_CLASS, AdminViewProps } from './adminTypes';

export function AdminOverviewView({ onNavigateTab }: AdminViewProps) {
  const { orders, bookings, products, inventory, designCollections } = useStore();

  const metrics = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'cancelled');
    const totalSales = validOrders.reduce((acc, o) => acc + o.totalNpr, 0);
    const pendingOrders = orders.filter((o) => o.status === 'pending').length;
    const completedOrders = orders.filter((o) => o.status === 'delivered').length;
    const totalStock = inventory.reduce((acc, v) => acc + v.stock, 0);
    const lowStockCount = inventory.filter((v) => v.stock <= v.lowStockThreshold).length;

    const customerKeys = new Set<string>();
    orders.forEach((o) => customerKeys.add((o.phone || o.email || o.customerName).toLowerCase()));
    bookings.forEach((b) => customerKeys.add((b.phone || b.customerName).toLowerCase()));

    return {
      totalSales,
      totalOrders: orders.length,
      pendingOrders,
      completedOrders,
      totalProducts: products.length + designCollections.length,
      totalStock,
      lowStockCount,
      totalCustomers: customerKeys.size,
    };
  }, [orders, bookings, products, inventory, designCollections]);

  const bestSellers = useMemo(() => {
    const map = new Map<string, { name: string; brand: string; units: number; revenue: number }>();
    orders
      .filter((o) => o.status !== 'cancelled')
      .forEach((ord) => {
        ord.items.forEach((it) => {
          const existing = map.get(it.name) ?? {
            name: it.name,
            brand: it.brand,
            units: 0,
            revenue: 0,
          };
          existing.units += it.quantity;
          existing.revenue += it.unitPriceNpr * it.quantity;
          map.set(it.name, existing);
        });
      });
    return Array.from(map.values())
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
  }, [orders]);

  const recentOrders = useMemo(() => orders.slice(0, 6), [orders]);

  const statCards = [
    {
      label: 'Total Sales',
      value: formatNpr(metrics.totalSales),
      icon: DollarSign,
      sub: `${metrics.totalOrders - orders.filter((o) => o.status === 'cancelled').length} cancelled`,
      accent: 'text-[#c9a24d]',
    },
    {
      label: 'Total Orders',
      value: String(metrics.totalOrders),
      icon: ShoppingBag,
      sub: `${metrics.completedOrders} delivered`,
      accent: 'text-white',
    },
    {
      label: 'Pending Orders',
      value: String(metrics.pendingOrders),
      icon: Clock,
      sub: `${bookings.filter((b) => b.status === 'pending').length} pending bookings`,
      accent: metrics.pendingOrders > 0 ? 'text-amber-400' : 'text-zinc-300',
    },
    {
      label: 'Completed Orders',
      value: String(metrics.completedOrders),
      icon: ShoppingBag,
      sub: 'Fulfilled & delivered',
      accent: 'text-emerald-400',
    },
    {
      label: 'Total Products & Designs',
      value: String(metrics.totalProducts),
      icon: Package,
      sub: `${designCollections.length} designs · ${products.length} catalog`,
      accent: 'text-white',
    },
    {
      label: 'Available Stock',
      value: String(metrics.totalStock),
      icon: Boxes,
      sub:
        inventory.length === 0
          ? 'Add variants in Inventory'
          : `${metrics.lowStockCount} low stock alerts`,
      accent: metrics.lowStockCount > 0 ? 'text-amber-400' : 'text-emerald-400',
    },
    {
      label: 'Total Customers',
      value: String(metrics.totalCustomers),
      icon: Users,
      sub: 'From orders & bookings',
      accent: 'text-white',
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#c9a24d]">Live Store Pulse</p>
        <h1 className="font-luxury text-3xl sm:text-4xl text-white mt-1">Dashboard Overview</h1>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className={`${ADMIN_CARD_CLASS} p-5 space-y-3`}>
              <div className="flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-[0.16em] text-zinc-400">
                  {card.label}
                </span>
                <Icon className="w-4 h-4 text-zinc-500" />
              </div>
              <p className={`text-2xl sm:text-3xl font-semibold tabular-nums ${card.accent}`}>
                {card.value}
              </p>
              <p className="text-xs text-zinc-500">{card.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Recent Orders + Best Selling */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className={`xl:col-span-8 ${ADMIN_CARD_CLASS}`}>
          <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-white">
              Recent Orders
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab?.('orders')}
              className="text-xs text-[#c9a24d] hover:text-[#e3c278] inline-flex items-center gap-1"
            >
              <span>Manage Orders</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentOrders.length === 0 ? (
            <div className="p-10 text-center text-sm text-zinc-500">
              No store orders placed yet. Orders submitted from the Shopping Bag will appear here automatically.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/10 text-[10px] uppercase tracking-[0.18em] text-zinc-500">
                  <tr>
                    <th className="px-5 py-3">Order #</th>
                    <th className="px-5 py-3">Customer</th>
                    <th className="px-5 py-3">Items</th>
                    <th className="px-5 py-3">Total</th>
                    <th className="px-5 py-3">Payment</th>
                    <th className="px-5 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {recentOrders.map((ord) => (
                    <tr key={ord.id} className="hover:bg-white/[0.02]">
                      <td className="px-5 py-3.5 font-mono text-zinc-200">{ord.orderNumber}</td>
                      <td className="px-5 py-3.5">
                        <p className="text-white font-medium">{ord.customerName}</p>
                        <p className="text-zinc-500">{ord.phone}</p>
                      </td>
                      <td className="px-5 py-3.5 text-zinc-300 tabular-nums">
                        {ord.items.reduce((s, i) => s + i.quantity, 0)}
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-white tabular-nums">
                        {formatNpr(ord.totalNpr)}
                      </td>
                      <td className="px-5 py-3.5 uppercase text-zinc-400">{ord.paymentStatus}</td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`px-2 py-0.5 text-[10px] uppercase tracking-wider font-semibold border ${
                            ord.status === 'delivered'
                              ? 'border-emerald-700/60 text-emerald-300 bg-emerald-950/40'
                              : ord.status === 'cancelled'
                                ? 'border-red-700/60 text-red-300 bg-red-950/40'
                                : ord.status === 'pending'
                                  ? 'border-amber-700/60 text-amber-300 bg-amber-950/40'
                                  : 'border-white/20 text-zinc-200 bg-white/5'
                          }`}
                        >
                          {ord.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className={`xl:col-span-4 ${ADMIN_CARD_CLASS}`}>
          <div className="px-5 py-4 border-b border-white/10">
            <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-white">
              Best-Selling Products
            </h2>
          </div>

          {bestSellers.length === 0 ? (
            <div className="p-8 text-center text-xs text-zinc-500">
              Sales rankings will populate as customers place orders.
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {bestSellers.map((item, idx) => (
                <div key={item.name} className="px-5 py-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-wider text-zinc-500">
                      #{idx + 1} · {item.brand}
                    </p>
                    <p className="text-sm font-medium text-white truncate">{item.name}</p>
                    <p className="text-xs text-zinc-400 tabular-nums">{item.units} unit(s) sold</p>
                  </div>
                  <span className="text-xs font-semibold text-[#c9a24d] tabular-nums shrink-0">
                    {formatNpr(item.revenue)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
