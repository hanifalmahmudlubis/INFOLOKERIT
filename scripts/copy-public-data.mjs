// Salin data ringan (index + status) ke public/data agar bisa di-fetch browser.
// jobs-full.json TIDAK disalin: hanya dibaca saat build untuk halaman /jobs/[id] (NFR-01).
import { copyFile, mkdir, access, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(ROOT, 'public', 'data');
await mkdir(out, { recursive: true });

const defaults = {
  'jobs-index.json': '[]\n',
  'sync-status.json': '{"last_sync":null,"overall":"fail","total_jobs":0,"sources":{}}\n',
};
for (const [name, fallback] of Object.entries(defaults)) {
  const src = path.join(ROOT, 'data', name);
  try {
    await access(src);
    await copyFile(src, path.join(out, name));
  } catch {
    await writeFile(path.join(out, name), fallback);
  }
}
console.log('✓ data/jobs-index.json & sync-status.json disalin ke public/data/');
