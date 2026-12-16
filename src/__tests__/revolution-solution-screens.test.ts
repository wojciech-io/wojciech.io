import { describe, expect, it } from 'vitest';
import { PROOFS } from '../../apps/revolution-home/src/data/proofs';
import { SOLUTIONS } from '../../apps/revolution-home/src/data/solutions';

/** A solution page that names a missing panel crashes the whole page in the browser. */
describe('solution page screens', () => {
  const panels = SOLUTIONS.flatMap((s) => ('proof' in s.screen ? [[s.slug, s.screen.proof] as const] : []));

  it('finds the pages that show a panel', () => {
    expect(panels.length).toBeGreaterThan(0);
  });

  it.each(panels)('%s has its panel %s', (_slug, proof) => {
    expect(PROOFS[proof]?.states.length).toBeGreaterThan(0);
  });
});
