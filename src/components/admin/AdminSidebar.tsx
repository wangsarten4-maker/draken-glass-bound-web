import {
  Boxes,
  Camera,
  FileText,
  Globe,
  Image,
  LayoutDashboard,
  Layers,
  LogOut,
  Package,
  Palette,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Users,
  X,
} from 'lucide-react';
import { AdminNavId } from './adminTypes';

export interface AdminNavItem {
  id: AdminNavId;
  label: string;
  icon: typeof LayoutDashboard;
  badge?: number;
}

interface AdminSidebarProps {
  active: AdminNavId;
  onSelect: (id: AdminNavId) => void;
  onSignOut: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  pendingOrderCount: number;
  adminEmail: string;
}

export function AdminSidebar({
  active,
  onSelect,
  onSignOut,
  mobileOpen,
  onCloseMobile,
  pendingOrderCount,
  adminEmail,
}: AdminSidebarProps) {
  const navItems: AdminNavItem[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'collections', label: 'Collections', icon: Layers },
    { id: 'customizer', label: '3D Customizer', icon: Boxes },
    { id: 'media', label: 'Photos & Media', icon: Image },
    { id: 'text', label: 'Website Text', icon: FileText },
    { id: 'homepage', label: 'Homepage Editor', icon: LayoutDashboard },
    { id: 'orders', label: 'Orders', icon: ShoppingBag, badge: pendingOrderCount || undefined },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'inventory', label: 'Inventory', icon: Boxes },
    { id: 'discounts', label: 'Discounts', icon: Tag },
    { id: 'lookbook', label: 'Lookbook', icon: Camera },
    { id: 'brands', label: 'Brand Settings', icon: Palette },
    { id: 'seo', label: 'SEO Settings', icon: Globe },
    { id: 'settings', label: 'Admin Settings', icon: Settings },
  ];

  const renderContent = () => (
    <div className="flex flex-col h-full bg-[#08080b] border-r border-white/10">
      {/* Brand mark */}
      <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between">
        <div>
          <p className="font-luxury text-lg text-white tracking-wide leading-tight">
            HB · DR Admin
          </p>
          <p className="text-[10px] uppercase tracking-[0.22em] text-[#c9a24d] mt-0.5">
            Control Center
          </p>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation"
          className="lg:hidden p-1.5 text-zinc-400 hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Navigation (15 sections) */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelect(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 text-left text-xs font-medium tracking-wide transition-colors border-l-2 ${
                isActive
                  ? 'bg-[#c9a24d]/10 border-[#c9a24d] text-[#f4d68c]'
                  : 'border-transparent text-zinc-400 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              <span className="flex items-center gap-2.5 min-w-0">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge !== undefined && (
                <span className="px-1.5 py-0.5 text-[10px] font-bold bg-[#c9a24d] text-[#090807] tabular-nums">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Admin Identity + 16th item: Sign Out */}
      <div className="p-3 border-t border-white/10 space-y-2">
        <div className="px-3 py-2 bg-white/[0.03] border border-white/5">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-zinc-500">
            <ShieldCheck className="w-3 h-3 text-[#c9a24d]" />
            <span>Verified Admin</span>
          </div>
          <p className="text-[11px] text-zinc-300 truncate mt-0.5">{adminEmail}</p>
        </div>

        <button
          type="button"
          onClick={onSignOut}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 text-xs font-medium text-zinc-400 hover:text-red-300 hover:bg-red-950/30 transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:block w-60 shrink-0 sticky top-0 h-screen">
        {renderContent()}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-64 max-w-[82vw] h-full z-10">{renderContent()}</aside>
        </div>
      )}
    </>
  );
}
