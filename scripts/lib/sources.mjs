// Adapter per sumber API. Setiap adapter: fetchRaw() → array item mentah, map(item) → input untuk buildJob().
// Hanya API publik resmi — TANPA scraping HTML (PRD §2 Non-Goals).
import { fetchJson, sleep } from './http.mjs';
import { normalizePeriod, parseSalaryText, shortHash } from './normalize.mjs';
import { readManualJobs } from './manual.mjs';

const DELAY_BETWEEN_PAGES_MS = 1500;
// Kata kunci pencarian Himalayas untuk lowongan IT yang menerima pelamar dari Indonesia.
const INDONESIA_QUERIES = ['developer', 'engineer', 'data', 'devops', 'designer'];

export const adapters = {
  // https://remotive.com/api-documentation — maks. 4 request/hari, data tertunda 24 jam.
  remotive: {
    async fetchRaw({ log }) {
      const data = await fetchJson('https://remotive.com/api/remote-jobs', { log });
      return data.jobs || [];
    },
    map(j) {
      const salary = parseSalaryText(j.salary);
      return {
        source: 'remotive',
        source_job_id: j.id,
        title: j.title,
        company: j.company_name,
        location: j.candidate_required_location,
        is_remote: true,
        job_type: j.job_type,
        category_hints: [j.category],
        tags: j.tags,
        salary_min: salary.min,
        salary_max: salary.max,
        salary_currency: salary.currency,
        salary_period: salary.period,
        description_html: j.description,
        apply_url: j.url,
        source_url: j.url,
        posted_at: j.publication_date,
      };
    },
  },

  // https://remoteok.com/api — elemen ke-0 adalah legal notice (wajib di-skip).
  remoteok: {
    async fetchRaw({ log }) {
      const data = await fetchJson('https://remoteok.com/api', { log });
      return Array.isArray(data) ? data.filter((x) => x && x.id && x.position) : [];
    },
    map(j) {
      return {
        source: 'remoteok',
        source_job_id: j.id,
        title: j.position,
        company: j.company,
        location: j.location,
        is_remote: true,
        job_type: null,
        category_hints: j.tags || [],
        tags: j.tags,
        salary_min: j.salary_min,
        salary_max: j.salary_max,
        salary_currency: 'USD',
        salary_period: 'year',
        description_html: j.description,
        // Link balik ke halaman Remote OK (wajib followed link).
        apply_url: j.url,
        source_url: j.url,
        posted_at: j.date || j.epoch,
      };
    },
  },

  // https://www.arbeitnow.com/blog/job-board-api — Eropa/Jerman, tanpa gaji.
  arbeitnow: {
    async fetchRaw({ log }) {
      const all = [];
      for (let page = 1; page <= 3; page++) {
        const data = await fetchJson(`https://www.arbeitnow.com/api/job-board-api?page=${page}`, { log });
        all.push(...(data.data || []));
        if (!data.links?.next) break;
        await sleep(DELAY_BETWEEN_PAGES_MS);
      }
      return all;
    },
    map(j) {
      return {
        source: 'arbeitnow',
        source_job_id: j.slug,
        title: j.title,
        company: j.company_name,
        location: j.location,
        is_remote: j.remote === true ? true : false,
        job_type: j.job_types,
        category_hints: j.tags || [],
        tags: (j.tags || []).filter((t) => !/remote/i.test(t)),
        // Arbeitnow = papan kerja Eropa; remote-nya umumnya khusus Eropa → jangan anggap terbuka untuk Indonesia.
        open_to_id: false,
        description_html: j.description,
        apply_url: j.url,
        source_url: j.url,
        posted_at: j.created_at,
      };
    },
  },

  // https://jobi.cy/apidocs — hanya lowongan 7 hari terakhir.
  jobicy: {
    async fetchRaw({ log }) {
      const data = await fetchJson('https://jobicy.com/api/jobs?count=100', { log });
      return data.jobs || [];
    },
    map(j) {
      return {
        source: 'jobicy',
        source_job_id: j.id,
        title: j.jobTitle,
        company: j.companyName,
        location: j.jobGeo,
        is_remote: true,
        job_type: j.jobTypeSlugs?.length ? j.jobTypeSlugs : j.jobType,
        category_hints: j.jobIndustry || [],
        tags: [],
        salary_min: j.salaryMin ?? j.annualSalaryMin,
        salary_max: j.salaryMax ?? j.annualSalaryMax,
        salary_currency: j.salaryCurrency,
        salary_period: normalizePeriod(j.salaryPeriod) || 'year',
        description_html: j.jobDescription,
        apply_url: j.url,
        source_url: j.url,
        posted_at: j.pubDate,
        expires_at: j.expiryDate,
      };
    },
  },

  // https://himalayas.app/docs/remote-jobs-api — maks. 20 item/request.
  // 1) Lowongan terbaru (10 halaman). 2) Pencarian country=Indonesia: lowongan yang BISA dilamar dari Indonesia.
  himalayas: {
    async fetchRaw({ log }) {
      const byGuid = new Map();
      const limit = 20;
      for (let page = 0; page < 10; page++) {
        const data = await fetchJson(`https://himalayas.app/jobs/api?limit=${limit}&offset=${page * limit}`, { log });
        const jobs = data.jobs || [];
        for (const j of jobs) byGuid.set(j.guid || j.applicationLink, j);
        if (jobs.length < limit) break;
        await sleep(DELAY_BETWEEN_PAGES_MS);
      }
      for (const q of INDONESIA_QUERIES) {
        for (let page = 1; page <= 2; page++) {
          await sleep(DELAY_BETWEEN_PAGES_MS);
          const url = `https://himalayas.app/jobs/api/search?country=Indonesia&q=${encodeURIComponent(q)}&limit=${limit}&page=${page}`;
          const data = await fetchJson(url, { log });
          const jobs = data.jobs || [];
          for (const j of jobs) byGuid.set(j.guid || j.applicationLink, { ...j, _openToIndonesia: true });
          if (jobs.length < limit) break;
        }
      }
      return [...byGuid.values()];
    },
    map(j) {
      const guid = j.guid || j.applicationLink;
      return {
        source: 'himalayas',
        source_job_id: shortHash(guid),
        title: j.title,
        company: j.companyName,
        location: j.locationRestrictions?.length ? j.locationRestrictions : 'Worldwide',
        is_remote: true,
        job_type: j.employmentType,
        category_hints: [...(j.parentCategories || []), ...(j.categories || [])],
        tags: [],
        salary_min: j.minSalary,
        salary_max: j.maxSalary,
        salary_currency: j.currency,
        salary_period: normalizePeriod(j.salaryPeriod) || 'year',
        description_html: j.description,
        apply_url: j.applicationLink,
        source_url: guid,
        posted_at: j.pubDate,
        expires_at: j.expiryDate,
        open_to_id: j._openToIndonesia === true,
      };
    },
  },

  // Lowongan kurasi manual dari data/manual-jobs.xlsx (mis. lowongan lokal Indonesia).
  manual: {
    async fetchRaw({ manualFile }) {
      return readManualJobs(manualFile);
    },
    map(row) {
      return row; // sudah berbentuk input buildJob (lihat scripts/lib/manual.mjs)
    },
  },
};
