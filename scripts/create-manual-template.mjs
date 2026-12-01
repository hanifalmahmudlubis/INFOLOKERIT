// Membuat template data/manual-jobs.xlsx (hanya jika belum ada). Pemakaian: npm run manual:template
import { access, mkdir } from 'node:fs/promises';
import path from 'node:path';
import ExcelJS from 'exceljs';
import { MANUAL_COLUMNS, MANUAL_FILE } from './lib/manual.mjs';

try {
  await access(MANUAL_FILE);
  console.log(`= ${path.relative(process.cwd(), MANUAL_FILE)} sudah ada, tidak ditimpa.`);
  process.exit(0);
} catch {
  /* belum ada → buat */
}

const wb = new ExcelJS.Workbook();
const jobs = wb.addWorksheet('Jobs', { views: [{ state: 'frozen', ySplit: 1 }] });
jobs.columns = MANUAL_COLUMNS.map(([key]) => ({ header: key, key, width: key === 'description' ? 60 : 22 }));
jobs.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
jobs.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1D4ED8' } };

// Sheet petunjuk: contoh nilai ditaruh DI SINI, bukan di sheet Jobs, agar tidak terbit sebagai lowongan palsu.
const help = wb.addWorksheet('How to fill');
help.columns = [
  { header: 'Column', key: 'key', width: 18 },
  { header: 'Meaning', key: 'label', width: 70 },
  { header: 'Example', key: 'example', width: 40 },
];
help.getRow(1).font = { bold: true };
for (const [key, label, example] of MANUAL_COLUMNS) help.addRow({ key, label, example });
help.addRow({});
help.addRow({ key: 'Notes', label: 'One job per row in the "Jobs" sheet. Rows missing title, company or apply_url are skipped.' });
help.addRow({ label: 'Jobs older than 30 days or past their closing date are removed automatically.' });
help.addRow({ label: 'Run "npm run fetch-jobs -- --only=manual" (or wait for the 6-hourly sync) to publish.' });

await mkdir(path.dirname(MANUAL_FILE), { recursive: true });
await wb.xlsx.writeFile(MANUAL_FILE);
console.log(`✓ Template dibuat: ${path.relative(process.cwd(), MANUAL_FILE)}`);
