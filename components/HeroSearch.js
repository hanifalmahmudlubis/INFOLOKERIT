'use client';

import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, X } from 'lucide-react';
import { useFilters, usePrefersReducedMotion } from '@/lib/useFilters';

const DEBOUNCE_MS = 250;
const EXAMPLES = ['react remote', 'python data engineer', 'devops kubernetes', 'junior frontend', 'laravel', 'qa automation'];

/** Placeholder yang "mengetik" contoh pencarian nyata, lalu menghapusnya. */
function useTypewriter(active) {
  const reduced = usePrefersReducedMotion();
  const [text, setText] = useState('');
  useEffect(() => {
    if (!active) return;
    if (reduced) {
      setText(EXAMPLES[0]);
      return;
    }
    let i = 0;
    let len = 0;
    let dir = 1;
    let timer;
    const tick = () => {
      const word = EXAMPLES[i];
      len += dir;
      setText(word.slice(0, len));
      let wait = dir > 0 ? 75 : 35;
      if (dir > 0 && len === word.length) {
        dir = -1;
        wait = 1600;
      } else if (dir < 0 && len === 0) {
        dir = 1;
        i = (i + 1) % EXAMPLES.length;
        wait = 350;
      }
      timer = setTimeout(tick, wait);
    };
    timer = setTimeout(tick, 900);
    return () => clearTimeout(timer);
  }, [active, reduced]);
  return text;
}

function scrollToResults() {
  document.getElementById('jobs')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

export function SearchField({ value, onChange, onSubmit, onClear, typed, inputRef, disabled }) {
  const [focused, setFocused] = useState(false);
  const showGhost = !value && !focused && typed !== undefined;
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit?.();
      }}
      className="relative flex items-center gap-2 rounded-full border border-cream/15 bg-cream/[0.07] p-1.5 text-left backdrop-blur-md transition-all duration-300 focus-within:border-cream/35 focus-within:bg-cream/[0.11] focus-within:shadow-[0_0_0_6px_rgb(225_212_194/0.06)]"
    >
      <Search className="ml-4 shrink-0 text-cream/50" size={19} strokeWidth={2.2} aria-hidden="true" />
      <label htmlFor="search" className="sr-only">
        Search jobs
      </label>
      <div className="relative min-w-0 flex-1">
        <input
          ref={inputRef}
          id="search"
          type="search"
          value={value}
          disabled={disabled}
          onChange={(e) => onChange?.(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          maxLength={100}
          autoComplete="off"
          enterKeyHint="search"
          placeholder={focused ? 'Role, company or skill' : ''}
          className="min-h-12 w-full bg-transparent px-1 text-base font-medium text-cream placeholder:text-cream/40 focus:outline-none sm:text-lg [&::-webkit-search-cancel-button]:hidden"
        />
        {showGhost && (
          <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-1 flex items-center truncate text-base text-cream/40 sm:text-lg">
            <span className="hidden sm:inline">Try&nbsp;</span>“{typed}
            <span className="caret ml-px inline-block h-5 w-0.5 bg-cream/70" />”
          </span>
        )}
      </div>
      {value && (
        <button
          type="button"
          onClick={onClear}
          aria-label="Clear search"
          className="focus-ring-dark grid size-10 shrink-0 place-items-center rounded-full text-cream/60 hover:bg-cream/10 hover:text-cream"
        >
          <X size={18} aria-hidden="true" />
        </button>
      )}
      <button
        type="submit"
        disabled={disabled}
        className="focus-ring-dark inline-flex min-h-12 shrink-0 items-center gap-2 rounded-full bg-cream px-5 text-sm font-bold text-ink transition-all duration-300 hover:bg-white active:scale-95 sm:px-7"
      >
        <span className="sr-only sm:not-sr-only">Search</span>
        <Search size={18} strokeWidth={2.4} aria-hidden="true" className="sm:hidden" />
      </button>
    </form>
  );
}

function PopularTags({ tags, active, onPick, disabled }) {
  return (
    <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
      <span className="text-sm text-cream/45">Popular:</span>
      {tags.slice(0, 6).map((tag) => {
        const on = active === tag;
        return (
          <button
            key={tag}
            type="button"
            disabled={disabled}
            aria-pressed={on}
            onClick={() => onPick?.(on ? '' : tag)}
            className={`focus-ring-dark inline-flex min-h-8 items-center rounded-full px-3 text-sm font-medium transition-all duration-200 hover:-translate-y-0.5 ${
              on ? 'bg-cream text-ink ring-1 ring-cream' : 'text-cream/70 ring-1 ring-cream/20 hover:bg-cream/10 hover:text-cream'
            }`}
          >
            {tag}
          </button>
        );
      })}
    </div>
  );
}

export default function HeroSearch({ stats }) {
  const { filters, navigate } = useFilters();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(filters.q);
  const inputRef = useRef(null);
  // Nilai q terakhir yang KITA tulis ke URL — untuk membedakan dari Back/Forward atau tautan footer.
  const lastWrittenQ = useRef(filters.q);
  const typed = useTypewriter(!query);

  useEffect(() => {
    if (filters.q !== lastWrittenQ.current) {
      lastWrittenQ.current = filters.q;
      setQuery(filters.q);
    }
  }, [filters.q]);

  // Dari tombol "Cari lowongan" di header saat berada di halaman lain.
  useEffect(() => {
    if (searchParams.get('focus') === '1') inputRef.current?.focus();
  }, [searchParams]);

  const commit = (q, opts) => {
    lastWrittenQ.current = q.trim();
    navigate({ q }, opts);
  };

  // FR-02: debounce 250 ms. `navigate` ikut dependency agar filter lain yang berubah selama jeda tidak tertimpa.
  useEffect(() => {
    if (query.trim() === filters.q) return;
    const t = setTimeout(() => {
      lastWrittenQ.current = query.trim();
      navigate({ q: query }, { push: false });
    }, DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [query, filters.q, navigate]);

  return (
    <>
      <SearchField
        value={query}
        onChange={setQuery}
        onSubmit={() => {
          commit(query);
          scrollToResults();
        }}
        onClear={() => {
          setQuery('');
          commit('');
          inputRef.current?.focus();
        }}
        typed={typed}
        inputRef={inputRef}
      />
      <PopularTags
        tags={stats.topTags}
        active={filters.q.toLowerCase()}
        onPick={(tag) => {
          setQuery(tag);
          commit(tag);
        }}
      />
    </>
  );
}

/** Versi statis untuk HTML awal (sebelum JS membaca URL). Bentuk identik → tanpa layout shift. */
export function HeroSearchFallback({ stats }) {
  return (
    <>
      <SearchField value="" typed="react remote" disabled />
      <PopularTags tags={stats.topTags} active="" disabled />
    </>
  );
}
