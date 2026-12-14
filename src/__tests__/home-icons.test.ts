import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

/**
 * The static Home drew its own small icon set (lines plus at most one solid node,
 * on a 24 grid, 1.5 stroke, currentColor). `home-icons.svg` is the reference copy
 * for other pages, and this keeps the set honest. The inline copies on the Home
 * went with the static Home (the React Home draws its icons from
 * apps/revolution-home), so the drift checks against index.html are retired.
 */

const sprite = readFileSync(resolve('./public/revolution/assets/icons/home-icons.svg'), 'utf8');

const symbols = [...sprite.matchAll(/<symbol id="hi-([\w-]+)" viewBox="0 0 24 24">(.*?)<\/symbol>/g)].map(
  (m) => ({ id: m[1], inner: m[2] }),
);

describe('Home icon set', () => {
  it('has the shift, footer and arrow icons', () => {
    const ids = symbols.map((s) => s.id);
    for (const id of ['research', 'enrich', 'score', 'draft', 'icp', 'call', 'approve', 'week', 'mail', 'arrow-r', 'arrow-l', 'arrow-ur', 'arrow-d', 'arrow-dr']) {
      expect(ids).toContain(id);
    }
  });

  it.each(symbols)('$id uses currentColor only, with no fixed colours or stroke widths', ({ inner }) => {
    expect(inner).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(inner).not.toMatch(/stroke-width/);
    expect(inner).not.toMatch(/rgb\(/);
    // a solid node is the only filled shape
    for (const m of inner.matchAll(/<(\w+)[^>]*\sfill="([^"]+)"/g)) {
      expect(m[1]).toBe('circle');
      expect(m[2]).toBe('currentColor');
    }
  });
});
