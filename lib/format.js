// Helper format tampilan (bahasa Indonesia). Aman dipakai di server & client.
import { SOURCES } from './constants.js';

const INDONESIA_RE = /\b(indonesia|jakarta|bandung|surabaya|yogyakarta|jogja|bali|denpasar|semarang|medan|makassar|malang|tangerang|bekasi|depok|bogor|batam)\b/i;

export const isIndonesiaLocation = (location) => INDONESIA_RE.test(location || '');

const CURRENCY_SYMBOL = { USD: '$', EUR: '€', GBP: '£', IDR: 'Rp', CAD: 'C$', AUD: 'A$', SGD: 'S$' };
const PERIOD_LABEL = { year: '/yr', month: '/mo', week: '/wk', hour: '/hr' };

function compact(n, currency) {
  if (currency === 'IDR') {
    if (n >= 1_000_000) return `${+(n / 1_000_000).toFixed(1)}M`;
    return n.toLocaleString('en-US');
  }
  if (n >= 1_000_000) return `${+(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1000) return `${+(n / 1000).toFixed(n >= 100_000 ? 0 : 1)}k`;
  return String(n);
}

/** "$60k–$85k/thn" atau null bila gaji tidak tersedia. */
export function formatSalary(job) {
  const { salary_min: min, salary_max: max, salary_currency: cur, salary_period: period } = job;
  if (min == null && max == null) return null;
  const sym = CURRENCY_SYMBOL[cur] ?? `${cur} `;
  const fmt = (n) => `${sym}${compact(n, cur)}`;
  const range = min != null && max != null && max !== min ? `${fmt(min)}–${fmt(max)}` : fmt(min ?? max);
  return `${range}${PERIOD_LABEL[period] ?? ''}`;
}

const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

/** "2 hours ago", "yesterday", "3 days ago". */
export function relativeTime(iso, now = Date.now()) {
  const diff = (new Date(iso).getTime() - now) / 1000;
  const abs = Math.abs(diff);
  if (abs < 60) return 'just now';
  if (abs < 3600) return rtf.format(Math.round(diff / 60), 'minute');
  if (abs < 86400) return rtf.format(Math.round(diff / 3600), 'hour');
  if (abs < 86400 * 30) return rtf.format(Math.round(diff / 86400), 'day');
  return rtf.format(Math.round(diff / (86400 * 30)), 'month');
}

/** Format tanggal lengkap. timeZone undefined → zona waktu browser. */
export function formatDate(iso, { withTime = false, timeZone } = {}) {
  return new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    ...(withTime ? { timeStyle: 'short' } : {}),
    ...(timeZone ? { timeZone } : {}),
  }).format(new Date(iso));
}

export const sourceName = (id) => SOURCES[id]?.name ?? id;

/** FR-05: nofollow default, kecuali sumber yang mewajibkan followed link (Remote OK). */
export const relForSource = (id) =>
  SOURCES[id]?.followLink ? 'noopener noreferrer' : 'noopener noreferrer nofollow';
