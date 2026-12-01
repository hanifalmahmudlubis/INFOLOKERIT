'use client';

import Link from 'next/link';
import { MapPin, Plus } from 'lucide-react';
import { CompanyMonogram } from './Badges';
import { CATEGORIES, JOB_TYPES, labelOf } from '@/lib/constants';
import { formatSalary, relForSource, relativeTime, sourceName } from '@/lib/format';
import { useNow } from '@/lib/useFilters';

const DAY_MS = 86_400_000;
const MODE = { remote: 'Remote', hybrid: 'Hybrid', onsite: 'On-site' };

/** Warna pita atas per bidang — gradasi lembut dari palet tanah. */
const BAND = {
  'software-engineering': 'from-[#e9e1d4] to-[#d8cbb8]',
  data: 'from-[#ebe3d9] to-[#d6c6b5]',
  devops: 'from-[#e7ddd2] to-[#cdb9a9]',
  qa: 'from-[#ece4d6] to-[#dccdb4]',
  'ui-ux': 'from-[#eadcd4] to-[#d4bfb3]',
  'network-security': 'from-[#e5dcd3] to-[#c9b8a8]',
  'other-it': 'from-[#e8e3dc] to-[#d2cbc1]',
};

/**
 * Kartu lowongan: pita perusahaan (seperti foto produk di referensi), lalu judul, lokasi,
 * ringkasan pekerjaan, skill, dan gaji + tombol bulat.
 */
export default function JobCard({ job, style, className = '' }) {
  const now = useNow();
  const salary = formatSalary(job);
  const isNew = now != null && now - new Date(job.posted_at).getTime() < DAY_MS;
  const isDemo = job.id.startsWith('manual-demo-');
  const field = CATEGORIES.find((c) => c.id === job.category);
  const meta = [MODE[job.work_mode], job.job_type !== 'unknown' ? labelOf(JOB_TYPES, job.job_type) : null].filter(Boolean);

  return (
    <article
      style={style}
      className={`group relative flex h-full flex-col overflow-hidden rounded-[1.75rem] bg-white shadow-[0_1px_0_rgb(41_28_14/0.06),0_12px_32px_-24px_rgb(41_28_14/0.35)] ring-1 ring-line transition-[transform,box-shadow] duration-500 ease-out-soft hover:-translate-y-1.5 hover:shadow-[0_30px_60px_-30px_rgb(41_28_14/0.45)] ${className}`}
    >
      {/* Pita atas */}
      <div className={`relative flex h-24 items-end bg-gradient-to-br px-5 pb-4 ${BAND[job.category] ?? BAND['other-it']}`}>
        <CompanyMonogram
          name={job.company}
          className="shadow-sm ring-4 ring-white/70 transition-transform duration-500 ease-out-soft group-hover:-rotate-6 group-hover:scale-110"
        />
        <p className="ml-3 min-w-0 truncate text-sm font-semibold text-ink/75">{job.company}</p>
        <span className="absolute right-4 top-4">
          {isDemo ? (
            <span className="rounded-full bg-white/80 px-2.5 py-1 text-[11px] font-bold text-ink/50">Demo</span>
          ) : isNew ? (
            <span className="rounded-full bg-accent px-2.5 py-1 text-[11px] font-bold text-cream">New</span>
          ) : (
            <time dateTime={job.posted_at} className="rounded-full bg-white/70 px-2.5 py-1 text-[11px] font-semibold text-ink/60">
              {now ? relativeTime(job.posted_at, now) : ''}
            </time>
          )}
        </span>
      </div>

      <div className="flex flex-1 flex-col px-5 pb-5 pt-4">
        <p className="text-xs font-semibold text-cocoa">{field?.label}</p>
        <h3 className="mt-1 font-serif text-[1.45rem] font-bold leading-[1.1] text-ink transition-colors duration-300 group-hover:text-accent-deep">
          {/* Stretched link: seluruh kartu bisa diklik menuju detail. */}
          <Link
            href={`/jobs/${job.id}`}
            className="line-clamp-2 after:absolute after:inset-0 after:rounded-[1.75rem] after:content-[''] focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-accent"
          >
            {job.title}
          </Link>
        </h3>
        <p className="mt-2 flex items-center gap-1.5 text-sm text-ink/60">
          <MapPin size={14} strokeWidth={1.8} aria-hidden="true" className="shrink-0" />
          <span className="truncate">{job.location}</span>
          {meta.length > 0 && <span className="shrink-0 text-ink/35">/ {meta.join(', ')}</span>}
        </p>

        {job.excerpt && <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-ink/65">{job.excerpt}</p>}

        {job.tags?.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Skills">
            {job.tags.slice(0, 4).map((t) => (
              <li key={t} className="rounded-full bg-page px-2.5 py-1 text-xs font-semibold text-ink/70 ring-1 ring-line">
                {t}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <div className="min-w-0">
            {salary ? (
              <p className="text-base font-extrabold tabular-nums text-accent-deep">{salary}</p>
            ) : (
              <span />
            )}
            <a
              href={job.source_url}
              target="_blank"
              rel={relForSource(job.source)}
              className="focus-ring relative z-10 rounded text-xs text-ink/45 hover:text-ink"
            >
              via {sourceName(job.source)}
            </a>
          </div>
          <span
            aria-hidden="true"
            className="grid size-10 shrink-0 place-items-center rounded-full bg-accent text-cream transition-all duration-500 ease-out-soft group-hover:rotate-90 group-hover:bg-accent-deep group-hover:shadow-[0_10px_24px_-10px_rgb(44_68_32/0.9)]"
          >
            <Plus size={18} strokeWidth={2.4} />
          </span>
        </div>
      </div>
    </article>
  );
}
