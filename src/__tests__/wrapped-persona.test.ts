import { describe, expect, it } from 'vitest';
import { understand, yearOf } from '../lib/wrapped/answer';
import { wrappedT } from '../lib/wrapped/i18n';
import { PERSONAS, PERSONA_MARK, aiAge, ageBand, derivePersona, personaOf } from '../lib/wrapped/persona';
import { promptFor, templateValues } from '../lib/wrapped/prompt';
import { SAMPLE } from '../lib/wrapped/sample';
import type { Year } from '../lib/wrapped/types';
import { personaNames } from '../lib/wrapped/words';

/* The persona and the AI age of AI Wrapped. Every year here is invented. */
const themes = (list: [number, 1 | 2 | 3 | 4][]) => list.map(([share, level], i) => ({ name: `Topic ${i}`, share, level, tool: 'Claude' }));
const year = (list: [number, 1 | 2 | 3 | 4][], facts: Year['facts'] = {}): Year => ({ year: 2026, tools: [{ name: 'Claude' }], themes: themes(list), facts });
/* one answer read the way the page reads it: alone, it has the whole year */
const one = (text: string, examples: string[] = []) => understand(text, examples).answers.map((a) => ({ ...a, weight: 100 }));
const answer = (extra: Record<string, unknown>) => JSON.stringify({ tool: 'ChatGPT', themes: [{ name: 'Board decks', share: 60, level: 3 }, { name: 'Recipes', share: 40, level: 1 }], ...extra });

describe('the persona an answer names', () => {
  it('takes an id, a name, and any spelling of them', () => {
    expect(personaOf('analyst')).toBe('analyst');
    expect(personaOf('The Night Owl')).toBe('night-owl');
    expect(personaOf('night_owl')).toBe('night-owl');
    expect(personaOf('  DEEP DIVER ')).toBe('deep-diver');
    expect(personaOf('**Fixer**')).toBe('fixer');
  });

  it('takes the name in the language of the page', () => {
    const pl = Object.fromEntries(Object.entries(personaNames(wrappedT('pl'))).map(([id, name]) => [name, id])) as Record<string, (typeof PERSONAS)[number]>;
    expect(personaOf('Analityk', pl)).toBe('analyst');
    expect(personaOf('Złota rączka', pl)).toBe('fixer');
    const ar = Object.fromEntries(Object.entries(personaNames(wrappedT('ar'))).map(([id, name]) => [name, id])) as Record<string, (typeof PERSONAS)[number]>;
    expect(personaOf('بومة الليل', ar)).toBe('night-owl');
  });

  it('refuses anything off the list, and the list copied back', () => {
    expect(personaOf('wizard')).toBeUndefined();
    expect(personaOf('')).toBeUndefined();
    expect(personaOf(42)).toBeUndefined();
    expect(personaOf(null)).toBeUndefined();
    expect(personaOf(PERSONAS.join(', '))).toBeUndefined();
    expect(personaOf('architect or analyst')).toBeUndefined();
  });

  it('has a mark for every persona', () => {
    for (const id of PERSONAS) expect(PERSONA_MARK[id]).toMatch(/^M[\d.\s,a-zA-Z-]+$/);
  });
});

describe('the persona of the year', () => {
  it('keeps the persona and the reason the assistant gave, and who gave them', () => {
    const y = yearOf(one(answer({ persona: 'ghostwriter', why: 'Your drafts carried the year.' })));
    expect(y.persona).toEqual({ id: 'ghostwriter', why: 'Your drafts carried the year.', by: 'ChatGPT' });
  });

  it('works one out when the persona is off the list, and drops the reason with it', () => {
    const y = yearOf(one(answer({ persona: 'wizard', why: 'Magic.' })));
    expect(y.persona?.by).toBeUndefined();
    expect(y.persona?.why).toBeUndefined();
    expect(PERSONAS).toContain(y.persona?.id);
  });

  it('works one out for an answer from before the persona existed', () => {
    const y = yearOf(one(answer({})));
    expect(y.persona).toEqual({ id: 'deep-diver' });
  });

  it('drops a reason the assistant left as the template said', () => {
    const t = wrappedT('en');
    const y = yearOf(one(answer({ persona: 'fixer', why: templateValues(t).why }), Object.values(templateValues(t))));
    expect(y.persona).toEqual({ id: 'fixer', why: undefined, by: 'ChatGPT' });
  });

  it('takes the persona of the assistant that had most of the year', () => {
    const [a] = one(answer({ persona: 'scholar' })), [b] = one(answer({ tool: 'Claude', persona: 'architect' }));
    expect(yearOf([{ ...a, weight: 30 }, { ...b, weight: 70 }]).persona?.id).toBe('architect');
  });

  it('works out a persona from how the year splits, never from its words', () => {
    expect(derivePersona(SAMPLE)).toBe('analyst');
    expect(derivePersona(year([[50, 2], [30, 1], [20, 3]]))).toBe('deep-diver');
    expect(derivePersona(year([[40, 2], [35, 3], [25, 1]], { threadDays: 30 }))).toBe('marathoner');
    expect(derivePersona(year([[30, 4], [30, 4], [40, 1]]))).toBe('architect');
    expect(derivePersona(year([[22, 2], [21, 3], [20, 1], [19, 2], [18, 1]]))).toBe('explorer');
    expect(derivePersona(year([[40, 2], [35, 2], [25, 1]]))).toBe('ghostwriter');
    expect(derivePersona(year([[40, 1], [35, 1], [25, 2]]))).toBe('sprinter');
    expect(derivePersona(year([[40, 1], [35, 1], [25, 2]], { learned: 'SQL' }))).toBe('scholar');
    expect(derivePersona(year([]))).toBe('explorer');
  });
});

describe('the AI age', () => {
  it('is the same for the same year, and stays between 16 and 69', () => {
    expect(aiAge(SAMPLE)).toBe(37);
    expect(aiAge(SAMPLE)).toBe(aiAge(structuredClone(SAMPLE)));
    expect(aiAge(year([[100, 4]], { threadDays: 365 }))).toBeLessThanOrEqual(69);
    expect(aiAge(year([[20, 1], [20, 1], [20, 1], [20, 1], [10, 1], [10, 1]]))).toBe(16);
    expect(aiAge(year([]))).toBe(30);
  });

  it('grows with deeper work and longer chats', () => {
    expect(aiAge(year([[60, 4], [40, 3]]))).toBeGreaterThan(aiAge(year([[60, 1], [40, 2]])));
    expect(aiAge(year([[60, 2], [40, 2]], { threadDays: 20 }))).toBeGreaterThan(aiAge(year([[60, 2], [40, 2]])));
  });

  it('has a line for every age', () => {
    expect([16, 29, 30, 44, 45, 59, 60, 69].map(ageBand)).toEqual([0, 0, 1, 1, 2, 2, 3, 3]);
  });
});

describe('the prompt asks for the persona', () => {
  it.each(['en', 'pl', 'de', 'dk', 'no', 'jp', 'it', 'es', 'ar'] as const)('%s lists every persona as written, with the keys in English', (lang) => {
    const p = promptFor(wrappedT(lang));
    expect(p).toContain('"persona"');
    expect(p).toContain('"why"');
    expect(p).toContain(PERSONAS.join(', '));
    expect(p).toContain('night-owl');
  });
});
