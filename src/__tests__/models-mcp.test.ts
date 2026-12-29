import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import raw from '../data/models.json';
import { JOBS, MODELS } from '../data/models';
import { MEDIA } from '../lib/media';
import { picks, pts, ranking, sourcesOf } from '../lib/models';
import { LANGS, NEEDS, NotFound, SHARING, compareModels, find, getModel, rankShared, recommendModel, searchModels } from '../lib/models-mcp';
import { adviceText, comparisonText, modelText, searchText } from '../lib/models-mcp-text';
import { INSTRUCTIONS, MAX_ANSWER } from '../../functions/_utils/models-mcp';
import { MCP_LIMITS, addressesInMemory, onRequest, resetMcpLimits } from '../../functions/mcp';

/** The answers of the MCP server: the same data as the model pages, and nothing a publisher keeps to itself. */
const everything = () => true;
const NAMES = [...MODELS.map((m) => m.name), ...MEDIA.map((m) => m.name)];

describe('the tools and the pages say the same', () => {
  it('gives the ranks, points and prices of the page for every model', () => {
    for (const name of NAMES) for (const p of getModel({ model: name }, everything).model.places) {
      const job = JOBS.find((j) => j.id === p.job)!; const e = ranking(job.id).find((x) => x.name === name)!;
      expect([p.rank, p.of, p.points, p.price], `${name}, ${p.job}`).toEqual([e.rank, ranking(job.id).length, pts(job, e), e.cost]);
    }
  });
  it('gives the specs of the data file, untouched', () => {
    for (const m of raw.models as Record<string, unknown>[]) {
      const s = getModel({ model: m.slug as string }, everything).model.specs!;
      expect([s.overall_score, s.average_task_usd, s.average_task_minutes, s.usd_per_million_tokens_in, s.usd_per_million_tokens_out], String(m.name)).toEqual([m.index ?? null, m.task ?? null, m.minutes ?? null, m.priceIn ?? null, m.priceOut ?? null]);
    }
  });
  it('gives the picks of the page for every job', () => {
    for (const job of JOBS) {
      const [a] = recommendModel({ job: job.id }, everything).jobs;
      expect(a.options.map((o) => [o.role, o.name, o.points, o.price])).toEqual(picks(job).map((p) => [p.role, p.name, p.pts, p.cost]));
    }
  });
  it('dates, credits and links every answer in every language', () => {
    for (const language of LANGS) for (const a of [searchModels({ language }), getModel({ model: MODELS[0].name, language }), compareModels({ models: [MODELS[0].name, MODELS[1].name], language }), recommendModel({ job: 'copy', language })]) {
      expect(a.checked_on).toBe(raw.checked); expect(a.cite).toContain(language === 'en' ? 'https://wojciech.io/models/' : `https://wojciech.io/${language}/models/`);
      expect(JSON.stringify(a)).not.toMatch(/undefined|NaN/);
    }
    expect(recommendModel({ job: 'copy' }).sources.map((s) => s.name)).toContain('Arena');
  });
});

