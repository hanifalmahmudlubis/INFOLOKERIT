'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Menu, Search, X } from 'lucide-react';
import Logo from './Logo';

const LINKS = [
  { href: '/', id: 'home', label: 'Home' },
  { href: '/#jobs', id: 'jobs', label: 'Jobs' },
  { href: '/about', id: 'about', label: 'About' },
];

/** Bagian aktif: di beranda mengikuti scroll (Home ↔ Jobs), di /about selalu About. */
function useActive(pathname) {
  const [section, setSection] = useState('home');
  useEffect(() => {
    if (pathname !== '/') return;
    const el = document.getElementById('jobs');
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setSection(e.isIntersecting || e.boundingClientRect.top < 0 ? 'jobs' : 'home'), {
      rootMargin: '-40% 0px -55% 0px',
    });
    io.observe(el);
    return () => io.disconnect();
  }, [pathname]);
  if (pathname.startsWith('/about')) return 'about';
  if (pathname.startsWith('/jobs')) return 'jobs';
  return section;
}

/** Navbar gelap: logo serif kiri, menu pil bergaris tepi di tengah, tombol cari kanan (seperti referensi). */
export default function Navbar() {
  const pathname = usePathname() || '/';
  const router = useRouter();
  const active = useActive(pathname);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const focusSearch = () => {
    const input = document.getElementById('search');
    if (input) {
      input.scrollIntoView({ behavior: 'smooth', block: 'center' });
      input.focus({ preventScroll: true });
    } else router.push('/?focus=1');
  };

  // Pintasan "/" untuk mencari.
  useEffect(() => {
    const onKey = (e) => {
      const tag = e.target?.tagName;
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target?.isContentEditable) return;
      e.preventDefault();
      focusSearch();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  useEffect(() => setOpen(false), [pathname]);

  return (
    <header
      className={`sticky top-0 z-50 transition-[background-color,box-shadow] duration-500 ${
        scrolled || open ? 'bg-[#1a120a]/90 shadow-[0_1px_0_0_rgb(225_212_194/0.08)] backdrop-blur-xl' : 'bg-[#1a120a]'
      }`}
    >
      <div className="flex h-18 w-full items-center justify-between gap-4 px-5 sm:px-8 md:grid md:grid-cols-[1fr_auto_1fr] lg:px-12">
        <Link href="/" className="focus-ring-dark justify-self-start rounded-lg" aria-label="Info Loker IT home">
          <Logo />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 rounded-full border border-cream/20 p-1 md:flex">
          {LINKS.map((l) => {
            const on = active === l.id;
            return (
              <Link
                key={l.id}
                href={l.href}
                aria-current={on ? 'page' : undefined}
                className={`focus-ring-dark rounded-full px-5 py-2 text-sm font-semibold transition-all duration-300 ${
                  on ? 'bg-cream text-ink' : 'text-cream/75 hover:bg-cream/10 hover:text-cream'
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center justify-self-end gap-2">
          <button
            type="button"
            onClick={focusSearch}
            aria-label="Search jobs"
            className="focus-ring-dark group grid size-10 place-items-center rounded-full text-cream/80 transition-colors duration-300 hover:bg-cream/10 hover:text-cream"
          >
            <Search size={19} strokeWidth={2} aria-hidden="true" className="transition-transform duration-300 group-hover:scale-110" />
          </button>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="focus-ring-dark grid size-10 place-items-center rounded-full text-cream ring-1 ring-cream/20 hover:bg-cream/10 md:hidden"
          >
            {open ? <X size={19} aria-hidden="true" /> : <Menu size={19} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-menu" aria-label="Main (mobile)" className="anim-drop flex flex-col px-5 pb-5 md:hidden">
          {LINKS.map((l) => (
            <Link
              key={l.id}
              href={l.href}
              className={`focus-ring-dark flex min-h-12 items-center rounded-xl px-2 text-lg font-semibold ${active === l.id ? 'text-cream' : 'text-cream/60'}`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
