// The looks of the lead pipeline's emails: the confirmation to the visitor and the three alerts to Wojciech. The words
// come from lead-mail.ts, which also sends them as the plain part.
//
// Every one of them opens with the same black ticket: a head, one big thing (the hour, or a name), and under the tear line
// the facts. To the visitor it is the ticket of the booking window, headed by the photo; an alert is headed by the logo. Under the ticket stands a white card: to the visitor a short letter signed by Wojciech, to him
// what the form said. Lime is only in the logo and on the button. The document, the page and the dark theme come from the
// AI Espresso mails (apps/subscribe/src/email/frame.ts).
//
// The hour and the buttons are pictures (scripts/gen-lead-email-assets.mjs), because Gmail drops the web font. The hour is
// drawn on the ticket's black, not on glass: a program that turns the ticket light on its own still shows it.
import { C, SENDER, SITE, FONT, buttonPicture, card, esc, frame, label, link, pic, row, rule, table, text } from '../../apps/subscribe/src/email/frame.ts';
import type { LeadRow } from './lead-db';
import { BUTTON_W, TIME_H, TIME_W } from './lead-mail-pics';
import { utm } from './utm';

type Lang = 'en' | 'pl';
const PICS = `${SITE}/images/email/call`;
const LIGHT = '#F5F5F5';
const SOFT = '#A9A9A9';

const T = {
  en: { call: '1:1 call', host: 'with Wojciech Luszczynski', guest: 'Guest', pick: 'Pick a time', button: 'Open my calendar', time: 'Length', min: '30 minutes', where: 'Where', link: 'Link', invite: 'in the invitation', reason: 'A reply to your request on wojciech.io.' },
  pl: { call: 'Rozmowa 1:1', host: 'z&nbsp;Wojciechem Łuszczyńskim', guest: 'Gość', pick: 'Wybierz termin', button: 'Otwórz kalendarz', time: 'Czas', min: '30 minut', where: 'Gdzie', link: 'Link', invite: 'w zaproszeniu', reason: 'Odpowiedź na zgłoszenie z wojciech.io.' },
} as const;

/* The phone sizes are inline, so a program without media queries cannot push the ticket wide. In the dark the page is black
   and the ticket one step lighter, as the cards are; `lighten` drops the black behind the hour into it. */
const CSS = `
@media (min-width:621px){.tm{width:auto!important;height:${TIME_H.wide}px!important}.tt{font-size:112px!important;line-height:112px!important}}
@media (max-width:374px){.tm{width:auto!important;height:${Math.round(TIME_H.phone * 0.86)}px!important}.fx{padding-right:11px!important}.fx p{font-size:14px!important}.fx .fl{font-size:12px!important}}
@media (prefers-color-scheme:dark){.pg{background-color:#000000!important}.tk{background-color:#161616!important}.tm{mix-blend-mode:lighten}}
[data-ogsb] .pg{background-color:#000000!important}[data-ogsb] .tk{background-color:#161616!important}`;

// ---------------------------------------------------------------------------
// Pieces

