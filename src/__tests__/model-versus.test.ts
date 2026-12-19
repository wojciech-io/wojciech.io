import { existsSync, readFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { MAKER_MARK, JOB_ICON } from '../data/model-marks';
import { MODELS } from '../data/models';
import { curves } from '../lib/pdf';
import { SETS, TEXT_JOBS, chosen, html, sheet, takeOf } from '../lib/versus';
import { FONT_FILES, faces, pdf } from '../lib/versus-pdf';

// One sheet of two or three models feeds the page, the PDF and the email, so the numbers are checked here once.
const pair = chosen('gpt-6-3-astra,claude-opus-5-5');
const fonts = () => faces(FONT_FILES.map((f) => { const b = readFileSync(`public${f.split('?')[0]}`); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer; }));
const every = MODELS.flatMap((a, i) => MODELS.slice(i + 1).map((b) => [a, b]));

describe('the models somebody picks', () => {
  it('takes known ones, each once, three at most', () => {
    expect(chosen('gpt-6-3-astra,gpt-6-3-astra,claude-opus-5-5').map((m) => m.slug)).toEqual(['gpt-6-3-astra', 'claude-opus-5-5']);
    expect(chosen(MODELS.map((m) => m.slug))).toHaveLength(3);
  });
  it('is no comparison with fewer than two', () => {
    for (const x of ['', 'gpt-6-3-astra', 'nope,gpt-6-3-astra', null, 7, [{}, 'gpt-6-3-astra']]) expect(chosen(x)).toEqual([]);
  });
  it('offers ready sets of three makers each', () => {
    for (const s of SETS) { expect(s.models, s.name).toHaveLength(3); expect(new Set(s.models.map((m) => m.maker)).size, s.name).toBe(3); }
    expect(SETS[1].models.every((m) => m.task! < 2)).toBe(true); expect(SETS[2].models.every((m) => m.open)).toBe(true);
  });
});

describe('the sheet', () => {
  it('marks the lower price and the higher score, and nothing when they are the same', () => {
    const s = sheet(pair); const line = (id: string) => s.facts.find((l) => l.id === id)!.cells.map((c) => c.win); const [a, b] = pair;
    expect(line('task')).toEqual([a.task! < b.task!, b.task! < a.task!]); expect(line('index')).toEqual([a.index! > b.index!, b.index! > a.index!]);
    for (const p of every) for (const l of [...sheet(p).facts, ...sheet(p).jobs]) if (new Set(l.cells.map((c) => c.big)).size === 1) expect(l.cells.some((c) => c.win), `${p[0].name}, ${p[1].name}: ${l.label}`).toBe(false);
  });
  it('counts the wins that can be seen in the list', () => {
    for (const p of every) { const s = sheet(p); s.sides.forEach((x, i) => expect(x.won).toBe(s.jobs.filter((l) => l.cells[i].win).length)); }
  });
  it('shows a dash where there is no number and names the jobs without any', () => {
    const s = sheet(chosen('gemini-3-8-flash,mai-code-2-1')); expect(s.facts.find((l) => l.id === 'task')!.cells.every((c) => !c.big)).toBe(true);
    for (const p of every) { const x = sheet(p); expect(x.jobs.length === TEXT_JOBS.length).toBe(x.none === ''); }
  });
  it('gives a sentence that ends for every pair', () => {
    for (const p of every) { const s = sheet(p); expect(s.take).toMatch(/^(.+ wins|It is a draw|No winner here)$/); expect(s.why).toMatch(/\.$/); expect(s.why).not.toMatch(/undefined|NaN|for \.|—/); }
  });
  it('gives the page the same reasons as the sentence in the PDF and the email', () => {
    for (const p of [...every, ...SETS.map((x) => x.models)]) {
      const s = sheet(p); const name = s.title; const [first, ...rest] = s.points; const price = (i: number) => s.facts.find((l) => l.id === 'task')!.cells[i].big;
      if (s.take === 'No winner here') { expect(s.points.map((x) => `${x.text}.`), name).toEqual([s.why]); continue; }
      /* the first line is the count of jobs, and it is a reason for the answer */
      expect(first.yes, name).toBe(true); expect(s.why.toLowerCase(), name).toContain(first.text.toLowerCase());
      const cheap = rest.map((x) => { if (x.who < 0) { expect(x, name).toMatchObject({ text: 'Cheapest task', value: price(takeOf(s)) }); return 'costs the least per task'; }
        const other = s.sides[x.who].name; expect(x.yes, name).toBe(false); expect(x.value, name).toBe(`${price(x.who)} a task`);
        const saves = /^(.+) is ([\d.]+×) cheaper$/.exec(x.text); if (saves) { expect(saves[1], name).toBe(other); return `${other} does the average task ${saves[2]} cheaper`; }
        expect(x.text, name).toBe(`${other} is the cheapest`); return `${other} costs the least per task`; });
      for (const c of cheap) expect(s.why, name).toContain(c);
      expect(cheap.length, name).toBe(/costs the least|cheaper/.test(s.why) ? 1 : 0);
    }
  });
  it('names on each card exactly the jobs that model wins', () => {
    for (const p of [...every, ...SETS.map((x) => x.models)]) {
      const s = sheet(p); const cards = html(s, (id) => `[${id}]`).cards.split('<article').slice(1); expect(cards).toHaveLength(p.length);
      cards.forEach((card, i) => {
        const won = s.jobs.filter((l) => l.cells[i].win); const list = /<ul>(.*?)<\/ul>/.exec(card)?.[1] ?? '';
        expect([...list.matchAll(/<li>\[(.+?)\]<span>(.+?)<\/span><\/li>/g)].map((m) => [m[1], m[2]]), `${s.title}: ${s.sides[i].name}`).toEqual(won.map((l) => [l.id, l.label]));
        expect(card.replace(/<\/?b>/g, '')).toContain(`<p>${won.length ? `Wins ${won.length} job${won.length > 1 ? 's' : ''}` : 'Wins no job'}</p>`); expect(card.startsWith(' class="cx-c is-take"')).toBe(i === takeOf(s));
      });
    }
  });
  it('marks one model in lime, and none in a draw', () => {
    for (const p of every) { const s = sheet(p); expect(html(s, () => '').cards.match(/class="ky on"/g)?.length ?? 0, s.title).toBe(s.take.endsWith(' wins') ? 1 : 0); }
  });
  it('shows a row only where the models differ, and says the rest in a sentence', () => {
    for (const p of [...every, ...SETS.map((x) => x.models)]) { const s = sheet(p); const { facts } = html(s, () => '');
      for (const id of ['context', 'open']) { const l = s.facts.find((x) => x.id === id)!; const known = l.cells.some((c) => c.big); const same = new Set(l.cells.map((c) => c.big)).size === 1; expect(facts.includes(`data-line="${id}"`), `${s.title}: ${id}`).toBe(known && !same); }
      expect(facts).not.toMatch(/data-line="(task|minutes)"|undefined/); }
  });
  it('writes the rows as safe HTML with the winner in words too', () => {
    const r = html(sheet(pair), () => ''); expect(r.facts).toContain(', the best here'); expect(r.facts.match(/<td data-c/g)!.length % pair.length).toBe(0); expect(r.take).toContain('<span class="cx-nb">GPT-6.3</span>');
  });
});

describe('the PDF', () => {
  it('turns every mark and icon into lines and curves', () => {
    for (const [id, d] of [...Object.entries(MAKER_MARK), ...Object.entries(JOB_ICON)]) { const c = curves(d); expect(c, id).not.toMatch(/NaN|Infinity/); expect(c, id).toMatch(/ m\n/); }
  });
  it('is one page with a link back, and its table of objects is right', async () => {
    for (const models of [pair, SETS[0].models]) {
      const file = Buffer.from(await pdf(sheet(models), fonts(), 'https://wojciech.io')); const t = file.toString('latin1');
      expect(t.startsWith('%PDF-1.7')).toBe(true); expect(t).toContain('/Count 1'); expect(t).toContain(`(https://wojciech.io/models/compare/?m=${models.map((m) => m.slug).join(',')})`);
      const start = Number(/startxref\n(\d+)/.exec(t)![1]); expect(t.slice(start, start + 4)).toBe('xref');
      [...t.slice(start).matchAll(/^(\d{10}) 00000 n/gm)].forEach((m, i) => expect(t.slice(Number(m[1])).startsWith(`${i + 1} 0 obj`)).toBe(true));
      const from = t.indexOf('stream\n', t.indexOf('4 0 obj')) + 7; const page = inflateSync(file.subarray(from)).toString('latin1');
      const words = [...page.matchAll(/<([0-9a-f]+)> Tj/g)].map((m) => Buffer.from(m[1], 'hex').toString('latin1'));
      for (const m of models) expect(words).toContain(m.name); expect(words).toContain(sheet(models).take);
      /* nothing runs over the right edge or under the bottom one */
      for (const m of page.matchAll(/Tf (-?[\d.]+) (-?[\d.]+) Td/g)) { expect(Number(m[1])).toBeLessThan(560); expect(Number(m[2])).toBeGreaterThan(25); }
    }
  });
});

it('has a picture for the email of every maker', () => {
  for (const maker of new Set(MODELS.map((m) => m.maker))) for (const on of ['', '-on']) expect(existsSync(`public/images/email/key-${maker}${on}.png`), maker).toBe(true);
});
