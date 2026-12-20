import { describe, expect, it } from 'vitest';
import { LONGEST, MAX, add, graphemes, hundred, read, share, understand, yearOf, type Answer } from '../lib/wrapped/answer';
import { promptFor } from '../lib/wrapped/prompt';

/* What people paste into /wrapped/: one or more replies from an assistant, with talk around the JSON, smart quotes,
   trailing commas, template text left in place. The parser keeps what it can use and drops the rest. */
const json = (o: unknown) => JSON.stringify(o);
const CLAUDE = { tool: 'Claude', model: 'Opus 5.5', themes: [{ name: 'Board decks', share: 34, level: 3 }, { name: 'Hiring notes', share: 22, level: 2 }, { name: 'Python scripts', share: 20, level: 4 }, { name: 'Trip to Lisbon', share: 14, level: 1 }, { name: 'Sourdough', share: 10, level: 1 }], question: 'Why do cats knock things over?', request: 'Make it warmer', threadDays: 9, learned: 'Python' };
const GPT = { tool: 'ChatGPT', themes: [{ name: 'Board decks', share: 30, level: 3 }, { name: 'Wedding speech', share: 25, level: 2 }, { name: 'Excel formulas', share: 45, level: 3 }], threadDays: 3 };
const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);

describe('read', () => {
  it('finds the JSON inside a reply with talk and a code fence around it', () => {
    const [a] = read(`Sure! Here is your year:\n\`\`\`json\n${json(CLAUDE)}\n\`\`\`\nHope you like it.`);
    expect(a.tool).toBe('Claude');
    expect(a.model).toBe('Opus 5.5');
    expect(a.parts.map((p) => p.name)).toEqual(['Board decks', 'Hiring notes', 'Python scripts', 'Trip to Lisbon', 'Sourdough']);
    expect(a.facts).toEqual({ question: 'Why do cats knock things over?', request: 'Make it warmer', threadDays: 9, learned: 'Python' });
  });

  it('reads curly quotes and trailing commas', () => {
    const [a] = read('{“tool”: “Gemini”, “themes”: [{“name”: “Meal plans”, “share”: 60, “level”: 1,}, {“name”: “Bike repairs”, “share”: 40, “level”: 2},],}');
    expect(a.tool).toBe('Gemini');
    expect(a.parts).toHaveLength(2);
  });

  it('reads several answers pasted at once', () => {
    expect(read(`${json(CLAUDE)}\n\nand the other one:\n${json(GPT)}`).map((a) => a.tool)).toEqual(['Claude', 'ChatGPT']);
  });

  it('gives nothing back for text without a usable answer', () => {
    expect(read('')).toEqual([]);
    expect(read('I could not find any chats.')).toEqual([]);
    expect(read('{"tool": "ChatGPT", "themes": []}')).toEqual([]);
    expect(read('{ not json at all')).toEqual([]);
  });

  it('turns shares into whole numbers that add up to 100', () => {
    const [a] = read(json({ tool: 'Claude', themes: [{ name: 'A', share: 1 }, { name: 'B', share: 1 }, { name: 'C', share: 1 }] }));
    expect(sum(a.parts.map((p) => p.share))).toBe(100);
  });

  it('keeps six themes at most and drops repeats and empty ones', () => {
    const themes = ['One', 'Two', 'one', 'Three', 'Four', 'Five', 'Six', 'Seven', ''].map((name, i) => ({ name, share: 20 - i, level: 2 }));
    const [a] = read(json({ tool: 'Claude', themes: [...themes, { name: 'Zero', share: 0 }] }));
    expect(a.parts.map((p) => p.name)).toEqual(['One', 'Two', 'Three', 'Four', 'Five', 'Six']);
    expect(a.parts.length).toBeLessThanOrEqual(MAX.themes);
  });

  it('cuts long text to fit the picture and drops lines left from the template', () => {
    const [a] = read(json({ tool: 'Claude', themes: [{ name: 'A very long theme name that goes on', share: 100 }], question: 'max 44 characters', request: 'n/a', learned: 'Making sourdough bread at home' }));
    expect([...a.parts[0].name].length).toBeLessThanOrEqual(MAX.theme);
    expect(a.parts[0].name.endsWith('…')).toBe(true);
    expect(a.facts.question).toBeUndefined();
    expect(a.facts.request).toBeUndefined();
    expect([...a.facts.learned!].length).toBeLessThanOrEqual(MAX.learned);
  });

  it('names the tool from the model when the tool is missing, and keeps levels between 1 and 4', () => {
    const [a] = read(json({ model: 'GPT-6.2', themes: [{ name: 'A', share: 50, level: 9 }, { name: 'B', share: 50, level: 0 }] }));
    expect(a.tool).toBe('ChatGPT');
    expect(a.parts.map((p) => p.level)).toEqual([4, 2]);
  });

  it('drops a longest chat that is not a believable number of days', () => {
    expect(read(json({ ...CLAUDE, threadDays: 900 }))[0].facts.threadDays).toBeUndefined();
    expect(read(json({ ...CLAUDE, threadDays: '12' }))[0].facts.threadDays).toBe(12);
  });
});

