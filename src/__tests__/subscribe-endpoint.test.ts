import { afterEach, describe, expect, it, vi } from 'vitest';
import { onRequestGet, onRequestOptions, onRequestPost } from '../../functions/api/subscribe';

/**
 * POST /api/subscribe is the one endpoint the Home newsletter form (and the
 * other sign-up forms) talk to. The page checks only the shape of the address;
 * the bot filters, the consent rule and the hand-off to the double-opt-in app
 * live here, so they are pinned down here. Upstream is a stub: nothing is
 * sent, no address is real.
 */

// The main tsconfig has no Workers types (functions/ is checked by tsconfig.workers.json), and the
// function under test only names this one. A structural stand-in is enough to import it here.
declare global {
  interface KVNamespace {
    get(key: string): Promise<string | null>;
    put(key: string, value: string, options?: { expirationTtl?: number }): Promise<void>;
  }
}

const UPSTREAM = 'https://upstream.test/api/subscribe';
const FAKE = 'forms-check@example.invalid';

const body = (over: Record<string, unknown> = {}) => ({
  email: FAKE,
  consent: true,
  website: '',
  elapsed: 4200,
  ...over,
});

function post(payload: unknown, env: Record<string, unknown> = {}, ip = '203.0.113.7') {
  const request = new Request('https://wojciech.io/api/subscribe', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'CF-Connecting-IP': ip },
    body: typeof payload === 'string' ? payload : JSON.stringify(payload),
  });
  return onRequestPost({ request, env: { SUBSCRIBE_API_URL: UPSTREAM, ...env } });
}

function upstream(status = 200, data: unknown = { ok: true, already: false }) {
  const fetchMock = vi.fn(async () => new Response(JSON.stringify(data), { status }));
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

afterEach(() => vi.unstubAllGlobals());

describe('subscribe endpoint: what reaches the double-opt-in app', () => {
  it('hands a valid, consented sign-up over with the source and nothing else of the visitor', async () => {
    const fetchMock = upstream();
    const res = await post(body({ email: `  ${FAKE.toUpperCase()}  ` }));

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, already: false });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(UPSTREAM);
    expect(JSON.parse(init.body as string)).toEqual({
      email: FAKE,
      newsletter: true,
      consent: true,
      source: 'wojciech.io/subscribe',
    });
  });

  it('passes the downstream error status and message through', async () => {
    upstream(429, { ok: false, error: 'Too many attempts.' });
    const res = await post(body());
    expect(res.status).toBe(429);
    expect(await res.json()).toEqual({ ok: false, error: 'Too many attempts.' });
  });
});

describe('subscribe endpoint: refusals', () => {
  it.each([
    ['no address', { email: '' }],
    ['no @', { email: 'nobody.example.com' }],
    ['no domain dot', { email: 'a@b' }],
    ['a space inside', { email: 'a b@example.com' }],
    ['254+ characters', { email: `${'a'.repeat(250)}@example.com` }],
  ])('rejects %s with 400 and never calls upstream', async (_name, over) => {
    const fetchMock = upstream();
    const res = await post(body(over));
    expect(res.status).toBe(400);
    expect(((await res.json()) as { ok: boolean }).ok).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('rejects a body that is not JSON', async () => {
    const fetchMock = upstream();
    const res = await post('email=a@b.co');
    expect(res.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    ['missing', { consent: undefined }],
    ['false', { consent: false }],
    ['the string "true"', { consent: 'true' }],
  ])('requires the consent to be exactly true on the server (%s)', async (_name, over) => {
    const fetchMock = upstream();
    const res = await post(body(over));
    expect(res.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('subscribe endpoint: bot filters answer like a success and spend nothing', () => {
  it('a filled honeypot', async () => {
    const fetchMock = upstream();
    const res = await post(body({ website: 'https://spam.example' }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('a form sent faster than a person can type', async () => {
    const fetchMock = upstream();
    const res = await post(body({ elapsed: 300 }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('keeps the contract of the Home form: the field names it posts', async () => {
    // The Home script posts exactly these keys (tests/e2e/home-forms-analytics.spec.ts pins that side).
    const fetchMock = upstream();
    await post({ email: FAKE, consent: true, website: '', elapsed: 2500 });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});

describe('subscribe endpoint: limits and methods', () => {
  it('stops the sixth sign-up from one address inside the window with 429', async () => {
    const store = new Map<string, string>();
    const kv = {
      get: async (k: string) => store.get(k) ?? null,
      put: async (k: string, v: string) => void store.set(k, v),
    };
    upstream();
    const statuses: number[] = [];
    for (let i = 0; i < 6; i++) statuses.push((await post(body(), { RATE_LIMIT: kv }, '198.51.100.9')).status);
    expect(statuses).toEqual([200, 200, 200, 200, 200, 429]);
    // Another visitor is not affected.
    expect((await post(body(), { RATE_LIMIT: kv }, '198.51.100.10')).status).toBe(200);
  });

  it('answers GET and OPTIONS with 405 and no permissive CORS header', async () => {
    const get = onRequestGet();
    expect(get.status).toBe(405);
    const options = onRequestOptions();
    expect(options.status).toBe(405);
    expect(options.headers.get('allow')).toBe('POST');
    expect(options.headers.get('access-control-allow-origin')).toBeNull();
  });
});
