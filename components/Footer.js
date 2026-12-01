import Link from 'next/link';
import { ENABLED_SOURCES } from '@/lib/constants';
import { relForSource } from '@/lib/format';
import Logo from './Logo';
import { Reveal } from './Motion';

const LINKS = [
  { href: '/', label: 'Home' },
  { href: '/#jobs', label: 'Jobs' },
  { href: '/?tab=id#jobs', label: 'Open to Indonesia' },
  { href: '/about', label: 'About' },
];

const DOT = { ok: 'bg-taupe', fail: 'bg-red-400' };
const linkCls = 'focus-ring-dark rounded text-sm text-cream/70 transition-colors duration-200 hover:text-cream';

export default function Footer({ stats, status }) {
  return (
    <footer className="bg-footer-gradient relative mt-28 overflow-hidden text-cream">
      <div className="relative w-full px-5 pb-8 pt-16 sm:px-8 lg:px-12">
        <Reveal className="grid grid-cols-1 gap-12 md:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr]">
          <div>
            <Logo tone="dark" />
            <p className="mt-6 max-w-sm font-serif text-3xl font-bold leading-tight text-cream">IT job openings from official sources.</p>
            <p className="mt-3 text-sm text-cream/55">Info Loker IT is not an employer and does not charge any fees.</p>
          </div>

          <nav aria-labelledby="f-links">
            <h2 id="f-links" className="text-[11px] font-bold tracking-[0.18em] text-taupe">
              EXPLORE
            </h2>
            <ul className="mt-5 space-y-3">
              {LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className={linkCls}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="text-[11px] font-bold tracking-[0.18em] text-taupe">SOURCES</h2>
            <ul className="mt-5 space-y-3">
              {ENABLED_SOURCES.map((s) => {
                const st = status.sources?.[s.id]?.status;
                return (
                  <li key={s.id} className="flex items-center justify-between gap-3 text-sm">
                    <span className="flex items-center gap-2.5">
                      <span
                        role="img"
                        aria-label={st === 'ok' ? 'synced' : st === 'fail' ? 'sync failed' : 'not synced yet'}
                        className={`size-1.5 rounded-full ${DOT[st] ?? 'bg-greige/50'}`}
                      />
                      {s.internal ? (
                        <span className="text-cream/70">{s.name}</span>
                      ) : (
                        <a href={s.homepage} target="_blank" rel={relForSource(s.id)} className={linkCls}>
                          {s.name}
                        </a>
                      )}
                    </span>
                    <span className="tabular-nums text-cream/40">{stats.bySource[s.id] ?? 0}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </Reveal>

        {/* Wordmark besar sebagai penutup */}
        <p aria-hidden="true" className="mt-16 select-none whitespace-nowrap font-serif text-[14vw] font-bold leading-[0.8] text-cream/[0.05]">
          Info Loker IT
        </p>
        <div className="mt-6 flex flex-col gap-2 border-t border-cream/10 pt-6 text-xs text-cream/45 sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} Info Loker IT</p>
          <p>Data from public APIs. No tracking cookies.</p>
        </div>
      </div>
    </footer>
  );
}
