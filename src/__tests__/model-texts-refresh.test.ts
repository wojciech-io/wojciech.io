// What the Saturday refresh does to the longer texts: new speeds, minutes and prices must reach the page, and nothing
// may disappear except a text whose claim the new data no longer proves.
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

type Mod = typeof import('../lib/model-texts');
let after: Mod; let before: Mod; let dataBefore: typeof import('../data/models'); let data: typeof import('../data/models'); let money: (n: number) => string;

beforeAll(async () => {
  before = await import('../lib/model-texts'); dataBefore = await import('../data/models');
  const real = (await import('../data/models.json')).default as any;
  /* every number the refresh can move, moved: 9% on prices, 3 on speeds, 4 minutes, 2 points on the score. Places stay, they are not what the weekly lists change first. */
  const moved = { ...real, models: real.models.map((m: any) => ({ ...m, ...(m.task !== undefined && { task: Math.round(m.task * 109) / 100 + 0.01 }), ...(m.minutes !== undefined && { minutes: m.minutes + 4 }), ...(m.speed !== undefined && { speed: m.speed + 3 }), ...(m.priceIn !== undefined && { priceIn: m.priceIn * 1.09 }), ...(m.index !== undefined && { index: m.index + 2 }) })) };
  vi.resetModules(); vi.doMock('../data/models.json', () => ({ default: moved }));
  after = await import('../lib/model-texts'); data = await import('../data/models'); money = (await import('../lib/models')).money;
});
afterAll(() => { vi.doUnmock('../data/models.json'); vi.resetModules(); });

describe('the weekly refresh', () => {
  it('moves the numbers inside the texts', () => {
    const m = data.MODELS.find((x) => !x.retired && x.task && x.minutes && x.speed)!;
    expect(JSON.stringify(after.modelText(m, 'en'))).toContain(money(m.task!));
    const was = dataBefore.MODELS.find((x) => x.slug === m.slug)!;
    expect(JSON.stringify(before.modelText(was, 'en'))).toContain(money(was.task!));
    expect(JSON.stringify(before.modelText(was, 'en'))).not.toContain(money(m.task!));
  });

  it('hides nothing because a price, a speed, a time or a score moved', () => {
    const why = after.leftOut().map((o) => o.why);
    expect(why.filter((w) => !w.startsWith('claim:'))).toEqual([]);
  });
});
