// Logika pencarian & filter sisi client (FR-02, FR-03, FR-11). Fungsi murni → mudah dites.
import { CATEGORIES, DATE_RANGES, ENABLED_SOURCES, JOB_TYPES, QUICK_TABS, WORK_MODES } from './constants.js';
import { isIndonesiaLocation } from './format.js';

export const EMPTY_FILTERS = Object.freeze({
  q: '',
  tab: '',
  mode: [],
  cat: [],
  type: [],
  src: [],
  date: '',
  salary: false,
  page: 1,
});

const ARRAY_KEYS = {
  mode: WORK_MODES.map((x) => x.id),
  cat: CATEGORIES.map((x) => x.id),
  type: JOB_TYPES.map((x) => x.id),
  src: ENABLED_SOURCES.map((x) => x.id),
};

/** URLSearchParams (atau objek dengan .get) → objek filter tervalidasi. */
export function parseFilters(params) {
  const get = (k) => params?.get?.(k) ?? '';
  const list = (k) =>
    get(k)
      .split(',')
      .map((s) => s.trim())
      .filter((v, i, arr) => ARRAY_KEYS[k].includes(v) && arr.indexOf(v) === i);
  const tab = get('tab');
  const date = get('date');
  const page = Number.parseInt(get('page'), 10);
  return {
    q: get('q').slice(0, 100),
    tab: QUICK_TABS.some((t) => t.id === tab) ? tab : '',
    mode: list('mode'),
    cat: list('cat'),
    type: list('type'),
    src: list('src'),
    date: DATE_RANGES.some((d) => d.id === date) ? date : '',
    salary: get('salary') === '1',
    page: Number.isFinite(page) && page > 1 ? page : 1,
  };
}

/** Objek filter → query string ringkas (tanpa nilai default). */
export function filtersToQuery(filters) {
  const p = new URLSearchParams();
  if (filters.q.trim()) p.set('q', filters.q.trim());
  if (filters.tab) p.set('tab', filters.tab);
  for (const k of Object.keys(ARRAY_KEYS)) if (filters[k].length) p.set(k, filters[k].join(','));
  if (filters.date) p.set('date', filters.date);
  if (filters.salary) p.set('salary', '1');
  if (filters.page > 1) p.set('page', String(filters.page));
  return p.toString();
}

/** Jumlah filter sidebar yang aktif (untuk tombol "Filter (2 aktif)"). */
export function countActiveFilters(f) {
  return f.mode.length + f.cat.length + f.type.length + f.src.length + (f.date ? 1 : 0) + (f.salary ? 1 : 0);
}

/** Siapkan teks pencarian sekali saja per job. */
export function prepareJobs(jobs) {
  return jobs.map((job) => ({
    job,
    hay: [job.title, job.company, job.location, ...(job.tags || [])].join(' ').toLowerCase(),
    // Tab "Open to Indonesia": berlokasi di Indonesia ATAU remote yang menerima pelamar dari Indonesia.
    isIndonesia: job.open_to_id === true || isIndonesiaLocation(job.location),
    postedMs: new Date(job.posted_at).getTime(),
  }));
}

export function filterJobs(prepared, f, now = Date.now()) {
  const terms = f.q.toLowerCase().split(/\s+/).filter(Boolean);
  const range = DATE_RANGES.find((d) => d.id === f.date);
  const minMs = range?.hours ? now - range.hours * 3600_000 : null;
  const has = (list, v) => list.length === 0 || list.includes(v);

  return prepared
    .filter(({ job, hay, isIndonesia, postedMs }) => {
      if (f.tab === 'id' && !isIndonesia) return false;
      if (f.tab === 'global' && job.work_mode !== 'remote') return false;
      if (!has(f.mode, job.work_mode)) return false;
      if (!has(f.cat, job.category)) return false;
      if (!has(f.type, job.job_type)) return false;
      if (!has(f.src, job.source)) return false;
      if (minMs != null && postedMs < minMs) return false;
      if (f.salary && job.salary_min == null && job.salary_max == null) return false;
      return terms.every((t) => hay.includes(t));
    })
    .sort((a, b) => b.postedMs - a.postedMs)
    .map((x) => x.job);
}

/** Filter sidebar dikosongkan (kata kunci & tab tetap). */
export const CLEAR_SIDEBAR = Object.freeze({ mode: [], cat: [], type: [], src: [], date: '', salary: false });

export function paginate(items, page, pageSize) {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const current = Math.min(Math.max(1, page), totalPages);
  const start = (current - 1) * pageSize;
  return { items: items.slice(start, start + pageSize), page: current, totalPages, start };
}

/** Daftar nomor halaman dengan elipsis: 1 … 4 5 6 … 20 */
export function pageList(page, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set([1, total, page - 1, page, page + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const out = [];
  for (const [i, p] of sorted.entries()) {
    if (i > 0 && p - sorted[i - 1] > 1) out.push('…');
    out.push(p);
  }
  return out;
}
