// A small HTTP probe for the deploy checks. Node's global fetch, no dependency.
//
// The user agent is not decoration. The production zone's WAF blocks the default agents of scanners and
// scripted clients (curl, python-requests, node fetch) with a 403 and a `x-wojciech-bot-guard` header
// (terraform/waf-rules.md). A check that is blocked by the site's own guard proves nothing, so every probe
// here says who it is in a way the guard lets through.

export const USER_AGENT = 'Mozilla/5.0 (compatible; wojciech-io-deploy-check/1.0; +https://wojciech.io)';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * One request, never following redirects, never throwing.
 * @param {string} url
 * @param {{ method?: string, timeoutMs?: number, body?: boolean, maxBytes?: number, headers?: Record<string, string> }} [options]
 * @returns {Promise<{ url: string, status: number, headers: Headers | null, location: string | null, contentType: string, text: string, error: string | null }>}
 */
export async function request(url, { method = 'GET', timeoutMs = 15000, body = false, maxBytes = 1_000_000, headers = {} } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method,
      redirect: 'manual',
      signal: controller.signal,
      headers: { 'user-agent': USER_AGENT, accept: '*/*', ...headers },
    });
    let text = '';
    if (body && res.body) {
      const reader = res.body.getReader();
      const chunks = [];
      let size = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        size += value.length;
        if (size >= maxBytes) {
          await reader.cancel();
          break;
        }
      }
      text = Buffer.concat(chunks).toString('utf8');
    } else {
      await res.body?.cancel();
    }
    return {
      url,
      status: res.status,
      headers: res.headers,
      location: res.headers.get('location'),
      contentType: (res.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase(),
      text,
      error: null,
    };
  } catch (error) {
    const reason = error instanceof Error ? (error.name === 'AbortError' ? `timeout after ${timeoutMs} ms` : error.message) : String(error);
    return { url, status: 0, headers: null, location: null, contentType: '', text: '', error: reason };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Runs `attempt` until it returns `ok: true` or the time budget is spent. This is the bounded wait for a deploy
 * to reach the edge: it polls, it does not sleep for a guessed number of minutes.
 * @template T
 * @param {() => Promise<T & { ok: boolean }>} attempt
 * @param {{ budgetMs?: number, intervalMs?: number, sleepFn?: (ms: number) => Promise<void>, now?: () => number }} [options]
 * @returns {Promise<T & { ok: boolean, attempts: number }>}
 */
export async function untilOk(attempt, { budgetMs = 0, intervalMs = 5000, sleepFn = sleep, now = Date.now } = {}) {
  const deadline = now() + budgetMs;
  let attempts = 0;
  for (;;) {
    attempts += 1;
    const result = await attempt();
    if (result.ok || now() + intervalMs > deadline) return { ...result, attempts };
    await sleepFn(intervalMs);
  }
}
