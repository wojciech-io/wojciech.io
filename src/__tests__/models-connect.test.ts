import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { ASSISTANTS, CONNECT, MCP_URL, PASTE, type Words } from '../data/models-connect';
import pad from '../data/models-connect-pad.json';
import { MODEL_LANGS } from '../lib/models-i18n';

// /models/connect/: the words in nine languages, the buttons to press, and the pictures of the pad.
const flat = (w: Words): string[] => Object.values(w).flatMap((v: string | Record<string, string>) => (typeof v === 'string' ? [v] : Object.values(v)));
const holes = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join(' ');

describe('the words of the connect page', () => {
  it('are in every language, with the same placeholders', () => {
    expect(Object.keys(CONNECT).sort()).toEqual(['en', ...MODEL_LANGS].sort());
    const en = flat(CONNECT.en).map(holes);
    for (const lang of MODEL_LANGS) { expect(flat(CONNECT[lang]).map(holes), lang).toEqual(en); expect(flat(CONNECT[lang]).every((s) => s.trim() && !/[–—→]/.test(s)), lang).toBe(true); }
  });
  it('fit a search result', () => {
    for (const [lang, w] of Object.entries(CONNECT)) { expect([...w.title].length, lang).toBeLessThanOrEqual(60); expect([...w.description].length, lang).toBeLessThanOrEqual(160); }
  });
});

describe('the assistants', () => {
  it('get the address once, and Gemini gets a prompt instead', () => {
    expect(MCP_URL).toBe('https://wojciech.io/mcp');
    for (const a of ASSISTANTS) { expect(a.href).toMatch(/^https:\/\//); expect(a.press.filter((k) => k === PASTE)).toHaveLength(a.id === 'google' ? 0 : 1); }
  });
  it('each have a key inside the picture and four pictures of the pad', () => {
    const files = readdirSync('public/models/connect').sort();
    expect(files).toEqual(ASSISTANTS.flatMap((a) => ['light', 'dark'].flatMap((t) => ['wide', 'phone'].map((v) => `${t}-${v}-${a.id}.webp`))).sort());
    for (const v of ['wide', 'phone'] as const) for (const a of ASSISTANTS) { const [x1, y1, x2, y2] = pad[v][a.id]; expect(x1 >= 0 && y1 >= 0 && x2 <= 1 && y2 <= 1 && x1 < x2 && y1 < y2, `${v} ${a.id}`).toBe(true); }
  });
  it('point at sources that exist', () => {
    for (const f of ['scripts/render-connect-pad.py', 'scripts/connect-pad-web.mjs']) { expect(existsSync(f)).toBe(true); expect(readFileSync(f, 'utf8')).not.toMatch(/\/Users\//); }
  });
});