/** No line ends on a one- or two-letter word, and the last line is never one short word. Takes escaped text. */
const tidy = (html: string): string => html.replace(/(^|[\s\u00A0(])(\p{L}{1,2}) (?=\S)/gu, '$1$2\u00A0').replace(/ (\S{1,14})$/gm, '\u00A0$1');
/** What a person typed: every line break kept. */
const typed = (s: string): string => tidy(esc(s)).replace(/\r?\n/g, '<br>');
/** A long word cannot push the card wide. */
const wrap = (html: string): string => `<div style="word-break:break-word;">${html}</div>`;

/** Words on the ticket: their own colours and no class, so a dark theme has nothing to turn. */
const on = (html: string, o: { size?: number; lh?: number; weight?: number; color?: string; top?: number; track?: string; tag?: string; cls?: string } = {}): string =>
  `<${o.tag ?? 'p'}${o.cls ? ` class="${o.cls}"` : ''} style="margin:${o.top ?? 0}px 0 0;font-family:${FONT};font-size:${o.size ?? 16}px;line-height:${o.lh ?? 23}px;font-weight:${o.weight ?? 400};${o.track ? `letter-spacing:${o.track};` : ''}color:${o.color ?? LIGHT};word-break:break-word;">${html}</${o.tag ?? 'p'}>`;

/** "środa 20 stycznia, 12:00 CET", as formatMeeting writes it, taken apart. */
function parts(meeting: string): { day: string; hour: string; zone: string } {
  const [day, time = ''] = meeting.split(', ');
  const [hour, ...zone] = time.split(' ');
  return { day: day.charAt(0).toUpperCase() + day.slice(1), hour, zone: zone.join(' ') };
}

/** The tear line. The notches are half circles in the colour of the page, so they turn dark with it; Outlook, which draws
    no round corners, shows two square ones. */
function tear(): string {
  const notch = (side: 'left' | 'right') => `<td width="10" align="${side}" style="width:10px;padding:0;">${`<table role="presentation" width="10" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;"><tr><td class="pg" width="10" height="20" bgcolor="${C.page}" style="width:10px;height:20px;padding:0;font-size:0;line-height:0;background-color:${C.page};border-radius:${side === 'left' ? '0 10px 10px 0' : '10px 0 0 10px'};">&nbsp;</td></tr></table>`}</td>`;
  return `<tr><td style="padding:0;">${table(`<tr>${notch('left')}<td valign="middle" style="padding:0 8px;"><div style="border-top:2px dotted #5A5A5A;height:0;font-size:0;line-height:0;">&nbsp;</div></td>${notch('right')}</tr>`)}</td></tr>`;
}

/** The site's mark and its name: at the top of an alert's ticket, in the foot of the visitor's mail. */
function logo(campaign: string, size: number, name: string): string {
  const home = esc(utm(`${SITE}/`, campaign, 'logo'));
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td width="${size}" valign="middle" style="width:${size}px;"><a href="${home}" style="text-decoration:none;">${pic({ src: `${SITE}/images/email/brand-mark.png?v=1`, w: size, h: size, alt: '', radius: '6px' })}</a></td>
<td valign="middle" style="padding-left:10px;"><a href="${home}" ${name}>wojciech.io</a></td>
</tr></table>`;
}
const LOGO_ON = `style="font-family:${FONT};font-size:15px;line-height:20px;font-weight:600;color:${LIGHT};text-decoration:none;"`;
const LOGO_PAGE = `class="i1" style="font-family:${FONT};font-size:14px;line-height:20px;font-weight:600;color:${C.ink};text-decoration:none;"`;

/** Who the visitor will talk to: the photo, "1:1 call" and the name, as on the ticket of the booking window. */
const host = (t: { call: string; host: string }): string => `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
<td width="38" valign="middle" style="width:38px;">${pic({ src: `${SITE}/images/email/avatar-2026.png?v=2`, w: 38, h: 38, alt: '', radius: '19px' })}</td>
<td valign="middle" style="padding-left:11px;">${on(t.call, { size: 15, lh: 18, weight: 500 })}${on(t.host, { size: 14, lh: 18, color: SOFT, top: 1 })}</td>
</tr></table>`;

const fact = ([k, v]: [string, string]): string => on(esc(k), { size: 13, lh: 18, color: SOFT, cls: 'fl' }) + on(esc(v), { weight: 500 });
/** The facts under the tear line: side by side in an alert, two by two for the visitor, where a long name may wrap. */
const line = (facts: [string, string][]): string => `<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>${facts.map((f, i) => `<td class="fx" valign="top" style="padding:0 ${i < facts.length - 1 ? 24 : 0}px 0 0;">${fact(f)}</td>`).join('')}</tr></table>`;
function grid(facts: [string, string][]): string {
  const cell = (f: [string, string], i: number) => `<td width="50%" valign="top" style="width:50%;padding:${i > 1 ? 16 : 0}px ${i % 2 ? 0 : 16}px 0 0;word-break:break-word;">${fact(f)}</td>`;
  const cells = facts.map(cell);
  const rows = cells.flatMap((c, i) => (i % 2 ? [] : [`<tr>${c}${cells[i + 1] ?? ''}</tr>`]));
  return table(rows.join(''), ' style="table-layout:fixed;"');
}

/** The black ticket: `head` and `top` above the tear line, the facts under it. */
const ticket = (head: string, top: string, facts: string): string => `<tr><td style="padding:0;">${table(
  row(head, 22) + row(top, 30, 28) + tear() + row(facts, 12, 24),
  ` class="tk" bgcolor="${C.ink}" style="background-color:${C.ink};border-radius:8px;"`,
)}</td></tr>`;

/** The day, and under it the hour as large as the ticket allows. One heading, read as "Wednesday 20 January 12:00 CET". */
function when(meeting: string): string {
  const { day, hour, zone } = parts(meeting);
  const w = TIME_W[hour];
  const big = w
    ? `<img class="tm" src="${PICS}/time-${hour.replace(':', '')}.png" width="${w}" height="${TIME_H.phone}" alt="${hour}" style="display:inline-block;vertical-align:baseline;border:0;width:${w}px;height:${TIME_H.phone}px;margin:12px 5px 0 0;font-size:72px;line-height:72px;font-weight:600;letter-spacing:-0.05em;color:${LIGHT};">`
    : `<span class="tt" style="font-size:80px;line-height:88px;font-weight:600;letter-spacing:-0.05em;padding-right:5px;">${esc(hour)}</span>`;
  return on(`${esc(day)}<br>${big} <span style="color:${SOFT};white-space:nowrap;">${esc(zone)}</span>`, { tag: 'h1', size: 20, lh: 26, weight: 500 });
}

const title = (s: string, top = 0): string => on(esc(s), { tag: 'h1', size: 34, lh: 38, weight: 600, track: '-0.03em', top });
const action = (name: keyof typeof BUTTON_W, words: string, url: string): string => `<div style="padding-top:22px;">${buttonPicture(`${PICS}/button-${name}.png`, words, url, BUTTON_W[name], 48)}</div>`;
const foot = (words: string, top = 14): string => `<tr><td style="padding:${top}px 4px 0;">${text(esc(words), { size: 13, lh: 18, tone: 'ink3' })}</td></tr>`;

// ---------------------------------------------------------------------------
// The confirmation

export interface ConfirmationInput { lang: Lang; subject: string; guest: string; letter: string[]; meeting: string | null; calLink: string }

export function confirmationHtml(o: ConfirmationInput): string {
  const t = T[o.lang];
  const campaign = 'call_confirmation';
  const top = o.meeting
    ? ticket(host(t), when(o.meeting), grid([[t.guest, o.guest], [t.time, t.min], [t.where, 'Google Meet'], [t.link, t.invite]]))
    : ticket(host(t), title(t.pick) + action(`calendar-${o.lang}`, t.button, o.calLink), grid([[t.time, t.min], [t.where, 'Google Meet']]));
  const letter = card(
    row(wrap(o.letter.map((p, i) => text(tidy(esc(p)), { top: i ? 12 : 0 })).join('')), 26)
    + row(text(SENDER, { size: 15, lh: 20, weight: 600 }) + text('AI-native revenue operator', { size: 14, lh: 20, tone: 'ink2' }), 20),
  );
  return frame({
    lang: o.lang, title: o.subject, preheader: `${o.meeting ?? t.pick}. ${t.min}, Google Meet.`, campaign,
    masthead: '', css: CSS, cards: top + letter, footer: `<tr><td style="padding:20px 4px 0;">${logo(campaign, 22, LOGO_PAGE)}</td></tr>${foot(t.reason, 8)}`,
  });
}

// ---------------------------------------------------------------------------
// The alerts

/** What happened, who it is about, the one button, and the meeting under the tear line. */
function alertTicket(o: { what: string; lead: LeadRow; meeting: string | null; waiting?: boolean; button: string }): string {
  const { lead } = o;
  const m = o.meeting ? parts(o.meeting) : null;
  return ticket(logo('call_alert', 26, LOGO_ON),
    on(esc(o.what), { size: 20, lh: 26, weight: 500 }) + title(lead.name, 4)
    + (lead.company && lead.company !== lead.name ? on(esc(lead.company), { lh: 25, color: SOFT, top: 2 }) : '')
    + o.button,
    m && o.waiting ? grid([['Dzień', m.day], ['Godzina', `${m.hour} ${m.zone}`], ['Status', 'Czeka na potwierdzenie']])
      : line(m ? [['Dzień', m.day], ['Godzina', `${m.hour} ${m.zone}`]] : [['Termin', 'Jeszcze nieumówiony']]));
}

const write = (lead: LeadRow): string => action('write', 'Napisz maila', `mailto:${lead.email}`);
const openDraft = (url: string): string => action('draft', 'Otwórz szkic', url);

/** What the form said, without what the ticket already says. The question comes first, a little larger. */
function formCard(lead: LeadRow, rows: [string, string][], o: { intro?: string; more?: string } = {}): string {
  const facts = rows.filter(([k]) => !['Imię', 'Firma', 'Termin'].includes(k)).map(([k, v], i) => {
    const value = k === 'E-mail' ? `${link(lead.email, `mailto:${lead.email}`, { weight: 400 })}${esc(v.slice(lead.email.length))}`
      : k === 'Strona' ? link(v, `https://${v}`, { weight: 400 }).replace('&nbsp;&#8599;&#xFE0E;', '') : esc(v);
    const cell = (html: string, extra: string, tone?: 'ink2') => `<td class="ln" valign="top" style="${i || o.intro || lead.question ? `border-top:1px solid ${C.line};` : ''}${extra}">${text(html, { size: 15, lh: 22, tone })}</td>`;
    return `<tr>${cell(esc(k), 'width:84px;padding:11px 12px 11px 0;', 'ink2')}${cell(value, 'padding:11px 0;word-break:break-word;')}</tr>`;
  }).join('');
  return card(
    (o.intro ? row(wrap(text(tidy(esc(o.intro)))), 26) : '')
    + (lead.question ? row(wrap(text(typed(lead.question), { size: 18, lh: 27 })), o.intro ? 18 : 26) : '')
    + row(table(facts), o.intro || lead.question ? 22 : 15)
    + (o.more ?? ''),
  );
}

