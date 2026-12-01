// Fungsi murni untuk normalisasi data lowongan. Tidak ada I/O di sini → mudah dites.
import { createHash } from 'node:crypto';
import sanitizeHtml from 'sanitize-html';
import { MAX_AGE_DAYS } from '../../lib/constants.js';

const DAY_MS = 24 * 60 * 60 * 1000;

// ---------------------------------------------------------------------------
// Teks dasar
// ---------------------------------------------------------------------------

const NAMED_ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—' };

export function decodeEntities(s) {
  return s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, name) => NAMED_ENTITIES[name.toLowerCase()] ?? m);
}

/** Teks polos: buang tag HTML, decode entitas, rapikan spasi. */
export function cleanText(value) {
  if (value == null) return '';
  return decodeEntities(String(value).replace(/<[^>]*>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

/** Normalisasi untuk perbandingan/dedup: huruf kecil, tanpa aksen & tanda baca. */
export function normalizeKey(value) {
  return cleanText(value)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/\b(inc|llc|ltd|gmbh|pt|tbk|corp|co)\b\.?/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export function dedupHash(company, title, location) {
  const key = `${normalizeKey(company)}|${normalizeKey(title)}|${normalizeKey(location)}`;
  return createHash('sha256').update(key).digest('hex').slice(0, 12);
}

export function shortHash(value, len = 10) {
  return createHash('sha256').update(String(value)).digest('hex').slice(0, len);
}

// ---------------------------------------------------------------------------
// Filter IT-only & klasifikasi kategori
// ---------------------------------------------------------------------------

// Judul yang jelas bukan IT walau mengandung kata seperti "engineer"/"data"/"AI". Selalu ditolak.
const NON_IT_TITLE_RE =
  /\b(sales|marketing|recruit(er|ing|ment)?|talent acquisition|account (executive|manager)|key account|business development|lead generation|customer (success|service)|copywriter|content (writer|creator)|video editor|accountant|bookkeep\w*|legal|lawyer|attorney|nurse|physician|pharmacist|radiologist|driver|warehouse|data entry|teacher|tutor|hr|human resources|ai trainer|ai training|trainer|evaluator|evaluation|bilingual|translator|phd|annotator|annotation|linguist\w*|mechanical|civil engineer|electrical engineer|chemist\w*|bauingenieur|verkäufer|vertrieb|pflege\w*|lager\w*|fahrer|koch|buchhalter\w*)\b/i;

// Judul yang pasti IT → langsung diterima.
const STRONG_IT_TITLE_RE =
  /\b(software|softwareentwickler\w*|entwickler\w*|developer|programmer|coder|devops|devsecops|sre|site reliability|qa|quality assurance|sdet|test automation|testautomatisierung|tester|ui|ux|frontend|front[- ]end|backend|back[- ]end|full[- ]?stack|sysadmin|system ?administrator|cloud|network (engineer|administrator|architect)|cyber ?security|infosec|security (engineer|analyst|architect)|penetration tester|mobile|android|ios|flutter|machine learning|mlops|ml engineer|ai engineer|ai researcher|llm|data (engineer|scientist|analyst|architect|platform)|analytics engineer|bi[- ]developer|business intelligence|database|dba|it[- ]support|helpdesk|help desk|web|platform engineer|infrastructure|tech(nical)? lead|cto|solutions? architect|software architect|engineering manager|product designer|scrum master)\b/i;
const IT_GERMAN_RE = /(fach|wirtschafts|medizin)?informati(k|ker)/i;
const IT_ABBR_RE = /\bIT\b/; // case-sensitive: "IT Manager", "IT-Specialist"

// Kata generik: hanya diterima bila ada petunjuk kategori atau kata kunci teknologi di judul.
const WEAK_IT_TITLE_RE = /\b(engineer(ing)?|architect|technical|technology|tech|ai|data|security|test(ing)?|systems?|devs?|ingenieur)\b/i;

// Kategori/industri dari sumber.
const STRONG_HINT_RE =
  /^(it|developer|programming|information technology|software( development| engineering)?|sw development.*|devops.*|sysadmin|quality assurance|qa|cyber ?security|engineering - software|dev)$/i;
const MEDIUM_HINT_RE = /^(data( science| analysis| engineering)?|applied ai|ai|engineering|infrastructure.*|technology|tech)$/i;

export function isITJob({ title, hints = [] }) {
  const t = cleanText(title);
  if (!t) return false;
  if (NON_IT_TITLE_RE.test(t)) return false;
  if (STRONG_IT_TITLE_RE.test(t) || IT_GERMAN_RE.test(t) || IT_ABBR_RE.test(t)) return true;
  const h = hints.map((x) => cleanText(x).replace(/-/g, ' '));
  if (h.some((x) => STRONG_HINT_RE.test(x))) return true;
  if (WEAK_IT_TITLE_RE.test(t)) {
    if (h.some((x) => MEDIUM_HINT_RE.test(x))) return true;
    if (TECH_KEYWORDS.some(([, re]) => re.test(t))) return true;
  }
  return false;
}

const CATEGORY_RULES = [
  ['qa', /\b(qa|quality assurance|quality engineer|tester|testing|sdet|test automation|automation test)/i],
  ['ui-ux', /\b(ui|ux|ui\/ux|product designer|user experience|user interface|interaction designer|visual designer)\b/i],
  ['devops', /\b(devops|devsecops|dev ops|sre|site reliability|platform engineer|cloud|infrastru\w*|sysadmin|system ?administrator|systeembeheerder|kubernetes|release engineer|build engineer)\b/i],
  ['network-security', /\b(network|security|cyber\w*|soc analyst|penetration|pentest|infosec|it support|helpdesk|help desk)\b/i],
  ['data', /\b(data|daten|machine learning|ml engineer|ai engineer|ai researcher|llm|analytics|analyst|bi developer|business intelligence|scientist|etl|dba|database)\b/i],
  ['software-engineering', /\b(software\w*|developer|entwickler\w*|engineer|engineering manager|frontend|front[- ]end|backend|back[- ]end|full[- ]?stack|mobile|android|ios|flutter|programmer|web|architect\w*|tech lead|cto)\b/i],
];

export function classifyCategory(title, hints = []) {
  const t = cleanText(title);
  for (const [cat, re] of CATEGORY_RULES) if (re.test(t)) return cat;
  const h = hints.map((x) => cleanText(x).replace(/-/g, ' ')).join(' | ');
  for (const [cat, re] of CATEGORY_RULES) if (re.test(h)) return cat;
  return 'other-it';
}

// ---------------------------------------------------------------------------
// Tipe kerja, mode kerja, lokasi
// ---------------------------------------------------------------------------

export function normalizeJobType(...values) {
  const s = values.flat().filter(Boolean).join(' ').toLowerCase();
  if (!s) return 'unknown';
  if (/intern|praktikum|werkstudent|trainee|apprentice|magang/.test(s)) return 'internship';
  if (/contract|freelance|contractor|temporary|befristet|kontrak/.test(s)) return 'contract';
  if (/part[\s_-]?time|teilzeit|paruh/.test(s)) return 'part-time';
  if (/full[\s_-]?time|vollzeit|permanent|unbefristet/.test(s)) return 'full-time';
  return 'unknown';
}

const WORLDWIDE_RE = /^(anywhere|worldwide|global|remote|world ?wide|all|everywhere)$/i;

export function normalizeLocation(value) {
  const s = Array.isArray(value) ? value.filter(Boolean).join(', ') : cleanText(value);
  if (!s || WORLDWIDE_RE.test(s.trim())) return 'Worldwide';
  return s.length > 80 ? `${s.slice(0, 77)}...` : s;
}

export function detectWorkMode({ isRemote, title = '', location = '', extra = '' }) {
  const s = `${title} ${location} ${extra}`.toLowerCase();
  if (/\bhybrid\b/.test(s)) return 'hybrid';
  if (isRemote === true) return 'remote';
  if (isRemote === false) return 'onsite';
  if (/\bremote\b/.test(s)) return 'remote';
  if (/\b(on-?site|office)\b/.test(s)) return 'onsite';
  return 'unknown';
}

// ---------------------------------------------------------------------------
// Gaji
// ---------------------------------------------------------------------------

export function toSalaryNumber(value) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : null;
}

const CURRENCY_SYMBOLS = { $: 'USD', '€': 'EUR', '£': 'GBP', 'rp': 'IDR' };

/** Parse gaji teks bebas (Remotive), mis. "$60k - $85k", "€50,000 – 70,000/yr". */
export function parseSalaryText(text) {
  const empty = { min: null, max: null, currency: null, period: null };
  const s = cleanText(text).toLowerCase();
  if (!s) return empty;
  let currency = null;
  const code = s.match(/\b(usd|eur|gbp|idr|cad|aud|sgd)\b/);
  if (code) currency = code[1].toUpperCase();
  else for (const [sym, cur] of Object.entries(CURRENCY_SYMBOLS)) if (s.includes(sym)) { currency = cur; break; }

  const nums = [...s.matchAll(/(\d[\d.,]*)\s*(k|m)?/g)]
    .map(([, raw, unit]) => {
      let n = Number(raw.replace(/[.,](?=\d{3}\b)/g, '').replace(',', '.'));
      if (unit === 'k') n *= 1000;
      if (unit === 'm') n *= 1_000_000;
      return n;
    })
    .filter((n) => Number.isFinite(n) && n >= 100);
  if (!nums.length) return empty;

  let period = 'year';
  if (/hour|hr\b|\/h\b/.test(s)) period = 'hour';
  else if (/month|mo\b|bulan/.test(s)) period = 'month';
  return { min: Math.round(nums[0]), max: nums[1] ? Math.round(nums[1]) : null, currency, period };
}

export function normalizePeriod(value) {
  const s = String(value || '').toLowerCase();
  if (/hour/.test(s)) return 'hour';
  if (/month/.test(s)) return 'month';
  if (/week/.test(s)) return 'week';
  if (/year|annual/.test(s)) return 'year';
  return null;
}

// ---------------------------------------------------------------------------
// Tags (tech stack)
// ---------------------------------------------------------------------------

const TECH_KEYWORDS = [
  ['react native', /\breact[ -]native\b/i],
  ['react', /\breact(\.?js)?\b/i],
  ['nextjs', /\bnext\.?js\b/i],
  ['vue', /\bvue(\.?js)?\b/i],
  ['angular', /\bangular\b/i],
  ['svelte', /\bsvelte\b/i],
  ['typescript', /\btypescript\b/i],
  ['javascript', /\bjavascript\b/i],
  ['nodejs', /\bnode(\.?js)?\b/i],
  ['python', /\bpython\b/i],
  ['django', /\bdjango\b/i],
  ['fastapi', /\bfastapi\b/i],
  ['java', /\bjava\b(?!script)/i],
  ['spring', /\bspring ?boot\b/i],
  ['kotlin', /\bkotlin\b/i],
  ['swift', /\bswift\b/i],
  ['flutter', /\bflutter\b/i],
  ['golang', /\b(golang|go developer|go engineer)\b/i],
  ['rust', /\brust\b/i],
  ['php', /\bphp\b/i],
  ['laravel', /\blaravel\b/i],
  ['ruby', /\bruby\b/i],
  ['rails', /\brails\b/i],
  ['c#', /(^|\s)c#(\s|,|$)/i],
  ['.net', /\.net\b/i],
  ['c++', /\bc\+\+/i],
  ['sql', /\bsql\b/i],
  ['postgresql', /\bpostgres(ql)?\b/i],
  ['mysql', /\bmysql\b/i],
  ['mongodb', /\bmongo(db)?\b/i],
  ['redis', /\bredis\b/i],
  ['graphql', /\bgraphql\b/i],
  ['aws', /\baws\b/i],
  ['gcp', /\b(gcp|google cloud)\b/i],
  ['azure', /\bazure\b/i],
  ['docker', /\bdocker\b/i],
  ['kubernetes', /\b(kubernetes|k8s)\b/i],
  ['terraform', /\bterraform\b/i],
  ['linux', /\blinux\b/i],
  ['kafka', /\bkafka\b/i],
  ['spark', /\bspark\b/i],
  ['airflow', /\bairflow\b/i],
  ['pytorch', /\bpytorch\b/i],
  ['tensorflow', /\btensorflow\b/i],
  ['llm', /\bllms?\b/i],
  ['figma', /\bfigma\b/i],
  ['selenium', /\bselenium\b/i],
  ['cypress', /\bcypress\b/i],
  ['playwright', /\bplaywright\b/i],
  ['tailwindcss', /\btailwind(css)?\b/i],
];

const TAG_BLOCKLIST = new Set(['remote', 'full time', 'full-time', 'part time', 'contract', 'worldwide', 'other', 'misc']);

export function extractTags({ sourceTags = [], title = '', text = '' }, limit = 8) {
  const out = [];
  const push = (t) => {
    const tag = cleanText(t).toLowerCase().replace(/\s+/g, ' ');
    if (!tag || tag.length > 24 || TAG_BLOCKLIST.has(tag) || out.includes(tag)) return;
    out.push(tag);
  };
  // Judul paling relevan → cek dulu, lalu tag sumber, lalu deskripsi.
  for (const [tag, re] of TECH_KEYWORDS) if (re.test(title)) push(tag);
  sourceTags.forEach(push);
  const body = cleanText(text).slice(0, 6000);
  for (const [tag, re] of TECH_KEYWORDS) if (re.test(body)) push(tag);
  return out.slice(0, limit);
}

// ---------------------------------------------------------------------------
// Sanitasi HTML (NFR-05)
// ---------------------------------------------------------------------------

const SANITIZE_OPTIONS = {
  allowedTags: ['p', 'br', 'ul', 'ol', 'li', 'strong', 'em', 'h2', 'h3', 'a'],
  allowedAttributes: { a: ['href', 'target', 'rel'] },
  allowedSchemes: ['http', 'https', 'mailto'],
  disallowedTagsMode: 'discard',
  nonTextTags: ['script', 'style', 'textarea', 'option', 'noscript', 'iframe', 'svg'],
  transformTags: {
    b: 'strong',
    i: 'em',
    h1: 'h2',
    h4: 'h3',
    h5: 'h3',
    h6: 'h3',
    a: (tagName, attribs) => ({
      tagName: 'a',
      attribs: { href: attribs.href, target: '_blank', rel: 'noopener noreferrer nofollow' },
    }),
  },
  exclusiveFilter: (frame) =>
    ['p', 'li', 'strong', 'em', 'h2', 'h3'].includes(frame.tag) && !frame.text.trim() && !frame.mediaChildren?.length,
};

export function sanitizeDescription(html) {
  if (!html) return '';
  let raw = String(html);
  // Beberapa sumber mengirim HTML yang ter-escape ("&lt;p&gt;…") → decode dulu agar tag dikenali & disanitasi.
  if (/&lt;\/?[a-z][^&]*&gt;/i.test(raw)) raw = decodeEntities(raw);
  // Beberapa API mengirim teks polos dengan newline → ubah jadi paragraf.
  if (!/<[a-z][\s\S]*>/i.test(raw)) {
    raw = raw
      .split(/\n{2,}/)
      .map((p) => `<p>${p.replace(/\n/g, '<br>')}</p>`)
      .join('');
  }
  return sanitizeHtml(raw, SANITIZE_OPTIONS).replace(/(<br \/>\s*){3,}/g, '<br /><br />').trim();
}

// ---------------------------------------------------------------------------
// Tanggal
// ---------------------------------------------------------------------------

/** Terima ISO string, ISO tanpa zona (dianggap UTC), atau Unix detik/milidetik. */
export function toIsoDate(value) {
  if (value == null || value === '') return null;
  let d;
  if (typeof value === 'number' || /^\d+$/.test(String(value))) {
    const n = Number(value);
    d = new Date(n < 1e12 ? n * 1000 : n);
  } else {
    const s = String(value).trim();
    const hasZone = /([zZ]|[+-]\d{2}:?\d{2})$/.test(s);
    d = new Date(hasZone ? s : `${s.replace(' ', 'T')}Z`);
  }
  return Number.isNaN(d.getTime()) ? null : d.toISOString().replace('.000Z', 'Z');
}

/** expires_at = min(expiry dari API, posted_at + 30 hari). */
export function computeExpiresAt(postedAt, apiExpiry) {
  const maxExpiry = new Date(new Date(postedAt).getTime() + MAX_AGE_DAYS * DAY_MS);
  const api = toIsoDate(apiExpiry);
  const chosen = api && new Date(api) < maxExpiry ? new Date(api) : maxExpiry;
  return chosen.toISOString().replace('.000Z', 'Z');
}

export function isValidUrl(url) {
  return typeof url === 'string' && /^https?:\/\/[^\s]+$/i.test(url);
}

// ---------------------------------------------------------------------------
// Bangun objek Job ternormalisasi (PRD §9.1)
// ---------------------------------------------------------------------------

/**
 * @returns {object|null} job ternormalisasi, atau null jika data tidak valid / bukan IT.
 */
const OPEN_TO_ID_RE = /\b(indonesia|jakarta|bandung|surabaya|yogyakarta|bali|apac|asia[ -]pacific|southeast asia)\b/i;
const CATEGORY_IDS = ['software-engineering', 'data', 'devops', 'qa', 'ui-ux', 'network-security', 'other-it'];

/**
 * Apakah lowongan bisa dilamar dari Indonesia: berlokasi di Indonesia, terbuka untuk
 * seluruh dunia (worldwide/anywhere), atau daftar negaranya memuat Indonesia/APAC.
 * Dihitung dari lokasi MENTAH (sebelum dipotong 80 karakter).
 */
export function isOpenToIndonesia(rawLocation, normalizedLocation) {
  if (normalizedLocation === 'Worldwide') return true;
  const raw = Array.isArray(rawLocation) ? rawLocation.join(', ') : String(rawLocation ?? '');
  return OPEN_TO_ID_RE.test(raw);
}

// ---------------------------------------------------------------------------
// Bahasa: situs berbahasa Inggris → lowongan API berbahasa lain (mis. Jerman di Arbeitnow) tidak ditampilkan.
// Heuristik kata umum (stopword); tanpa layanan terjemahan berbayar.
// ---------------------------------------------------------------------------

const EN_WORDS = new Set('the and you with for our your will are this that from have team work experience we to of in on as is be an or at by'.split(' '));
const OTHER_WORDS = new Set(
  // Jerman, Belanda, Prancis, Spanyol, Italia, Portugis
  ('und der die das mit für wir sie ist ein eine bei auf von zu den des im dich unsere ihre wird oder als auch nicht deine kenntnisse erfahrung aufgaben ' +
    'het een van en zijn voor met wij jouw ons onze werk ervaring je bij ' +
    'et les des pour une avec nous vous est dans sur votre notre expérience vos ' +
    'el los las para con una por nuestro tu experiencia equipo ' +
    'il della per con nel sono una nostra esperienza ' +
    'para com uma nossa você não du dir unser bist sind'
  ).split(' '),
);

/** Perkiraan apakah teks berbahasa Inggris (berdasarkan perbandingan kata umum). */
export function isEnglishText(text) {
  const words = cleanText(text).toLowerCase().match(/[a-zà-ÿäöüß]+/g) || [];
  const sample = words.slice(0, 400);
  if (sample.length < 12) return true; // terlalu pendek untuk dinilai
  let en = 0;
  let other = 0;
  for (const w of sample) {
    if (EN_WORDS.has(w)) en++;
    else if (OTHER_WORDS.has(w)) other++;
  }
  return en >= other * 1.5;
}

export function buildJob(input, fetchedAt) {
  const title = cleanText(input.title);
  const company = cleanText(input.company);
  const postedAt = toIsoDate(input.posted_at);
  const applyUrl = isValidUrl(input.apply_url) ? input.apply_url : input.source_url;
  if (!title || !company || !postedAt || !isValidUrl(input.source_url) || !isValidUrl(applyUrl)) return null;
  // Lowongan kurasi manual (XLSX) dipercaya sebagai lowongan IT → lewati filter otomatis.
  if (!input.trusted && !isITJob({ title, hints: input.category_hints })) return null;
  // Hanya lowongan berbahasa Inggris dari API (judul + deskripsi dinilai bersama).
  if (!input.trusted && !isEnglishText(`${title} ${input.description_html ?? ''}`)) return null;

  const location = normalizeLocation(input.location);
  const workMode = detectWorkMode({ isRemote: input.is_remote, title, location, extra: input.work_mode_hint });
  // Terbuka untuk Indonesia: berlokasi di Indonesia, atau remote yang menerima pelamar dari Indonesia.
  const inIndonesia = /\b(indonesia|jakarta|bandung|surabaya|yogyakarta|bali)\b/i.test(location);
  // Judul seperti "... - UKRAINE ONLY" / "US only" berarti terbatas negara lain.
  const restrictedElsewhere = /\bonly\b/i.test(title) && !inIndonesia;
  const openToId =
    inIndonesia ||
    (!restrictedElsewhere && input.open_to_id !== false && (input.open_to_id === true || (workMode === 'remote' && isOpenToIndonesia(input.location, location))));
  const descriptionHtml = sanitizeDescription(input.description_html);
  const salaryMin = toSalaryNumber(input.salary_min);
  const salaryMax = toSalaryNumber(input.salary_max);
  const hasSalary = salaryMin != null || salaryMax != null;

  return {
    id: `${input.source}-${input.source_job_id}`,
    source: input.source,
    source_job_id: String(input.source_job_id),
    title,
    company,
    location,
    is_remote: workMode === 'remote',
    work_mode: workMode,
    open_to_id: openToId,
    job_type: normalizeJobType(input.job_type),
    category: CATEGORY_IDS.includes(input.category) ? input.category : classifyCategory(title, input.category_hints || []),
    tags: extractTags({ sourceTags: input.tags || [], title, text: descriptionHtml }),
    salary_min: salaryMin,
    salary_max: salaryMax,
    salary_currency: hasSalary ? (input.salary_currency || 'USD').toUpperCase() : null,
    salary_period: hasSalary ? input.salary_period || 'year' : null,
    description_html: descriptionHtml,
    apply_url: applyUrl,
    source_url: input.source_url,
    posted_at: postedAt,
    fetched_at: fetchedAt,
    expires_at: computeExpiresAt(postedAt, input.expires_at),
    dedup_hash: dedupHash(company, title, location),
  };
}

// ---------------------------------------------------------------------------
// Upsert, dedup lintas sumber, prune (FR-08, FR-09)
// ---------------------------------------------------------------------------

/** Gabungkan data lama dan baru berdasarkan id (source + source_job_id). Baru menimpa lama. */
export function upsertJobs(existing, incoming) {
  const map = new Map(existing.map((j) => [j.id, j]));
  let added = 0;
  let updated = 0;
  for (const job of incoming) {
    const prev = map.get(job.id);
    if (!prev) added++;
    else if (contentKey(prev) !== contentKey(job)) updated++;
    map.set(job.id, job);
  }
  return { jobs: [...map.values()], added, updated };
}

function jobScore(job) {
  return [
    job.salary_min != null || job.salary_max != null ? 1 : 0,
    (job.description_html || '').length,
    new Date(job.posted_at).getTime(),
  ];
}

function compareScore(a, b) {
  const sa = jobScore(a);
  const sb = jobScore(b);
  for (let i = 0; i < sa.length; i++) if (sa[i] !== sb[i]) return sb[i] - sa[i];
  return a.id.localeCompare(b.id); // deterministik
}

/** Pertahankan 1 job per dedup_hash dengan prioritas: ada gaji > deskripsi terlengkap > terbaru. */
export function dedupeJobs(jobs) {
  const groups = new Map();
  for (const job of jobs) {
    const list = groups.get(job.dedup_hash) || [];
    list.push(job);
    groups.set(job.dedup_hash, list);
  }
  const kept = [];
  let removed = 0;
  for (const list of groups.values()) {
    list.sort(compareScore);
    kept.push(list[0]);
    removed += list.length - 1;
  }
  return { jobs: kept, removed };
}

/** Hapus job jika sudah lewat expires_at atau berusia > 30 hari. */
export function pruneJobs(jobs, now = new Date()) {
  const nowMs = now.getTime();
  const kept = jobs.filter(
    (j) => new Date(j.expires_at).getTime() > nowMs && nowMs - new Date(j.posted_at).getTime() <= MAX_AGE_DAYS * DAY_MS,
  );
  return { jobs: kept, removed: jobs.length - kept.length };
}

export function sortJobs(jobs) {
  return [...jobs].sort((a, b) => b.posted_at.localeCompare(a.posted_at) || a.id.localeCompare(b.id));
}

/** Representasi konten tanpa fetched_at → dipakai untuk smart commit. */
export function contentKey(job) {
  const { fetched_at: _ignored, ...rest } = job;
  return JSON.stringify(rest);
}

const INDEX_DROP = ['description_html', 'source_job_id', 'fetched_at', 'dedup_hash', 'apply_url'];

const EXCERPT_MAX = 150;

/** Ringkasan teks polos untuk kartu: kalimat pertama yang bermakna, maks. 150 karakter. */
export function makeExcerpt(html) {
  const PREFIX = /^(about (the )?(company|us|role|position)|overview|position summary|role summary|job description)[:.\s-]*/i;
  // Awalan bisa bertumpuk ("Position Summary… Role summary: …") → bersihkan dua kali.
  const text = cleanText(html).replace(PREFIX, '').replace(/^[.…\s]+/, '').replace(PREFIX, '')
    .trim();
  if (text.length <= EXCERPT_MAX) return text;
  const cut = text.slice(0, EXCERPT_MAX);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), 100)).replace(/[,;:.\s]+$/, '')}…`;
}

/** Versi ringan untuk jobs-index.json (tanpa description_html, NFR-01) + ringkasan untuk kartu. */
export function toIndexJob(job) {
  const out = {};
  for (const [k, v] of Object.entries(job)) if (!INDEX_DROP.includes(k)) out[k] = v;
  out.excerpt = makeExcerpt(job.description_html);
  return out;
}
