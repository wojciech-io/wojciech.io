/* An issue of AI Espresso: the mail itself, built from one small record per day and language.

   The words come from whoever writes the issue; everything else (order, type, pictures, links, the way out) is decided
   here, so every issue looks the same and none can leave without an unsubscribe link. The two placeholders are filled
   in per reader by the sender, which also puts the unsubscribe address into the List-Unsubscribe header.

   The head of an issue is one frame of two squares: on the left the company of the lead story, its mark cut by the edge
   on black; on the right the day of the month in lime. Every other story carries the small black tile of its company,
   or of its topic where the site has no mark for the company. */
import { MARKS } from './marks.ts';
import { beside, bleed, button, card, esc, footer, frame, keep, label, link, marked, pair, pic, plain, plainFooter, row, rule, text, tile, tracked, unmarked, C, type Mail } from './frame.ts';
import { isSpotifyCover, meetingCard, meetingPlain, podcastCard, podcastPlain, type Episode, type Meeting } from './promo.ts';
import { TOPICS, topicOf, type Lang } from './topics.ts';

export const UNSUBSCRIBE_URL = '{{UNSUBSCRIBE_URL}}';
export const PREFERENCES_URL = '{{PREFERENCES_URL}}';

export interface Source { label: string; url: string }
export interface Story {
  topic: string;
  /** The company whose mark the story shows (a key of marks.ts); left out, it is read from the source's address. */
  mark?: string;
  title: string;
  summary: string;
  take?: string;
  source: Source;
}
export interface Watch {
  title: string;
  summary: string;
  url: string;
  /** The picture above it; left out for a YouTube link, the video's own thumbnail. */
  poster?: string;
}

/** The thumbnail YouTube keeps for a video, 1280 by 720: the card shows the video as it looks. */
export function posterOf(w: Pick<Watch, 'url' | 'poster'>): string | undefined {
  if (w.poster) return w.poster;
  const id = w.url.match(/(?:youtube\.com\/watch\?(?:.*&)?v=|youtu\.be\/|youtube\.com\/shorts\/)([\w-]{11})/)?.[1];
  return id ? `https://i.ytimg.com/vi/${id}/maxresdefault.jpg` : undefined;
}
/** The call with Wojciech; each field left out takes the standing words of promo.ts. */
export type Consult = Meeting;
export interface Issue {
  lang: Lang;
  /** The day it goes out, as 2026-12-04. */
  date: string;
  /** One word may be marked in lime: "The CRM agent needs an *approval* path". */
  title: string;
  preheader: string;
  intro: string;
  lead: Story;
  signals: Story[];
  watch?: Watch;
  resources?: Story[];
  /** The latest episode of the podcast; left out, the card points at the show. */
  podcast?: Episode;
  consult?: Partial<Consult>;
}

const T = {
  en: {
    signals: 'Short signals', watch: 'Watch it work', watchCta: 'Watch on YouTube', resources: 'Resources', take: 'My take',
    readOn: (s: string) => `Read on ${s}`, minutes: (n: number) => `${n} min read`,
    reason: 'You get this because you subscribed to AI Espresso at wojciech.io.', locale: 'en-GB',
  },
  pl: {
    signals: 'Krótkie sygnały', watch: 'Zobacz w praktyce', watchCta: 'Obejrzyj na YouTube', resources: 'Materiały', take: 'Moim zdaniem',
    readOn: (s: string) => `Czytaj na stronie ${s}`, minutes: (n: number) => `${n} min czytania`,
    reason: 'Dostajesz tę wiadomość, bo ten adres jest zapisany na AI Espresso na wojciech.io.', locale: 'pl-PL',
  },
} as const;

