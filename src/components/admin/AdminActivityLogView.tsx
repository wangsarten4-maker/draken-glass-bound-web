import { useMemo, useState } from 'react';
import { Clock, Search } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { ADMIN_CARD_CLASS, ADMIN_INPUT_CLASS } from './adminTypes';

function formatLogTime(ts: unknown): string {
  const seconds = (ts as { seconds?: number } | undefined)?.seconds;
  if (!seconds) return 'Just now';
  return new Date(seconds * 1000).toLocaleString();
}

export function AdminActivityLogView() {
  const { activityLogs } = useStore();
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return activityLogs;
    return activityLogs.filter(
      (entry) =>
        entry.actorEmail.toLowerCase().includes(q) ||
        entry.action.toLowerCase().includes(q) ||
        entry.section.toLowerCase().includes(q) ||
        entry.summary.toLowerCase().includes(q)
    );
  }, [activityLogs, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#c9a24d]">Audit Trail</p>
          <h1 className="font-luxury text-3xl sm:text-4xl text-white mt-1">Activity Log</h1>
          <p className="text-xs text-zinc-400 mt-1.5">
            Permanent append-only history of changes made by the three authorized administrators.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by admin, section, action..."
            className={ADMIN_INPUT_CLASS + ' pl-9 text-xs'}
          />
        </div>
      </div>

      <div className={ADMIN_CARD_CLASS}>
        {filtered.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <Clock className="w-6 h-6 text-zinc-600 mx-auto" />
            <p className="text-sm text-zinc-300">No administrator activity recorded yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/10 text-[10px] uppercase tracking-[0.18em] text-zinc-500">
                <tr>
                  <th className="px-5 py-3">Time</th>
                  <th className="px-5 py-3">Administrator</th>
                  <th className="px-5 py-3">Action</th>
                  <th className="px-5 py-3">Section</th>
                  <th className="px-5 py-3">Summary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filtered.map((entry) => (
                  <tr key={entry.id} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-3 text-zinc-400 whitespace-nowrap">{formatLogTime(entry.createdAt)}</td>
                    <td className="px-5 py-3 text-white font-medium whitespace-nowrap">{entry.actorEmail}</td>
                    <td className="px-5 py-3">
                      <span className="px-2 py-0.5 border border-[#c9a24d]/40 bg-[#c9a24d]/10 text-[#f4d68c] text-[10px] uppercase tracking-wider">
                        {entry.action.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-zinc-300 whitespace-nowrap">{entry.section}</td>
                    <td className="px-5 py-3 text-zinc-300">{entry.summary}</td>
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
