#!/usr/bin/env node
// Fetcher utama Info Loker IT (dijalankan oleh GitHub Actions setiap 6 jam).
//
// Pemakaian:
//   node scripts/fetch-jobs.mjs                 # semua sumber yang enabled
//   node scripts/fetch-jobs.mjs --only=jobicy   # hanya sumber tertentu (dev lokal; hemat rate limit)
//
// Output: data/jobs-index.json, data/jobs-full.json, data/sync-status.json
// File HANYA ditulis jika konten berubah (smart commit → hemat build Vercel).
import { readFile, writeFile, appendFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ENABLED_SOURCES, SOURCES } from '../lib/constants.js';
import { adapters } from './lib/sources.mjs';
import { buildJob, contentKey, dedupeJobs, pruneJobs, sortJobs, toIndexJob, upsertJobs } from './lib/normalize.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA_DIR = path.join(ROOT, 'data');
const FILES = {
  index: path.join(DATA_DIR, 'jobs-index.json'),
  full: path.join(DATA_DIR, 'jobs-full.json'),
  status: path.join(DATA_DIR, 'sync-status.json'),
};
const INDEX_SIZE_BUDGET = 500 * 1024; // NFR-01

const log = (...args) => console.log(...args);

async function readJson(file, fallback) {
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch {
    return fallback;
  }
}

/** Satu job per baris → diff Git kecil & mudah dibaca. */
function serializeList(list) {
  return list.length ? `[\n${list.map((j) => JSON.stringify(j)).join(',\n')}\n]\n` : '[]\n';
}

function parseArgs(argv) {
  const only = argv.find((a) => a.startsWith('--only='))?.slice('--only='.length);
  const manualFile = argv.find((a) => a.startsWith('--manual-file='))?.slice('--manual-file='.length);
  return { only: only ? only.split(',').map((s) => s.trim()) : null, manualFile: manualFile ? path.resolve(manualFile) : undefined };
}

async function fetchSource(source, fetchedAt, ctx = {}) {
  const adapter = adapters[source.id];
  if (!adapter) throw new Error(`Adapter untuk "${source.id}" belum dibuat`);
  const started = Date.now();
  const raw = await adapter.fetchRaw({ log, ...ctx });
  if (!Array.isArray(raw)) throw new Error('Format respons tidak dikenali (bukan array)');
  const jobs = [];
  let invalid = 0;
  for (const item of raw) {
    try {
      const job = buildJob(adapter.map(item), fetchedAt);
      if (job) jobs.push(job);
      else invalid++;
    } catch {
      invalid++;
    }
  }
  return { raw: raw.length, jobs, skipped: invalid, ms: Date.now() - started };
}

