import Link from 'next/link';
import { ArrowUpRight, Ban, Link2, Search, ShieldCheck, Sparkles, MousePointerClick } from 'lucide-react';
import { getHomeStats, getSyncStatus } from '@/lib/data';
import { ENABLED_SOURCES } from '@/lib/constants';
import { formatDate, relForSource } from '@/lib/format';
import { CountUp, Reveal } from '@/components/Motion';

export const metadata = {
  title: 'About',
  description: 'How Info Loker IT collects IT jobs from trusted job boards, and how to apply safely.',
  alternates: { canonical: '/about' },
};

// Urutan nyata (ambil → rapikan → lamar), jadi diberi nomor.
const STEPS = [
  { icon: Search, title: 'Collection', body: 'Listings are retrieved from official job board APIs every six hours.' },
  { icon: Sparkles, title: 'Curation', body: 'Only IT positions in English are kept. Duplicates and expired posts are removed.' },
  { icon: MousePointerClick, title: 'Application', body: 'Applications are submitted directly on the original job board.' },
];

const SAFETY = [
  { icon: Ban, title: 'Never pay an application fee' },
  { icon: Link2, title: 'Apply through official websites only' },
  { icon: ShieldCheck, title: 'Be cautious of offers without an interview' },
];

const STATUS = {
  ok: ['Synced', 'bg-accent/10 text-accent-deep'],
  fail: ['Failed', 'bg-red-50 text-red-700'],
};

