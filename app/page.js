import { Suspense } from 'react';
import HeroSearch, { HeroSearchFallback } from '@/components/HeroSearch';
import JobGrid, { JobGridFallback } from '@/components/JobGrid';
import { Reveal } from '@/components/Motion';
import { getHomeStats } from '@/lib/data';

// Teks raksasa di latar (seperti "HANIF" di referensi), digandakan agar berjalan tanpa putus.
const BACKDROP = Array.from({ length: 4 }, (_, i) => i);

export default function HomePage() {
  const stats = getHomeStats();

  return (
    <>
      {/* ---------- Home ---------- */}
      <section id="home" aria-labelledby="hero-title" className="bg-hero-dark relative isolate overflow-hidden text-cream">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-1/2 -z-10 -translate-y-1/2 select-none">
          <div className="anim-marquee flex w-max">
            {BACKDROP.map((i) => (
              <span key={i} className="px-[3vw] text-[19vw] font-extrabold uppercase leading-none tracking-[-0.04em] text-cream/[0.045]">
                IT Careers
              </span>
            ))}
          </div>
        </div>
        {/* Sorot cahaya hangat di tengah, pengganti foto pada referensi */}
        <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-[45%] -z-10 -ml-[18rem] -mt-[18rem]">
          <div className="anim-glow size-[36rem] rounded-full bg-cocoa/30 blur-[110px]" />
        </div>

        <div className="flex min-h-[calc(100svh-4.5rem)] flex-col items-center justify-center px-5 pb-28 pt-10 text-center sm:px-8">
          <h1 id="hero-title" className="text-[clamp(2.75rem,6.6vw,6.25rem)] font-bold leading-[1.04] tracking-[-0.035em]">
            <span className="block overflow-hidden pb-[0.08em]">
              <span className="anim-line block text-white" style={{ '--d': '150ms' }}>
                Find your next
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.08em]">
              <span className="anim-line text-cream-gradient block" style={{ '--d': '320ms' }}>
                IT career.
              </span>
            </span>
          </h1>

          <div className="anim-pop mt-10 w-full max-w-2xl" style={{ '--d': '560ms' }}>
            <Suspense fallback={<HeroSearchFallback stats={stats} />}>
              <HeroSearch stats={stats} />
            </Suspense>
          </div>
        </div>

        {/* Indikator scroll berbentuk mouse */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2">
          <a
            href="#jobs"
            aria-label="Scroll to job listings"
            className="anim-rise focus-ring-dark grid h-11 w-7 justify-items-center rounded-full border-2 border-cream/30 pt-2 transition-colors hover:border-cream/60"
            style={{ '--d': '900ms' }}
          >
            <span className="anim-scroll-dot block size-1.5 rounded-full bg-cream" />
          </a>
        </div>
      </section>

      {/* ---------- Jobs ---------- */}
      <section id="jobs" aria-labelledby="jobs-title" className="scroll-mt-18 px-5 pt-20 sm:px-8 lg:px-12">
        <Reveal className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2 id="jobs-title" className="font-serif text-5xl font-bold leading-none text-ink sm:text-6xl">
            Latest Openings
          </h2>
          <p className="text-sm text-ink/55">{stats.total.toLocaleString('en-US')} positions, newest first</p>
        </Reveal>
        <Suspense fallback={<JobGridFallback />}>
          <JobGrid />
        </Suspense>
      </section>
    </>
  );
}