const alertFrame = (subject: string, preheader: string, cards: string): string =>
  frame({ lang: 'pl', title: subject, preheader, campaign: 'call_alert', masthead: '', css: CSS, cards, footer: foot('Z formularza rozmowy na wojciech.io.') });

export function alertHtml(o: { subject: string; lead: LeadRow; rows: [string, string][]; meeting: string | null; waiting?: boolean; sheetUrl?: string; draftUrl?: string }): string {
  const { lead } = o;
  const more = (o.draftUrl ? row(text(tidy('Szkic będzie gotowy w ciągu 15 minut.'), { size: 15, lh: 22, tone: 'ink2' }), 14) : '')
    + (o.sheetUrl ? row(text(link('Otwórz arkusz', o.sheetUrl), { size: 15, lh: 22 }), 10) : '');
  return alertFrame(o.subject, `${lead.name}: ${lead.question || 'bez wiadomości'}`,
    alertTicket({ what: 'Nowe zgłoszenie', lead, meeting: o.meeting, waiting: o.waiting, button: o.draftUrl ? openDraft(o.draftUrl) : write(lead) }) + formCard(lead, o.rows, { more }));
}

export function draftReadyHtml(o: { subject: string; lead: LeadRow; meeting: string | null; draft: { to: string; subject: string; text: string }; draftPage: string; flags: string[] }): string {
  // the letter as he will send it: its links work, everything else is only text
  const letter = o.draft.text.split('\n\n').map((p, i) => text(
    typed(p).replace(/https:\/\/(?:(?!&quot;|&lt;|&gt;)[^\s<])+/g, (u) => {
      const end = u.match(/[.,;:)]+$/)?.[0] ?? '';
      const url = end ? u.slice(0, -end.length) : u;
      return `<a href="${url}" class="i1" style="color:${C.ink};text-decoration:underline;text-underline-offset:3px;">${url}</a>${end}`;
    }), { top: i ? 12 : 0 })).join('');
  const flags = o.flags.length ? card(row(wrap(label('Sprawdź przed wysłaniem') + o.flags.map((f) => text(typed(f), { top: 6 })).join('')), 26)) : '';
  return alertFrame(o.subject, 'Przeczytaj, popraw i wyślij.',
    alertTicket({ what: 'Szkic gotowy', lead: o.lead, meeting: o.meeting, button: openDraft(o.draftPage) })
    + flags
    + card(
      row(wrap(text(esc(`Do: ${o.draft.to}`), { size: 15, lh: 22, tone: 'ink2' }) + text(tidy(esc(o.draft.subject)), { tag: 'h2', size: 18, lh: 25, weight: 600, track: '-0.01em', top: 4 })), 26)
      + rule(18)
      + row(wrap(letter), 20),
    ));
}

export function briefFailedHtml(o: { subject: string; lead: LeadRow; intro: string; rows: [string, string][]; meeting: string | null; draftPage?: string }): string {
  return alertFrame(o.subject, o.intro,
    alertTicket({ what: 'Brief nieudany', lead: o.lead, meeting: o.meeting, button: write(o.lead) })
    + formCard(o.lead, o.rows, { intro: o.intro, more: o.draftPage ? row(text(link('Strona szkicu', o.draftPage), { size: 15, lh: 22 }), 14) : '' }));
}
