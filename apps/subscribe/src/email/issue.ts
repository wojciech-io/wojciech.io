/* An issue of AI Espresso: the mail itself, built from one small record per day and language.

   The words come from whoever writes the issue; everything else (order, type, pictures, links, the way out) is decided
   here, so every issue looks the same and none can leave without an unsubscribe link. The two placeholders are filled
   in per reader by the sender, which also puts the unsubscribe address into the List-Unsubscribe header.

   The head of an issue is one frame of two squares: on the left the company of the lead story, its mark cut by the edge
   on black; on the right the day of the month in lime. Every other story carries the small black tile of its company,
   or of its topic where the site has no mark for the company. */
import { MARKS } from './marks.ts';
import { beside, bleed, button, card, esc, footer, frame, keep, label, link, marked, pair, pic, plain, plainFooter, row, rule, segment, table, text, tile, tracked, unmarked, C, type Mail } from './frame.ts';
import { CONNECT_CSS, KEYS, connectCard, connectPlain, type Connect } from './connect.ts';
import { isSpotifyCover, meetingCard, meetingPlain, podcastCard, podcastPlain, type Episode, type Meeting } from './promo.ts';
import { LEVELS, betLevel } from '../../../../packages/mdx-components/lib/betLevel.ts';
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
  /** A forecast: its odds in percent and its lime key (BET_KEYS). An issue whose signals all carry one shows them as bets. */
  bet?: { odds: number; key: string };
}
/** The keys drawn by scripts/predictions-cover.mjs: bet-<key>.jpg. */
export const BET_KEYS = ['visit', 'car', 'phone'] as const;
/** Heads drawn for one issue: hero-<name>.jpg, 600 by 300. */
export const HEADS = ['2027-predictions'] as const;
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
  /** Kept in the record for the archive; the mail does not print it, because it restated the title (DESIGN.md). */
  intro?: string;
  /** A head picture of its own instead of the mark and the day (HEADS). */
  head?: string;
  lead: Story;
  signals: Story[];
  watch?: Watch;
  resources?: Story[];
  /** The latest episode of the podcast; left out, the card points at the show. */
  podcast?: Episode;
  consult?: Partial<Consult>;
  /** The banner of the model ranking, on the days it has one (apps/espresso/src/connect.ts). */
  connect?: Connect;
}

