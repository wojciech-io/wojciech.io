// The daily issue of AI Espresso, as a Cloudflare Workflow: each step keeps
// its result, so a failure repeats that step and not the whole morning.
// There is no web address: it starts on its schedule, or by hand with
//   npx wrangler workflows trigger ai-espresso '{"trial":true}'
import { WorkflowEntrypoint, type WorkflowEvent, type WorkflowStep } from 'cloudflare:workers';
import type { UnsubscribeEnv } from '../../subscribe/functions/_utils/unsubscribe.ts';
import { planFor, warsaw } from './clock.ts';
import { fresh, readArticle, readSource, type Item } from './feeds.ts';
import { changes, contacts, readers } from './list.ts';
import { mailsOf, reportOf, send, type Day } from './send.ts';
import { SOURCES } from './sources.ts';
import { MAX_ATTEMPTS, choose, modelFrom, writeIssues, type Editions, type Material } from './write.ts';

interface Env extends UnsubscribeEnv {
  ISSUE: Workflow<Params>;
  ESPRESSO_KV: KVNamespace;
  ESPRESSO_MODE: string;
  ANTHROPIC_API_KEY?: string;
  RESEND_API_KEY?: string;
  /** Addresses that get the Polish edition. */
  AI_ESPRESSO_PL_READERS?: string;
}
interface Params { date?: string; sendAt?: number; trial?: boolean }
interface Used { url: string; title: string; date: string }

const ONCE = { retries: { limit: 1, delay: '20 seconds' }, timeout: '1 minute' } as const;
const MODEL_STEP = { retries: { limit: 1, delay: '1 minute' }, timeout: '12 minutes' } as const;
const MAIL_STEP = { retries: { limit: 3, delay: '30 seconds', backoff: 'exponential' }, timeout: '2 minutes' } as const;
const words = (e: unknown): string => (e instanceof Error ? e.message : String(e)).slice(0, 400);

export class DailyIssue extends WorkflowEntrypoint<Env, Params> {
  async run(event: Readonly<WorkflowEvent<Params>>, step: WorkflowStep): Promise<Day> {
    const { env } = this;
    const date = event.payload.date ?? warsaw(event.timestamp.getTime()).date;
    const mode = env.ESPRESSO_MODE === 'live' && !event.payload.trial ? 'live' as const : 'trial' as const;
    const day: Day = { date, mode, sent: {}, quiet: [] };
    try {
      const { issues, materials } = await this.prepare(event, step, day, date);
      day.title = issues.pl.title.replaceAll('*', '');
      if (event.payload.sendAt) await step.sleepUntil('wait for 8:00', new Date(event.payload.sendAt));

      for (const lang of ['en', 'pl'] as const) {
        day.sent[lang] = await step.do(`send ${lang}`, MAIL_STEP, async () => {
          if (mode === 'trial') return send(env.RESEND_API_KEY, await mailsOf(issues[lang], env), `espresso-trial/${event.instanceId}/${lang}`);
          // One issue a day and language, even if someone starts the day twice.
          const mark = `sent:${date}:${lang}`;
          const before = await env.ESPRESSO_KV.get(mark);
          if (before !== null) return Number(before);
          const list = readers(await contacts(env.RESEND_API_KEY ?? ''), env.AI_ESPRESSO_PL_READERS);
          const count = await send(env.RESEND_API_KEY, await mailsOf(issues[lang], env, list), `espresso/${date}/${lang}`);
          await env.ESPRESSO_KV.put(mark, String(count), { expirationTtl: 60 * 86_400 });
          return count;
        });
      }
      if (mode === 'live') {
        await step.do('remember the stories', ONCE, async () => {
          const used = (await env.ESPRESSO_KV.get<Used[]>('used', 'json')) ?? [];
          const now = materials.map((m) => ({ url: m.url, title: m.title, date }));
          await env.ESPRESSO_KV.put('used', JSON.stringify([...used.filter((u) => u.date !== date), ...now].slice(-150)));
        });
      }
    } catch (e) {
      day.problem = words(e);
      console.error('espresso: no issue', day.problem);
    }

    // One step for the list and the note, so an address never becomes part of the stored state of the run.
    await step.do('tell the owner', MAIL_STEP, async () => {
      const note: Day = { ...day };
      let active: string[] | undefined;
      try {
        const all = await contacts(env.RESEND_API_KEY ?? '');
        note.list = changes(all, await env.ESPRESSO_KV.get<string[]>('list', 'json'));
        active = all.filter((c) => !c.unsubscribed).map((c) => c.id);
      } catch (e) {
        console.error('espresso: list', words(e));
      }
      await send(env.RESEND_API_KEY, [reportOf(note)], `espresso-report/${event.instanceId}`);
      if (active) await env.ESPRESSO_KV.put('list', JSON.stringify(active));
    });
    console.log(JSON.stringify({ event: 'espresso_day', date, mode, sent: day.sent, problem: day.problem ?? null }));
    return day;
  }

