import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MAKERS } from '../data/models';
import at from '../data/model-keys.json';

describe('the keyboard of makers on /models/', () => {
  it('has a key and both pictures for every maker', () => {
    expect(Object.keys(at).sort()).toEqual(Object.keys(MAKERS).sort());
    for (const id of Object.keys(MAKERS)) for (const room of ['light', 'dark']) expect(existsSync(`public/models/keys/${room}-${id}.webp`), `${room}-${id}`).toBe(true);
  });
  it('keeps every key inside the picture', () => {
    for (const [id, [x, y]] of Object.entries(at)) { expect(x, id).toBeGreaterThan(0.03); expect(x, id).toBeLessThan(0.97); expect(y, id).toBeGreaterThan(0.2); expect(y, id).toBeLessThan(0.8); }
  });
});
