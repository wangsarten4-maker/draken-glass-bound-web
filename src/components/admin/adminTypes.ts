export type AdminNavId =
  | 'overview'
  | 'preview'
  | 'products'
  | 'collections'
  | 'customizer'
  | 'media'
  | 'lookbook'
  | 'orders'
  | 'customers'
  | 'inventory'
  | 'discounts'
  | 'homepage'
  | 'about'
  | 'decoration'
  | 'biography'
  | 'text'
  | 'contact'
  | 'social'
  | 'announcements'
  | 'footer'
  | 'theme'
  | 'brands'
  | 'seo'
  | 'revisions'
  | 'activity'
  | 'settings';

export const ADMIN_INPUT_CLASS =
  'w-full px-3.5 py-2.5 bg-[#09090d] border border-white/15 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#c9a24d] transition-colors';

export const ADMIN_LABEL_CLASS =
  'block text-[11px] uppercase tracking-[0.18em] text-zinc-400 mb-1.5 font-medium';

export const ADMIN_PRIMARY_BTN =
  'inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#c9a24d] hover:bg-[#d8b463] disabled:opacity-45 text-[#090807] text-xs font-bold uppercase tracking-[0.15em] transition-colors whitespace-nowrap shrink-0';

export const ADMIN_SECONDARY_BTN =
  'inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-white/15 hover:border-white/40 disabled:opacity-45 text-zinc-200 hover:text-white text-xs font-semibold uppercase tracking-[0.14em] transition-colors whitespace-nowrap shrink-0';

export const ADMIN_CARD_CLASS = 'border border-white/10 bg-[#0d0d11]';

export interface AdminViewProps {
  notify: (msg: string) => void;
  setError: (msg: string | null) => void;
  onNavigateTab?: (tab: AdminNavId) => void;
}
