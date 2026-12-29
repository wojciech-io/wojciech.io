/* The two cards that close the issue and the welcome note: the podcast on black, the call with Wojciech on lime.
   The site does the same with its podcast card (apps/revolution-home/src/podcast.tsx) and the contact page; the facts of
   the call (30 minutes, English or Polish, European hours and the US morning) are the ones the site states. */
import { BOOKING, FONT, SENDER, button, card, esc, pic, photo, row, table, text, tracked } from './frame.ts';
import type { Lang } from './topics.ts';

export interface Episode {
  /** The episode's own title, as Spotify shows it (the podcast is in Polish). */
  title: string;
  url: string;
  /** The day it came out, as 2026-11-25. */
  date?: string;
  /** Its length, as "6 min". */
  length?: string;
  /** The episode's own cover on Spotify's image server (oEmbed gives it); left out, the show's cover. */
  cover?: string;
}
export interface Meeting { title: string; text: string; label: string; url: string }

export const SHOW = 'https://open.spotify.com/show/3zbzzBw7i1Q0dlDHgPeaKZ';
/** A hairline on lime: the ink at 15 per cent over #D2FF00, as a plain colour because Outlook reads no transparency. */
const LIME_LINE = '#B4DA00';
/** The show's cover, 640 pixels, as Spotify serves it. A cover changed on Spotify gets a new address; this one stays. */
export const SHOW_COVER = 'https://image-cdn-ak.spotifycdn.com/image/ab6765630000ba8a2f2acaaae8fb37c3e08f860e';
/** Spotify's image addresses: a 300 pixel cover (5f1f) is asked for at 640 (ba8a), sharp on a phone's screen. */
export const isSpotifyCover = (url: string): boolean => /^https:\/\/(i\.scdn\.co|image-cdn-[a-z]+\.spotifycdn\.com)\/image\/[0-9a-f]+$/.test(url);
const sharp640 = (url: string): string => url.replace(/\/image\/ab67656300005f1f/, '/image/ab6765630000ba8a');

const T = {
  en: {
    show: 'AI Espresso, the podcast', inPolish: 'In Polish', listen: 'Listen on Spotify',
    showTitle: 'Short episodes in Polish about what changed in AI',
    role: 'AI-native revenue operator',
    meeting: { title: 'Bring one task your team repeats', text: 'CRM updates, research, weekly reports. In 30 minutes we map where an agent reads, writes and asks for approval, and pick the next step.', label: 'Book 30 minutes', url: BOOKING },
    facts: [['Length', '30 minutes on a video call'], ['Language', 'English or Polish'], ['Hours', 'European hours and the US morning']],
    reply: 'Or reply to this mail with the task.',
    locale: 'en-GB',
  },
  pl: {
    show: 'AI Espresso, podcast', inPolish: 'Po polsku', listen: 'Posłuchaj na Spotify',
    showTitle: 'Krótkie odcinki po polsku o tym, co zmieniło się w AI',
    role: 'AI-native revenue operator',
    meeting: { title: 'Przynieś jedno powtarzalne zadanie', text: 'Aktualizacje CRM, research, raporty tygodniowe. W 30 minut rozpiszemy, gdzie agent czyta, zapisuje i prosi o akceptację, i wybierzemy następny krok.', label: 'Umów 30 minut', url: BOOKING },
    facts: [['Czas', '30 minut, rozmowa wideo'], ['Język', 'Po polsku lub po angielsku'], ['Godziny', 'Europejskie i poranek w USA']],
    reply: 'Albo odpisz na tego maila i opisz to zadanie.',
    locale: 'pl-PL',
  },
} as const;

/** Words on the black card keep their own light colours: no class, so a dark theme has nothing to turn. */
export const light = (html: string, o: { size: number; lh: number; weight?: number; color: string; top?: number; track?: string; lang?: string; tag?: string }) =>
  `<${o.tag ?? 'p'}${o.lang ? ` lang="${o.lang}"` : ''} style="margin:${o.top ?? 0}px 0 0;font-family:${FONT};font-size:${o.size}px;line-height:${o.lh}px;font-weight:${o.weight ?? 400};${o.track ? `letter-spacing:${o.track};` : ''}color:${o.color};">${html}</${o.tag ?? 'p'}>`;

