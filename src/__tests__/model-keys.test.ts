import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { MAKERS, MODELS } from '../data/models';
import at from '../data/model-keys.json';
import { keysHtml, middle } from '../lib/keys-ui';

describe('the keyboard of makers on /models/compare/', () => {
  /* they make voices only, and the comparison takes language models: a new key means a new render of the whole keyboard */
  const VOICE_ONLY = ['gradium', 'smallestai'];
  it('has a key and its three pictures for every maker', () => {
    expect(MODELS.filter((m) => VOICE_ONLY.includes(m.maker))).toEqual([]);
    const pressed = Object.keys(MAKERS).filter((id) => !VOICE_ONLY.includes(id));
    expect(Object.keys(at).sort()).toEqual(pressed.sort());
    for (const id of pressed) for (const room of ['light', 'dark', 'ink']) expect(existsSync(`public/models/keys/${room}-${id}.webp`), `${room}-${id}`).toBe(true);
  });
  it('keeps every key inside the picture', () => {
    for (const [id, [x, y]] of Object.entries(at)) { expect(x, id).toBeGreaterThan(0.03); expect(x, id).toBeLessThan(0.97); expect(y, id).toBeGreaterThan(0.2); expect(y, id).toBeLessThan(0.8); }
  });
  it('lights the winner, presses the others and shares one key between two models of a maker', () => {
    const three = keysHtml([{ maker: 'anthropic', name: 'A', lead: false }, { maker: 'openai', name: 'B', lead: true }, { maker: 'google', name: 'C', lead: false }]);
    expect(three.match(/light-openai/g)).toHaveLength(1); expect(three.match(/class="is-2"/g)).toHaveLength(2); expect(three).toContain('ink-anthropic'); expect(three).toContain('ink-google');
    const own = [{ maker: 'google', name: 'A & B', lead: false }, { maker: 'google', name: 'C', lead: true }];
    expect(keysHtml(own)).not.toContain('is-2'); expect(keysHtml(own)).toContain('A &#38; B'); expect(middle(own)).toEqual(at.google);
  });
});
