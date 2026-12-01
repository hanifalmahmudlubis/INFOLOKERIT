import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildJob,
  classifyCategory,
  computeExpiresAt,
  dedupeJobs,
  dedupHash,
  isEnglishText,
  isITJob,
  normalizeJobType,
  parseSalaryText,
  pruneJobs,
  sanitizeDescription,
  toIndexJob,
  toIsoDate,
  upsertJobs,
} from './lib/normalize.mjs';

const FETCHED = '2026-12-01T06:00:00Z';

function input(overrides = {}) {
  return {
    source: 'jobicy',
    source_job_id: '1',
    title: 'Senior Frontend Engineer (Next.js)',
    company: 'Acme Cloud Tech',
    location: 'Anywhere',
    is_remote: true,
    job_type: 'full-time',
    description_html: '<p>Build apps with React and TypeScript</p>',
    apply_url: 'https://jobicy.com/jobs/1',
    source_url: 'https://jobicy.com/jobs/1',
    posted_at: '2026-11-29T10:30:00+00:00',
    ...overrides,
  };
}

test('filter IT-only menerima posisi IT dan menolak non-IT', () => {
  assert.equal(isITJob({ title: 'Backend Developer (Go)' }), true);
  assert.equal(isITJob({ title: 'Data Engineer' }), true);
  assert.equal(isITJob({ title: 'Account Executive' }), false);
  assert.equal(isITJob({ title: 'Sales Engineer' }), false);
  assert.equal(isITJob({ title: 'Data Entry Clerk' }), false);
  assert.equal(isITJob({ title: 'Platform Specialist', hints: ['Software Development'] }), true);
});

test('filter IT-only: regresi false positive dari data nyata', () => {
  const rejected = [
    ['Chemistry Expert', ['Research & Development', 'Chemistry-Expert']],
    ['Finance Consultant - AI Trainer', ['Finance', 'Data Science']],
    ['Data Analysis Expert - Evaluator', ['Data Science']],
    ['HSE Manager (m/w/d)', []],
    ['Senior Optics and Laser Engineer (f/m/d)', ['Optics']],
    ['Systemtestingenieur – Elektronenmikroskopie', ['Engineering', "master's degree"]],
    ['Product Manager, Discovery - Germany', ['Product Management']],
    ['Video Editor (Contractor)', ['Content Creator']],
  ];
  for (const [title, hints] of rejected) assert.equal(isITJob({ title, hints }), false, title);
  const accepted = [
    ['Forward Deployed Engineer', ['Applied AI']],
    ['Senior Softwareentwickler Backend / Cobol (m/w/d)', ['SW Development & Delivery']],
    ['Fachinformatiker für Daten- und Prozessanalyse (m/w/d)', []],
    ['Senior IT Helpdesk Technician', ['Customer Service']],
    ['Senior Database Administrator', ['Infrastructure Team']],
    ['Sr. AWS Cloud Engineer', ['Developer']],
    ['Senior Engineer (Kubernetes)', []],
  ];
  for (const [title, hints] of accepted) assert.equal(isITJob({ title, hints }), true, title);
});

test('entitas HTML di judul di-decode', () => {
  const job = buildJob(input({ title: 'AI Platform Architect – GenAI &#38; LLM' }), FETCHED);
  assert.equal(job.title, 'AI Platform Architect – GenAI & LLM');
});

test('klasifikasi kategori', () => {
  assert.equal(classifyCategory('QA Automation Engineer'), 'qa');
  assert.equal(classifyCategory('Senior DevOps Engineer'), 'devops');
  assert.equal(classifyCategory('Product Designer (UI/UX)'), 'ui-ux');
  assert.equal(classifyCategory('Machine Learning Engineer'), 'data');
  assert.equal(classifyCategory('Network Security Analyst'), 'network-security');
  assert.equal(classifyCategory('Full Stack Developer'), 'software-engineering');
});

test('tipe kerja dinormalisasi', () => {
  assert.equal(normalizeJobType('full_time'), 'full-time');
  assert.equal(normalizeJobType(['Full-Time']), 'full-time');
  assert.equal(normalizeJobType('Contractor'), 'contract');
  assert.equal(normalizeJobType(['Praktikum']), 'internship');
  assert.equal(normalizeJobType(null), 'unknown');
});

