import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

/**
 * The site states one role for its author: "AI-native revenue operator". Older labels kept coming back
 * through bylines, author bios, JSON-LD and prompts long after the Home changed, and search engines and
 * AI assistants quoted them as current. This walks every source that renders text or structured data
 * (articles' own prose under src/content is left alone) and fails on any of the retired labels.
 * "GTM architecture" as a topic is fine; "GTM Architect" as a title is not.
 */
const ROOT = resolve(__dirname, '../..');
const SOURCES = [
  'src/lib',
  'src/data',
  'src/pages',
  'src/components',
  'src/layouts',
  'apps/revolution-home/src',
  'functions',
  'public/revolution',
  'public/site.webmanifest',
  'packages/ui',
  'apps/subscribe/src',
  'apps/subscribe/public',
  'apps/app/src',
  'apps/app/public',
  'apps/growthhub/public',
];
const EXTENSIONS = ['.ts', '.tsx', '.astro', '.json', '.html', '.webmanifest', '.mjs', '.js', '.txt'];
const RETIRED: RegExp[] = [
  /GTM Architect(?!ure)/i,
  /growth operator/i,
  /AI-native GTM operator/i,
  /AI-native builder/i,
  /architekt GTM/i,
  /GTM-Architekt(?!ur)/i,
  /GTM-arkitekt(?!ur)/i,
  /architetto GTM/i,
  /arquitecto GTM/i,
  /مهندس GTM/,
  /مشغّل نمو/,
  /GTMアーキテクト/,
  /グロースオペレーター/,
  /GTMオペレーター/,
  /AI-native marketing operator/i,
  /Ads Assistant/,
];

function files(path: string): string[] {
  const full = join(ROOT, path);
  if (!existsSync(full)) return [];
  if (statSync(full).isFile()) return [path];
  return readdirSync(full, { withFileTypes: true }).flatMap((entry) => {
    const child = join(path, entry.name);
    if (entry.isDirectory()) return entry.name === 'assets' || entry.name === 'node_modules' ? [] : files(child);
    return EXTENSIONS.some((ext) => entry.name.endsWith(ext)) ? [child] : [];
  });
}

describe('author role', () => {
  it('no source names a retired role or product label', () => {
    const hits: string[] = [];
    for (const file of SOURCES.flatMap(files)) {
      const text = readFileSync(join(ROOT, file), 'utf8');
      for (const pattern of RETIRED) {
        const match = text.match(pattern);
        if (match) hits.push(`${file}: "${match[0]}"`);
      }
    }
    expect(hits).toEqual([]);
  });
});