const day = (date: string, lang: Lang) => new Intl.DateTimeFormat(T[lang].locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`));

/** The podcast on a black card: its own cover, the episode, a white button. Without an episode, the show. */
export function podcastCard(lang: Lang, episode?: Episode): string {
  const t = T[lang];
  const meta = episode ? [episode.date && day(episode.date, lang), episode.length].filter(Boolean).join(' &nbsp;&middot;&nbsp; ') : '';
  const words = light(`${esc(t.show)} &nbsp;&middot;&nbsp; ${esc(t.inPolish)}`, { size: 13, lh: 18, weight: 600, color: '#A9A9A9' })
    + light(esc(episode?.title ?? t.showTitle), { tag: 'h3', size: 20, lh: 26, weight: 500, track: '-0.015em', color: '#F5F5F5', top: 6, lang: 'pl' })
    + (meta ? light(meta, { size: 13, lh: 18, color: '#A9A9A9', top: 6 }) : '')
    + `<div style="height:16px;line-height:16px;font-size:0;">&nbsp;</div>${button(t.listen, episode?.url ?? SHOW, 'white')}`;
  return card(row(table(`<tr>
<td class="tcl" width="152" valign="top" style="width:152px;padding-right:24px;">${pic({ src: sharp640(episode?.cover && isSpotifyCover(episode.cover) ? episode.cover : SHOW_COVER), w: 128, h: 128, alt: t.show, radius: '8px', cls: 'tll' })}</td>
<td valign="top">${words}</td>
</tr>`), 32), 'ink');
}

/** The call with Wojciech on lime: who, what the 30 minutes are for, the facts, the button and the quieter way. */
export function meetingCard(lang: Lang, campaign: string, own: Partial<Meeting> = {}): string {
  const t = T[lang];
  const m: Meeting = { ...t.meeting, ...own };
  // the facts as a ruled table, as the site sets figures: a hairline in a darker lime above each row and under the last
  const line = (last: boolean) => `border-top:1px solid ${LIME_LINE};${last ? `border-bottom:1px solid ${LIME_LINE};` : ''}`;
  const fact = ([k, v]: readonly [string, string], i: number, all: readonly unknown[]) => `<tr>
<td width="104" valign="top" style="width:104px;padding:10px 12px 10px 0;${line(i === all.length - 1)}">${text(esc(k), { size: 14, lh: 20, weight: 600 })}</td>
<td valign="top" style="padding:10px 0;${line(i === all.length - 1)}">${text(esc(v), { size: 15, lh: 20 })}</td>
</tr>`;
  return card(
    row(table(`<tr>
<td width="56" valign="middle" style="width:56px;">${photo(56)}</td>
<td valign="middle" style="padding-left:14px;">${text(SENDER, { size: 16, lh: 21, weight: 600 })}${text(esc(t.role), { size: 14, lh: 20, top: 1 })}</td>
</tr>`), 28)
    + row(text(esc(m.title), { tag: 'h2', size: 26, lh: 31, weight: 500, track: '-0.025em', cls: 'h2' }), 22)
    + row(text(esc(m.text)), 8)
    + row(table(t.facts.map(fact).join('')), 20)
    + row(button(m.label, tracked(m.url, campaign, 'book_call'), 'ink'), 24)
    + row(text(esc(t.reply), { size: 14, lh: 20 }), 12),
    'lime',
  );
}

export function podcastPlain(lang: Lang, episode?: Episode): string[] {
  const t = T[lang];
  return [`== ${t.show} (${t.inPolish}) ==`, '', episode?.title ?? t.showTitle, `${t.listen}: ${episode?.url ?? SHOW}`, ''];
}
export function meetingPlain(lang: Lang, own: Partial<Meeting> = {}): string[] {
  const t = T[lang];
  const m: Meeting = { ...t.meeting, ...own };
  return [`== ${m.title} ==`, '', m.text, ...t.facts.map(([k, v]) => `${k}: ${v}`), `${m.label}: ${m.url}`, t.reply, ''];
}
