import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Typography guard for the /revolution/ preview (benchmark: Mona Sans at normal width, no monospace).
 * The preview still carries condensed headings (`font-stretch:75%`) and system monospace stacks from earlier rounds.
 * A ratchet: no file may use more of either than the baseline in preview-typography.baseline.json, and a file that is
 * not in the baseline may use none. Lower a number when you remove a use; raise one never (run
 * `UPDATE_TYPO_BASELINE=1 npx vitest run src/__tests__/preview-typography.test.ts` to write the lower numbers).
 * Out of the guard on purpose: the Home preview (index.html, home-r*.css, home-r*.js), the AI Espresso landing
 * stylesheet (assets/nl/espresso.css), vendor files and fonts.
 * The token file and the restore layer (assets/g22/r8-*.css) are strict: zero uses.
 */
const ROOT = join(process.cwd(), 'public', 'revolution');
const BASELINE_FILE = join(process.cwd(), 'src', '__tests__', 'preview-typography.baseline.json');
const CONDENSED = /font-stretch\s*:\s*75%/g;
const MONO = /monospace|Menlo|Courier|SF Mono/g;

function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name);
    if (e.isDirectory()) return e.name === 'vendor' || e.name === 'fonts' ? [] : files(p);
    return /\.(css|js|html)$/.test(e.name) ? [p] : [];
  });
}
const rel = (p: string) => relative(ROOT, p).split(sep).join('/');
const isHome = (r: string) => r === 'index.html' || /^assets\/g22\/home-r\d+\.(css|js)$/.test(r);
/* The AI Espresso landing shares the Home's condensed headline voice (approved by the owner, 3.12.2026). */
const isLanding = (r: string) => r === 'assets/nl/espresso.css';

const counts: Record<string, { condensed: number; mono: number }> = {};
for (const f of files(ROOT)) {
  const r = rel(f);
  if (isHome(r) || isLanding(r)) continue;
  const text = readFileSync(f, 'utf8');
  const condensed = (text.match(CONDENSED) ?? []).length;
  const mono = (text.match(MONO) ?? []).length;
  if (condensed || mono) counts[r] = { condensed, mono };
}

if (process.env.UPDATE_TYPO_BASELINE) writeFileSync(BASELINE_FILE, JSON.stringify(counts, null, 2) + '\n');
const baseline: Record<string, { condensed: number; mono: number }> = existsSync(BASELINE_FILE)
  ? JSON.parse(readFileSync(BASELINE_FILE, 'utf8'))
  : {};

describe('/revolution/ preview typography', () => {
  it('uses no more condensed headings (font-stretch:75%) than the baseline, file by file', () => {
    const over = Object.entries(counts)
      .filter(([r, c]) => c.condensed > (baseline[r]?.condensed ?? 0))
      .map(([r, c]) => `${r}: ${c.condensed} > ${baseline[r]?.condensed ?? 0}`);
    expect(over, `New font-stretch:75% (benchmark uses normal width). Use var(--r8-wdth).\n${over.join('\n')}`).toEqual([]);
  });

  it('uses no more monospace than the baseline, file by file', () => {
    const over = Object.entries(counts)
      .filter(([r, c]) => c.mono > (baseline[r]?.mono ?? 0))
      .map(([r, c]) => `${r}: ${c.mono} > ${baseline[r]?.mono ?? 0}`);
    expect(over, `New monospace stack (benchmark: Mona Sans with tabular-nums).\n${over.join('\n')}`).toEqual([]);
  });

  it('keeps the token file and the restore layer free of condensed type and monospace', () => {
    for (const name of ['assets/g22/r8-tokens.css', 'assets/g22/r8-restore.css']) {
      const text = readFileSync(join(ROOT, name), 'utf8');
      expect((text.match(CONDENSED) ?? []).length, name).toBe(0);
      expect((text.match(MONO) ?? []).length, name).toBe(0);
    }
  });

  it('defines the palette and the type scale once, in r8-tokens.css', () => {
    const t = readFileSync(join(ROOT, 'assets/g22/r8-tokens.css'), 'utf8');
    for (const token of ['--r8-bg:#282C20', '--r8-lime:#D2FF00', '--r8-accent:#B2C73A', '--r8-text:#DDE1D2', '--r8-text-2:#B4B8A5', '--r8-cream:#F4F4ED', '--r8-ink:#111112', '--r8-wdth:100%', '--r8-w-head:700', '--r8-w-body:400', '--r8-w-label:500']) {
      expect(t, token).toContain(token);
    }
  });
});
