// Membuat data/manual-jobs.sample.xlsx berisi 60 lowongan DEMO untuk pratinjau lokal.
// PENTING: ini bukan lowongan nyata. Perusahaan bernama "Demo Co. NN", tautan ke example.com,
// kolom "demo" terisi → tampil berlabel "Demo" dan tidak diindeks. Jangan dipakai di produksi.
//
// Pakai: npm run manual:sample  lalu  npm run fetch-jobs -- --only=manual --manual-file=data/manual-jobs.sample.xlsx
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ExcelJS from 'exceljs';
import { MANUAL_COLUMNS } from './lib/manual.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'data', 'manual-jobs.sample.xlsx');

const ROLES = [
  ['Frontend Developer', 'software-engineering', 'react, typescript, nextjs'],
  ['Backend Developer', 'software-engineering', 'nodejs, postgresql, docker'],
  ['Laravel Developer', 'software-engineering', 'php, laravel, mysql'],
  ['Mobile Developer (Flutter)', 'software-engineering', 'flutter, dart, firebase'],
  ['Android Developer', 'software-engineering', 'kotlin, android'],
  ['Full Stack Developer', 'software-engineering', 'react, nodejs, mongodb'],
  ['Data Analyst', 'data', 'sql, python, looker'],
  ['Data Engineer', 'data', 'python, airflow, bigquery'],
  ['Machine Learning Engineer', 'data', 'python, pytorch'],
  ['DevOps Engineer', 'devops', 'aws, kubernetes, terraform'],
  ['Cloud Engineer', 'devops', 'gcp, docker, linux'],
  ['QA Engineer', 'qa', 'selenium, cypress'],
  ['UI/UX Designer', 'ui-ux', 'figma'],
  ['IT Support Specialist', 'network-security', 'linux, networking'],
  ['Security Analyst', 'network-security', 'siem, pentest'],
];
const CITIES = ['Jakarta, Indonesia', 'Bandung, Indonesia', 'Surabaya, Indonesia', 'Yogyakarta, Indonesia', 'Bali, Indonesia', 'Medan, Indonesia', 'Semarang, Indonesia', 'Malang, Indonesia'];
const MODES = ['hybrid', 'onsite', 'remote'];
const TYPES = ['full-time', 'full-time', 'contract', 'internship'];

const day = (offset) => new Date(Date.now() - offset * 86_400_000).toISOString().slice(0, 10);

const wb = new ExcelJS.Workbook();
const ws = wb.addWorksheet('Jobs', { views: [{ state: 'frozen', ySplit: 1 }] });
ws.columns = [...MANUAL_COLUMNS.map(([key]) => ({ header: key, key, width: 22 })), { header: 'demo', key: 'demo', width: 8 }];
ws.getRow(1).font = { bold: true };

for (let i = 0; i < 60; i++) {
  const [title, category, tags] = ROLES[i % ROLES.length];
  const n = String(i + 1).padStart(2, '0');
  const type = TYPES[i % TYPES.length];
  const intern = type === 'internship';
  const min = intern ? 2_500_000 : 6_000_000 + ((i * 1_700_000) % 18_000_000);
  ws.addRow({
    title: intern ? `${title} Intern` : title,
    company: `Demo Co. ${n}`,
    location: CITIES[i % CITIES.length],
    apply_url: `https://example.com/demo-jobs/${n}`,
    posted_at: day(i % 12),
    work_mode: MODES[i % MODES.length],
    job_type: type,
    category,
    tags,
    salary_min: i % 4 === 3 ? '' : min,
    salary_max: i % 4 === 3 ? '' : min + 4_000_000,
    salary_currency: 'IDR',
    salary_period: 'month',
    expires_at: day(-25),
    description: `Demo listing for previewing the site. This is not a real job.\n\nResponsibilities: build and maintain features with ${tags}.`,
    demo: 'yes',
  });
}

await wb.xlsx.writeFile(OUT);
console.log(`✓ ${path.relative(process.cwd(), OUT)} (60 demo jobs)`);
