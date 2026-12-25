// The looks of the lead pipeline's emails: the confirmation to the visitor and the three alerts to Wojciech. The words
// come from lead-mail.ts, which also sends them as the plain part. The frame, the cards and the dark theme are those of
// the AI Espresso mails (apps/subscribe/src/email/frame.ts); only the head and the foot are the site's own.
//
// Titles and the visitor's button are pictures in the site's typeface, because Gmail drops the web font. They are drawn
// by scripts/gen-lead-email-assets.mjs; change the words there and here together.
import { C, SENDER, SITE, FONT, bleed, button, buttonPicture, card, esc, frame, headPicture, label, link, photo, pic, row, rule, safeUrl, segment, table, text } from '../../apps/subscribe/src/email/frame.ts';
import { firstName } from './lead-core';
import type { LeadRow } from './lead-db';
import { utm } from './utm';

type Lang = 'en' | 'pl';
const PICS = `${SITE}/images/email/call`;

const T = {
  en: {
    booked: 'Your call is booked', pick: 'Pick a time', button: 'Open my calendar', buttonW: 189,
    when: 'When', where: 'Where', how: 'Google Meet. The link is in the calendar invite.', length: 'Length', minutes: '30 minutes',
    none: 'You have not picked a time yet. Choose one that suits you.',
    reason: 'You get this because you asked for a call on wojciech.io.', role: 'AI-native revenue operator', site: 'Website',
  },
  pl: {
    booked: 'Rozmowa umówiona', pick: 'Wybierz termin', button: 'Otwórz kalendarz', buttonW: 184,
    when: 'Kiedy', where: 'Gdzie', how: 'Google Meet. Link jest w zaproszeniu w kalendarzu.', length: 'Czas', minutes: '30 minut',
    none: 'Nie masz jeszcze terminu. Wybierz ten, który Ci pasuje.',
    reason: 'To odpowiedź na prośbę o rozmowę wysłaną na wojciech.io.', role: 'AI-native revenue operator', site: 'Strona',
  },
} as const;

/** The head on the page: the site's mark and its name. */
function siteHead(campaign: string): string {
  const home = esc(utm(`${SITE}/`, campaign, 'logo'));
  return `<tr><td class="mh" style="padding:4px 8px 4px;">${table(`<tr>
<td width="34" valign="middle" style="width:34px;"><a href="${home}" style="text-decoration:none;">${pic({ src: `${SITE}/images/email/brand-mark.png?v=1`, w: 34, h: 34, alt: '', radius: '7px' })}</a></td>
<td valign="middle" style="padding-left:11px;"><a href="${home}" class="i1" style="font-family:${FONT};font-size:17px;line-height:22px;font-weight:600;letter-spacing:-0.01em;color:${C.ink};text-decoration:none;">wojciech.io</a></td>
</tr>`)}</td></tr>`;
}

const small = (html: string, top: number) => text(html, { size: 13, lh: 20, tone: 'ink2', top, align: 'center' });

function visitorFoot(lang: Lang, campaign: string): string {
  const t = T[lang];
  const a = (l: string, url: string) => `<a href="${safeUrl(url)}" class="i2" style="color:${C.ink2};text-decoration:underline;text-underline-offset:3px;">${esc(l)}</a>`;
  return `<tr><td class="px" align="center" style="padding:36px 32px 0;">${photo(48, true)}
${text(SENDER, { size: 15, lh: 20, weight: 600, top: 12, align: 'center' })}${small(t.role, 2)}${small([a(t.site, utm(`${SITE}/`, campaign, 'footer')), a('LinkedIn', 'https://www.linkedin.com/in/wojciech-luszczynski/')].join(' &nbsp;&middot;&nbsp; '), 14)}${small(esc(t.reason), 14)}</td></tr>`;
}

const alertFoot = `<tr><td class="px" align="center" style="padding:24px 32px 0;">${small('Sent by the Book a call form on wojciech.io', 0)}</td></tr>`;