describe('add and yearOf', () => {
  const claude = read(json(CLAUDE))[0], gpt = read(json(GPT))[0];
  const both = (): Answer[] => add(add([], claude), gpt);

  it('gives every assistant an even part of the year', () => {
    expect(both().map((a) => a.weight)).toEqual([50, 50]);
  });

  it('replaces an older answer from the same assistant and keeps its part', () => {
    const list = add(both(), { ...claude, model: 'Sonnet 5.5' });
    expect(list.map((a) => a.tool)).toEqual(['Claude', 'ChatGPT']);
    expect(list[0].model).toBe('Sonnet 5.5');
    expect(sum(list.map((a) => a.weight))).toBe(100);
  });

  it('counts a theme named by two assistants once, with both parts', () => {
    const y = yearOf(both());
    expect(y.themes.filter((t) => t.name === 'Board decks')).toHaveLength(1);
    expect(y.themes[0].name).toBe('Board decks');
    expect(sum(y.themes.map((t) => t.share))).toBe(100);
    expect(y.themes.length).toBeLessThanOrEqual(MAX.themes);
  });

  it('takes the facts from the assistant used most and the longest chat from any', () => {
    const y = yearOf(both());
    expect(y.facts.question).toBe('Why do cats knock things over?');
    expect(y.facts.threadDays).toBe(9);
    expect(y.tools.map((t) => t.name)).toEqual(['Claude', 'ChatGPT']);
  });
});

describe('share and hundred', () => {
  it('moves one share and keeps the sum at 100 with nobody under the floor', () => {
    for (const [list, at, v] of [[[50, 50], 0, 80], [[34, 33, 33], 1, 90], [[25, 25, 25, 25], 3, 2]] as [number[], number, number][]) {
      const out = share(list, at, v);
      expect(sum(out)).toBe(100);
      expect(Math.min(...out)).toBeGreaterThanOrEqual(5);
    }
  });

  it('rounds any list to whole numbers that add up to 100', () => {
    expect(sum(hundred([1, 1, 1]))).toBe(100);
    expect(hundred([0, 0])).toEqual([50, 50]);
    expect(hundred([])).toEqual([]);
  });
});

/* What really lands in the box: replies in other languages and other formats, cut-off copies, the prompt itself, whole
   chat logs, emoji and right-to-left text. Each gives a picture or one clear reason, never an exception. */