/** The address of a source names its company: the longest matching ending wins, so blog.google is Google. */
const HOSTS: Record<string, string> = {
  'openai.com': 'openai', 'chatgpt.com': 'openai', 'anthropic.com': 'anthropic', 'claude.ai': 'claude', 'claude.com': 'claude',
  'vercel.com': 'vercel', 'github.com': 'github', 'github.blog': 'github', 'salesforce.com': 'salesforce', 'slack.com': 'slack',
  'hubspot.com': 'hubspot', 'blog.google': 'google', 'google.com': 'google', 'deepmind.google': 'gemini', 'gemini.google.com': 'gemini',
  'microsoft.com': 'microsoft', 'notion.so': 'notion', 'notion.com': 'notion', 'linear.app': 'linear', 'mistral.ai': 'mistral',
  'meta.com': 'meta', 'x.ai': 'xai', 'aws.amazon.com': 'aws', 'amazon.com': 'amazon', 'cloudflare.com': 'cloudflare',
  'supabase.com': 'supabase', 'posthog.com': 'posthog', 'cursor.com': 'cursor', 'figma.com': 'figma', 'zapier.com': 'zapier',
  'n8n.io': 'n8n', 'make.com': 'make', 'apollo.io': 'apollo', 'linkedin.com': 'linkedin', 'perplexity.ai': 'perplexity',
  'elevenlabs.io': 'elevenlabs', 'deepseek.com': 'deepseek', 'atlassian.com': 'jira', 'pipedrive.com': 'pipedrive',
  'sentry.io': 'sentry', 'mixpanel.com': 'mixpanel', 'docker.com': 'docker', 'kubernetes.io': 'kubernetes', 'framer.com': 'framer',
  'miro.com': 'miro', 'canva.com': 'canva', 'semrush.com': 'semrush', 'smartlead.ai': 'smartlead', 'lemlist.com': 'lemlist',
  'astro.build': 'astro', 'modelcontextprotocol.io': 'mcp', 'alibabacloud.com': 'alibaba', 'qwen.ai': 'alibaba', 'moonshot.ai': 'moonshot',
};

/** The picture of a story: its own mark, the mark of its source's company, or the icon of its topic. */
export function markOf(s: Pick<Story, 'mark' | 'topic' | 'source'>): string {
  if (s.mark && s.mark in MARKS) return s.mark;
  const host = (() => { try { return new URL(s.source.url).hostname.replace(/^www\./, ''); } catch { return ''; } })();
  const hit = Object.keys(HOSTS).filter((h) => host === h || host.endsWith(`.${h}`)).sort((a, b) => b.length - a.length)[0];
  if (hit && HOSTS[hit] in MARKS) return HOSTS[hit];
  return topicOf(s.topic);
}
const topicLabel = (topic: string, lang: Lang): string => TOPICS[topicOf(topic)][lang];

// --- checking a record before it becomes a mail -------------------------------------------------------------------

const fail = (where: string, what: string): never => { throw new Error(`issue.${where}: ${what}`); };

function str(v: unknown, where: string, max: number): string {
  if (typeof v !== 'string' || !v.trim()) return fail(where, 'is missing');
  const s = v.trim();
  if (s.length > max) fail(where, `is ${s.length} characters, the most is ${max}`);
  // The copy rules of the site (docs/10-tone-of-voice.md) hold in the mail too.
  if (/[\u2014\u2013]/.test(s)) fail(where, 'holds a dash; write a comma, a colon or two sentences');
  if (/[\u2192\u2190\u2197]/.test(s)) fail(where, 'holds an arrow; the template adds the mark of an outside link itself');
  return s;
}
function url(v: unknown, where: string): string {
  if (typeof v !== 'string' || !/^https:\/\/[^\s<>"']+$/.test(v)) return fail(where, 'must be an https address');
  return v;
}
const rec = (v: unknown, where: string): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, unknown> : fail(where, 'is missing'));

function story(v: unknown, where: string): Story {
  const r = rec(v, where);
  const source = rec(r.source, `${where}.source`);
  return {
    topic: typeof r.topic === 'string' ? r.topic : 'espresso',
    ...(typeof r.mark === 'string' ? { mark: r.mark } : {}),
    title: str(r.title, `${where}.title`, 90),
    summary: str(r.summary, `${where}.summary`, 320),
    ...(r.take === undefined ? {} : { take: str(r.take, `${where}.take`, 240) }),
    source: { label: str(source.label, `${where}.source.label`, 40), url: url(source.url, `${where}.source.url`) },
  };
}

/** Reads an issue from JSON and says exactly what is wrong with it, so a bad record stops before the send. */
export function parseIssue(raw: unknown): Issue {
  const r = rec(raw, 'root');
  const lang = r.lang === 'en' || r.lang === 'pl' ? r.lang : fail('lang', 'must be "en" or "pl"');
  const date = typeof r.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.date) && !Number.isNaN(Date.parse(r.date)) ? r.date : fail('date', 'must be a day such as 2026-12-04');
  const signals = Array.isArray(r.signals) ? r.signals.map((s, i) => story(s, `signals[${i}]`)) : fail('signals', 'must be a list');
  if (signals.length < 2 || signals.length > 5) fail('signals', `holds ${signals.length} stories, it takes 2 to 5`);
  const issue: Issue = {
    lang, date,
    title: str(r.title, 'title', 80),
    preheader: str(r.preheader, 'preheader', 140),
    intro: str(r.intro, 'intro', 260),
    lead: story(r.lead, 'lead'),
    signals,
  };
  if (r.watch !== undefined) {
    const w = rec(r.watch, 'watch');
    issue.watch = { title: str(w.title, 'watch.title', 90), summary: str(w.summary, 'watch.summary', 260), url: url(w.url, 'watch.url'), ...(w.poster === undefined ? {} : { poster: url(w.poster, 'watch.poster') }) };
  }
  if (r.resources !== undefined) {
    issue.resources = Array.isArray(r.resources) ? r.resources.map((s, i) => story(s, `resources[${i}]`)) : fail('resources', 'must be a list');
    if (issue.resources.length > 4) fail('resources', 'takes 4 at most');
  }
  if (r.podcast !== undefined) {
    const p = rec(r.podcast, 'podcast');
    issue.podcast = {
      title: str(p.title, 'podcast.title', 120),
      url: url(p.url, 'podcast.url'),
      ...(p.date === undefined ? {} : { date: typeof p.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(p.date) ? p.date : fail('podcast.date', 'must be a day such as 2026-11-25') }),
      ...(p.length === undefined ? {} : { length: str(p.length, 'podcast.length', 12) }),
      ...(p.cover === undefined ? {} : { cover: typeof p.cover === 'string' && isSpotifyCover(p.cover) ? p.cover : fail('podcast.cover', "must be a cover on Spotify's image server, as oEmbed gives it") }),
    };
  }
  if (r.consult !== undefined) {
    const c = rec(r.consult, 'consult');
    issue.consult = {
      ...(c.title === undefined ? {} : { title: str(c.title, 'consult.title', 70) }),
      ...(c.text === undefined ? {} : { text: str(c.text, 'consult.text', 220) }),
      ...(c.label === undefined ? {} : { label: str(c.label, 'consult.label', 28) }),
      ...(c.url === undefined ? {} : { url: url(c.url, 'consult.url') }),
    };
  }
  return issue;
}