  /** From the sources to two checked editions. */
  private async prepare(event: Readonly<WorkflowEvent<Params>>, step: WorkflowStep, day: Day, date: string): Promise<{ issues: Editions; materials: Material[] }> {
    const { env } = this;
    const pages = await Promise.all(SOURCES.map(async (source): Promise<Item[]> => {
      const name = `${source.label}${source.kind === 'youtube' ? ' videos' : ''}`;
      try { return await step.do(`read ${name}`, ONCE, () => readSource(source)); } catch { day.quiet?.push(name); return []; }
    }));
    const used = await step.do('recall the last two weeks', ONCE, async () => {
      const from = warsaw(event.timestamp.getTime() - 14 * 86_400_000).date;
      return ((await env.ESPRESSO_KV.get<Used[]>('used', 'json')) ?? []).filter((u) => u.date >= from);
    });
    const items = fresh(pages.flat(), event.timestamp, new Set(used.map((u) => u.url)));
    if (items.filter((i) => !i.video).length < 5) throw new Error(`only ${items.length} fresh stories in the sources`);

    const choice = await step.do('choose the stories', MODEL_STEP, () => choose(modelFrom(env.ANTHROPIC_API_KEY), items, used.map((u) => u.title), date));
    const byId = new Map(items.map((i) => [i.id, i]));
    const read = await Promise.all([choice.lead, ...choice.signals, ...choice.spare].map(async (id): Promise<Material | null> => {
      const item = byId.get(id);
      if (!item) return null;
      try {
        const text = await step.do(`open ${id}`, ONCE, () => readArticle(item.url));
        return text.length >= 500 ? { ...item, text } : null;
      } catch { return null; }
    }));
    const materials = read.filter((m): m is Material => m !== null).slice(0, 5);
    if (materials.length < 3) throw new Error(`only ${materials.length} of the chosen articles could be opened`);

    const video = choice.watch ? byId.get(choice.watch) ?? null : null;
    let wrong: string | undefined;
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      const said = wrong;
      const verdict = await step.do(`write, attempt ${attempt}`, MODEL_STEP, () => writeIssues(modelFrom(env.ANTHROPIC_API_KEY), date, materials, video, said));
      if (verdict.ok) return { issues: verdict.issues, materials };
      wrong = verdict.wrong;
      console.warn('espresso: attempt', attempt, wrong);
    }
    throw new Error(`the text did not pass the checks: ${wrong}`);
  }
}

export default {
  async scheduled(controller: ScheduledController, env: Env): Promise<void> {
    const plan = planFor(controller.scheduledTime);
    // The id is the day, so a schedule that fires twice starts one run.
    if (plan) await env.ISSUE.create({ id: `issue-${plan.date}`, params: plan });
  },
} satisfies ExportedHandler<Env>;
