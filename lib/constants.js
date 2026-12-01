// Konstanta bersama: dipakai oleh aplikasi Next.js DAN skrip fetcher (scripts/).
// Jangan import modul khusus browser/Node di file ini.

export const SITE_NAME = 'Info Loker IT';
export const SITE_TAGLINE = 'IT jobs, remote & Indonesia';
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://info-loker-it.vercel.app').replace(/\/$/, '');

export const PAGE_SIZE = 24;
export const MAX_AGE_DAYS = 30;

/**
 * Daftar sumber API.
 * - enabled: false → tidak di-fetch & tidak tampil di filter.
 * - followLink: true → link ke sumber TANPA `nofollow` (wajib untuk Remote OK sesuai ToS).
 */
export const SOURCES = {
  remotive: {
    id: 'remotive',
    name: 'Remotive',
    homepage: 'https://remotive.com',
    docs: 'https://remotive.com/api-documentation',
    enabled: true,
    followLink: false,
    // Remotive melarang job-nya dikirim ke Google Jobs → jangan pasang JSON-LD JobPosting.
    allowJobPostingSchema: false,
  },
  remoteok: {
    id: 'remoteok',
    name: 'Remote OK',
    homepage: 'https://remoteok.com',
    docs: 'https://remoteok.com/api',
    enabled: true,
    followLink: true,
    allowJobPostingSchema: true,
  },
  arbeitnow: {
    id: 'arbeitnow',
    name: 'Arbeitnow',
    homepage: 'https://www.arbeitnow.com',
    docs: 'https://www.arbeitnow.com/blog/job-board-api',
    enabled: true,
    followLink: false,
    allowJobPostingSchema: true,
  },
  jobicy: {
    id: 'jobicy',
    name: 'Jobicy',
    homepage: 'https://jobicy.com',
    docs: 'https://jobi.cy/apidocs',
    enabled: true,
    followLink: false,
    allowJobPostingSchema: true,
  },
  himalayas: {
    id: 'himalayas',
    name: 'Himalayas',
    homepage: 'https://himalayas.app',
    docs: 'https://himalayas.app/docs/remote-jobs-api',
    enabled: true,
    followLink: false,
    allowJobPostingSchema: true,
  },
  manual: {
    id: 'manual',
    name: 'Curated',
    homepage: '/#jobs',
    docs: 'data/manual-jobs.xlsx',
    // Lowongan kurasi manual (XLSX). Tautan Lamar langsung ke situs perusahaan.
    enabled: true,
    followLink: false,
    allowJobPostingSchema: true,
    internal: true,
  },
  careerjet: {
    id: 'careerjet',
    name: 'Careerjet',
    homepage: 'https://www.careerjet.id',
    docs: 'https://www.careerjet.id/partners/api',
    // Dinonaktifkan di MVP: link afiliasi melanggar kebijakan non-komersial Vercel Hobby
    // dan API-nya mensyaratkan user_ip/user_agent real-time (lihat PRD §4.2 & §18).
    enabled: false,
    followLink: false,
    allowJobPostingSchema: true,
  },
};

export const ENABLED_SOURCES = Object.values(SOURCES).filter((s) => s.enabled);

export const CATEGORIES = [
  { id: 'software-engineering', label: 'Software Engineering', short: 'Software' },
  { id: 'data', label: 'Data & AI', short: 'Data' },
  { id: 'devops', label: 'DevOps & Cloud', short: 'DevOps' },
  { id: 'qa', label: 'QA & Testing', short: 'QA' },
  { id: 'ui-ux', label: 'UI/UX Design', short: 'UI/UX' },
  { id: 'network-security', label: 'Security & Network', short: 'Security' },
  { id: 'other-it', label: 'Other IT', short: 'Other' },
];

export const WORK_MODES = [
  { id: 'remote', label: 'Remote' },
  { id: 'hybrid', label: 'Hybrid' },
  { id: 'onsite', label: 'Onsite' },
];

export const JOB_TYPES = [
  { id: 'full-time', label: 'Full-time' },
  { id: 'contract', label: 'Contract' },
  { id: 'part-time', label: 'Part-time' },
  { id: 'internship', label: 'Internship' },
];

export const DATE_RANGES = [
  { id: '', label: 'Any time' },
  { id: '24h', label: 'Past 24 hours', short: '24h', hours: 24 },
  { id: '7d', label: 'Past week', short: '7 days', hours: 24 * 7 },
  { id: '30d', label: 'Past month', short: '30 days', hours: 24 * 30 },
];

// Tab wilayah. "id" = berlokasi di Indonesia ATAU remote yang menerima pelamar dari Indonesia.
export const QUICK_TABS = [
  { id: '', label: 'All jobs' },
  { id: 'global', label: 'Remote' },
  { id: 'id', label: 'Open to Indonesia' },
];

export const labelOf = (list, id) => list.find((x) => x.id === id)?.label ?? id;