test('parse gaji teks bebas', () => {
  assert.deepEqual(parseSalaryText('$60k - $85k'), { min: 60000, max: 85000, currency: 'USD', period: 'year' });
  assert.deepEqual(parseSalaryText('€50,000 – 70,000 per year'), { min: 50000, max: 70000, currency: 'EUR', period: 'year' });
  assert.equal(parseSalaryText('Competitive').min, null);
  assert.equal(parseSalaryText('').min, null);
});

test('sanitasi HTML membuang script, iframe, style, dan atribut on*', () => {
  const dirty =
    '<p onclick="alert(1)">Halo <b>dunia</b></p><script>alert("x")</script><iframe src="https://evil"></iframe>' +
    '<style>p{}</style><a href="javascript:alert(1)">x</a><a href="https://ok.com" onmouseover="y">ok</a><img src=x onerror=alert(1)>';
  const clean = sanitizeDescription(dirty);
  assert.doesNotMatch(clean, /script|iframe|style|onclick|onerror|onmouseover|javascript:|<img/i);
  assert.match(clean, /<strong>dunia<\/strong>/);
  assert.match(clean, /<a href="https:\/\/ok.com" target="_blank" rel="noopener noreferrer nofollow">ok<\/a>/);
});

test('hanya lowongan berbahasa Inggris dari API yang diterima', () => {
  const de =
    '<p>Wir suchen dich als Entwickler für unser Team. Du arbeitest mit modernen Technologien und bist Teil eines dynamischen Teams. Deine Aufgaben sind die Entwicklung und Wartung unserer Plattform. Wir bieten dir flexible Arbeitszeiten und eine gute Erfahrung.</p>';
  const en =
    '<p>We are looking for a developer to join our team. You will work with modern technologies and be part of a fast moving team. Your experience with React and Node will help us build our platform.</p>';
  assert.equal(isEnglishText(de), false);
  assert.equal(isEnglishText(en), true);
  assert.equal(buildJob(input({ title: 'Softwareentwickler (m/w/d)', description_html: de }), FETCHED), null);
  assert.ok(buildJob(input({ description_html: en }), FETCHED));
  // Lowongan manual (trusted) tidak disaring bahasanya.
  assert.ok(buildJob(input({ title: 'Pengembang Web', trusted: true, description_html: de }), FETCHED));
});

test('HTML ter-escape didecode lalu disanitasi (tag tidak tampil sebagai teks)', () => {
  const clean = sanitizeDescription('&lt;div class="x"&gt;&lt;p&gt;Hello &lt;b&gt;team&lt;/b&gt;&lt;/p&gt;&lt;script&gt;alert(1)&lt;/script&gt;&lt;/div&gt;');
  assert.equal(clean, '<p>Hello <strong>team</strong></p>');
});

test('tanggal: ISO tanpa zona dianggap UTC, Unix detik didukung', () => {
  assert.equal(toIsoDate('2026-11-25T11:26:35'), '2026-11-25T11:26:35Z');
  assert.equal(toIsoDate(1796105629), '2026-12-01T06:13:49Z');
  assert.equal(toIsoDate('bukan tanggal'), null);
});

test('expires_at = min(API expiry, posted + 30 hari)', () => {
  assert.equal(computeExpiresAt('2026-11-01T00:00:00Z', null), '2026-12-01T00:00:00Z');
  assert.equal(computeExpiresAt('2026-11-01T00:00:00Z', '2026-11-10T00:00:00Z'), '2026-11-10T00:00:00Z');
  assert.equal(computeExpiresAt('2026-11-01T00:00:00Z', '2027-05-01T00:00:00Z'), '2026-12-01T00:00:00Z');
});

test('buildJob menghasilkan skema PRD §9.1 dan menolak data invalid', () => {
  const job = buildJob(input({ salary_min: 0, salary_max: 0 }), FETCHED);
  assert.equal(job.id, 'jobicy-1');
  assert.equal(job.location, 'Worldwide');
  assert.equal(job.work_mode, 'remote');
  assert.equal(job.category, 'software-engineering');
  assert.equal(job.salary_min, null, 'gaji 0 → null');
  assert.equal(job.salary_currency, null);
  assert.ok(job.tags.includes('nextjs') && job.tags.includes('react'));
  assert.equal(job.dedup_hash.length, 12);
  assert.equal(buildJob(input({ apply_url: 'ftp://x', source_url: 'javascript:alert(1)' }), FETCHED), null);
  assert.equal(buildJob(input({ title: 'Account Executive' }), FETCHED), null);
});

