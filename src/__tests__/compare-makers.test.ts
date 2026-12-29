import { describe, expect, it } from 'vitest';
import { MAKERS } from '../data/models';
import { MAKER_MARK } from '../data/model-marks';
import { makerGroups, makerId, VENDOR_ORDER, type ModelGroup } from '../lib/compare';

const group = (model: string, vendor: ModelGroup['vendor'], current = true): ModelGroup => ({ model, vendor, current, posts: [] });

describe('the comparison hub by maker', () => {
  it('has a mark for every maker it can show', () => {
    for (const vendor of VENDOR_ORDER) {
      expect(MAKERS[makerId(vendor)], vendor).toBeDefined();
      expect(MAKER_MARK[makerId(vendor)], vendor).toBeTruthy();
    }
  });

  it('sorts makers by the fixed order and models by score, and keeps what has no score apart', () => {
    const scores: Record<string, number> = { a: 34, b: 65, c: 40 };
    const groups = [group('c', 'xAI'), group('a', 'Anthropic'), group('tool', 'Anthropic'), group('b', 'Anthropic'), group('old', 'OpenAI', false)];
    const out = makerGroups(groups, (m) => scores[m]);
    expect(out.map((m) => m.vendor)).toEqual(['Anthropic', 'xAI']);
    expect(out[0].scored.map((g) => [g.model, g.score])).toEqual([['b', 65], ['a', 34]]);
    expect(out[0].rest.map((g) => g.model)).toEqual(['tool']);
    expect(out[1].rest).toEqual([]);
  });
});