describe('numbers a publisher does not let out', () => {
  it('knows the terms of every publisher on the pages', () => {
    for (const j of JOBS) for (const s of sourcesOf(j)) expect(Object.keys(SHARING), j.id).toContain(s.by);
  });
  it('are null with the reason and the page, for every model', () => {
    for (const m of MODELS) {
      const a = getModel({ model: m.name }).model;
      expect(Object.values(a.specs!).every((v) => v === null), m.name).toBe(true);
      expect(a.places.every((p) => rankShared(JOBS.find((j) => j.id === p.job)!))).toBe(true);
      for (const x of a.missing.filter((y) => y.reason === 'not_shareable')) { expect(['Artificial Analysis', 'Terminal-Bench']).toContain(x.source); expect(x.read_it_at).toMatch(/^https:\/\/wojciech\.io\/models\//); }
    }
  });
  it('leave no pick behind, only open lists and a link', () => {
    for (const job of JOBS.filter((j) => !rankShared(j))) {
      const a = recommendModel({ job: job.id }).jobs[0]; expect(a.answer).toBeNull(); expect(a.options).toEqual([]);
      expect(a.missing[0]).toMatchObject({ reason: 'not_shareable', read_it_at: a.url }); expect(a.open_lists.map((l) => l.source)).not.toContain('Artificial Analysis'); expect(a.open_lists.map((l) => l.source)).not.toContain('Terminal-Bench');
    }
  });
  it('keep a whole ranking in when one of its lists is closed, even a small one', () => {
    const backend = JOBS.find((j) => j.id === 'backend')!; expect(sourcesOf(backend).map((s) => s.by)).toContain('Terminal-Bench'); expect(rankShared(backend)).toBe(false);
    for (const j of JOBS) expect(rankShared(j), j.id).toBe(sourcesOf(j).every((s) => SHARING[s.by].share));
    const a = recommendModel({ job: 'backend' }); const [b] = a.jobs; expect(b.answer).toBeNull(); expect(b.missing[0].source).toBe('Terminal-Bench'); expect(b.open_lists.map((l) => l.source)).toContain('Arena'); expect(a.sources.map((s) => s.name)).not.toContain('Terminal-Bench');
    expect(adviceText(a)).toContain('Terminal-Bench, and we have no permission'); expect(adviceText(a)).not.toMatch(/of 100 points/);
    for (const m of MODELS) expect(getModel({ model: m.name }).model.places.map((p) => p.job)).not.toContain('backend');
  });
  it('do not give away which models a closed ranking holds, or how many', () => {
    for (const job of JOBS.filter((j) => !rankShared(j))) {
      const all = NAMES.flatMap((n) => getModel({ model: n }).model.missing.filter((x) => x.field === `places.${job.id}`)); expect(all.length, job.id).toBeGreaterThan(1); expect(all[0].reason).toBe('not_shareable'); for (const x of all) expect(x).toEqual(all[0]);
      const s = searchModels({ job: job.id }); expect([s.total, s.models, s.missing[0].reason]).toEqual([0, [], 'not_shareable']); expect(searchText(s)).toContain('no permission'); expect(searchText(s)).not.toContain('Nothing found');
    }
    for (const m of MODELS) expect(getModel({ model: m.name }).model.missing.filter((x) => x.field.startsWith('specs.')).every((x) => x.reason === 'not_shareable'), m.name).toBe(true);
    expect(modelText(getModel({ model: MODELS[0].name }))).toContain('no permission from');
  });
});

describe('leading somebody to one answer', () => {
  it.each([['pl', 'pomóż mi wybrać'], ['pl', 'co najlepsze?'], ['en', "what's the best?"], ['en', 'help me choose'], ['en', undefined]] as const)('asks before it answers when the task is vague: %s, %s', (language, task) => {
    const a = recommendModel({ task, language }); expect(a.status).toBe('ask_first'); expect(a.jobs).toEqual([]); expect(a.questions.length).toBeGreaterThan(0); expect(a.questions.length).toBeLessThanOrEqual(3); expect(a.questions[0].fills).toBe('task');
  });
  it('does not ask again what was already said', () => {
    expect(recommendModel({ task: 'help me choose', priority: 'cheap', makers: ['Claude'] }).questions.map((q) => q.fills)).toEqual(['task']);
  });
  it('gives one model, a cheaper one, the reason and the next step for every ranking it may pass on', () => {
    for (const job of JOBS.filter((j) => rankShared(j))) {
      const [a] = recommendModel({ job: job.id, priority: 'best' }).jobs; expect(a.answer!.points, job.id).toBe(100); expect(a.why).toContain('100 of 100'); expect(a.next_step.url).toBe(a.answer!.url);
      if (a.cheaper) { expect(a.cheaper.price).toBeLessThan(a.answer!.price); expect(a.cheaper.name).not.toBe(a.answer!.name); }
    }
  });
  it('keeps to the makers somebody already pays for', () => {
    const [a] = recommendModel({ job: 'copy', makers: ['Claude'] }).jobs; expect(a.options.every((o) => o.maker === 'Anthropic')).toBe(true);
    for (const l of recommendModel({ job: 'reports', makers: ['Claude'] }).jobs[0].open_lists) for (const r of l.top) expect(r.name).toMatch(/^Claude/);
  });
  it('takes "no" to its own question as no filter, in the language of the person too', () => {
    const free = recommendModel({ job: 'copy' }).jobs; expect(free[0].answer).not.toBeNull();
    for (const no of ['no', 'No', 'none', 'nie', 'nein', 'いいえ', 'لا']) expect(recommendModel({ job: 'copy', makers: [no] }).jobs, no).toEqual(free);
    expect(recommendModel({ task: 'help me choose', makers: ['no'] }).questions.map((q) => q.fills)).not.toContain('makers');
  });
  it('says so when it does not know a maker', () => {
    expect(() => recommendModel({ job: 'copy', makers: ['Acme Brain'] })).toThrow(/"Acme Brain" is in the encyclopedia.*Anthropic/);
    const a = recommendModel({ job: 'copy', makers: ['Acme Brain', 'ChatGPT Plus'] }); expect(a.not_counted[0]).toContain('Acme Brain'); expect(a.jobs[0].options.every((o) => o.maker === 'OpenAI')).toBe(true);
  });
  it('reads the task next to a job, and lets a filled in field win', () => {
    const [a] = recommendModel({ job: 'copy', task: 'something cheap, only Claude' }).jobs; expect(a.options.every((o) => o.maker === 'Anthropic')).toBe(true); expect(a.answer).toEqual(recommendModel({ job: 'copy', priority: 'cheap', makers: ['Claude'] }).jobs[0].answer);
    expect(recommendModel({ job: 'images', task: 'something cheap' }).jobs[0].answer!.role).not.toBe('best');
    expect(recommendModel({ job: 'images', task: 'something cheap', priority: 'best' }).jobs[0].answer!.role).toBe('best');
    expect(recommendModel({ job: 'copy', task: 'only Claude', makers: ['Gemini'] }).jobs[0].options.every((o) => o.maker === 'Google')).toBe(true);
    expect(recommendModel({ job: 'copy', task: 'only Claude', makers: ['no'] }).jobs[0].options).toEqual(recommendModel({ job: 'copy' }).jobs[0].options);
  });
  it('says which wishes did not count', () => { expect(recommendModel({ job: 'copy', needs: [...NEEDS] }).not_counted).toHaveLength(NEEDS.length); });
});

describe('questions people ask', () => {
  it.each([['pl', 'jaki model do raportów', 'reports'], ['en', 'which model for reports', 'reports'], ['pl', 'najtańszy model do zdjęć', 'images'], ['de', 'Welches Modell für Werbetexte', 'copy']] as const)('%s: %s', (language, task, job) => {
    expect(recommendModel({ task, language }).jobs.map((j) => j.job)).toContain(job);
  });
  it('answers about the words first when somebody asks for the copy of a page', () => {
    expect(recommendModel({ task: 'which model should write my landing page copy?' }).jobs.map((j) => j.job)).toEqual(['copy', 'frontend']);
  });
  it('finds a model by its exact name only', () => {
    expect(find('gpt 6.3 astra')?.m.name).toBe('GPT-6.3 Astra'); expect(find('Opus 5.6')?.m.name).toBe('Claude Opus 5.6'); expect(find('GPT-6.3')).toBeUndefined();
    expect(() => getModel({ model: 'GPT-99 Astra' })).toThrow(/not in the encyclopedia.*do not use their numbers/);
  });
  it('does not compare a voice with a language model, or a model with itself', () => {
    const voice = MEDIA.find((m) => m.kind === 'voice')!.name;
    expect(() => compareModels({ models: [MODELS[0].name, voice] })).toThrow(/different kinds/); expect(() => compareModels({ models: [MODELS[0].name, MODELS[0].slug] })).toThrow(NotFound);
  });
  it('names no winner in a ranking that misses one of three models', () => {
    let seen = 0;
    for (const job of JOBS.filter((j) => rankShared(j))) {
      const board = ranking(job.id).map((e) => e.name); const kind = MODELS.some((m) => m.name === board[0]) ? MODELS.map((m) => m.name) : []; const out = kind.find((n) => !board.includes(n)); if (!out || board.length < 2) continue;
      const a = compareModels({ models: [board[0], board[board.length - 1], out] }); const row = a.by_job.find((r) => r.job === job.id)!; seen++;
      expect(row.points[out]).toBeNull(); expect(row.leader, job.id).toBeNull(); expect(comparisonText(a)).toContain('No winner, because not all of them are ranked here');
      for (const [n, c] of Object.entries(a.leads)) expect(c).toBe(a.by_job.filter((r) => r.leader === n && !Object.values(r.points).includes(null)).length);
    }
    expect(seen).toBeGreaterThan(0);
  });
  it('never recommends a retired model and says when one is', () => {
    const gone = MODELS.find((m) => m.retired)!; expect(getModel({ model: gone.name }).model.retired_on).toBe(gone.retired);
    const open = JOBS.flatMap((j) => { const a = recommendModel({ job: j.id }).jobs[0]; return [...a.options.map((o) => o.name), ...a.open_lists.flatMap((l) => l.top.map((r) => r.name))]; });
    expect(open).not.toContain(gone.name);
  });
  it('stays under the size limit with the largest answers', () => {
    const size = (x: object) => JSON.stringify(x).length;
    for (const language of LANGS) {
      expect(size(compareModels({ models: MODELS.slice(0, 3).map((m) => m.name), language }, everything))).toBeLessThan(MAX_ANSWER);
      expect(size(searchModels({ limit: 20, language }))).toBeLessThan(MAX_ANSWER);
      expect(size(recommendModel({ task: 'images video slides reports', language }))).toBeLessThan(MAX_ANSWER);
    }
  });
});

const URL_ = 'https://wojciech.io/mcp';
const META = { 'io.modelcontextprotocol/protocolVersion': '2026-07-28', 'io.modelcontextprotocol/clientCapabilities': {}, 'io.modelcontextprotocol/clientInfo': { name: 'test', version: '1' } };
const send = (method: string, params: Record<string, unknown> = {}, headers: Record<string, string> = {}) => onRequest({ request: new Request(URL_, {
  method: 'POST', body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params: { ...params, _meta: META } }),
  headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', 'mcp-protocol-version': '2026-07-28', 'mcp-method': method, ...(params.name ? { 'mcp-name': String(params.name) } : {}), 'CF-Connecting-IP': '203.0.113.9', ...headers },
}) });
const call = async (name: string, args: object) => ((await (await send('tools/call', { name, arguments: args })).json()) as { result?: { isError?: boolean; content: { text: string }[]; structuredContent?: Record<string, unknown> }; error?: { code: number } });

