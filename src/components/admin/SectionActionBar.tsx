import { Eye, RotateCcw, Save, Send } from 'lucide-react';
import { ADMIN_PRIMARY_BTN, ADMIN_SECONDARY_BTN } from './adminTypes';

interface SectionActionBarProps {
  sectionTitle: string;
  subtitle?: string;
  kicker?: string;
  saving: boolean;
  publishing: boolean;
  hasUnsaved?: boolean;
  onSave: () => Promise<void>;
  onPublish: () => Promise<void>;
  onCancel: () => void;
  onPreview?: () => void;
}

export function SectionActionBar({
  sectionTitle,
  subtitle,
  kicker = 'Website Management',
  saving,
  publishing,
  hasUnsaved = false,
  onSave,
  onPublish,
  onCancel,
  onPreview,
}: SectionActionBarProps) {
  const busy = saving || publishing;
  return (
    <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4 pb-4 border-b border-white/10">
      <div className="min-w-0">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#c9a24d]">{kicker}</p>
        <div className="flex flex-wrap items-center gap-3 mt-1">
          <h1 className="font-luxury text-3xl sm:text-4xl text-white">{sectionTitle}</h1>
          {hasUnsaved && (
            <span className="px-2 py-0.5 border border-[#c9a24d]/50 bg-[#c9a24d]/10 text-[#f4d68c] text-[10px] uppercase tracking-[0.16em]">
              Unsaved Edits
            </span>
          )}
        </div>
        {subtitle && <p className="text-xs text-zinc-400 mt-1.5 max-w-2xl leading-relaxed">{subtitle}</p>}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={busy || !hasUnsaved}
          onClick={onCancel}
          className={ADMIN_SECONDARY_BTN}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Cancel</span>
        </button>

        {onPreview && (
          <button
            type="button"
            disabled={busy}
            onClick={onPreview}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 border border-[#c9a24d]/45 hover:border-[#c9a24d] text-[#f4d68c] text-xs font-semibold uppercase tracking-[0.14em] transition-colors whitespace-nowrap shrink-0"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Live Preview</span>
          </button>
        )}

        <button
          type="button"
          disabled={busy}
          onClick={() => void onSave()}
          className={ADMIN_SECONDARY_BTN}
        >
          <Save className="w-3.5 h-3.5" />
          <span>{saving ? 'Saving...' : 'Save'}</span>
        </button>

        <button
          type="button"
          disabled={busy}
          onClick={() => void onPublish()}
          className={ADMIN_PRIMARY_BTN}
        >
          <Send className="w-3.5 h-3.5" />
          <span>{publishing ? 'Publishing...' : 'Publish'}</span>
        </button>
      </div>
    </div>
  );
}
