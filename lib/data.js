// Akses data saat BUILD (server only). Jangan import file ini dari komponen client.
import 'server-only';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { isIndonesiaLocation } from './format.js';

const DATA_DIR = path.join(process.cwd(), 'data');
let fullCache = null;

function readJson(name, fallback) {
  try {
    return JSON.parse(readFileSync(path.join(DATA_DIR, name), 'utf8'));
  } catch {
    return fallback;
  }
}

/** Semua lowongan lengkap (dengan description_html). Hanya untuk SSG /jobs/[id]. */
export function getAllJobs() {
  fullCache ??= readJson('jobs-full.json', []);
  return fullCache;
}

export function getJobById(id) {
  return getAllJobs().find((j) => j.id === id) ?? null;
}

const DAY_MS = 86_400_000;
// Tanggal kalender di zona WIB (UTC+7), format YYYY-MM-DD.
const wibDay = (ms) => new Date(ms + 7 * 3600_000).toISOString().slice(0, 10);

/** Angka untuk dashboard & footer (dihitung saat build). */
export function getHomeStats() {
  const jobs = getAllJobs();
  const status = getSyncStatus();
  const refMs = status.last_sync ? new Date(status.last_sync).getTime() : Date.now();

  const byCategory = {};
  const bySource = {};
  const tagCount = {};
  const perDayMap = {};
  let openToId = 0;
  let remote = 0;
  let withSalary = 0;
  let newToday = 0;
  for (const j of jobs) {
    byCategory[j.category] = (byCategory[j.category] || 0) + 1;
    bySource[j.source] = (bySource[j.source] || 0) + 1;
    for (const t of j.tags || []) tagCount[t] = (tagCount[t] || 0) + 1;
    if (j.open_to_id || isIndonesiaLocation(j.location)) openToId++;
    if (j.work_mode === 'remote') remote++;
    if (j.salary_min != null || j.salary_max != null) withSalary++;
    const postedMs = new Date(j.posted_at).getTime();
    if (refMs - postedMs < DAY_MS) newToday++;
    const key = wibDay(postedMs);
    perDayMap[key] = (perDayMap[key] || 0) + 1;
  }

  // 14 hari terakhir (lama → baru), termasuk hari tanpa lowongan.
  const perDay = Array.from({ length: 14 }, (_, i) => {
    const ms = refMs - (13 - i) * DAY_MS;
    const key = wibDay(ms);
    return { date: key, count: perDayMap[key] || 0 };
  });

  const topTags = Object.entries(tagCount)
    .filter(([t]) => t.length <= 14 && !/\s/.test(t))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([t]) => t);

  return { total: jobs.length, openToId, remote, withSalary, newToday, byCategory, bySource, perDay, topTags };
}

/** Lowongan lain di bidang yang sama, terbaru dulu. */
export function getSimilarJobs(job, limit = 3) {
  return getAllJobs()
    .filter((j) => j.id !== job.id && j.category === job.category)
    .slice(0, limit)
    .map(({ description_html: html, ...rest }) => {
      const text = String(html || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
      return { ...rest, excerpt: text.length > 150 ? `${text.slice(0, 147).trimEnd()}…` : text };
    });
}

export function getSyncStatus() {
  return readJson('sync-status.json', { last_sync: null, overall: 'fail', total_jobs: 0, sources: {} });
}

/** Lowongan untuk kartu melayang di hero: terbaru, utamakan yang mencantumkan gaji, tanpa data demo. */
export function getHeroJobs(limit = 3) {
  const real = getAllJobs().filter((j) => !String(j.source_job_id).startsWith('demo-'));
  const withSalary = real.filter((j) => j.salary_min != null || j.salary_max != null);
  return [...withSalary, ...real]
    .filter((j, i, arr) => arr.findIndex((x) => x.id === j.id) === i)
    .slice(0, limit)
    .map(({ id, title, company, location, salary_min, salary_max, salary_currency, salary_period }) => ({
      id, title, company, location, salary_min, salary_max, salary_currency, salary_period,
    }));
}
