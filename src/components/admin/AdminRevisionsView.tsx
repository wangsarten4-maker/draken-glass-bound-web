import { useState } from 'react';
import { History, RotateCcw, Trash2 } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { SiteRevision } from '../../types/store';
import { ADMIN_CARD_CLASS, ADMIN_SECONDARY_BTN, AdminViewProps } from './adminTypes';

function formatTimestamp(ts: unknown): string {
  const seconds = (ts as { seconds?: number } | undefined)?.seconds;
  if (!seconds) return 'Just saved';
  return new Date(seconds * 1000).toLocaleString();
}

export function AdminRevisionsView({ notify, setError }: AdminViewProps) {
  const { siteRevisions, restoreSiteRevision, deleteSiteRevision } = useStore();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<SiteRevision | null>(null);
  const [confirmRestore, setConfirmRestore] = useState<SiteRevision | null>(null);

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-white/10">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#c9a24d]">Version History</p>
        <h1 className="font-luxury text-3xl sm:text-4xl text-white mt-1">Saved Revisions &amp; Restore</h1>
        <p className="text-xs text-zinc-400 mt-1.5">
          Every time you publish changes live, a snapshot is stored here. Restore any previous version into Draft to preview before publishing again.
        </p>
      </div>

      {confirmRestore && (
        <div className="p-4 border border-[#c9a24d]/50 bg-[#c9a24d]/10 flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-[#f4d68c]">
            Restore <span className="font-semibold text-white">"{confirmRestore.label}"</span> into your Draft? Your live site stays unchanged until you click Publish.
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmRestore(null)}
              className="px-3 py-1.5 text-xs border border-white/20 text-zinc-200 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={busyId === confirmRestore.id}
              onClick={async () => {
                setBusyId(confirmRestore.id);
                setError(null);
                try {
                  await restoreSiteRevision(confirmRestore);
                  notify(`Restored "${confirmRestore.label}" into Draft. Review in Live Preview and click Publish.`);
                  setConfirmRestore(null);
                } catch (err) {
                  setError(err instanceof Error ? err.message : 'Restore failed.');
                } finally {
                  setBusyId(null);
                }
              }}
              className="px-3 py-1.5 text-xs bg-[#c9a24d] text-[#090807] font-bold uppercase tracking-wider"
            >
              Confirm Restore
            </button>
          </div>
        </div>
      )}

      {confirmDelete && (
        <div className="p-4 border border-red-800/70 bg-red-950/40 flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-red-200">
            Permanently delete snapshot <span className="font-semibold text-white">"{confirmDelete.label}"</span>? This cannot be undone.
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmDelete(null)}
              className="px-3 py-1.5 text-xs border border-white/20 text-zinc-200 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={busyId === confirmDelete.id}
              onClick={async () => {
                setBusyId(confirmDelete.id);
                setError(null);
                try {
                  await deleteSiteRevision(confirmDelete.id);
                  notify('Saved revision deleted.');
                  setConfirmDelete(null);
                } catch (err) {
                  setError(err instanceof Error ? err.message : 'Delete failed.');
                } finally {
                  setBusyId(null);
                }
              }}
              className="px-3 py-1.5 text-xs bg-red-700 hover:bg-red-600 text-white font-bold uppercase tracking-wider"
            >
              Delete Forever
            </button>
          </div>
        </div>
      )}

      <div className={ADMIN_CARD_CLASS}>
        {siteRevisions.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <History className="w-6 h-6 text-zinc-600 mx-auto" />
            <p className="text-sm text-zinc-300">No published revisions recorded yet.</p>
            <p className="text-xs text-zinc-500">
              Snapshots are created automatically every time you click Publish.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/10">
            {siteRevisions.map((rev) => (
              <div key={rev.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="min-w-0 space-y-1">
                  <p className="text-sm font-semibold text-white truncate">{rev.label}</p>
                  <p className="text-xs text-zinc-400">
                    Published by <span className="text-zinc-200">{rev.actorEmail}</span> · {formatTimestamp(rev.createdAt)}
                  </p>
                  <p className="text-[11px] text-zinc-500">
                    Site: {rev.config.collectiveName} · Accent: {rev.config.theme.primaryAccentHex} · Font: {rev.config.theme.displayFont}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={busyId === rev.id}
                    onClick={() => setConfirmRestore(rev)}
                    className={ADMIN_SECONDARY_BTN}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Restore to Draft</span>
                  </button>
                  <button
                    type="button"
                    disabled={busyId === rev.id}
                    onClick={() => setConfirmDelete(rev)}
                    aria-label={`Delete revision ${rev.label}`}
                    className="p-2.5 border border-white/15 hover:border-red-700 text-zinc-400 hover:text-red-300"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
