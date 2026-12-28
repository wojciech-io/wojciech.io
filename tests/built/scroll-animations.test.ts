import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * animation-timeline is not part of the animation shorthand: `animation: linear both rise view()` is invalid and the whole
 * rule is lost. The CSS minifier wrote exactly that, and five scroll animations never ran (28.12.2026).
 */
const DIR = join(process.cwd(), 'dist/_astro');
const css = readdirSync(DIR).filter((f) => f.endsWith('.css')).map((f) => ({ f, text: readFileSync(join(DIR, f), 'utf8') }));

describe('scroll animations in the built stylesheets', () => {
  it('never carry the timeline inside the animation shorthand', () => {
    const folded = css.flatMap(({ f, text }) => (text.match(/animation:[^;}]*\b(?:view|scroll)\([^;}]*/g) ?? []).map((x) => `${f}: ${x}`));
    expect(folded).toEqual([]);
  });

  it.each(['w-sweep', 'hs-up', 'vs-grow', 'wr-drift', 'wr-rise'])('%s keeps its timeline', (name) => {
    const rules = css.flatMap(({ text }) => text.match(new RegExp(`\\{[^{}]*animation:[^;}]*\\b${name}\\b[^{}]*\\}`, 'g')) ?? []);
    expect(rules.length).toBeGreaterThan(0);
    for (const rule of rules) expect(rule).toContain('animation-timeline:view()');
  });
});