const T = {
  en: {
    signals: 'Short signals', bets: 'Three of the 23', watch: 'Watch it work', watchCta: 'Watch on YouTube', resources: 'Resources', take: 'My take',
    readOn: (s: string) => `Read on ${s}`, minutes: (n: number) => `${n} min read`,
    reason: 'You get this because you subscribed to AI Espresso at wojciech.io.', locale: 'en-GB',
  },
  pl: {
    signals: 'Krótkie sygnały', bets: 'Trzy z 29', watch: 'Zobacz w praktyce', watchCta: 'Obejrzyj na YouTube', resources: 'Materiały', take: 'Moim zdaniem',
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

// A reader sees none of these, but a mail program passes them on: in the line it shows after the subject a zero-width
// space turns "a w API" into "aw API". They are never wanted, so a text that holds one goes back to be written again.
const INVISIBLE = /[\u00AD\u034F\u061C\u180E\u200B-\u200F\u2028-\u202E\u2060-\u2064\uFEFF]/;
// Spaces of other widths and no-break spaces become a plain space (the template glues the end of a heading itself).
const ODD_SPACE = /[\u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]/g;

function str(v: unknown, where: string, max: number): string {
  if (typeof v !== 'string' || !v.trim()) return fail(where, 'is missing');
  if (INVISIBLE.test(v)) fail(where, 'holds an invisible character; write plain words with plain spaces');
  const s = v.replace(ODD_SPACE, ' ').replace(/\s+/g, ' ').trim();
  if (s.length > max) fail(where, `is ${s.length} characters, the most is ${max}`);
  // The copy rules of the site (docs/10-tone-of-voice.md) hold in the mail too.
  if (/[\u2014\u2013]|\s[-\u2010-\u2012\u2015\u2212]{1,2}\s/.test(s)) fail(where, 'holds a dash; write a comma, a colon or two sentences');
  // Only the title marks a word, once; anywhere else an asterisk would be printed as it stands.
  const stars = s.split('*').length - 1;
  if (where === 'title' ? stars !== 0 && stars !== 2 : stars) fail(where, 'holds an asterisk; only the title marks one word, between two asterisks');
  if (/[\u2192\u2190\u2197]/.test(s)) fail(where, 'holds an arrow; the template adds the mark of an outside link itself');
  return s;
}
function url(v: unknown, where: string): string {
  if (typeof v !== 'string' || !/^https:\/\/[^\s<>"']+$/.test(v)) return fail(where, 'must be an https address');
  return v;
}
const rec = (v: unknown, where: string): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, unknown> : fail(where, 'is missing'));

function bet(v: unknown, where: string): NonNullable<Story['bet']> {
  const r = rec(v, where);
  return {
    odds: typeof r.odds === 'number' && Number.isInteger(r.odds) && r.odds >= 45 && r.odds < 100 ? r.odds : fail(`${where}.odds`, 'must be a whole number from 45 to 99'),
    key: typeof r.key === 'string' && (BET_KEYS as readonly string[]).includes(r.key) ? r.key : fail(`${where}.key`, 'has no picture'),
  };
}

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
    ...(r.bet === undefined ? {} : { bet: bet(r.bet, `${where}.bet`) }),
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
    ...(r.intro === undefined ? {} : { intro: str(r.intro, 'intro', 260) }),
    ...(r.head === undefined ? {} : { head: typeof r.head === 'string' && (HEADS as readonly string[]).includes(r.head) ? r.head : fail('head', 'has no picture') }),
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
  if (r.connect !== undefined) {
    const c = rec(r.connect, 'connect');
    if (c.banner === 'pad') issue.connect = { banner: 'pad' };
    else if (c.banner === 'photos' || c.banner === 'copy') {
      issue.connect = {
        banner: c.banner,
        model: str(c.model, 'connect.model', 40),
        maker: typeof c.maker === 'string' && KEYS[c.banner].includes(c.maker) ? c.maker : fail('connect.maker', 'has no picture of its key'),
        price: typeof c.price === 'string' && /^\$\d+([.,]\d+)?$/.test(c.price) ? c.price : fail('connect.price', 'must be a price such as $0.01'),
        points: typeof c.points === 'number' && Number.isInteger(c.points) && c.points > 0 && c.points <= 100 ? c.points : fail('connect.points', 'must be a whole number from 1 to 100'),
      };
    } else fail('connect.banner', 'must be "pad", "photos" or "copy"');
  }
  return issue;
}

// --- the mail ---------------------------------------------------------------------------------------------------------

/** The headline that opens the lead paragraph ends in a full stop, unless it already ends in a mark of its own. */
export const closed = (title: string): string => (/[.!?\u2026:]$/.test(title) ? title : `${title}.`);
export const campaignOf = (date: string): string => `ai_espresso_${date.replace(/-/g, '_')}`;
export const dateLine = (date: string, lang: Lang): string => new Intl.DateTimeFormat(T[lang].locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`));

/** A story in a list: its topic, title, summary and source on the left, its company's tile on the right. */
const sectionHead = (title: string) => row(text(esc(title), { tag: 'h2', size: 22, lh: 28, weight: 500, track: '-0.02em', cls: 'h2' }), 28);

/** A signal: its words, and its company's mark cut by the edge of a black square, on alternate sides down the card. */
function signal(s: Story, o: { lang: Lang; campaign: string; slot: string; top: number; left: boolean }): string {
  const words = label(topicLabel(s.topic, o.lang))
    + text(esc(keep(s.title)), { tag: 'h3', size: 19, lh: 25, weight: 500, track: '-0.015em', top: 6 })
    + text(esc(s.summary), { size: 15, lh: 23, tone: 'ink2', top: 6 })
    + (s.take ? text(esc(s.take), { size: 15, lh: 23, top: 8 }) : '')
    + text(link(s.source.label, tracked(s.source.url, o.campaign, o.slot)), { size: 15, lh: 20, top: 12 });
  return row(beside(words, tile(`cut-${markOf(s)}.jpg`, MARKS[markOf(s)] ?? '', 136), { size: 136, left: o.left }), o.top);
}

const signals = (title: string, stories: Story[], o: { lang: Lang; campaign: string }): string => card(
  sectionHead(title)
  + stories.map((s, i) => (i ? rule(24) : '') + signal(s, { ...o, slot: `signal_${i + 1}`, top: i ? 24 : 20, left: i % 2 === 1 })).join(''),
);

/** The step of the scale in words, as in the article, and the number behind it. */
const sure = (odds: number, lang: Lang): string => LEVELS[betLevel(odds)][lang];
const outOf = (odds: number, lang: Lang): string => (lang === 'pl' ? `${odds} na 100` : `${odds} out of 100`);

/** Bets: words and a key picture meet at the middle of the card and change sides line by line, so the pictures form a board. */
const bets = (title: string, stories: Story[], o: { lang: Lang; campaign: string }): string => card(
  sectionHead(title) + row('', 24)
  + stories.map((s, i) => {
    const url = tracked(s.source.url, o.campaign, `bet_${i + 1}`);
    const words = `<td class="cw sh" dir="ltr" align="left" width="300" valign="middle" style="width:300px;padding:0 24px 0 ${i % 2 ? 24 : 32}px;">${text(esc(sure(s.bet!.odds, o.lang)), { size: 34, lh: 38, weight: 500, track: '-0.04em' })}${text(esc(outOf(s.bet!.odds, o.lang)), { size: 14, lh: 20, tone: 'ink2', top: 2 })}${text(esc(keep(s.title)), { tag: 'h3', size: 19, lh: 24, weight: 500, track: '-0.015em', top: 8 })}${text(esc(s.summary), { size: 15, lh: 22, tone: 'ink2', top: 6 })}${text(link(s.source.label, url), { size: 15, lh: 20, top: 10 })}</td>`;
    const picture = `<td class="cp" width="300" valign="top" style="width:300px;font-size:0;line-height:0;">${pic({ src: `bet-${s.bet!.key}.jpg`, w: 300, h: 300, alt: '', fluid: true })}</td>`;
    // the picture comes first in the code, so on a phone it always stands above its words; rtl only moves it to the right
    return `<tr><td style="padding:0;">${table(`<tr>${picture}${words}</tr>`, i % 2 ? '' : ' dir="rtl"')}</td></tr>`;
  }).join(''),
);

/** Resources are things to take away, not news: a ruled list with no pictures, each with its own button. */
const resources = (title: string, items: Story[], o: { lang: Lang; campaign: string }): string => card(
  sectionHead(title)
  + items.map((s, i) => (i ? rule(20) : '') + row(table(`<tr>
<td class="sw" valign="middle">${label(topicLabel(s.topic, o.lang))}${text(esc(keep(s.title)), { tag: 'h3', size: 18, lh: 24, weight: 500, track: '-0.015em', top: 4 })}${text(esc(s.summary), { size: 15, lh: 22, tone: 'ink2', top: 4 })}</td>
<td class="st" valign="middle" align="left" style="padding-left:24px;white-space:nowrap;">${button(s.source.label, tracked(s.source.url, o.campaign, `resource_${i + 1}`), 'line')}</td>
</tr>`), i ? 20 : 18)).join(''),
);

export function issueEmail(issue: Issue): Mail {
  const { lang, lead } = issue;
  const t = T[lang];
  const campaign = campaignOf(issue.date);
  const day = Number(issue.date.slice(8, 10));
  const foot = { lang, campaign, reason: t.reason, unsubscribeUrl: UNSUBSCRIBE_URL, preferencesUrl: PREFERENCES_URL, year: Number(issue.date.slice(0, 4)), photo: false };
  const leadMark = markOf(lead);
  const asBets = issue.signals.every((s) => s.bet);

  // the head and the lead story share a card, said once: the title is the thesis, one paragraph is the news (its own
  // headline in bold at the start), the take follows in plain text under a lime segment, then the way to the source
  const head = card(
    (issue.head ? bleed(pic({ src: `hero-${issue.head}.jpg`, w: 600, h: 300, alt: `AI Espresso, ${dateLine(issue.date, lang)}`, fluid: true, radius: '8px 8px 0 0' })) : bleed(pair({ src: `hero-${leadMark}.jpg`, alt: MARKS[leadMark] || topicLabel(lead.topic, lang) }, { src: `day-${day}.jpg`, alt: `AI Espresso, ${dateLine(issue.date, lang)}` })))
    + row(label(topicLabel(lead.topic, lang)), 28)
    + row(text(marked(keep(issue.title)), { tag: 'h1', size: 34, lh: 39, weight: 500, track: '-0.035em', top: 6, cls: 'h1' }), 0)
    + row(text(`<b class="i1" style="font-weight:600;color:${C.ink};">${esc(closed(lead.title))}</b> ${esc(lead.summary)}`, { size: 17, lh: 26, tone: 'ink2', top: 14, cls: 'ld' }), 0)
    + (lead.take ? row(segment(), 22) + row(label(t.take) + text(esc(lead.take), { size: 17, lh: 26, top: 4 }), 12) : '')
    + row(button(t.readOn(lead.source.label), tracked(lead.source.url, campaign, 'lead')), 24),
  );

  // the video shows itself: its thumbnail runs to the card's edges like the head picture, and opens the video
  const poster = issue.watch ? posterOf(issue.watch) : undefined;
  const watch = issue.watch ? card(
    (poster
      ? bleed(`<a href="${esc(issue.watch.url)}" style="display:block;text-decoration:none;">${pic({ src: poster, w: 600, h: 338, alt: issue.watch.title, fluid: true, radius: '8px 8px 0 0' })}</a>`)
        + row(label(t.watch), 24)
        + row(text(esc(keep(issue.watch.title)), { tag: 'h2', size: 24, lh: 30, weight: 500, track: '-0.02em', top: 6, cls: 'h2' }), 0)
        + row(text(esc(issue.watch.summary), { tone: 'ink2', top: 10 }), 0)
      : row(text(esc(t.watch), { tag: 'h2', size: 22, lh: 28, weight: 500, track: '-0.02em', cls: 'h2' }), 28)
        + row(beside(text(esc(keep(issue.watch.title)), { tag: 'h3', size: 19, lh: 25, weight: 500, track: '-0.015em' })
          + text(esc(issue.watch.summary), { size: 15, lh: 23, tone: 'ink2', top: 6 }), tile('icon-video.jpg')), 20))
    + row(button(t.watchCta, issue.watch.url, 'line'), 22),
  ) : '';

  // reading time at about 220 words a minute, over everything a reader reads
  const words = [issue.title, ...[lead, ...issue.signals, ...(issue.resources ?? [])].flatMap((s) => [s.title, s.summary, s.take ?? '']), issue.watch?.summary ?? '']
    .join(' ').split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 220));

  const html = frame({
    lang,
    title: unmarked(issue.title),
    preheader: issue.preheader,
    campaign,
    date: `${dateLine(issue.date, lang)} \u00B7 ${t.minutes(minutes)}`,
    cards: head
      + (asBets ? bets(t.bets, issue.signals, { lang, campaign }) : signals(t.signals, issue.signals, { lang, campaign }))
      + (issue.connect ? connectCard(lang, campaign, issue.connect) : '')
      + watch
      + podcastCard(lang, issue.podcast)
      + (issue.resources?.length ? resources(t.resources, issue.resources, { lang, campaign }) : '')
      + meetingCard(lang, campaign, issue.consult),
    footer: footer(foot),
    ...(issue.connect || asBets ? { css: CONNECT_CSS } : {}),
  });

  const plainStory = (s: Story) => [`${s.bet ? `${sure(s.bet.odds, lang)}, ${outOf(s.bet.odds, lang)}` : topicLabel(s.topic, lang)}: ${s.title}`, s.summary, s.take, `${s.source.label}: ${s.source.url}`, ''];
  const body = plain([
    `AI Espresso, ${dateLine(issue.date, lang)}`, '', unmarked(issue.title), '',
    ...plainStory(lead),
    `== ${asBets ? t.bets : t.signals} ==`, '', ...issue.signals.flatMap(plainStory),
    ...(issue.connect ? connectPlain(lang, issue.connect) : []),
    ...(issue.watch ? [`== ${t.watch} ==`, '', issue.watch.title, issue.watch.summary, `${t.watchCta}: ${issue.watch.url}`, ''] : []),
    ...(issue.resources?.length ? [`== ${t.resources} ==`, '', ...issue.resources.flatMap(plainStory)] : []),
    ...podcastPlain(lang, issue.podcast),
    ...meetingPlain(lang, issue.consult),
  ]);
  return { subject: unmarked(issue.title), preheader: issue.preheader, html, text: `${body}\n${plainFooter(foot)}` };
}
