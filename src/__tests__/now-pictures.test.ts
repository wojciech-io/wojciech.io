import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

/**
 * /images/* stays in the edge cache for 30 days. A picture replaced under the same name kept showing the old one
 * on /now/ after a deploy (2026-12-28), so every picture there carries the hash of its file.
 */
describe('pictures on the Now page', () => {
  const source = readFileSync('src/components/pages/NowContent.astro', 'utf8');

  it('asks for every /images/now/ picture through versioned()', () => {
    const all = source.match(/\/images\/now\//g) ?? [];
    const safe = source.match(/versioned\(`\/images\/now\//g) ?? [];
    expect(all.length).toBeGreaterThan(0);
    expect(safe).toHaveLength(all.length);
  });
});
