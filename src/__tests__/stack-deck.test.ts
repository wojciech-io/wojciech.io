import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { STACK_DECK } from '../data/stack-deck';

const root = resolve(__dirname, '../..');
const read = (p: string) => readFileSync(resolve(root, p), 'utf8');

/* STACK in the /stack/ page source: one `{ n: 'Tool', mk: '…', cat: 'Group', … }` per line. */
function stackPageGroups(): Map<string, string[]> {
  const src = read('apps/revolution-home/src/pages2.tsx');
  const block = src.slice(src.indexOf('const STACK: Tool[] = ['), src.indexOf('];', src.indexOf('const STACK: Tool[] = [')));
  const groups = new Map<string, string[]>();
  for (const m of block.matchAll(/\{ n: '([^']+)', mk: '[^']*', cat: '([^']+)'/g)) {
    groups.set(m[2], [...(groups.get(m[2]) ?? []), m[1]]);
  }
  return groups;
}

describe('stack deck', () => {
  it('names the same tools in the same groups as the /stack/ page', () => {
    const page = stackPageGroups();
    expect(page.size).toBeGreaterThan(0);
    expect(STACK_DECK.map((g) => [g.group, g.tools])).toEqual([...page.entries()]);
  });

  it('says nothing about how the site is wired or defended', () => {
    const text = read('src/pages/decks/stack.astro') + read('src/data/stack-deck.ts').replace(/\/\*[\s\S]*?\*\//g, '');
    const internal = ['HMAC', 'Terraform', 'WAF', 'rate limit', 'workflow_run', 'Pages Functions', 'Pages projects', 'CSP', 'HSTS', 'gitleaks', 'Semgrep', 'CodeQL', 'BetterStack', 'Durable Objects', 'D1', '@wojciech/'];
    expect(internal.filter((w) => text.includes(w))).toEqual([]);
  });
});