describe('POST /mcp', () => {
  beforeEach(resetMcpLimits); afterEach(() => { vi.useRealTimers(); });
  const from = (ip: string, init: RequestInit & { duplex?: 'half' } = {}) => onRequest({ request: new Request(URL_, { method: 'POST', ...init, headers: { 'CF-Connecting-IP': ip, ...init.headers } } as RequestInit) });
  it('stops reading a body without a length at the limit', async () => {
    let sent = 0; let stopped = false; const piece = new Uint8Array(1_000).fill(32);
    const body = new ReadableStream<Uint8Array>({ pull(c) { sent += piece.length; if (sent > 1_000_000) c.close(); else c.enqueue(piece); }, cancel() { stopped = true; } });
    expect((await from('203.0.113.7', { body, duplex: 'half' })).status).toBe(413); expect(stopped).toBe(true); expect(sent).toBeLessThan(MCP_LIMITS.bodyBytes + 5_000);
  });
  it('reads a body that comes in pieces, also when a letter is cut in two', async () => {
    const bytes = new TextEncoder().encode(JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'get_model', arguments: { model: 'Żółw 9' }, _meta: META } })); let i = 0;
    const body = new ReadableStream<Uint8Array>({ pull(c) { if (i < bytes.length) c.enqueue(bytes.slice(i, ++i)); else c.close(); } });
    const res = await from('203.0.113.7', { body, duplex: 'half', headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream', 'mcp-protocol-version': '2026-07-28', 'mcp-method': 'tools/call', 'mcp-name': 'get_model' } });
    expect(await res.text()).toContain('Żółw 9');
  });
  it('leaves the id out of the errors it gives before it reads the request', async () => {
    const early = [await onRequest({ request: new Request(URL_) }), await send('tools/list', {}, { origin: 'https://evil.example' }), await send('tools/list', { pad: 'x'.repeat(MCP_LIMITS.bodyBytes) })];
    for (let i = 0; i < MCP_LIMITS.calls; i++) await from('203.0.113.9', { headers: { 'content-length': '99999' } }); early.push(await send('tools/list'));
    expect(early.map((r) => r.status)).toEqual([405, 403, 413, 429]); for (const r of early) { const b = await r.json() as object; expect(b).not.toHaveProperty('id'); expect(b).toHaveProperty('error.message'); }
  });
  it('keeps the count of a busy address when many others call, and forgets the ones whose minute is over', async () => {
    vi.useFakeTimers({ toFake: ['Date'] }); const long = { headers: { 'content-length': '99999' } };
    for (let i = 0; i < MCP_LIMITS.calls; i++) await from('203.0.113.9', long);
    for (let i = 0; i < 10_050; i++) await from(`10.0.${i >> 8}.${i & 255}`, long);
    expect((await from('203.0.113.9', long)).status).toBe(429); expect(addressesInMemory()).toBe(10_051);
    vi.setSystemTime(Date.now() + MCP_LIMITS.windowSec * 1000); expect((await from('203.0.113.9', long)).status).toBe(413); expect(addressesInMemory()).toBe(1);
  });
  it('lists four read-only tools', async () => {
    const { result } = await (await send('tools/list')).json() as { result: { tools: { name: string; annotations: { readOnlyHint: boolean } }[] } };
    expect(result.tools.map((t) => t.name).sort()).toEqual(['compare_models', 'get_model', 'recommend_model', 'search_models']); expect(result.tools.every((t) => t.annotations.readOnlyHint)).toBe(true);
  });
  it('serves a client that still opens with initialize', async () => {
    const res = await onRequest({ request: new Request(URL_, { method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-11-25', capabilities: {}, clientInfo: { name: 'old', version: '1' } } }) }) });
    expect(res.status).toBe(200); expect(await res.text()).toContain('"protocolVersion":"2025-11-25"');
  });
  it('says in the text what the structure holds, for clients that read only one of them', async () => {
    const { result } = await call('get_model', { model: 'GPT-6.3 Astra' }); const text = result!.content[0].text; const { model, cite, checked_on } = result!.structuredContent as { model: { places: { rank: number; of: number; points: number }[] }; cite: string; checked_on: string };
    expect(text).toContain(cite); expect(text).toContain(checked_on); expect(model.places.length).toBeGreaterThan(0); for (const p of model.places) expect(text).toContain(`number ${p.rank} of ${p.of}, ${p.points} of 100`);
    expect(text.length).toBeLessThan(2_000);
  });
  it('offers two prompts, and instructions whose first 512 characters say how to work', async () => {
    const { result } = await (await send('prompts/list')).json() as { result: { prompts: { name: string }[] } }; expect(result.prompts.map((p) => p.name).sort()).toEqual(['choose_a_model', 'compare_models']);
    const first = INSTRUCTIONS.slice(0, 512); for (const word of ['recommend_model', 'three short questions', 'cheaper option', 'checked_on', 'cite']) expect(first).toContain(word);
  });
  it('explains an unknown model and refuses bad input', async () => {
    const no = await call('get_model', { model: 'Nope 9' }); expect(no.result!.isError).toBe(true); expect(no.result!.content[0].text).toContain('search_models');
    for (const [tool, args] of [['get_model', {}], ['get_model', { model: 'x'.repeat(81) }], ['get_model', { model: 'Claude Opus 5.6', extra: 1 }], ['compare_models', { models: ['a'] }], ['search_models', { limit: 500 }], ['recommend_model', { priority: 'fastest' }], ['recommend_model', { job: 'cooking' }]] as const) {
      const r = await call(tool, args); expect(r.error !== undefined || r.result?.isError === true, `${tool} ${JSON.stringify(args).slice(0, 40)}`).toBe(true);
    }
  });
  it('refuses other sites, other methods, long bodies and too many calls', async () => {
    expect((await send('tools/list', {}, { origin: 'https://evil.example' })).status).toBe(403); expect((await send('tools/list', {}, { origin: 'https://claude.ai' })).headers.get('access-control-allow-origin')).toBe('https://claude.ai');
    expect((await onRequest({ request: new Request(URL_) })).status).toBe(405); expect((await send('tools/list', { pad: 'x'.repeat(MCP_LIMITS.bodyBytes) })).status).toBe(413);
    resetMcpLimits(); for (let i = 0; i < MCP_LIMITS.calls; i++) await onRequest({ request: new Request(URL_, { method: 'POST', body: '{}', headers: { 'CF-Connecting-IP': '203.0.113.9' } }) });
    const res = await send('tools/list'); expect(res.status).toBe(429); expect(res.headers.get('retry-after')).toBe('60');
  });
});
