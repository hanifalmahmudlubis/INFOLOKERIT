'use client';

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown, SlidersHorizontal, X } from 'lucide-react';
import JobCard from './JobCard';
import MobileFilterDrawer from './MobileFilterDrawer';
import { Chips, CheckList, DateSegment, SalarySwitch } from './FilterPanel';
import { EmptyState, ErrorFallback, SkeletonGrid } from './States';
import { CATEGORIES, DATE_RANGES, ENABLED_SOURCES, JOB_TYPES, PAGE_SIZE, QUICK_TABS, WORK_MODES, labelOf } from '@/lib/constants';
import { CLEAR_SIDEBAR, EMPTY_FILTERS, countActiveFilters, filterJobs, filtersToQuery, prepareJobs } from '@/lib/filters';
import { sourceName } from '@/lib/format';
import { useFilters, useJobsIndex, useNow } from '@/lib/useFilters';

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

function countBy(jobs, key) {
  const out = {};
  for (const job of jobs) out[job[key]] = (out[job[key]] || 0) + 1;
  return out;
}

/** Indikator yang bergeser ke tombol aktif; diukur ulang saat ukuran tombol berubah. */
function useSlidingIndicator(activeKey) {
  const wrapRef = useRef(null);
  const [box, setBox] = useState(null);
  useIsoLayoutEffect(() => {
    const measure = () => {
      const el = wrapRef.current?.querySelector('[data-active="true"]');
      setBox(el ? { left: el.offsetLeft, width: el.offsetWidth } : null);
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (wrapRef.current) {
      ro.observe(wrapRef.current);
      wrapRef.current.querySelectorAll('button').forEach((b) => ro.observe(b));
    }
    return () => ro.disconnect();
  }, [activeKey]);
  return [wrapRef, box];
}

function Tabs({ items, value, onChange, label }) {
  const [ref, box] = useSlidingIndicator(value);
  return (
    <div ref={ref} role="group" aria-label={label} className="relative flex shrink-0 rounded-full bg-cream/50 p-1">
      {box && (
        <span
          aria-hidden="true"
          className="absolute inset-y-1 rounded-full bg-accent shadow-sm transition-all duration-500 ease-out-soft"
          style={{ left: box.left, width: box.width }}
        />
      )}
      {items.map((t) => {
        const on = t.id === value;
        return (
          <button
            key={t.id || 'all'}
            type="button"
            data-active={on}
            aria-pressed={on}
            onClick={() => onChange(t.id)}
            className={`focus-ring relative z-10 inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-sm font-semibold transition-colors duration-300 ${
              on ? 'text-cream' : 'text-ink/60 hover:text-ink'
            }`}
          >
            {t.label}
            {t.n != null && <span className={`text-xs tabular-nums ${on ? 'text-cream/70' : 'text-ink/40'}`}>{t.n}</span>}
          </button>
        );
      })}
    </div>
  );
}

/** Tombol dropdown + panel. Tutup dengan klik di luar atau Escape. */
function Popover({ id, label, count, openId, setOpenId, children, width = 'w-80' }) {
  const ref = useRef(null);
  const open = openId === id;
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => !ref.current?.contains(e.target) && setOpenId(null);
    const onKey = (e) => e.key === 'Escape' && setOpenId(null);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, setOpenId]);
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={`pop-${id}`}
        onClick={() => setOpenId(open ? null : id)}
        className={`focus-ring inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-sm font-semibold transition-colors duration-200 ${
          count || open ? 'bg-ink text-cream' : 'text-ink/70 hover:bg-cream/50 hover:text-ink'
        }`}
      >
        {label}
        {count > 0 && <span className="grid size-5 place-items-center rounded-full bg-taupe text-[11px] font-bold text-ink">{count}</span>}
        <ChevronDown size={15} aria-hidden="true" className={`opacity-60 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div id={`pop-${id}`} className={`anim-drop absolute left-0 top-full z-40 mt-2 ${width} rounded-2xl border border-line bg-white p-4 shadow-2xl shadow-ink/10`}>
          {children}
        </div>
      )}
    </div>
  );
}

function activeChips(f) {
  const chips = [];
  if (f.q) chips.push({ key: 'q', label: `“${f.q}”`, patch: { q: '' } });
  if (f.tab) chips.push({ key: 'tab', label: labelOf(QUICK_TABS, f.tab), patch: { tab: '' } });
  for (const [k, opts] of [
    ['cat', CATEGORIES],
    ['mode', WORK_MODES],
    ['type', JOB_TYPES],
  ])
    for (const v of f[k]) chips.push({ key: `${k}-${v}`, label: labelOf(opts, v), patch: { [k]: f[k].filter((x) => x !== v) } });
  for (const v of f.src) chips.push({ key: `src-${v}`, label: sourceName(v), patch: { src: f.src.filter((x) => x !== v) } });
  if (f.date) chips.push({ key: 'date', label: labelOf(DATE_RANGES, f.date), patch: { date: '' } });
  if (f.salary) chips.push({ key: 'salary', label: 'Shows salary', patch: { salary: false } });
  return chips;
}

export default function JobGrid() {
  const { filters, navigate } = useFilters();
  const { status, jobs, retry } = useJobsIndex();
  const now = useNow();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [openId, setOpenId] = useState(null);

  const prepared = useMemo(() => prepareJobs(jobs), [jobs]);
  const ready = status === 'ready' && now != null;

  const counts = useMemo(() => {
    if (!ready) return undefined;
    const q = { ...EMPTY_FILTERS, q: filters.q };
    const base = filterJobs(prepared, { ...q, tab: filters.tab }, now);
    return {
      tab: {
        '': filterJobs(prepared, q, now).length,
        global: filterJobs(prepared, { ...q, tab: 'global' }, now).length,
        id: filterJobs(prepared, { ...q, tab: 'id' }, now).length,
      },
      mode: countBy(base, 'work_mode'),
      cat: countBy(base, 'category'),
      type: countBy(base, 'job_type'),
      src: countBy(base, 'source'),
    };
  }, [ready, prepared, filters.q, filters.tab, now]);

  const results = useMemo(() => (ready ? filterJobs(prepared, filters, now) : []), [ready, prepared, filters, now]);
  // "Show more": halaman N menampilkan N × PAGE_SIZE kartu (tanpa penomoran halaman).
  const shown = Math.min(results.length, Math.max(1, filters.page) * PAGE_SIZE);
  const items = results.slice(0, shown);
  const chips = activeChips(filters);
  const active = countActiveFilters(filters);
  // Kunci tanpa "page" → kartu lama tidak dianimasikan ulang saat "Show more".
  const listKey = filtersToQuery({ ...filters, page: 1 }) || 'all';

  const toggle = (key, value) =>
    navigate({ [key]: filters[key].includes(value) ? filters[key].filter((v) => v !== value) : [...filters[key], value] });
  const showMore = () => navigate({ page: Math.max(1, filters.page) + 1 }, { keepPage: true, push: false });

  return (
    <>
      {/* Bar filter menempel di bawah navbar */}
      <div className="sticky top-18 z-30 -mx-5 border-y border-line bg-page/85 px-5 py-2.5 backdrop-blur-xl sm:mx-0 sm:rounded-full sm:border sm:bg-white/70 sm:px-2.5">
        <div className="flex items-center gap-2">
          <div className="min-w-0 overflow-x-auto scrollbar-none">
            <Tabs
              label="Region"
              value={filters.tab}
              onChange={(tab) => navigate({ tab })}
              items={QUICK_TABS.map((t) => ({ ...t, n: counts?.tab[t.id] }))}
            />
          </div>
          {/* Grup filter memenuhi sisa lebar bar & tersebar rata kanan-kiri */}
          <div className="hidden min-w-0 flex-1 items-center justify-between gap-1 lg:flex">
            <span className="mx-1.5 h-5 w-px bg-line" aria-hidden="true" />
            <Popover id="cat" label="Field" count={filters.cat.length} openId={openId} setOpenId={setOpenId} width="w-72">
              <CheckList options={CATEGORIES} selected={filters.cat} counts={counts?.cat} onToggle={(v) => toggle('cat', v)} />
            </Popover>
            <Popover id="mode" label="Work mode" count={filters.mode.length} openId={openId} setOpenId={setOpenId}>
              <Chips options={WORK_MODES} selected={filters.mode} counts={counts?.mode} onToggle={(v) => toggle('mode', v)} />
            </Popover>
            <Popover id="type" label="Type" count={filters.type.length} openId={openId} setOpenId={setOpenId}>
              <Chips options={JOB_TYPES} selected={filters.type} counts={counts?.type} onToggle={(v) => toggle('type', v)} />
            </Popover>
            <Popover id="date" label="Posted" count={filters.date ? 1 : 0} openId={openId} setOpenId={setOpenId} width="w-72">
              <DateSegment value={filters.date} onChange={(date) => navigate({ date })} />
            </Popover>
            <Popover id="src" label="Source" count={filters.src.length} openId={openId} setOpenId={setOpenId} width="w-64">
              <CheckList options={ENABLED_SOURCES} selected={filters.src} counts={counts?.src} onToggle={(v) => toggle('src', v)} />
            </Popover>
            <SalarySwitch compact label="Salary" checked={filters.salary} onChange={(salary) => navigate({ salary })} />
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="focus-ring ml-auto inline-flex min-h-9 shrink-0 items-center gap-2 rounded-full bg-accent px-4 text-sm font-semibold text-cream lg:hidden"
          >
            <SlidersHorizontal size={15} strokeWidth={2.2} aria-hidden="true" />
            Filters
            {active > 0 && <span className="grid size-5 place-items-center rounded-full bg-taupe text-[11px] font-bold text-ink">{active}</span>}
          </button>
          {active > 0 && (
            <button
              type="button"
              onClick={() => navigate({ ...CLEAR_SIDEBAR })}
              className="focus-ring ml-auto hidden min-h-9 shrink-0 rounded-full px-3 text-sm font-semibold text-ink/55 hover:text-ink lg:block"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-baseline justify-between gap-3">
        <p aria-live="polite" className="text-sm text-ink/55">
          {ready
            ? results.length
              ? `Showing ${items.length.toLocaleString('en-US')} of ${results.length.toLocaleString('en-US')}`
              : 'No matching positions'
            : status === 'error'
              ? 'Unavailable'
              : 'Loading…'}
        </p>
        {chips.length > 0 && (
          <div className="flex flex-wrap items-center gap-2" aria-label="Active filters">
            {chips.map((c) => (
              <button
                key={c.key}
                type="button"
                onClick={() => navigate(c.patch)}
                aria-label={`Remove filter ${c.label}`}
                className="anim-item focus-ring inline-flex min-h-8 items-center gap-1 rounded-full bg-accent/10 py-1 pl-3 pr-2 text-sm font-medium text-accent-deep transition-colors hover:bg-accent/15"
              >
                {c.label}
                <X size={14} strokeWidth={2.4} aria-hidden="true" className="text-ink/40" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="mt-5">
        {status === 'error' ? (
          <ErrorFallback onRetry={retry} />
        ) : !ready ? (
          <SkeletonGrid />
        ) : results.length === 0 ? (
          <EmptyState onReset={() => navigate({ ...EMPTY_FILTERS })} />
        ) : (
          <>
            <ul key={listKey} className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,19rem),1fr))] gap-5">
              {items.map((job, i) => (
                <li key={job.id}>
                  {/* Animasi bergiliran hanya untuk kartu yang baru muncul */}
                  <JobCard job={job} className="anim-item" style={{ '--d': `${Math.min(i % PAGE_SIZE, 11) * 45}ms` }} />
                </li>
              ))}
            </ul>
            {shown < results.length && (
              <div className="mt-12 flex justify-center">
                <button
                  type="button"
                  onClick={showMore}
                  className="focus-ring group inline-flex min-h-12 items-center gap-3 rounded-full border border-ink/20 px-8 text-sm font-bold tracking-[0.12em] text-ink transition-all duration-300 hover:border-accent hover:bg-accent hover:text-cream"
                >
                  SHOW MORE
                  <span className="text-xs font-semibold tracking-normal text-ink/50 group-hover:text-cream/70">{results.length - shown} left</span>
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <MobileFilterDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        filters={filters}
        counts={counts}
        countFor={ready ? (f) => filterJobs(prepared, f, now).length : undefined}
        onApply={(patch) => navigate(patch)}
      />
    </>
  );
}

/** HTML statis awal — bentuk sama dengan JobGrid agar tidak ada layout shift. */
export function JobGridFallback() {
  return (
    <>
      <div className="sticky top-18 z-30 h-[3.6rem] rounded-full border border-line bg-white/70" />
      <p className="mt-6 text-sm text-ink/55">Loading…</p>
      <div className="mt-5">
        <SkeletonGrid />
      </div>
    </>
  );
}
