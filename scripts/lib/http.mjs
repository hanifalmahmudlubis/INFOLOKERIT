// HTTP helper: timeout 15 dtk, maks. 2x retry dengan backoff 2s → 4s (atau header Retry-After).

const USER_AGENT = 'InfoLokerIT-Fetcher/1.0 (+https://github.com; job aggregator, read-only)';

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

class HttpError extends Error {
  constructor(status, url) {
    super(`HTTP ${status} untuk ${url}`);
    this.status = status;
  }
}

function retryAfterMs(res) {
  const h = res.headers.get('retry-after');
  if (!h) return null;
  const secs = Number(h);
  if (Number.isFinite(secs)) return Math.min(secs * 1000, 60_000);
  const date = Date.parse(h);
  return Number.isNaN(date) ? null : Math.min(Math.max(date - Date.now(), 0), 60_000);
}

export async function fetchJson(url, { timeout = 15_000, retries = 2, headers = {}, log = () => {} } = {}) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt++) {
    let waitMs = 2000 * 2 ** attempt; // 2s, 4s
    try {
      const res = await fetch(url, {
        headers: { 'User-Agent': USER_AGENT, Accept: 'application/json', ...headers },
        signal: AbortSignal.timeout(timeout),
      });
      if (res.ok) return await res.json();
      lastError = new HttpError(res.status, url);
      // 4xx selain 408/429 tidak akan berhasil walau diulang.
      if (res.status < 500 && res.status !== 429 && res.status !== 408) throw lastError;
      waitMs = retryAfterMs(res) ?? waitMs;
    } catch (err) {
      if (err instanceof HttpError && err.status < 500 && err.status !== 429 && err.status !== 408) throw err;
      lastError = err;
    }
    if (attempt < retries) {
      log(`  ↻ retry ${attempt + 1}/${retries} dalam ${waitMs / 1000}s (${lastError?.message})`);
      await sleep(waitMs);
    }
  }
  throw lastError;
}
