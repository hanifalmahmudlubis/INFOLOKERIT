import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { getAllJobs, getJobById, getSimilarJobs } from '@/lib/data';
import { CATEGORIES, JOB_TYPES, SITE_NAME, SOURCES, labelOf } from '@/lib/constants';
import { formatDate, formatSalary, relForSource, sourceName } from '@/lib/format';
import { CompanyMonogram } from '@/components/Badges';
import JobCard from '@/components/JobCard';
import ShareButton from '@/components/ShareButton';
import { ReadingProgress, Reveal } from '@/components/Motion';

// Hanya id yang ada saat build yang valid; id lain menghasilkan 404 (lowongan kedaluwarsa otomatis hilang).
export const dynamicParams = false;
const PLACEHOLDER_ID = '__empty';

export function generateStaticParams() {
  const jobs = getAllJobs();
  // Static export menolak array kosong, jadi sediakan satu placeholder yang menghasilkan 404.
  return jobs.length ? jobs.map((j) => ({ id: j.id })) : [{ id: PLACEHOLDER_ID }];
}

function plainExcerpt(html, max = 155) {
  const text = (html || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

/** Data demo dari file contoh XLSX: jangan diindeks & tanpa JSON-LD. */
const isDemo = (job) => String(job.source_job_id).startsWith('demo-');

export async function generateMetadata({ params }) {
  const { id } = await params;
  const job = getJobById(id);
  if (!job) return { title: 'Job not found', robots: { index: false } };
  const title = `${job.title} at ${job.company}`;
  const description = plainExcerpt(job.description_html) || `${job.title} at ${job.company}, ${job.location}.`;
  return {
    title,
    description,
    alternates: { canonical: `/jobs/${job.id}` },
    openGraph: { type: 'article', title, description, url: `/jobs/${job.id}`, siteName: SITE_NAME },
    ...(isDemo(job) ? { robots: { index: false } } : {}),
  };
}

const EMPLOYMENT_TYPE = { 'full-time': 'FULL_TIME', 'part-time': 'PART_TIME', contract: 'CONTRACTOR', internship: 'INTERN' };
const UNIT = { year: 'YEAR', month: 'MONTH', week: 'WEEK', hour: 'HOUR' };
const MODE_LABEL = { remote: 'Remote', hybrid: 'Hybrid', onsite: 'On-site', unknown: '—' };

/**
 * NFR-02: JSON-LD JobPosting HANYA di halaman detail, dengan validThrough.
 * Tidak dipasang untuk sumber yang melarang (Remotive melarang job-nya dikirim ke Google Jobs).
 */
function jobPostingSchema(job) {
  if (!SOURCES[job.source]?.allowJobPostingSchema) return null;
  const isWorldwide = /^worldwide$/i.test(job.location);
  const schema = {
    '@context': 'https://schema.org/',
    '@type': 'JobPosting',
    title: job.title,
    description: job.description_html || job.title,
    datePosted: job.posted_at,
    validThrough: job.expires_at,
    hiringOrganization: { '@type': 'Organization', name: job.company },
    directApply: false,
    identifier: { '@type': 'PropertyValue', name: sourceName(job.source), value: job.source_job_id },
  };
  if (EMPLOYMENT_TYPE[job.job_type]) schema.employmentType = EMPLOYMENT_TYPE[job.job_type];
  if (job.work_mode === 'remote') {
    schema.jobLocationType = 'TELECOMMUTE';
    if (!isWorldwide) schema.applicantLocationRequirements = { '@type': 'Country', name: job.location };
  } else {
    schema.jobLocation = { '@type': 'Place', address: { '@type': 'PostalAddress', addressLocality: job.location } };
  }
  if (job.salary_min != null || job.salary_max != null) {
    schema.baseSalary = {
      '@type': 'MonetaryAmount',
      currency: job.salary_currency,
      value: {
        '@type': 'QuantitativeValue',
        ...(job.salary_min != null ? { minValue: job.salary_min } : {}),
        ...(job.salary_max != null ? { maxValue: job.salary_max } : {}),
        unitText: UNIT[job.salary_period] ?? 'YEAR',
      },
    };
  }
  return schema;
}

function ApplyButton({ job, className = '' }) {
  return (
    <a
      href={job.apply_url}
      target="_blank"
      rel={relForSource(job.source)}
      className={`focus-ring group relative inline-flex min-h-12 items-center justify-center gap-2 overflow-hidden rounded-full bg-accent px-6 text-base font-bold text-cream transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_36px_-14px_rgb(11_23_54/0.6)] active:scale-[0.98] ${className}`}
    >
      {/* Gradasi merek muncul saat hover */}
      <span aria-hidden="true" className="bg-earth-gradient absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
      <span className="relative">Apply on {sourceName(job.source)}</span>
      <ArrowUpRight size={18} strokeWidth={2.4} aria-hidden="true" className="relative transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}

export default async function JobDetailPage({ params }) {
  const { id } = await params;
  const job = getJobById(id);
  if (!job) notFound();

  const schema = isDemo(job) ? null : jobPostingSchema(job);
  const salary = formatSalary(job);
  const similar = getSimilarJobs(job, 3);
  const categoryLabel = labelOf(CATEGORIES, job.category);

  const facts = [
    ['Location', job.location],
    ['Work mode', MODE_LABEL[job.work_mode]],
    ['Type', job.job_type === 'unknown' ? '—' : labelOf(JOB_TYPES, job.job_type)],
    ['Field', categoryLabel],
    ['Salary', salary ?? '—'],
    ['Posted', formatDate(job.posted_at, { timeZone: 'Asia/Jakarta' })],
    ['Closes', formatDate(job.expires_at, { timeZone: 'Asia/Jakarta' })],
  ];

  return (
    <>
      <ReadingProgress />
      {schema && (
        <script
          type="application/ld+json"
          // Escape "<" agar konten tidak bisa menutup tag <script>.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
        />
      )}

      <div className="bg-hero-gradient relative -mt-18 overflow-hidden pt-18">
        <div className="mx-auto max-w-7xl px-5 pb-12 pt-8 sm:px-8 lg:px-12">
          <Link href="/#jobs" className="anim-rise focus-ring inline-flex items-center gap-1.5 rounded-full text-sm font-semibold text-ink/55 hover:text-ink">
            <ArrowLeft size={16} aria-hidden="true" /> All jobs
          </Link>

          <header className="mt-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="flex min-w-0 flex-col gap-5 sm:flex-row sm:items-start">
              <CompanyMonogram name={job.company} size="lg" className="anim-pop self-start" />
              <div className="min-w-0">
                <p className="anim-rise text-base font-semibold text-ink/55" style={{ '--d': '60ms' }}>
                  {job.company}
                </p>
                <h1
                  className="anim-rise mt-1 max-w-3xl font-serif text-4xl font-bold leading-[1.02] text-ink text-balance md:text-6xl"
                  style={{ '--d': '120ms' }}
                >
                  {job.title}
                </h1>
              </div>
            </div>
            <div className="anim-pop hidden shrink-0 items-center gap-3 lg:flex" style={{ '--d': '200ms' }}>
              <ShareButton title={`${job.title} at ${job.company}`} />
              <ApplyButton job={job} />
            </div>
          </header>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-5 pb-28 sm:px-8 lg:px-12 lg:pb-0">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <article aria-label="Job description" className="anim-rise min-w-0 rounded-[1.75rem] bg-white p-6 ring-1 ring-line sm:p-10" style={{ '--d': '220ms' }}>
            {job.description_html ? (
              // description_html SUDAH disanitasi saat fetch (scripts/lib/normalize.mjs, NFR-05).
              <div
                className="prose prose-slate max-w-none text-[15px] leading-relaxed prose-headings:font-serif prose-headings:font-bold prose-headings:text-ink prose-a:text-accent prose-strong:text-ink prose-li:my-1 prose-li:marker:text-accent md:text-base"
                dangerouslySetInnerHTML={{ __html: job.description_html }}
              />
            ) : (
              <p className="text-ink/55">Full description on {sourceName(job.source)}.</p>
            )}
            {job.tags?.length > 0 && (
              <div className="mt-10 flex flex-wrap gap-2 border-t border-line pt-6">
                {job.tags.map((t) => (
                  <Link
                    key={t}
                    href={`/?q=${encodeURIComponent(t)}#jobs`}
                    className="focus-ring rounded-full bg-page px-3 py-1 text-sm font-medium text-ink/65 transition-colors hover:bg-ink hover:text-white"
                  >
                    {t}
                  </Link>
                ))}
              </div>
            )}
          </article>

          <aside aria-label="Job summary" className="anim-rise" style={{ '--d': '280ms' }}>
            <div className="sticky top-24 rounded-[1.75rem] bg-white p-6 ring-1 ring-line">
              <dl className="divide-y divide-line">
                {facts.map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 py-3 text-sm first:pt-0">
                    <dt className="shrink-0 text-ink/55">{k}</dt>
                    <dd className="text-right font-semibold text-ink">{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-5 hidden lg:block">
                <ApplyButton job={job} className="w-full" />
              </div>
              <p className="mt-4 text-center text-xs text-ink/40">
                Via{' '}
                <a href={job.source_url} target="_blank" rel={relForSource(job.source)} className="focus-ring rounded underline underline-offset-2 hover:text-ink">
                  {sourceName(job.source)}
                </a>
                . No fees are charged.
              </p>
            </div>
          </aside>
        </div>

        {similar.length > 0 && (
          <section aria-labelledby="similar-title" className="mt-20">
            <Reveal className="flex items-end justify-between gap-4">
              <h2 id="similar-title" className="font-serif text-4xl font-semibold text-ink">
                Similar jobs
              </h2>
              <Link href={`/?cat=${job.category}#jobs`} className="focus-ring rounded text-sm font-semibold text-accent hover:text-accent-deep">
                See all
              </Link>
            </Reveal>
            <ul className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
              {similar.map((s, i) => (
                <Reveal as="li" key={s.id} delay={i * 90}>
                  <JobCard job={s} />
                </Reveal>
              ))}
            </ul>
          </section>
        )}
      </div>

      {/* Tombol lamar menempel di bawah (mobile) */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/90 p-3 backdrop-blur-xl lg:hidden">
        <ApplyButton job={job} className="w-full" />
      </div>
    </>
  );
}
