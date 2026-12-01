import Link from 'next/link';

export const metadata = {
  title: 'Page not found',
  robots: { index: false },
};

export default function NotFound() {
  return (
    <section className="bg-hero-gradient relative -mt-18 overflow-hidden px-4 pb-24 pt-40 text-center">
      <p className="anim-pop text-earth-gradient font-serif text-[8rem] font-extrabold leading-none tracking-tighter sm:text-[11rem]">404</p>
      <h1 className="anim-rise mt-2 font-serif text-4xl font-bold text-ink" style={{ '--d': '120ms' }}>
        Page Not Found
      </h1>
      <p className="anim-rise mt-2 text-ink/55" style={{ '--d': '180ms' }}>
        This listing may have expired or been removed.
      </p>
      <Link
        href="/#jobs"
        className="anim-rise focus-ring mt-8 inline-flex min-h-11 items-center rounded-full bg-accent px-6 text-sm font-semibold text-cream transition-colors hover:bg-accent-deep"
        style={{ '--d': '240ms' }}
      >
        View openings
      </Link>
    </section>
  );
}