test('FR-08: duplikat lintas sumber digabung, prioritas yang punya gaji', () => {
  const a = buildJob(input({ source: 'remotive', source_job_id: 'a' }), FETCHED);
  const b = buildJob(input({ source: 'himalayas', source_job_id: 'b', salary_min: 60000, salary_max: 85000 }), FETCHED);
  assert.equal(a.dedup_hash, b.dedup_hash);
  const { jobs, removed } = dedupeJobs([a, b]);
  assert.equal(jobs.length, 1);
  assert.equal(removed, 1);
  assert.equal(jobs[0].source, 'himalayas');
});

test('dedup_hash mengabaikan kapitalisasi, tanda baca, dan sufiks badan usaha', () => {
  assert.equal(dedupHash('Acme Inc.', 'Senior  Engineer!', 'Worldwide'), dedupHash('acme', 'senior engineer', 'worldwide'));
});

test('FR-09: prune lowongan kedaluwarsa dan > 30 hari', () => {
  const now = new Date('2026-12-01T00:00:00Z');
  const fresh = buildJob(input({ source_job_id: 'f', posted_at: '2026-11-28T00:00:00Z' }), FETCHED);
  const old = buildJob(input({ source_job_id: 'o', title: 'Backend Dev', posted_at: '2026-10-01T00:00:00Z' }), FETCHED);
  const expired = buildJob(
    input({ source_job_id: 'e', title: 'QA Engineer', posted_at: '2026-11-20T00:00:00Z', expires_at: '2026-11-25T00:00:00Z' }),
    FETCHED,
  );
  const { jobs, removed } = pruneJobs([fresh, old, expired], now);
  assert.deepEqual(jobs.map((j) => j.source_job_id), ['f']);
  assert.equal(removed, 2);
});

test('upsert idempotent: id sama tidak digandakan, fetched_at saja tidak dihitung berubah', () => {
  const v1 = buildJob(input(), FETCHED);
  const v2 = buildJob(input(), '2026-12-01T12:00:00Z');
  const r1 = upsertJobs([], [v1]);
  const r2 = upsertJobs(r1.jobs, [v2]);
  assert.equal(r2.jobs.length, 1);
  assert.equal(r2.added, 0);
  assert.equal(r2.updated, 0);
});

test('open_to_id: Indonesia, worldwide remote, atau daftar negara memuat Indonesia', () => {
  assert.equal(buildJob(input({ location: 'Anywhere' }), FETCHED).open_to_id, true);
  assert.equal(buildJob(input({ location: 'USA' }), FETCHED).open_to_id, false);
  const longList = ['Albania', 'Argentina', 'Australia', 'Austria', 'Belgium', 'Brazil', 'Canada', 'Chile', 'Germany', 'Indonesia'];
  const j = buildJob(input({ location: longList }), FETCHED);
  assert.equal(j.open_to_id, true, 'Indonesia di akhir daftar panjang tetap terdeteksi walau lokasi dipotong');
  assert.equal(buildJob(input({ location: 'Berlin', is_remote: false }), FETCHED).open_to_id, false);
  assert.equal(buildJob(input({ location: 'Jakarta', is_remote: false }), FETCHED).open_to_id, true);
  assert.equal(buildJob(input({ title: 'PHP Developer - UKRAINE ONLY', location: '' }), FETCHED).open_to_id, false);
  assert.equal(buildJob(input({ location: 'Anywhere', open_to_id: false }), FETCHED).open_to_id, false);
});

test('lowongan manual (trusted) melewati filter IT dan memakai kategori yang diisi', () => {
  const j = buildJob(input({ source: 'manual', title: 'Admin Sistem Informasi', trusted: true, category: 'devops' }), FETCHED);
  assert.ok(j);
  assert.equal(j.category, 'devops');
});

test('index job tidak membawa description_html', () => {
  const idx = toIndexJob(buildJob(input(), FETCHED));
  assert.equal('description_html' in idx, false);
  assert.equal(idx.title, 'Senior Frontend Engineer (Next.js)');
});
