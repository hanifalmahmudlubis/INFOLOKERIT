/** Wordmark serif formal (tanpa ikon), seperti logo "Hanif" di referensi. */
export default function Logo({ tone = 'dark' }) {
  return <span className={`whitespace-nowrap font-serif text-[22px] font-bold tracking-tight ${tone === 'dark' ? 'text-cream' : 'text-ink'}`}>Info Loker IT</span>;
}
