'use client';

import { useEffect, useState } from 'react';
import { formatDate, relativeTime } from '@/lib/format';

const DOT = { ok: 'bg-emerald-500', partial: 'bg-amber-500', fail: 'bg-red-500' };

/**
 * FR-07: "Updated X hours ago". Dihitung di browser (zona waktu lokal) setelah hydrate,
 * agar HTML statis tidak basi dan tidak terjadi hydration mismatch.
 */
export default function SyncStatusBadge({ lastSync, overall = 'ok' }) {
  const [now, setNow] = useState(null);

  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(t);
  }, []);

  if (!lastSync) return null;
  const key = DOT[overall] ? overall : 'ok';
  const note = key === 'partial' ? ', some sources failed' : key === 'fail' ? ', sync failed' : '';

  return (
    <span
      className="inline-flex items-center gap-2 rounded-full px-1 text-xs font-medium text-ink/55"
      title={now ? `Last sync ${formatDate(lastSync, { withTime: true })}${note}` : undefined}
    >
      <span className="relative flex size-2" aria-hidden="true">
        <span className={`absolute inline-flex size-full animate-ping rounded-full opacity-50 ${DOT[key]}`} />
        <span className={`relative inline-flex size-2 rounded-full ${DOT[key]}`} />
      </span>
      <span>
        Updated <time dateTime={lastSync}>{now ? relativeTime(lastSync, now) : '…'}</time>
        <span className="sr-only">{note}</span>
      </span>
    </span>
  );
}
