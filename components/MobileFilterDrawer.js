'use client';

import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import FilterPanel from './FilterPanel';
import { CLEAR_SIDEBAR } from '@/lib/filters';

const pick = ({ mode, cat, type, src, date, salary }) => ({ mode, cat, type, src, date, salary });

/**
 * Drawer filter untuk layar < 1024px. <dialog> native = focus trap + Escape bawaan browser.
 * Perubahan disimpan sebagai draft; tombol bawah menampilkan jumlah hasil secara langsung.
 */
export default function MobileFilterDrawer({ open, onClose, filters, onApply, counts, countFor }) {
  const ref = useRef(null);
  const [draft, setDraft] = useState(() => pick(filters));

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      setDraft(pick(filters));
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open, filters]);

  const draftFilters = { ...filters, ...draft };
  const total = countFor ? countFor(draftFilters) : null;

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-labelledby="judul-filter"
      className="sheet m-0 mt-auto max-h-[88dvh] w-full max-w-none overflow-hidden rounded-t-[2rem] bg-white p-0 backdrop:bg-ink/40 backdrop:backdrop-blur-sm lg:hidden"
    >
      <div className="flex max-h-[88dvh] flex-col">
        <div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-cream" aria-hidden="true" />
        <div className="flex items-center justify-between px-5 pb-2 pt-3">
          <h2 id="judul-filter" className="text-xl font-bold text-ink">
            Filters
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close filters"
            className="focus-ring grid size-11 place-items-center rounded-full text-ink/65 hover:bg-cream/50"
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 pb-4">
          <FilterPanel filters={draftFilters} counts={counts} onChange={(patch) => setDraft((d) => ({ ...d, ...patch }))} />
        </div>
        <div className="grid grid-cols-[auto_1fr] gap-2 border-t border-line p-3">
          <button
            type="button"
            onClick={() => setDraft({ ...CLEAR_SIDEBAR })}
            className="focus-ring min-h-12 rounded-full px-5 text-sm font-semibold text-ink/75 ring-1 ring-line hover:bg-cream/40"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={() => {
              onApply(pick(draft));
              onClose();
            }}
            className="focus-ring min-h-12 rounded-full bg-accent text-sm font-bold text-white transition-all hover:bg-accent-deep active:scale-[0.98]"
          >
            {total == null ? 'Apply filters' : `Show ${total.toLocaleString('en-US')} jobs`}
          </button>
        </div>
      </div>
    </dialog>
  );
}
