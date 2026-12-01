'use client';

import { useId, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { CATEGORIES, DATE_RANGES, ENABLED_SOURCES, JOB_TYPES, WORK_MODES } from '@/lib/constants';

/** Chip toggle (pilihan ganda). */
export function Chips({ options, selected, counts, onToggle }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = selected.includes(o.id);
        const n = counts?.[o.id];
        return (
          <button
            key={o.id}
            type="button"
            aria-pressed={on}
            onClick={() => onToggle(o.id)}
            className={`focus-ring inline-flex min-h-10 items-center gap-1.5 rounded-full px-3.5 text-sm font-semibold ring-1 transition-all duration-200 active:scale-95 ${
              on ? 'bg-accent text-cream ring-accent' : 'bg-white text-ink/75 ring-line hover:ring-ink/25'
            }`}
          >
            {on && <Check size={14} strokeWidth={3} aria-hidden="true" />}
            {o.label ?? o.name}
            {n != null && <span className={`text-xs tabular-nums ${on ? 'text-cream/70' : 'text-ink/40'}`}>{n}</span>}
          </button>
        );
      })}
    </div>
  );
}

/** Daftar pilihan bergaya baris dengan kotak centang. */
export function CheckList({ options, selected, counts, onToggle, tinted = false }) {
  return (
    <ul className="space-y-1">
      {options.map((o) => {
        const on = selected.includes(o.id);
        return (
          <li key={o.id}>
            <label
              className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-2.5 text-sm transition-colors duration-150 ${
                on ? 'bg-accent/10 text-ink' : 'text-ink/75 hover:bg-page'
              }`}
            >
              <input type="checkbox" checked={on} onChange={() => onToggle(o.id)} className="focus-ring size-4 shrink-0 rounded accent-[#6E473B]" />
              <span className={`flex-1 ${on ? 'font-semibold' : ''}`}>{o.label ?? o.name}</span>
              {counts && <span className="text-xs tabular-nums text-ink/40">{counts[o.id] ?? 0}</span>}
            </label>
          </li>
        );
      })}
    </ul>
  );
}

export function DateSegment({ value, onChange }) {
  return (
    <div role="radiogroup" aria-label="Posted" className="grid grid-cols-2 gap-1 rounded-2xl bg-page p-1 ring-1 ring-line">
      {DATE_RANGES.map((d) => {
        const on = value === d.id;
        return (
          <button
            key={d.id || 'all'}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(d.id)}
            className={`focus-ring min-h-10 rounded-xl px-2 text-sm font-semibold transition-all duration-200 ${
              on ? 'bg-white text-ink shadow-sm ring-1 ring-line' : 'text-ink/55 hover:text-ink'
            }`}
          >
            {d.short ?? d.label}
          </button>
        );
      })}
    </div>
  );
}

export function SalarySwitch({ checked, onChange, label = 'Only jobs that show salary', compact = false }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`focus-ring flex items-center gap-3 text-left text-sm font-semibold ${
        compact
          ? `min-h-10 rounded-full px-3.5 ring-1 transition-colors duration-200 ${checked ? 'bg-ink text-white ring-ink' : 'text-ink/65 ring-transparent hover:bg-page hover:text-ink'}`
          : 'w-full justify-between rounded-xl text-ink/75'
      }`}
    >
      <span>{label}</span>
      <span aria-hidden="true" className={`relative h-6 w-11 shrink-0 rounded-full transition-colors duration-300 ${checked ? 'bg-cocoa' : 'bg-greige'}`}>
        <span
          className={`absolute left-0.5 top-0.5 size-5 rounded-full bg-white shadow transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
            checked ? 'translate-x-5' : ''
          }`}
        />
      </span>
    </button>
  );
}

/** Bagian filter yang bisa dilipat (drawer mobile). Tinggi dianimasikan dengan grid-template-rows. */
function Section({ title, activeCount = 0, defaultOpen = true, children }) {
  const [open, setOpen] = useState(defaultOpen);
  const id = useId();
  return (
    <div className="border-t border-line py-4 first:border-t-0 first:pt-0">
      <h3>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls={id}
          className="focus-ring flex w-full items-center gap-2 rounded-md text-left text-base font-bold text-ink"
        >
          <span className="flex-1">{title}</span>
          {activeCount > 0 && <span className="rounded-full bg-ink px-2 text-xs font-bold tabular-nums text-white">{activeCount}</span>}
          <ChevronDown size={18} aria-hidden="true" className={`text-ink/40 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
        </button>
      </h3>
      <div
        id={id}
        inert={!open}
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out-soft ${
          open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="pt-3">{children}</div>
        </div>
      </div>
    </div>
  );
}

/** Panel filter lengkap untuk drawer mobile. */
export default function FilterPanel({ filters, onChange, counts }) {
  const toggle = (key, value) => {
    const list = filters[key];
    onChange({ [key]: list.includes(value) ? list.filter((v) => v !== value) : [...list, value] });
  };
  return (
    <div>
      <Section title="Field" activeCount={filters.cat.length}>
        <CheckList options={CATEGORIES} selected={filters.cat} counts={counts?.cat} onToggle={(v) => toggle('cat', v)} />
      </Section>
      <Section title="Work mode" activeCount={filters.mode.length}>
        <Chips options={WORK_MODES} selected={filters.mode} counts={counts?.mode} onToggle={(v) => toggle('mode', v)} />
      </Section>
      <Section title="Type" activeCount={filters.type.length}>
        <Chips options={JOB_TYPES} selected={filters.type} counts={counts?.type} onToggle={(v) => toggle('type', v)} />
      </Section>
      <Section title="Posted" activeCount={filters.date ? 1 : 0}>
        <DateSegment value={filters.date} onChange={(date) => onChange({ date })} />
      </Section>
      <Section title="Salary" activeCount={filters.salary ? 1 : 0}>
        <SalarySwitch checked={filters.salary} onChange={(salary) => onChange({ salary })} />
      </Section>
      <Section title="Source" activeCount={filters.src.length} defaultOpen={false}>
        <CheckList options={ENABLED_SOURCES} selected={filters.src} counts={counts?.src} onToggle={(v) => toggle('src', v)} />
      </Section>
    </div>
  );
}
