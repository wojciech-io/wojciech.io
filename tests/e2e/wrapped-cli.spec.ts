import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';

/* The command line AI Wrapped, end to end on the invented exports in tests/fixtures/wrapped: read, count, draw, save.
   It starts its own browser, so it runs once, in the desktop project. */
const cli = (...args: string[]) => execFileSync(process.execPath, ['scripts/wrapped/cli.mjs', ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 90_000 });
const size = (file: string) => { const png = readFileSync(file); return [png.readUInt32BE(16), png.readUInt32BE(20)]; };

test.describe('AI Wrapped on the command line', () => {
  test.skip(({ browserName, isMobile }) => browserName !== 'chromium' || isMobile, 'runs once, with its own browser');
  test.setTimeout(120_000);
  let dir = '';
  test.beforeAll(() => { dir = mkdtempSync(join(tmpdir(), 'wrapped-cli-')); });
  test.afterAll(() => rmSync(dir, { recursive: true, force: true }));

  test('reads the exports and saves the picture', () => {
    const out = join(dir, 'story.png');
    const said = cli('tests/fixtures/wrapped', '--format', 'story', '--dark', '--variant', 'tools', '--out', out);
    expect(said).toContain('Best question   Can basil live with mint?');
    expect(said).toContain('Nothing was sent anywhere');
    expect(size(out)).toEqual([1620, 2880]);
  });

  test('prints JSON to edit, and draws the edited JSON', () => {
    const json = cli('tests/fixtures/wrapped/chatgpt', '--json');
    expect(JSON.parse(json)).toMatchObject({ tool: 'ChatGPT', learned: 'SQL', threadDays: 9 });
    const edited = join(dir, 'year.json'), out = join(dir, 'edited.png');
    writeFileSync(edited, json.replace('"Data and SQL"', '"Monthly reports"'));
    expect(cli('--from', edited, '--out', out)).toContain('Monthly reports');
    expect(size(out)).toEqual([1620, 2025]);
  });

  test('saves every variant, format and theme with --all', () => {
    cli('tests/fixtures/wrapped/claude', '--all', '--out', join(dir, 'all'));
    expect(readdirSync(join(dir, 'all')).sort()).toHaveLength(12);
  });
});
