import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { cacheControlFor, KEEP, VERSION_LIST, versionedAsset } from '../../src/lib/versionedAssets';
import { DIST, requireDist } from './helpers';

/** The middleware lets nobody keep a file whose ?v= is not in the list, so every address the site links must be in it. */
requireDist();

describe('the list of CSS and JS versions', () => {
  const list = JSON.parse(readFileSync(join(DIST, VERSION_LIST), 'utf8')) as Record<string, string[]>;

  it('has every versioned file that a page or a script of the site asks for', () => {
    const asked = new Set<string>();
    for (const name of readdirSync(DIST, { recursive: true }) as string[]) {
      if (!name.endsWith('.html')) continue;
      for (const m of readFileSync(join(DIST, name), 'utf8').matchAll(/\/revolution\/(?:assets|vendor)\/[^"'\s?#<>()]+\.(?:css|js)\?v=\w+/g)) asked.add(m[0]);
    }
    expect(asked.size, 'the stylesheets and the entry of the Home bundle').toBeGreaterThanOrEqual(3);
    const missing = [...asked].filter((address) => {
      const asset = versionedAsset(new URL(address, 'https://wojciech.io'));
      return !asset || cacheControlFor(asset, list, 200) !== KEEP;
    });
    expect(missing).toEqual([]);
  });
});
