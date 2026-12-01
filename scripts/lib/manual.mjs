// Lowongan kurasi manual dari data/manual-jobs.xlsx (untuk lowongan lokal Indonesia yang tidak ada di API).
// Buat template kosong dengan: npm run manual:template
import { access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ExcelJS from 'exceljs';
import { shortHash } from './normalize.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const MANUAL_FILE = path.join(ROOT, 'data', 'manual-jobs.xlsx');

/** Kolom template. Bertanda * wajib diisi. */
export const MANUAL_COLUMNS = [
  ['title', 'Job title *', 'Frontend Developer'],
  ['company', 'Company *', 'PT Contoh Teknologi'],
  ['location', 'Location *', 'Jakarta, Indonesia'],
  ['apply_url', 'Apply URL * (https://…)', 'https://careers.example.co.id/frontend'],
  ['posted_at', 'Posted date * (YYYY-MM-DD)', '2026-12-01'],
  ['work_mode', 'Work mode (remote / hybrid / onsite)', 'hybrid'],
  ['job_type', 'Job type (full-time / contract / part-time / internship)', 'full-time'],
  ['category', 'Category (software-engineering / data / devops / qa / ui-ux / network-security / other-it)', 'software-engineering'],
  ['tags', 'Skills, comma separated', 'react, typescript'],
  ['salary_min', 'Salary min (number)', '12000000'],
  ['salary_max', 'Salary max (number)', '18000000'],
  ['salary_currency', 'Currency (IDR / USD …)', 'IDR'],
  ['salary_period', 'Salary period (year / month / hour)', 'month'],
  ['expires_at', 'Closing date (YYYY-MM-DD)', '2026-12-31'],
  ['description', 'Description (plain text)', 'Build and maintain our web dashboard…'],
];

/** Nilai sel ExcelJS → teks/angka/Date biasa. */
function cellValue(v) {
  if (v == null) return '';
  if (v instanceof Date) return v;
  if (typeof v === 'object') {
    if ('result' in v) return cellValue(v.result);
    if ('hyperlink' in v) return v.hyperlink || v.text || '';
    if ('text' in v) return String(v.text);
    if (Array.isArray(v.richText)) return v.richText.map((t) => t.text).join('');
  }
  return v;
}

const toIso = (v) => (v instanceof Date ? v.toISOString() : String(v ?? '').trim());
const toText = (v) => (v instanceof Date ? v.toISOString().slice(0, 10) : String(v ?? '').trim());

/** Baca baris lowongan dari sheet pertama. File tidak ada → [] (bukan error). */
export async function readManualJobs(file = MANUAL_FILE) {
  try {
    await access(file);
  } catch {
    return [];
  }
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.readFile(file);
  const ws = wb.worksheets[0];
  if (!ws) return [];

  // Petakan header (baris 1) ke key kolom; header boleh berupa key ("title") atau label template.
  const keyByCol = {};
  ws.getRow(1).eachCell((cell, col) => {
    const h = toText(cellValue(cell.value)).toLowerCase();
    if (h === 'demo') return void (keyByCol[col] = 'demo');
    const match = MANUAL_COLUMNS.find(([key, label]) => h === key || h === label.toLowerCase() || h.startsWith(key));
    if (match) keyByCol[col] = match[0];
  });

  const rows = [];
  ws.eachRow((row, n) => {
    if (n === 1) return;
    const r = {};
    row.eachCell((cell, col) => {
      if (keyByCol[col]) r[keyByCol[col]] = cellValue(cell.value);
    });
    const title = toText(r.title);
    const company = toText(r.company);
    const applyUrl = toText(r.apply_url);
    if (!title || !company || !applyUrl) return; // baris kosong / tidak lengkap dilewati
    const mode = toText(r.work_mode).toLowerCase();
    rows.push({
      source: 'manual',
      // Baris contoh (kolom "demo" terisi) diberi awalan demo- → tanpa JSON-LD & noindex di halaman detail.
      source_job_id: `${toText(r.demo) ? 'demo-' : ''}${shortHash(`${company}|${title}|${applyUrl}`)}`,
      trusted: true,
      title,
      company,
      location: toText(r.location) || 'Indonesia',
      is_remote: mode === 'remote' ? true : mode === 'onsite' || mode === 'hybrid' ? false : undefined,
      work_mode_hint: mode,
      job_type: toText(r.job_type),
      category: toText(r.category).toLowerCase(),
      category_hints: [],
      tags: toText(r.tags)
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      salary_min: r.salary_min,
      salary_max: r.salary_max,
      salary_currency: toText(r.salary_currency) || 'IDR',
      salary_period: toText(r.salary_period) || 'month',
      description_html: toText(r.description),
      apply_url: applyUrl,
      source_url: applyUrl,
      posted_at: toIso(r.posted_at),
      expires_at: r.expires_at ? toIso(r.expires_at) : undefined,
    });
  });
  return rows;
}