async function main() {
  const { only, manualFile } = parseArgs(process.argv.slice(2));
  const now = new Date();
  const fetchedAt = now.toISOString().replace(/\.\d{3}Z$/, 'Z');
  const sources = ENABLED_SOURCES.filter((s) => !only || only.includes(s.id));
  if (!sources.length) throw new Error(`Tidak ada sumber yang cocok dengan --only=${only}`);

  const previousFull = await readJson(FILES.full, []);
  const previousStatus = await readJson(FILES.status, { sources: {} });
  // Buang data dari sumber yang sudah dinonaktifkan.
  const enabledIds = new Set(ENABLED_SOURCES.map((s) => s.id));
  let jobs = previousFull.filter((j) => enabledIds.has(j.source));

  log(`▶ Sync dimulai ${fetchedAt} — sumber: ${sources.map((s) => s.id).join(', ')}`);

  // Fetch paralel dengan isolasi kegagalan per sumber (Promise.allSettled).
  const results = await Promise.allSettled(sources.map((s) => fetchSource(s, fetchedAt, { manualFile })));

  const report = {};
  for (const [i, source] of sources.entries()) {
    const result = results[i];
    const prev = previousStatus.sources?.[source.id] || {};
    if (result.status === 'fulfilled') {
      const { raw, jobs: incoming, skipped, ms } = result.value;
      // Sumber manual = isi file XLSX saat ini (otoritatif): baris yang dihapus dari file ikut hilang.
      if (source.id === 'manual') jobs = jobs.filter((j) => j.source !== 'manual');
      const up = upsertJobs(jobs, incoming);
      jobs = up.jobs;
      report[source.id] = {
        status: 'ok',
        fetched: raw,
        it_jobs: incoming.length,
        skipped,
        new: up.added,
        updated: up.updated,
        last_success: fetchedAt,
        error: null,
      };
      log(`✔ ${source.name}: ${raw} diambil, ${incoming.length} lowongan IT, ${up.added} baru, ${up.updated} berubah (${ms} ms)`);
    } else {
      // Graceful degradation: data lama sumber ini tetap dipertahankan (sudah ada di `jobs`).
      const message = String(result.reason?.message || result.reason).slice(0, 200);
      report[source.id] = {
        status: 'fail',
        fetched: 0,
        it_jobs: 0,
        skipped: 0,
        new: 0,
        updated: 0,
        last_success: prev.last_success || null,
        error: message,
      };
      log(`✖ ${source.name}: GAGAL — ${message}`);
    }
  }

  // Sumber yang tidak di-fetch kali ini (karena --only) → bawa status lama.
  for (const source of ENABLED_SOURCES) {
    if (!report[source.id] && previousStatus.sources?.[source.id]) {
      report[source.id] = { ...previousStatus.sources[source.id], new: 0, updated: 0 };
    }
  }

  const pruned = pruneJobs(jobs, now);
  const deduped = dedupeJobs(pruned.jobs);
  const finalJobs = sortJobs(deduped.jobs);

  const activeBySource = {};
  for (const j of finalJobs) activeBySource[j.source] = (activeBySource[j.source] || 0) + 1;

  const statuses = Object.values(report).map((r) => r.status);
  const overall = statuses.every((s) => s === 'ok') ? 'ok' : statuses.some((s) => s === 'ok') ? 'partial' : 'fail';

  const syncStatus = {
    last_sync: fetchedAt,
    overall,
    total_jobs: finalJobs.length,
    removed_expired: pruned.removed,
    removed_duplicates: deduped.removed,
    sources: Object.fromEntries(
      Object.entries(report).map(([id, r]) => [
        id,
        { name: SOURCES[id].name, ...r, active: activeBySource[id] || 0 },
      ]),
    ),
  };

  // ---- Smart commit: bandingkan konten tanpa fetched_at ----
  const oldKeys = previousFull.map(contentKey).sort().join('\n');
  const newKeys = finalJobs.map(contentKey).sort().join('\n');
  const dataChanged = oldKeys !== newKeys;
  const statusChanged =
    JSON.stringify(Object.fromEntries(Object.entries(previousStatus.sources || {}).map(([k, v]) => [k, v.status]))) !==
    JSON.stringify(Object.fromEntries(Object.entries(syncStatus.sources).map(([k, v]) => [k, v.status])));
  const changed = dataChanged || statusChanged;

  const indexJson = serializeList(finalJobs.map(toIndexJob));
  const indexBytes = Buffer.byteLength(indexJson);
  // Format index bisa berubah walau data sama (mis. field baru) → tulis ulang bila berbeda.
  const indexChanged = (await readFile(FILES.index, 'utf8').catch(() => '')) !== indexJson;

  if (changed || indexChanged) {
    await mkdir(DATA_DIR, { recursive: true });
    await writeFile(FILES.full, serializeList(finalJobs));
    await writeFile(FILES.index, indexJson);
    await writeFile(FILES.status, `${JSON.stringify(syncStatus, null, 2)}\n`);
    log(`💾 Data ditulis: ${finalJobs.length} lowongan aktif, index ${(indexBytes / 1024).toFixed(1)} KB`);
  } else {
    log('= Tidak ada perubahan data → file tidak ditulis (skip commit).');
  }
  if (indexBytes > INDEX_SIZE_BUDGET) {
    log(`⚠ jobs-index.json ${(indexBytes / 1024).toFixed(0)} KB melebihi anggaran 500 KB (NFR-01).`);
  }

  await writeGithubSummary({ syncStatus, changed, indexBytes, pruned: pruned.removed, deduped: deduped.removed });
  if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, `changed=${changed || indexChanged}\n`);

  if (overall === 'fail') {
    console.error('Semua sumber gagal — exit 1 agar GitHub mengirim email notifikasi.');
    process.exitCode = 1;
  }
}

async function writeGithubSummary({ syncStatus, changed, indexBytes, pruned, deduped }) {
  if (!process.env.GITHUB_STEP_SUMMARY) return;
  const icon = { ok: '🟢 OK', fail: '🔴 FAIL' };
  const rows = Object.entries(syncStatus.sources)
    .map(
      ([, s]) =>
        `| ${s.name} | ${icon[s.status] || s.status} | ${s.fetched} | ${s.it_jobs} | ${s.new} | ${s.updated} | ${s.active} | ${s.error ? s.error.replace(/\|/g, '/') : ''} |`,
    )
    .join('\n');
  const md = `## Info Loker IT — Sync ${syncStatus.last_sync}

| Sumber | Status | Fetched | IT | New | Updated | Aktif | Error |
| :-- | :-- | --: | --: | --: | --: | --: | :-- |
${rows}

- Total lowongan aktif: **${syncStatus.total_jobs}**
- Dihapus (kedaluwarsa/>30 hari): **${pruned}** · Duplikat digabung: **${deduped}**
- Ukuran jobs-index.json: **${(indexBytes / 1024).toFixed(1)} KB**
- Perubahan data: **${changed ? 'YA → commit' : 'TIDAK → skip commit'}**
`;
  await appendFile(process.env.GITHUB_STEP_SUMMARY, md);
}

main().catch((err) => {
  console.error('Fetcher crash:', err);
  process.exit(1);
});
