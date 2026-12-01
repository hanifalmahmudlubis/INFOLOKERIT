'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { filtersToQuery, parseFilters } from './filters.js';

/** FR-11: state pencarian & filter disimpan di URL; dipakai bersama oleh hero, kategori, dan daftar hasil. */
export function useFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const filters = useMemo(() => parseFilters(searchParams), [searchParams]);

  const navigate = useCallback(
    (patch, { push = true, keepPage = false } = {}) => {
      const next = { ...filters, ...patch };
      if (!keepPage) next.page = 1;
      const qs = filtersToQuery(next);
      const url = qs ? `${pathname}?${qs}` : pathname;
      if (push) router.push(url, { scroll: false });
      else router.replace(url, { scroll: false });
    },
    [filters, pathname, router],
  );

  return { filters, navigate };
}

/** Ambil jobs-index.json sekali (di-cache di modul agar komponen lain tidak fetch ulang). */
let cache = null;
export function useJobsIndex() {
  const [state, setState] = useState(() => (cache ? { status: 'ready', jobs: cache } : { status: 'loading', jobs: [] }));
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (cache) return;
    let cancelled = false;
    setState({ status: 'loading', jobs: [] });
    fetch('/data/jobs-index.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((jobs) => {
        cache = Array.isArray(jobs) ? jobs : [];
        if (!cancelled) setState({ status: 'ready', jobs: cache });
      })
      .catch(() => !cancelled && setState({ status: 'error', jobs: [] }));
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  return { ...state, retry: () => setAttempt((n) => n + 1) };
}

/** Waktu "sekarang" yang baru diisi setelah hydrate (hindari mismatch HTML statis). */
export function useNow() {
  const [now, setNow] = useState(null);
  useEffect(() => setNow(Date.now()), []);
  return now;
}

export function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const on = (e) => setReduced(e.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return reduced;
}
