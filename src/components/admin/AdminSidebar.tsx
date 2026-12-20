import {
  Activity,
  BookOpen,
  Boxes,
  Camera,
  Eye,
  FileText,
  Globe,
  History,
  Image,
  LayoutDashboard,
  Layers,
  LogOut,
  Megaphone,
  Menu as MenuIcon,
  Package,
  Palette,
  Phone,
  Settings,
  Share2,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Tag,
  UserCircle2,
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

interface AdminNavGroup {
  label: string;
  items: AdminNavItem[];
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
  const groups: AdminNavGroup[] = [
    {
      label: 'Dashboard',
      items: [
        { id: 'overview', label: 'Overview', icon: LayoutDashboard },
        { id: 'preview', label: 'Live Preview', icon: Eye },
        { id: 'activity', label: 'Activity Log', icon: Activity },
      ],
    },
    {
      label: 'Website Builder',
      items: [
        { id: 'homepage', label: 'Homepage Content', icon: LayoutDashboard },
        { id: 'about', label: 'About Us', icon: BookOpen },
        { id: 'decoration', label: 'Website Decoration', icon: Sparkles },
        { id: 'biography', label: 'Website Biography', icon: UserCircle2 },
        { id: 'text', label: 'All Text & Headings', icon: FileText },
        { id: 'announcements', label: 'Announcements', icon: Megaphone },
        { id: 'contact', label: 'Contact Details', icon: Phone },
        { id: 'social', label: 'Social Media', icon: Share2 },
        { id: 'footer', label: 'Footer & Navigation', icon: MenuIcon },
        { id: 'theme', label: 'Theme & Fonts', icon: Palette },
        { id: 'brands', label: 'Brand Settings', icon: Layers },
        { id: 'seo', label: 'SEO Settings', icon: Globe },
        { id: 'revisions', label: 'Revisions & Restore', icon: History },
      ],
    },
    {
      label: 'Store & Catalog',
      items: [
        { id: 'products', label: 'Products & Services', icon: Package },
        { id: 'collections', label: 'Collections', icon: Layers },
        { id: 'customizer', label: '3D Customizer', icon: Boxes },
        { id: 'media', label: 'Gallery & Images', icon: Image },
        { id: 'lookbook', label: 'Lookbook', icon: Camera },
        { id: 'orders', label: 'Orders', icon: ShoppingBag, badge: pendingOrderCount || undefined },
        { id: 'customers', label: 'Customers', icon: Users },
        { id: 'inventory', label: 'Inventory', icon: Boxes },
        { id: 'discounts', label: 'Discounts', icon: Tag },
      ],
    },
    {
      label: 'System',
      items: [{ id: 'settings', label: 'Admin Settings', icon: Settings }],
    },
  ];

  const renderContent = () => (
    <div className="flex flex-col h-full bg-[#08080b] border-r border-white/10">
      {/* Brand mark */}
      <div className="px-5 py-5 border-b border-white/10 flex items-center justify-between">
        <div>
          <p className="font-luxury text-lg text-white tracking-wide leading-tight">
            Admin Suite
          </p>
          <p className="text-[10px] uppercase tracking-[0.22em] text-[#c9a24d] mt-0.5">
            Full Website Control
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

      {/* Grouped Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {groups.map((group) => (
          <div key={group.label} className="space-y-0.5">
            <p className="px-3 pb-1 text-[9px] font-semibold uppercase tracking-[0.22em] text-zinc-500">
              {group.label}
            </p>
            {group.items.map((item) => {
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
                  className={`w-full flex items-center justify-between px-3 py-2 text-left text-xs font-medium tracking-wide transition-colors border-l-2 ${
                    isActive
                      ? 'bg-[#c9a24d]/10 border-[#c9a24d] text-[#f4d68c]'
                      : 'border-transparent text-zinc-400 hover:text-white hover:bg-white/[0.04]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon className="w-3.5 h-3.5 shrink-0" />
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
          </div>
        ))}
      </nav>

      {/* Admin Identity + Sign Out */}
      <div className="p-3 border-t border-white/10 space-y-2">
        <div className="px-3 py-2 bg-white/[0.03] border border-white/5">
          <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-wider text-zinc-500">
            <ShieldCheck className="w-3 h-3 text-[#c9a24d]" />
            <span>Authorized Admin</span>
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
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {renderContent()}
      </aside>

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
