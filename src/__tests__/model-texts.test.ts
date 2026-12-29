import { describe, expect, it } from 'vitest';
import DATA from '../data/model-texts.json';
import { JOBS, MODELS } from '../data/models';
import { money } from '../lib/models';
import { holds, jobText, leftOut, modelText, numbersIn } from '../lib/model-texts';
import { claimsOf, differs, readable, typed } from '../lib/model-slots';
import { MODEL_LANGS } from '../lib/models-i18n';

const strings = (x: unknown): string[] => (typeof x === 'string' ? [x] : x && typeof x === 'object' ? Object.values(x).flatMap(strings) : []);

describe('the longer texts of the model pages', () => {
  it('speak only about models and jobs the site has', () => {
    const slugs = new Set(MODELS.map((m) => m.slug)); const ids = new Set<string>(JOBS.map((j) => j.id));
    expect(Object.keys(DATA.models).filter((s) => !slugs.has(s))).toEqual([]);
    expect(Object.keys(DATA.jobs).filter((s) => !ids.has(s))).toEqual([]);
  });

  it('have no long dashes', () => {
    expect(strings(DATA).filter((s) => /[–—]/.test(s))).toEqual([]);
  });

  it('are always there in English and Polish, and in another language only where the file has it', () => {
    const all = [...Object.values(DATA.models), ...Object.values(DATA.jobs)] as Record<string, unknown>[];
    expect(all.filter((x) => !x.en || !x.pl)).toEqual([]);
    expect(all.flatMap((x) => Object.keys(x)).filter((l) => l !== 'en' && !(MODEL_LANGS as readonly string[]).includes(l))).toEqual([]);
    for (const m of MODELS.filter((x) => x.slug in DATA.models)) for (const l of MODEL_LANGS) expect(!!modelText(m, l)).toBe(l in (DATA.models as Record<string, object>)[m.slug]);
    for (const [id, x] of Object.entries(DATA.jobs)) for (const l of MODEL_LANGS) expect(!!jobText(id, l)).toBe(l in x);
  });

  it('keep the fields, slots and markers of the English text in every added language', () => {
    /* Polish was written on its own, not from the English, so it may differ */
    const bad = Object.entries({ ...DATA.models, ...DATA.jobs }).flatMap(([id, d]) => Object.entries(d).filter(([l]) => l !== 'en' && l !== 'pl')
      .flatMap(([l, x]) => differs(d.en, x).map((w) => `${id}/${l}${w}`)));
    expect(bad).toEqual([]);
  });

  it('notice a lost field, a changed slot and a changed model name', () => {
    const en = { lead: 'Costs {task}. {?rank:copy<3}', use: [{ text: 'a' }], instead: { model: 'GPT', text: 'b' } };
    expect(differs(en, { lead: '{task} pro Aufgabe. {?rank:copy<3}', use: [{ text: 'x' }], instead: { model: 'GPT', text: 'y' } })).toEqual([]);
    expect(differs(en, { ...en, lead: 'Kostet {minutes}. {?rank:copy<3}' })).toEqual(['/lead: other slots than English']);
    expect(differs(en, { ...en, use: [] })).toEqual(['/use/0/text: missing']);
    expect(differs(en, { ...en, instead: { model: 'Claude', text: 'b' } })).toEqual(['/instead/model: another model than English']);
  });

  it('leave the page when a number in them is no longer true', () => {
    const m = MODELS.find((x) => x.task)!;
    expect(holds(`An average task costs ${money(m.task!)}.`, [m])).toBe(true);
    expect(holds('An average task costs $98765.43.', [m])).toBe(false);
    expect(holds('It is number 97 of 98 for facts.', [m])).toBe(false);
  });

  it('type no number by hand: every number is a slot, so the refresh moves it', () => {
    const texts = (x: { lead: string; meta: string; instead?: { text: string }; use: { text: string; tip?: string }[]; skip: { text: string }[]; faq: { q: string; a: string }[] }) =>
      [x.lead, x.meta, x.instead?.text ?? '', ...x.use.flatMap((p) => [p.text, p.tip ?? '']), ...x.skip.map((p) => p.text), ...x.faq.flatMap((f) => [f.q, f.a])];
    const typedBy = MODELS.filter((m) => !m.retired && m.slug in DATA.models).flatMap((m) => Object.keys((DATA.models as Record<string, object>)[m.slug]).flatMap((l) =>
      texts((DATA.models as Record<string, any>)[m.slug][l]).flatMap((t) => numbersIn(typed(t)).map((n) => `${m.slug}/${l}: ${n} in "${t.slice(0, 60)}"`))));
    expect(typedBy).toEqual([]);
  });

  it('write every claim marker so that it can be read', () => {
    const bad = strings(DATA.models).flatMap((s) => claimsOf(s)).filter((c) => !readable(c));
    expect(bad).toEqual([]);
  });

  it('leave out of the page only what a typed number or a claim no longer supports', () => {
    const out = leftOut();
    if (out.length) console.info(`left out today (${out.length}):\n` + out.map((o) => `  ${o.model} ${o.lang} ${o.part}: ${o.why}`).join('\n'));
    expect(out.filter((o) => !/^(claim:|a number typed by hand|\S+ is not offered)/.test(o.why))).toEqual([]);
  });
});
