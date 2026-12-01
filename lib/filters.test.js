import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EMPTY_FILTERS, countActiveFilters, filterJobs, filtersToQuery, pageList, paginate, parseFilters, prepareJobs } from './filters.js';
import { formatSalary } from './format.js';

const NOW = new Date('2026-12-01T12:00:00Z').getTime();

function job(i, overrides = {}) {
  return {
    id: `jobicy-${i}`,
    source: 'jobicy',
    title: `Backend Engineer ${i}`,
    company: `Company ${i}`,
    location: 'Worldwide',
    is_remote: true,
    work_mode: 'remote',
    job_type: 'full-time',
    category: 'software-engineering',
    tags: ['nodejs'],
    salary_min: null,
    salary_max: null,
    salary_currency: null,
    salary_period: null,
    source_url: `https://jobicy.com/jobs/${i}`,
    posted_at: new Date(NOW - i * 3600_000).toISOString(),
    expires_at: '2026-12-30T00:00:00Z',
    ...overrides,
  };
}

const f = (patch = {}) => ({ ...EMPTY_FILTERS, ...patch });

test('FR-01: 45 lowongan → 20 per halaman, 3 halaman, urut terbaru', () => {
  const jobs = Array.from({ length: 45 }, (_, i) => job(45 - i)); // sengaja urutan terbalik
  const results = filterJobs(prepareJobs(jobs), f(), NOW);
  const p1 = paginate(results, 1, 20);
  assert.equal(p1.items.length, 20);
  assert.equal(p1.totalPages, 3);
  assert.equal(p1.items[0].id, 'jobicy-1', 'paling baru di atas');
  assert.equal(paginate(results, 3, 20).items.length, 5);
  assert.equal(paginate(results, 99, 20).page, 3, 'halaman di luar batas dijepit');
});

test('FR-02: pencarian kata kunci pada title, company, tags, location', () => {
  const jobs = prepareJobs([
    job(1, { title: 'Python Developer' }),
    job(2, { company: 'PythonCorp' }),
    job(3, { tags: ['python', 'django'] }),
    job(4, { location: 'Python Island' }),
    job(5, { title: 'Java Developer', tags: ['java'] }),
  ]);
  assert.deepEqual(filterJobs(jobs, f({ q: 'python' }), NOW).map((j) => j.id).sort(), ['jobicy-1', 'jobicy-2', 'jobicy-3', 'jobicy-4']);
  assert.deepEqual(filterJobs(jobs, f({ q: 'PYTHON django' }), NOW).map((j) => j.id), ['jobicy-3'], 'multi-kata = AND, case-insensitive');
  assert.equal(filterJobs(jobs, f({ q: 'xyz123abc' }), NOW).length, 0);
});

test('FR-03: filter DevOps + Remote hanya menampilkan lowongan DevOps remote', () => {
  const jobs = prepareJobs([
    job(1, { category: 'devops', work_mode: 'remote' }),
    job(2, { category: 'devops', work_mode: 'onsite', is_remote: false }),
    job(3, { category: 'data', work_mode: 'remote' }),
  ]);
  assert.deepEqual(filterJobs(jobs, f({ cat: ['devops'], mode: ['remote'] }), NOW).map((j) => j.id), ['jobicy-1']);
});

test('FR-03: filter tanggal posting, tipe kerja, sumber', () => {
  const jobs = prepareJobs([
    job(1),
    job(30, { job_type: 'contract' }),
    job(24 * 10, { source: 'himalayas' }),
  ]);
  assert.deepEqual(filterJobs(jobs, f({ date: '24h' }), NOW).map((j) => j.id), ['jobicy-1']);
  assert.equal(filterJobs(jobs, f({ date: '7d' }), NOW).length, 2);
  assert.deepEqual(filterJobs(jobs, f({ type: ['contract'] }), NOW).map((j) => j.id), ['jobicy-30']);
  assert.deepEqual(filterJobs(jobs, f({ src: ['himalayas'] }), NOW).map((j) => j.id), ['jobicy-240']);
});

test('filter "hanya yang mencantumkan gaji"', () => {
  const jobs = prepareJobs([job(1), job(2, { salary_min: 1000, salary_currency: 'USD', salary_period: 'year' }), job(3, { salary_max: 5 })]);
  assert.deepEqual(filterJobs(jobs, f({ salary: true }), NOW).map((j) => j.id), ['jobicy-2', 'jobicy-3']);
  assert.equal(filtersToQuery(f({ salary: true })), 'salary=1');
  assert.equal(parseFilters(new URLSearchParams('salary=1')).salary, true);
  assert.equal(parseFilters(new URLSearchParams('salary=yes')).salary, false);
});

test('Quick tab: Open to Indonesia vs Remote', () => {
  const jobs = prepareJobs([
    job(1, { location: 'Jakarta, Indonesia', work_mode: 'onsite' }),
    job(2, { location: 'Indonesia', work_mode: 'remote' }),
    job(3, { location: 'Worldwide', open_to_id: true }),
    job(4, { location: 'Berlin', work_mode: 'onsite' }),
    job(5, { location: 'United States', work_mode: 'remote', open_to_id: false }),
  ]);
  assert.deepEqual(filterJobs(jobs, f({ tab: 'id' }), NOW).map((j) => j.id), ['jobicy-1', 'jobicy-2', 'jobicy-3']);
  assert.deepEqual(filterJobs(jobs, f({ tab: 'global' }), NOW).map((j) => j.id), ['jobicy-2', 'jobicy-3', 'jobicy-5']);
});

test('FR-11: filter ↔ URL query bolak-balik, nilai tidak valid dibuang', () => {
  const filters = f({ q: 'react', tab: 'global', mode: ['remote'], cat: ['software-engineering', 'data'], date: '7d', page: 2 });
  const qs = filtersToQuery(filters);
  assert.equal(qs, 'q=react&tab=global&mode=remote&cat=software-engineering%2Cdata&date=7d&page=2');
  assert.deepEqual(parseFilters(new URLSearchParams(qs)), filters);
  const dirty = parseFilters(new URLSearchParams('tab=hack&mode=remote,evil,remote&page=-3&date=1y'));
  assert.deepEqual(dirty, f({ mode: ['remote'] }));
  assert.equal(filtersToQuery(EMPTY_FILTERS), '');
  assert.equal(countActiveFilters(f({ mode: ['remote'], cat: ['qa', 'data'], date: '24h' })), 4);
});

test('format gaji ringkas', () => {
  assert.equal(formatSalary({ salary_min: 60000, salary_max: 85000, salary_currency: 'USD', salary_period: 'year' }), '$60k–$85k/yr');
  assert.equal(formatSalary({ salary_min: 3800000, salary_max: null, salary_currency: 'COP', salary_period: 'month' }), 'COP 3.8M/mo');
  assert.equal(formatSalary({ salary_min: 15000000, salary_max: 20000000, salary_currency: 'IDR', salary_period: 'month' }), 'Rp15M–Rp20M/mo');
  assert.equal(formatSalary({ salary_min: null, salary_max: null }), null);
});

test('daftar nomor halaman dengan elipsis', () => {
  assert.deepEqual(pageList(1, 3), [1, 2, 3]);
  assert.deepEqual(pageList(5, 20), [1, '…', 4, 5, 6, '…', 20]);
  assert.deepEqual(pageList(1, 20), [1, 2, '…', 20]);
});
