import { CATEGORIES, JOB_TYPES, labelOf } from '@/lib/constants';
import { formatSalary } from '@/lib/format';

// Badge netral: satu gaya, warna hanya untuk "Remote" (biru) agar halaman tetap tenang.
const base = 'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold leading-none';
const neutral = `${base} bg-page text-ink/65`;

export function CategoryBadge({ category }) {
  const c = CATEGORIES.find((x) => x.id === category);
  return <span className={neutral}>{c?.short ?? labelOf(CATEGORIES, category)}</span>;
}

const MODE = { remote: 'Remote', hybrid: 'Hybrid', onsite: 'On-site' };

export function WorkModeBadge({ mode }) {
  if (!MODE[mode]) return null;
  return <span className={mode === 'remote' ? `${base} bg-accent/10 text-accent-deep` : neutral}>{MODE[mode]}</span>;
}

export function SalaryBadge({ job }) {
  const salary = formatSalary(job);
  return salary ? <span className={`${base} bg-cream/60 tabular-nums text-cocoa`}>{salary}</span> : null;
}

export function JobTypeBadge({ type }) {
  if (!type || type === 'unknown') return null;
  return <span className={neutral}>{labelOf(JOB_TYPES, type)}</span>;
}

export function TechTag({ children }) {
  return <span className="text-xs font-medium text-ink/40">#{children}</span>;
}

// Monogram perusahaan: inisial dengan warna lembut yang stabil (tanpa logo pihak ketiga — ToS Remote OK).
const MONO_TINTS = ['bg-accent/12 text-accent-deep', 'bg-cocoa/12 text-cocoa', 'bg-taupe/25 text-ink', 'bg-greige/40 text-ink', 'bg-cream text-cocoa'];

function initials(name) {
  const words = String(name || '?')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean);
  return ((words[0]?.[0] ?? '?') + (words[1]?.[0] ?? '')).toUpperCase();
}

function hash(s) {
  let h = 0;
  for (const ch of String(s)) h = (h * 31 + ch.codePointAt(0)) >>> 0;
  return h;
}

export function CompanyMonogram({ name, size = 'md', className = '' }) {
  const dims = size === 'lg' ? 'size-14 rounded-2xl text-lg' : 'size-10 rounded-xl text-xs';
  return (
    <span aria-hidden="true" className={`grid shrink-0 place-items-center font-extrabold ${dims} ${MONO_TINTS[hash(name) % MONO_TINTS.length]} ${className}`}>
      {initials(name)}
    </span>
  );
}
