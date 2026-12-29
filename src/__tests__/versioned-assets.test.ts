import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { listAssetVersions } from '../lib/assetVersionList';
import { versionOfFile } from '../lib/previewAssetVersions';
import { cacheControlFor, DO_NOT_KEEP, KEEP, versionedAsset } from '../lib/versionedAssets';

const HOME = 'https://wojciech.io/revolution/assets/home/home.js';

describe('which addresses are versioned files', () => {
  it('takes a stylesheet or script of the bundles with ?v=', () => {
    expect(versionedAsset(new URL(`${HOME}?v=abc`))).toEqual({ file: 'assets/home/home.js', version: 'abc' });
  });

  it.each([HOME, 'https://wojciech.io/revolution/h/brand/favicon.svg?v=13', 'https://wojciech.io/pl/?v=1', 'https://wojciech.io/_astro/page.js?v=1'])(
    'leaves %s alone', (url) => expect(versionedAsset(new URL(url))).toBeNull());
});

describe('how long the answer may be kept', () => {
  const list = { 'assets/home/home.js': ['new'] };
  const ask = (version: string, file = 'assets/home/home.js') => ({ file, version });

  it('keeps the version this deployment has, a 304 included', () => {
    expect(cacheControlFor(ask('new'), list, 200)).toBe(KEEP);
    expect(cacheControlFor(ask('new'), list, 304)).toBe(KEEP);
  });

  it('keeps nothing when it is asked for another version, a file it does not list, or one that is missing', () => {
    expect(cacheControlFor(ask('old'), list, 200)).toBe(DO_NOT_KEEP);
    expect(cacheControlFor(ask('new', 'constructor'), list, 200)).toBe(DO_NOT_KEEP);
    expect(cacheControlFor(ask('new'), list, 404)).toBe(DO_NOT_KEEP);
  });

  it('changes nothing when the list could not be read', () => {
    expect(cacheControlFor(ask('new'), null, 200)).toBeNull();
  });
});

describe('the list of versions', () => {
  let root: string;
  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'versions-'));
    mkdirSync(join(root, 'assets/motion'), { recursive: true });
    writeFileSync(join(root, 'assets/motion/ui.js'), "css('motion.css');");
    writeFileSync(join(root, 'assets/motion/motion.css'), 'a{}');
    writeFileSync(join(root, 'assets/motion/data.json'), '{}');
  });
  afterEach(() => rmSync(root, { recursive: true, force: true }));

  it('has each file by its own version, and the loader\'s version for a file the loader pulls in', () => {
    const ui = versionOfFile(root, 'assets/motion/ui.js');
    const list = listAssetVersions(root);
    expect(Object.keys(list).sort()).toEqual(['assets/motion/motion.css', 'assets/motion/ui.js']);
    expect(list['assets/motion/ui.js']).toEqual([ui]);
    expect([...list['assets/motion/motion.css']].sort()).toEqual([ui, versionOfFile(root, 'assets/motion/motion.css')].sort());
  });
});

// Its Workers types belong to tsconfig.workers.json; a literal import would pull it into the site's own type check.
const MIDDLEWARE: string = '../../functions/_middleware';

describe('the middleware', () => {
  async function get(url: string, listed: Response | Error) {
    vi.resetModules();
    const { onRequest } = (await import(MIDDLEWARE)) as { onRequest: (context: unknown) => Promise<Response> };
    const ASSETS = { fetch: vi.fn(async () => { if (listed instanceof Error) throw listed; return listed; }) };
    const next = async () => new Response('code', { headers: { 'cache-control': 'no-cache' } });
    const response = await onRequest({ request: new Request(url), env: { ASSETS }, next });
    return { cache: response.headers.get('cache-control'), asked: ASSETS.fetch.mock.calls.length, body: await response.text() };
  }
  const list = () => Response.json({ 'assets/home/home.js': ['new'] });

  it('sends the old file to a page from the next deploy, and lets nobody keep it', async () => {
    expect(await get(`${HOME}?v=next`, list())).toEqual({ cache: DO_NOT_KEEP, asked: 1, body: 'code' });
  });

  it('lets the right version be kept', async () => {
    expect((await get(`${HOME}?v=new`, list())).cache).toBe(KEEP);
  });

  it('reads no list for a page', async () => {
    expect(await get('https://wojciech.io/pl/', list())).toMatchObject({ cache: 'no-cache', asked: 0 });
  });

  it('still sends the file when the list cannot be read', async () => {
    expect(await get(`${HOME}?v=new`, new Error('down'))).toMatchObject({ cache: 'no-cache', body: 'code' });
  });
});