/** Facts as a ruled table: the label in grey, the value in ink. Values are HTML, so the caller escapes. */
const facts = (rows: readonly (readonly [string, string])[], w = 112): string => table(rows.map(([k, v], i) => {
  const line = i ? `border-top:1px solid ${C.line};` : '';
  return `<tr>
<td class="ln" width="${w}" valign="top" style="width:${w}px;padding:12px 12px 12px 0;${line}">${text(esc(k), { size: 14, lh: 22, tone: 'ink2' })}</td>
<td class="ln" valign="top" style="padding:12px 0;word-break:break-word;${line}">${text(v, { size: 16, lh: 22, weight: 500 })}</td>
</tr>`;
}).join(''));

/** What a person typed: every line break kept, and a long word cannot push the card wide. */
const typed = (s: string, o: Parameters<typeof text>[1] = {}): string => `<div style="word-break:break-word;">${text(esc(s).replace(/\r?\n/g, '<br>'), o)}</div>`;

export interface ConfirmationInput { lang: Lang; subject: string; hello: string; thanks: string; brief: string; meeting: string | null; calLink: string }

export function confirmationHtml(o: ConfirmationInput): string {
  const t = T[o.lang];
  const campaign = 'call_confirmation';
  // the day of the month, as formatMeeting wrote it in the visitor's own time zone
  const day = o.meeting?.match(/\d{1,2}/)?.[0];
  const head = o.meeting && day
    ? table(`<tr><td width="50%" valign="top" bgcolor="${C.ink}" style="width:50%;background-color:${C.ink};border-radius:8px 0 0 0;"><h1 style="margin:0;color:#FFFFFF;font-family:${FONT};font-size:30px;line-height:36px;font-weight:500;">${pic({ src: `${PICS}/booked-${o.lang}.jpg`, w: 300, h: 300, alt: t.booked, fluid: true, radius: '8px 0 0 0' })}</h1></td><td width="50%" valign="top" bgcolor="${C.lime}" style="width:50%;background-color:${C.lime};border-radius:0 8px 0 0;color:${C.ink};font-family:${FONT};font-size:30px;line-height:36px;">${pic({ src: `${PICS}/day-${Number(day)}.jpg`, w: 300, h: 300, alt: day, fluid: true, radius: '0 8px 0 0' })}</td></tr>`)
    : headPicture(`${PICS}/pick-${o.lang}.jpg`, t.pick);
  const action = o.meeting
    ? row(facts([[t.when, esc(o.meeting).replace(/ (\S+)$/, '&nbsp;$1')], [t.where, esc(t.how)], [t.length, t.minutes]], 64), 20)
    : row(text(esc(t.none)), 16) + row(buttonPicture(`${PICS}/button-${o.lang}.png`, t.button, o.calLink, t.buttonW, 48), 22);
  return frame({
    lang: o.lang,
    title: o.subject,
    preheader: o.meeting ? `${t.when}: ${o.meeting}` : t.none,
    campaign,
    masthead: siteHead(campaign),
    cards: card(
      bleed(head)
      + row(text(esc(o.hello), { size: 18, lh: 27, cls: 'ld' }) + text(esc(o.thanks), { size: 18, lh: 27, tone: 'ink2', cls: 'ld', top: 4 }), 28)
      + action
      + row(segment(), o.meeting ? 16 : 32)
      + row(typed(o.brief), 18),
    ),
    footer: visitorFoot(o.lang, campaign),
  });
}

/** The head every alert shares: what happened as a picture, then whose request it is in large type. */
const alertTop = (kind: 'request' | 'draft' | 'failed', title: string, company: string, under: string): string =>
  bleed(headPicture(`${PICS}/alert-${kind}.jpg`, title, 160))
  + row(`<div style="word-break:break-word;">${text(esc(company), { tag: 'h2', size: 28, lh: 34, weight: 500, track: '-0.025em', cls: 'h2' })}</div>${under}`, 26);

