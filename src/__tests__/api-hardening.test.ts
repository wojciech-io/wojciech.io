import { describe, expect, it } from 'vitest';
import { signToken, verifyToken } from '../../functions/_utils/crypto';
import { onRequestPost } from '../../functions/api/contact';

describe('auth token', () => {
  it('refuses a made-up signature instead of throwing', async () => {
    await expect(verifyToken('1.a.!!!', 'secret', 1000)).resolves.toBe(false);
  });
  it('accepts its own token', async () => {
    await expect(verifyToken(await signToken('secret'), 'secret', 60_000)).resolves.toBe(true);
  });
});

describe('POST /api/contact', () => {
  const send = (origin?: string) =>
    onRequestPost({
      request: new Request('https://wojciech.io/api/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json', ...(origin ? { origin } : {}) },
        body: '{}',
      }),
      env: {},
    });
  it('refuses other sites and requests without an origin', async () => {
    expect((await send()).status).toBe(403);
    expect((await send('https://example.com')).status).toBe(403);
  });
  it('lets the site itself through to validation', async () => {
    expect((await send('https://wojciech.io')).status).toBe(400);
  });
});