describe('understand what people paste', () => {
  const names = (pasted: string) => read(pasted)[0]?.parts.map((p) => p.name);

  it('says why nothing was found', () => {
    expect(understand('').problem).toBe('empty');
    expect(understand('   \n\t ').problem).toBe('empty');
    expect(understand(promptFor()).problem).toBe('prompt');
    expect(understand(json(CLAUDE).slice(0, 180)).problem).toBe('broken');
    expect(understand('I cannot see your past conversations, so I cannot describe your year.').problem).toBe('nothing');
    expect(understand('Me: hi\nAI: hello\n'.repeat(4000)).problem).toBe('long');
    expect(understand('🙂🙃🫠 ✨✨').problem).toBe('nothing');
    expect(understand('\u0000\u0001\u0002\uFFFD\uFFFD').problem).toBe('nothing');
  });

  it('never throws, whatever it is given', () => {
    const odd = [undefined, null, 42, {}, [], '{', '}', '{}', '[]', '{"themes":', '{"themes":[{}]}', '{"themes":null}', '{"themes":[null,1,"x"]}', '```', '```json\n```', '\\u0000', '{"tool":{"a":1},"themes":[{"name":{"x":1},"share":"lots"}]}', 'x'.repeat(LONGEST + 10)];
    for (const v of odd) expect(() => understand(v as string), String(v).slice(0, 20)).not.toThrow();
  });

  it('reads a reply in Polish, Japanese or Arabic with the keys kept in English', () => {
    expect(names(json({ tool: 'ChatGPT', themes: [{ name: 'Oferty dla klientów', share: 60 }, { name: 'Nauka hiszpańskiego', share: 40 }] }))).toEqual(['Oferty dla klientów', 'Nauka hiszpańskiego']);
    expect(names(json({ tool: 'Claude', themes: [{ name: '価格設定', share: 70 }, { name: '庭の計画', share: 30 }] }))).toEqual(['価格設定', '庭の計画']);
    expect(names(json({ tool: 'Gemini', themes: [{ name: 'خطط التسويق', share: 55 }, { name: 'وصفات', share: 45 }] }))).toEqual(['خطط التسويق', 'وصفات']);
  });

  it('reads full-width brackets and digits from a Japanese keyboard, and Arabic digits', () => {
    const [jp] = read('｛"tool"："Claude"，"themes"：［｛"name"："価格設定"，"share"：７０｝，｛"name"："庭"，"share"：３０｝］｝');
    expect(jp.parts.map((p) => p.share)).toEqual([70, 30]);
    const [ar] = read('{"tool":"Gemini","themes":[{"name":"خطط","share":٦٠},{"name":"وصفات","share":٤٠}],"threadDays":٣}');
    expect(ar.parts.map((p) => p.share)).toEqual([60, 40]);
    expect(ar.facts.threadDays).toBe(3);
  });

  it('keeps emoji whole and cuts long names between letters, never inside one', () => {
    const [a] = read(json({ tool: 'Claude', themes: [{ name: '🍞 Sourdough', share: 50 }, { name: '👨‍👩‍👧‍👦 Family trips and weekend plans', share: 50 }] }));
    expect(a.parts[0].name).toBe('🍞 Sourdough');
    expect(a.parts[1].name.startsWith('👨‍👩‍👧‍👦')).toBe(true);
    expect(graphemes(a.parts[1].name).length).toBeLessThanOrEqual(MAX.theme);
    expect(a.parts[1].name).not.toMatch(/\p{Cs}/u);
  });

  it('drops hidden direction marks, zero-width letters and markdown around the words', () => {
    expect(names(json({ tool: 'Claude', themes: [{ name: '**Pricing**', share: 50 }, { name: '\u202Egnicirp\u202C\u200B', share: 50 }] }))).toEqual(['Pricing', 'gnicirp']);
  });

  it('reads a markdown table or a list when the assistant skipped the JSON', () => {
    const table = 'Here is your year with ChatGPT:\n\n| Theme | Share |\n|---|---|\n| Pricing | 40% |\n| Hiring | 35% |\n| Recipes | 25% |\n';
    const [t] = read(table);
    expect(t.tool).toBe('ChatGPT');
    expect(t.parts.map((p) => [p.name, p.share])).toEqual([['Pricing', 40], ['Hiring', 35], ['Recipes', 25]]);
    expect(names('- **Pricing**: 50%\n- Hiring: 30%\n- Recipes: 20%')).toEqual(['Pricing', 'Hiring', 'Recipes']);
  });

  it('reads themes written as a map, themes without shares, and shares written as text', () => {
    expect(read(json({ tool: 'Claude', themes: { Pricing: 60, Hiring: 40 } }))[0].parts.map((p) => p.share)).toEqual([60, 40]);
    expect(sum(read(json({ tool: 'Claude', themes: [{ name: 'A' }, { name: 'B' }, { name: 'C' }] }))[0].parts.map((p) => p.share))).toBe(100);
    expect(read(json({ tool: 'Claude', themes: [{ name: 'A', share: '70%' }, { name: 'B', share: '30 %' }] }))[0].parts.map((p) => p.share)).toEqual([70, 30]);
    expect(read(json({ tool: 'Claude', themes: [{ name: 'A', share: '~70' }, { name: 'B', share: 'about 30' }] }))[0].parts.map((p) => p.share)).toEqual([70, 30]);
    expect(read(json({ tool: 'Claude', themes: [{ name: 'A', share: 0.7 }, { name: 'B', share: 0.3 }] }))[0].parts.map((p) => p.share)).toEqual([70, 30]);
  });

  it('reads JSON with comments, single quotes and bare keys', () => {
    expect(names("{ // my year\n tool: 'Claude', themes: [{ name: 'Pricing', share: 60 }, { name: 'Hiring', share: 40 }], }")).toEqual(['Pricing', 'Hiring']);
  });

  it('keeps an assistant it does not know by its own name, and finds a missing name in the words around', () => {
    expect(read(json({ tool: 'Orbit', themes: [{ name: 'A', share: 100 }] }))[0].tool).toBe('Orbit');
    expect(read(json({ tool: 'Le Chat', themes: [{ name: 'A', share: 100 }] }))[0].tool).toBe('Mistral');
    expect(read(`Here is what Claude found:\n${json({ themes: [{ name: 'A', share: 100 }] })}`)[0].tool).toBe('Claude');
    expect(read(json({ themes: [{ name: 'A', share: 100 }] }))[0].tool).toBe('AI');
  });

  it('takes the good answer when another one in the same paste is cut off', () => {
    const r = understand(`${json(CLAUDE)}\n\n${json(GPT).slice(0, 60)}`);
    expect(r.answers.map((a) => a.tool)).toEqual(['Claude']);
    expect(r.problem).toBeUndefined();
  });

  it('reads an answer at the top of a very long paste quickly', () => {
    const t = performance.now();
    const r = understand(`${json(CLAUDE)}\n${'filler text '.repeat(150_000)}`);
    expect(r.answers).toHaveLength(1);
    expect(performance.now() - t).toBeLessThan(1500);
  });
});