/** The rows of the form with the address as a link, without the one that is already the title of the card: the company,
    or the name when only a private address is known (then `company` holds the name). */
const formRows = (lead: LeadRow, rows: [string, string][]) => rows.filter(([k]) => k !== (lead.company === lead.name ? 'Name' : 'Company'))
  .map(([k, v]) => [k, k === 'Email' ? `${link(lead.email, `mailto:${lead.email}`)}${esc(v.slice(lead.email.length))}` : esc(v)] as const);

/** The person's own question, when they asked one, and the line under it. */
const question = (lead: LeadRow, top: number): string => (lead.question
  ? row(segment(), top) + row(label('Question, verbatim') + typed(lead.question, { size: 18, lh: 27, top: 6 }), 18)
  : '') + rule(24);

const alertFrame = (subject: string, preheader: string, cards: string): string =>
  frame({ lang: 'en', title: subject, preheader, campaign: 'call_alert', masthead: siteHead('call_alert'), cards, footer: alertFoot });

export function alertHtml(o: { subject: string; lead: LeadRow; rows: [string, string][]; problem: string; sheetUrl?: string; draftUrl?: string }): string {
  const { lead } = o;
  return alertFrame(o.subject, `${lead.name}: ${lead.question || o.problem}`, card(
    alertTop('request', 'New call request', lead.company, '')
    + question(lead, 20)
    + row(facts(formRows(lead, o.rows)), 6)
    + (o.draftUrl ? row(button('Open the draft page', o.draftUrl, 'lime') + text('The brief lands here within 15 minutes.', { size: 14, lh: 20, tone: 'ink2', top: 10 }), 18) : '')
    + (o.sheetUrl ? row(text(link('Open the sheet', o.sheetUrl)), 16) : ''),
  ));
}

export function draftReadyHtml(o: { subject: string; company: string; intro: string; draft: { to: string; subject: string; text: string }; draftPage: string; flags: string[] }): string {
  const flags = o.flags.length
    ? row(segment(), 28) + row(label('Check before sending') + o.flags.map((f) => typed(f, { top: 8 })).join(''), 18)
    : '';
  // the letter as he will send it: its links work, everything else is only text
  const letter = o.draft.text.split('\n\n').map((p, i) => `<div style="word-break:break-word;">${text(
    esc(p).replace(/\n/g, '<br>').replace(/https:\/\/(?:(?!&quot;|&lt;|&gt;)[^\s<])+/g, (u) => {
      const end = u.match(/[.,;:)]+$/)?.[0] ?? '';
      const url = end ? u.slice(0, -end.length) : u;
      return `<a href="${url}" class="i1" style="color:${C.ink};text-decoration:underline;text-underline-offset:3px;">${url}</a>${end}`;
    }), { top: i ? 16 : 0 })}</div>`).join('');
  return alertFrame(o.subject, o.intro, card(
    alertTop('draft', 'Draft ready', o.company, typed(o.intro, { tone: 'ink2', top: 10 }))
    + row(button('Open the draft page', o.draftPage, 'lime'), 22)
    + flags,
  ) + card(
    row(label('The draft'), 28)
    + row(facts([['To', esc(o.draft.to)], ['Subject', esc(o.draft.subject)]], 64), 6)
    + rule(0)
    + row(letter, 22),
  ));
}

export function briefFailedHtml(o: { subject: string; lead: LeadRow; intro: string; rows: [string, string][]; draftPage?: string }): string {
  const { lead } = o;
  return alertFrame(o.subject, o.intro, card(
    alertTop('failed', 'Brief failed', lead.company, typed(o.intro, { tone: 'ink2', top: 10 }))
    + row(button(`Write to ${firstName(lead.name)}`, `mailto:${lead.email}`, 'lime'), 22)
    + (o.draftPage ? row(text(link('Open the draft page', o.draftPage)), 16) : '')
    + question(lead, 28)
    + row(facts(formRows(lead, o.rows)), 6),
  ));
}