export default function AboutPage() {
  const stats = getHomeStats();
  const status = getSyncStatus();
  const max = Math.max(1, ...ENABLED_SOURCES.map((s) => stats.bySource[s.id] ?? 0));

  return (
    <>
      <section className="bg-hero-gradient relative -mt-18 overflow-hidden pt-18">
        <div className="grid w-full grid-cols-1 items-center gap-10 px-5 pb-16 pt-12 sm:px-8 lg:grid-cols-[1.1fr_1fr] lg:px-12 lg:pb-24 lg:pt-20">
          <div>
            <h1 className="font-serif text-[clamp(2.75rem,5.5vw,5rem)] font-bold leading-[1.05] text-ink">
              {['About', 'Info Loker IT'].map((t, i) => (
                <span key={t} className="block overflow-hidden pb-[0.08em]">
                  <span className={`anim-line block ${i === 1 ? 'text-earth-gradient' : ''}`} style={{ '--d': `${100 + i * 150}ms` }}>
                    {t}
                  </span>
                </span>
              ))}
            </h1>
            <p className="anim-rise mt-6 max-w-md text-lg text-ink/70" style={{ '--d': '450ms' }}>
              A directory of IT job openings collected from {ENABLED_SOURCES.length} official sources.
            </p>
          </div>

          {/* Panel hijau seperti banner "Your Daily Escape" di referensi */}
          <div className="anim-pop bg-earth-gradient relative overflow-hidden rounded-[2rem] p-8 text-cream sm:p-10" style={{ '--d': '300ms' }}>
            <div aria-hidden="true" className="absolute -right-16 -top-16 size-64 rounded-full border border-cream/15" />
            <div aria-hidden="true" className="absolute -right-4 -top-4 size-40 rounded-full border border-cream/15" />
            <dl className="relative grid grid-cols-2 gap-8">
              {[
                ['Open jobs', stats.total],
                ['Open to Indonesia', stats.openToId],
                ['Sources', ENABLED_SOURCES.length],
                ['Hours per refresh', 6],
              ].map(([label, value]) => (
                <div key={label} className="flex flex-col-reverse">
                  <dt className="mt-1 text-sm text-cream/70">{label}</dt>
                  <dd className="font-serif text-5xl font-bold leading-none">
                    <CountUp value={value} />
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* Cara kerja */}
      <section aria-labelledby="how-title" className="w-full px-5 pt-20 sm:px-8 lg:px-12">
        <Reveal>
          <h2 id="how-title" className="font-serif text-5xl font-bold text-ink">
            How It Works
          </h2>
        </Reveal>
        <ol className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          {STEPS.map(({ icon: Icon, title, body }, i) => (
            <Reveal
              as="li"
              key={title}
              delay={i * 130}
              className="group relative overflow-hidden rounded-[1.75rem] bg-white p-7 ring-1 ring-line transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_30px_60px_-30px_rgb(41_28_14/0.4)]"
            >
              <span aria-hidden="true" className="absolute -right-2 -top-6 font-serif text-[7rem] font-bold leading-none text-cream transition-colors duration-500 group-hover:text-taupe/40">
                {i + 1}
              </span>
              <span className="relative grid size-12 place-items-center rounded-full bg-accent text-cream transition-transform duration-500 group-hover:rotate-12">
                <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
              </span>
              <h3 className="relative mt-6 font-serif text-3xl font-bold text-ink">{title}</h3>
              <p className="relative mt-2 text-ink/65">{body}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* Sumber */}
      <section aria-labelledby="sources-title" className="w-full px-5 pt-24 sm:px-8 lg:px-12">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="sources-title" className="font-serif text-5xl font-bold text-ink">
            Data Sources
          </h2>
          {status.last_sync && (
            <p className="text-sm text-ink/55">Last sync {formatDate(status.last_sync, { withTime: true, timeZone: 'Asia/Jakarta' })} WIB</p>
          )}
        </Reveal>
        <ul className="mt-10 grid grid-cols-[repeat(auto-fill,minmax(min(100%,15rem),1fr))] gap-5">
          {ENABLED_SOURCES.map((s, i) => {
            const n = stats.bySource[s.id] ?? 0;
            const st = STATUS[status.sources?.[s.id]?.status] ?? ['Waiting', 'bg-cream/70 text-cocoa'];
            const card = (
              <>
                <div className="flex items-start justify-between gap-3">
                  <p className="font-serif text-2xl font-bold text-ink">{s.name}</p>
                  {!s.internal && (
                    <ArrowUpRight size={18} aria-hidden="true" className="text-ink/30 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
                  )}
                </div>
                <p className="mt-6 font-serif text-4xl font-bold text-accent-deep">{n}</p>
                <p className="text-sm text-ink/55">jobs</p>
                <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-page">
                  <div className="h-full rounded-full bg-earth-gradient" style={{ width: `${(n / max) * 100}%` }} />
                </div>
                <span className={`mt-4 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${st[1]}`}>{st[0]}</span>
              </>
            );
            const cls =
              'group block h-full rounded-[1.75rem] bg-white p-6 ring-1 ring-line transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_30px_60px_-30px_rgb(41_28_14/0.4)]';
            return (
              <Reveal as="li" key={s.id} delay={i * 80}>
                {s.internal ? (
                  <div className={cls}>{card}</div>
                ) : (
                  <a href={s.homepage} target="_blank" rel={relForSource(s.id)} className={`focus-ring ${cls}`}>
                    {card}
                  </a>
                )}
              </Reveal>
            );
          })}
        </ul>
      </section>

      {/* Aman melamar */}
      <section aria-labelledby="safe-title" className="w-full px-5 pt-24 sm:px-8 lg:px-12">
        <Reveal className="bg-earth-gradient relative overflow-hidden rounded-[2rem] px-8 py-12 text-cream sm:px-12">
          <div aria-hidden="true" className="absolute -bottom-24 -left-10 size-72 rounded-full border border-cream/10" />
          <div className="relative grid grid-cols-1 gap-10 lg:grid-cols-[1fr_2fr] lg:items-center">
            <h2 id="safe-title" className="font-serif text-5xl font-bold leading-none">
              Apply Safely
            </h2>
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {SAFETY.map(({ icon: Icon, title }) => (
                <li key={title} className="group flex items-center gap-3 rounded-2xl bg-cream/10 p-4 ring-1 ring-cream/15 transition-colors duration-300 hover:bg-cream/15">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-cream text-accent-deep transition-transform duration-300 group-hover:scale-110">
                    <Icon size={18} strokeWidth={1.9} aria-hidden="true" />
                  </span>
                  <span className="text-sm font-semibold">{title}</span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
        <p className="mt-6 text-center text-sm text-ink/50">
          Info Loker IT is not an employer and does not charge any fees.{' '}
          <Link href="/#jobs" className="focus-ring rounded font-semibold text-accent underline-offset-2 hover:underline">
            View openings
          </Link>
        </p>
      </section>
    </>
  );
}