// --- the mail ---------------------------------------------------------------------------------------------------------

export const campaignOf = (date: string): string => `ai_espresso_${date.replace(/-/g, '_')}`;
export const dateLine = (date: string, lang: Lang): string => new Intl.DateTimeFormat(T[lang].locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`));

/** A story in a list: its topic, title, summary and source on the left, its company's tile on the right. */
function listed(s: Story, o: { lang: Lang; campaign: string; slot: string; top: number }): string {
  const words = label(topicLabel(s.topic, o.lang))
    + text(esc(keep(s.title)), { tag: 'h3', size: 19, lh: 25, weight: 500, track: '-0.015em', top: 6 })
    + text(esc(s.summary), { size: 15, lh: 23, tone: 'ink2', top: 6 })
    + (s.take ? text(esc(s.take), { size: 15, lh: 23, top: 8 }) : '')
    + text(link(s.source.label, tracked(s.source.url, o.campaign, o.slot)), { size: 15, lh: 20, top: 12 });
  return row(beside(words, tile(`icon-${markOf(s)}.jpg`)), o.top);
}

const list = (title: string, stories: Story[], o: { lang: Lang; campaign: string; slot: string }): string => card(
  row(text(esc(title), { tag: 'h2', size: 22, lh: 28, weight: 500, track: '-0.02em', cls: 'h2' }), 28)
  + stories.map((s, i) => (i ? rule(22) : '') + listed(s, { ...o, slot: `${o.slot}_${i + 1}`, top: i ? 22 : 20 })).join(''),
);

export function issueEmail(issue: Issue): Mail {
  const { lang, lead } = issue;
  const t = T[lang];
  const campaign = campaignOf(issue.date);
  const day = Number(issue.date.slice(8, 10));
  const foot = { lang, campaign, reason: t.reason, unsubscribeUrl: UNSUBSCRIBE_URL, preferencesUrl: PREFERENCES_URL, year: Number(issue.date.slice(0, 4)), photo: false };
  const leadMark = markOf(lead);

  // the head and the lead story share a card: the title of the issue is the thesis of its lead
  const head = card(
    bleed(pair({ src: `hero-${leadMark}.jpg`, alt: MARKS[leadMark] || topicLabel(lead.topic, lang) }, { src: `day-${day}.jpg`, alt: `AI Espresso, ${dateLine(issue.date, lang)}` }), 12)
    + row(text(marked(keep(issue.title)), { tag: 'h1', size: 36, lh: 40, weight: 500, track: '-0.035em', cls: 'h1' }), 28)
    + row(text(esc(issue.intro), { size: 18, lh: 27, tone: 'ink2', cls: 'ld' }), 12)
    + rule(28)
    + row(label(topicLabel(lead.topic, lang))
      + text(esc(keep(lead.title)), { tag: 'h2', size: 24, lh: 30, weight: 500, track: '-0.02em', top: 6, cls: 'h2' })
      + text(esc(lead.summary), { tone: 'ink2', top: 10 }), 24)
    + (lead.take ? row(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td class="ins" bgcolor="${C.inset}" style="padding:16px 18px 16px 16px;border-left:3px solid ${C.lime};border-radius:2px 6px 6px 2px;background-color:${C.inset};">${label(t.take)}${text(esc(lead.take), { top: 4 })}</td></tr></table>`, 16) : '')
    + row(button(t.readOn(lead.source.label), tracked(lead.source.url, campaign, 'lead')), 22),
  );

  // the video shows itself: its thumbnail runs to the card's edges like the head picture, and opens the video
  const poster = issue.watch ? posterOf(issue.watch) : undefined;
  const watch = issue.watch ? card(
    (poster
      ? bleed(`<a href="${esc(issue.watch.url)}" style="text-decoration:none;">${pic({ src: poster, w: 576, h: 324, alt: issue.watch.title, fluid: true, radius: '8px' })}</a>`, 12)
        + row(label(t.watch), 24)
        + row(text(esc(keep(issue.watch.title)), { tag: 'h2', size: 24, lh: 30, weight: 500, track: '-0.02em', top: 6, cls: 'h2' }), 0)
        + row(text(esc(issue.watch.summary), { tone: 'ink2', top: 10 }), 0)
      : row(text(esc(t.watch), { tag: 'h2', size: 22, lh: 28, weight: 500, track: '-0.02em', cls: 'h2' }), 28)
        + row(beside(text(esc(keep(issue.watch.title)), { tag: 'h3', size: 19, lh: 25, weight: 500, track: '-0.015em' })
          + text(esc(issue.watch.summary), { size: 15, lh: 23, tone: 'ink2', top: 6 }), tile('icon-video.jpg')), 20))
    + row(button(t.watchCta, issue.watch.url, 'line'), 22),
  ) : '';

  // reading time at about 220 words a minute, over everything a reader reads
  const words = [issue.title, issue.intro, ...[lead, ...issue.signals, ...(issue.resources ?? [])].flatMap((s) => [s.title, s.summary, s.take ?? '']), issue.watch?.summary ?? '']
    .join(' ').split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 220));

  const html = frame({
    lang,
    title: unmarked(issue.title),
    preheader: issue.preheader,
    campaign,
    date: `${dateLine(issue.date, lang)} \u00B7 ${t.minutes(minutes)}`,
    cards: head
      + list(t.signals, issue.signals, { lang, campaign, slot: 'signal' })
      + watch
      + podcastCard(lang, issue.podcast)
      + (issue.resources?.length ? list(t.resources, issue.resources, { lang, campaign, slot: 'resource' }) : '')
      + meetingCard(lang, campaign, issue.consult),
    footer: footer(foot),
  });

  const plainStory = (s: Story) => [`${topicLabel(s.topic, lang)}: ${s.title}`, s.summary, s.take, `${s.source.label}: ${s.source.url}`, ''];
  const body = plain([
    `AI Espresso, ${dateLine(issue.date, lang)}`, '', unmarked(issue.title), issue.intro, '',
    ...plainStory(lead),
    `== ${t.signals} ==`, '', ...issue.signals.flatMap(plainStory),
    ...(issue.watch ? [`== ${t.watch} ==`, '', issue.watch.title, issue.watch.summary, `${t.watchCta}: ${issue.watch.url}`, ''] : []),
    ...(issue.resources?.length ? [`== ${t.resources} ==`, '', ...issue.resources.flatMap(plainStory)] : []),
    ...podcastPlain(lang, issue.podcast),
    ...meetingPlain(lang, issue.consult),
  ]);
  return { subject: unmarked(issue.title), preheader: issue.preheader, html, text: `${body}\n${plainFooter(foot)}` };
}
