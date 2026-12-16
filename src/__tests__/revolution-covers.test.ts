import { describe, expect, it } from 'vitest';
import { COVER_IDS } from '../../apps/revolution-home/src/covers';
import { agents, featured, latest, pairs, playbooks } from '../../apps/revolution-home/src/data/insights';

/** An article without a scene would show an empty plate, so a new article has to bring one. */
describe('revolution article covers', () => {
  const ids = [featured, ...latest, ...agents, ...playbooks].map((p) => p.slug).concat(pairs.map((p) => `${p.a}|${p.b}`));
  it('draws a scene for every article and comparison', () => {
    expect(ids.filter((id) => !COVER_IDS.includes(id))).toEqual([]);
  });
  it('keeps no scene without an article', () => {
    expect(COVER_IDS.filter((id) => !ids.includes(id))).toEqual([]);
  });
});
