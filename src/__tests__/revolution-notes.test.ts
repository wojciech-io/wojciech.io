import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseNote } from '../lib/revolutionNotes';
import { revolutionChrome } from '../lib/revolutionChrome';

const source = join(process.cwd(), 'src', 'revolution', 'notes');
const notes = readdirSync(source).filter((f) => f.endsWith('.html')).map((f) => parseNote(f.slice(0, -5), readFileSync(join(source, f), 'utf8')));

describe('revolution notes built by Astro', () => {
  it.each(notes)('$slug has its own parts and no static twin in public/', (note) => {
    expect(note.title).toContain('Wojciech Luszczynski');
    expect(note.main).toContain('<header class="sec olive art__hd"');
    expect(note.main).not.toContain('<section class="s ft"');
    expect(existsSync(join(process.cwd(), 'public', 'revolution', 'insights', `${note.slug}.html`))).toBe(false);
  });

  it('cuts the chrome from the Home with paths, current link and footer headline of the note', () => {
    const chrome = revolutionChrome({ path: 'insights/x.html', dir: 'insights' }, '<div class="stm">own headline</div>');
    expect(chrome.mn).toMatch(/<a href="\.\.\/insights\.html" data-p="[^"]*" aria-current="page"/);
    expect(chrome.nav).toContain('href="x.html" hreflang="en"');
    expect(chrome.ft).toContain('own headline');
    expect(chrome.ft).toContain('src="../assets/real/loft-head.webp"');
  });
});
