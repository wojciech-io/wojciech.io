/* The frame every AI Espresso mail shares: the confirmation, the welcome note and the issue itself.

   White cards on a grey page, the name of the letter above them and the sender below, both on the page. The look of the
   site comes from two places: the typeface, where a mail program loads it (Apple Mail does, Gmail and Outlook do not),
   and the pictures, which carry the typeface and the covers' language into every program (scripts/gen-espresso-email-
   assets.mjs draws them). Headings in weight 500 with tight tracking, hairlines between stories, one lime mark per card.
   Layout is tables and inline styles because Outlook and Gmail read little else; the <style> block only adds what a
   program may ignore without harm: the web font, the phone widths and the dark colours. */
import type { Lang } from './topics.ts';

export const SITE = 'https://wojciech.io';
export const ASSETS = `${SITE}/images/email/espresso`;
/** Gmail drops the web font. Its own interface loads Google Sans and Roboto, so naming them first keeps Gmail off Arial. */
export const FONT = "'wojciech-io','Google Sans',Roboto,-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";
export const SENDER = 'Wojciech Luszczynski';

/** Light colours go inline; the dark ones live in the <style> block under prefers-color-scheme. */
export const C = { page: '#F3F3F3', sheet: '#FFFFFF', ink: '#0A0A0A', ink2: '#5D5D5D', ink3: '#717171', line: '#E6E6E6', inset: '#F3F3F3', lime: '#D2FF00' } as const;
const D = { page: '#0A0A0A', sheet: '#161616', ink: '#F5F5F5', ink2: '#A9A9A9', ink3: '#979797', line: '#2C2C2C', inset: '#222222' } as const;

export const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Only https and mailto links, and the two placeholders the sender fills in per reader. */
export const safeUrl = (url: string): string => (/^(https:\/\/|mailto:|\{\{[A-Z_]+\}\}$)/.test(url) ? esc(url) : '#');

/** One word of a heading may be marked, as on the site: "Confirm your *subscription*". */
export const marked = (s: string): string => esc(s).replace(/\*([^*]+)\*/, `<span class="mk" style="background-color:${C.lime};color:${C.ink};border-radius:4px;padding:0 5px;">$1</span>`);
export const unmarked = (s: string): string => s.replace(/\*([^*]+)\*/, '$1');
/** A heading never ends on one short word alone on its line: the last two words stay together. */
export const keep = (s: string): string => s.replace(/ (\S{1,12})$/, '\u00A0$1');

/** Links to the site carry the campaign, so a visit can be traced to the mail and to the place in it. */
export const isOurs = (url: string): boolean => /^https:\/\/([a-z0-9-]+\.)?wojciech\.io(\/|$|\?|#)/.test(url);
/** The booking page is not the site, but it keeps the campaign with the booking, so it is tracked too. */
export const BOOKING = 'https://cal.com/wojciech-luszczynski/30-minutes';
const isTracked = (url: string): boolean => isOurs(url) || url.startsWith(BOOKING);
export function tracked(url: string, campaign: string, content: string): string {
  if (!isTracked(url)) return url;
  const [base, hash = ''] = url.split('#');
  const q = `utm_source=ai_espresso&utm_medium=email&utm_campaign=${campaign}&utm_content=${content}`;
  return `${base}${base.includes('?') ? '&' : '?'}${q}${hash ? `#${hash}` : ''}`;
}

type Tone = 'ink' | 'ink2' | 'ink3';
const CLS: Record<Tone, string> = { ink: 'i1', ink2: 'i2', ink3: 'i3' };

/** Running text: size and line height in pixels, because Outlook reads nothing else reliably. */
export function text(html: string, o: { size?: number; lh?: number; weight?: 400 | 500 | 600; tone?: Tone; track?: string; top?: number; tag?: 'p' | 'h1' | 'h2' | 'h3'; cls?: string; align?: 'center' } = {}): string {
  const { size = 16, lh = 25, weight = 400, tone = 'ink', track, top = 0, tag = 'p', cls = '', align } = o;
  return `<${tag} class="${CLS[tone]}${cls ? ` ${cls}` : ''}" style="margin:${top}px 0 0;font-family:${FONT};font-size:${size}px;line-height:${lh}px;font-weight:${weight};${track ? `letter-spacing:${track};` : ''}${align ? `text-align:${align};` : ''}color:${C[tone]};">${html}</${tag}>`;
}

/** A text link. A link that leaves for another site carries the site's own mark for that: a small arrow up and right. */
export function link(label: string, url: string, o: { tone?: Tone; weight?: 400 | 600 } = {}): string {
  const { tone = 'ink', weight = 600 } = o;
  const out = /^https:\/\//.test(url) && !isOurs(url);
  return `<a href="${safeUrl(url)}" class="${CLS[tone]}" style="color:${C[tone]};text-decoration:underline;text-underline-offset:3px;font-weight:${weight};">${esc(label)}${out ? '&nbsp;&#8599;&#xFE0E;' : ''}</a>`;
}

/** A picture with its size and alt text. `fluid` lets it shrink with a phone; `cls` gives the phone CSS a handle. */
export function pic(o: { src: string; w: number; h: number; alt: string; fluid?: boolean; radius?: string; cls?: string }): string {
  const { src, w, h, alt, fluid = false, radius, cls } = o;
  const size = fluid ? `width:100%;max-width:${w}px;height:auto;` : `width:${w}px;height:${h}px;`;
  const url = src.startsWith('https://') ? esc(src) : `${ASSETS}/${src}`;
  return `<img src="${url}" width="${w}" height="${h}" alt="${esc(alt)}"${cls ? ` class="${cls}"` : ''} style="display:block;border:0;outline:none;text-decoration:none;${size}${radius ? `border-radius:${radius};` : ''}">`;
}

/** The head of a card with its title in the picture, so Gmail shows it in the site's typeface too. The title stays the
    heading for a screen reader, and it is what shows when a program blocks pictures. */
export function headPicture(src: string, title: string): string {
  return `<h1 style="margin:0;background-color:${C.ink};border-radius:8px 8px 0 0;color:#FFFFFF;font-family:${FONT};font-size:30px;line-height:40px;font-weight:500;">${pic({ src, w: 600, h: 300, alt: title, fluid: true, radius: '8px 8px 0 0' })}</h1>`;
}

/** The lime button as a picture of itself, for the same reason. Blocked pictures leave its words on the lime cell. */
export function buttonPicture(src: string, label: string, url: string, w: number, h: number): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;"><tr><td class="bl" bgcolor="${C.lime}" style="border-radius:6px;background-color:${C.lime};"><a href="${safeUrl(url)}" class="bl" style="display:block;border-radius:6px;color:${C.ink};font-family:${FONT};font-size:16px;line-height:${h}px;font-weight:600;text-align:center;text-decoration:none;">${pic({ src, w, h, alt: label, radius: '6px' })}</a></td></tr></table>`;
}

/** Two square pictures side by side with no gap, read as one frame: the head of a card, to its edges. */
export function pair(left: { src: string; alt: string }, right: { src: string; alt: string }): string {
  const half = (p: { src: string; alt: string }, radius: string) => `<td width="50%" valign="top" style="width:50%;">${pic({ ...p, w: 300, h: 300, fluid: true, radius })}</td>`;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>${half(left, '8px 0 0 0')}${half(right, '0 8px 0 0')}</tr></table>`;
}

/** A button that survives Outlook: the colour sits on the cell, the padding on the link. No arrow, as on the site.
    lime is the one action of a mail, ink the action of a card, line a quieter second action, white the action on black. */
export function button(label: string, url: string, tone: 'lime' | 'ink' | 'line' | 'white' = 'ink'): string {
  const look = {
    lime: { cls: 'bl', bg: C.lime, fg: C.ink, border: C.lime },
    white: { cls: 'bw', bg: '#FFFFFF', fg: C.ink, border: '#FFFFFF' },
    ink: { cls: 'bk', bg: C.ink, fg: '#FFFFFF', border: C.ink },
    line: { cls: 'bo', bg: 'transparent', fg: C.ink, border: C.ink },
  }[tone];
  const bg = look.bg === 'transparent' ? '' : ` bgcolor="${look.bg}"`;
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;"><tr><td class="${look.cls}"${bg} style="border-radius:6px;background-color:${look.bg};border:1px solid ${look.border};mso-padding-alt:13px 22px;"><a href="${safeUrl(url)}" class="${look.cls}" style="display:inline-block;padding:13px 22px;border-radius:6px;color:${look.fg};font-family:${FONT};font-size:16px;line-height:20px;font-weight:600;text-decoration:none;">${esc(label)}</a></td></tr></table>`;
}

export const table = (inner: string, attrs = ''): string => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"${attrs}>${inner}</table>`;

/** A row of a card. `top` is the space above it; the side padding shrinks on a phone. */
export const row = (html: string, top = 0, bottom = 0): string => `<tr><td class="px" style="padding:${top}px 32px ${bottom}px;">${html}</td></tr>`;
/** A full-bleed row for the head picture: the picture runs to the card's edges and takes its top corners. */
export const bleed = (html: string): string => `<tr><td style="padding:0;font-size:0;line-height:0;">${html}</td></tr>`;
export const rule = (top = 0): string => row(`<div class="ln" style="border-top:1px solid ${C.line};font-size:0;line-height:0;height:0;">&nbsp;</div>`, top);

/** A white card, the black one of the podcast, or the lime one that closes a mail. Cards stand 12 pixels apart. */
export function card(rows: string, tone: 'sheet' | 'ink' | 'lime' = 'sheet'): string {
  const [bg, cls] = ({ sheet: [C.sheet, 'sh'], ink: [C.ink, 'ik'], lime: [C.lime, 'on'] } as const)[tone];
  return `<tr><td style="padding:12px 0 0;">${table(`${rows}<tr><td style="height:32px;line-height:32px;font-size:0;">&nbsp;</td></tr>`, ` class="${cls}" bgcolor="${bg}" style="background-color:${bg};border-radius:8px;"`)}</td></tr>`;
}

/** A small label above a heading: the topic of a story, the name of a section. Sentence case, as on the site. */
export const label = (s: string, top = 0): string => text(esc(s), { size: 13, lh: 18, weight: 600, tone: 'ink2', top });

/** Words beside a picture, the picture on the right or, with `left`, on the left (80 pixels wide on a phone). */
export function beside(words: string, picture: string, o: { size?: number; left?: boolean } = {}): string {
  const { size = 112, left = false } = o;
  const cell = `<td class="${left ? 'tcl' : 'tc'}" width="${size}" valign="top" align="${left ? 'left' : 'right'}" style="width:${size}px;${left ? 'padding-right:24px;' : 'padding-left:24px;'}">${picture}</td>`;
  const body = `<td valign="top">${words}</td>`;
  return table(`<tr>${left ? cell + body : body + cell}</tr>`);
}
export const tile = (file: string, alt = '', size = 112): string => pic({ src: file, w: size, h: size, alt, radius: '8px', cls: 'tl' });

/** A hairline with a short lime segment on its left end: how the site marks a quote or a take, never a bar down a box. */
export const segment = (): string => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td width="40" bgcolor="${C.lime}" style="width:40px;height:3px;background-color:${C.lime};font-size:0;line-height:0;">&nbsp;</td><td class="ln" style="height:3px;border-top:1px solid ${C.line};font-size:0;line-height:0;">&nbsp;</td></tr></table>`;

/** The head of every mail, on the page above the cards: the lime key, the name, and the date of an issue. */
export function masthead(o: { campaign: string; right?: string }): string {
  const home = esc(tracked(`${SITE}/newsletter/`, o.campaign, 'masthead'));
  return `<tr><td class="mh" style="padding:4px 8px 4px;">${table(`<tr>
<td width="34" valign="middle" style="width:34px;"><a href="${home}" style="text-decoration:none;">${pic({ src: 'key-espresso.png', w: 34, h: 37, alt: 'AI Espresso' })}</a></td>
<td valign="middle" style="padding-left:11px;"><a href="${home}" class="i1" style="font-family:${FONT};font-size:17px;line-height:22px;font-weight:600;letter-spacing:-0.01em;color:${C.ink};text-decoration:none;">AI Espresso</a></td>
<td valign="middle" align="right" class="i2" style="font-family:${FONT};font-size:13px;line-height:18px;font-weight:400;color:${C.ink2};white-space:nowrap;">${o.right ? esc(o.right) : '&nbsp;'}</td>
</tr>`)}</td></tr>`;
}

const FOOT = {
  en: { role: 'AI-native revenue operator', site: 'Website', unsubscribe: 'Unsubscribe', preferences: 'Preferences', contact: 'Contact' },
  pl: { role: 'AI-native revenue operator', site: 'Strona', unsubscribe: 'Wypisz się', preferences: 'Ustawienia', contact: 'Kontakt' },
} as const;
const SOCIAL = [['LinkedIn', 'https://www.linkedin.com/in/wojciech-luszczynski/'], ['GitHub', 'https://github.com/wojciechluszczynski'], ['Substack', 'https://substack.com/@wojciechluszczynski']] as const;

export interface FooterInput {
  lang: Lang; campaign: string; reason: string; unsubscribeUrl?: string; preferencesUrl?: string; year: number;
  /** The photo, left out where the meeting card above already shows it. */
  photo?: boolean;
}

/** The headshot of the booking mails and the signature, round. */
// ?v=2: the copy without it is cached on the edge with a header that stops mail programs on the web from showing it.
export const photo = (size: number, center = false): string => `<img src="${SITE}/images/email/avatar-2026.png?v=2" width="${size}" height="${size}" alt="${SENDER}" style="display:block;${center ? 'margin:0 auto;' : ''}border:0;width:${size}px;height:${size}px;border-radius:${size / 2}px;">`;

/** The foot, centred on the page under the cards: who writes, why the reader gets this, and the way out. */
export function footer(o: FooterInput): string {
  const f = FOOT[o.lang];
  const small = (html: string, top: number) => text(html, { size: 13, lh: 20, tone: 'ink2', top, align: 'center' });
  const a = (label_: string, url: string) => link(label_, url, { tone: 'ink2', weight: 400 }).replace('&nbsp;&#8599;&#xFE0E;', '');
  const dot = ' &nbsp;&middot;&nbsp; ';
  const out = [
    o.unsubscribeUrl ? a(f.unsubscribe, o.unsubscribeUrl) : '',
    o.preferencesUrl ? a(f.preferences, o.preferencesUrl) : '',
    a(f.contact, tracked(`${SITE}/contact/`, o.campaign, 'footer_contact')),
  ].filter(Boolean).join(dot);
  const places = [a(f.site, tracked(`${SITE}/`, o.campaign, 'footer_site')), ...SOCIAL.map(([l, url]) => a(l, url))].join(dot);
  // the foot opens with the photo, or, under the meeting card that already shows it, with the lime key of the letter
  const head = o.photo === false
    ? `<a href="${esc(tracked(`${SITE}/newsletter/`, o.campaign, 'footer_key'))}" style="display:inline-block;text-decoration:none;">${pic({ src: 'key-espresso.png', w: 30, h: 32, alt: 'AI Espresso' })}</a>`
    : photo(48, true);
  return `<tr><td class="px" align="center" style="padding:36px 32px 0;">
${head}
${text(SENDER, { size: 15, lh: 20, weight: 600, top: 12, align: 'center' })}${small(esc(f.role), 2)}${small(places, 16)}${small(esc(o.reason), 20)}${small(out, 4)}${small(`&copy; ${o.year} ${SENDER}`, 16)}</td></tr>`;
}

/** The line a mail program shows after the subject. The filler keeps the body's first words out of that line. */
const preheaderHtml = (s: string): string => `<div style="display:none;max-height:0;max-width:0;overflow:hidden;opacity:0;mso-hide:all;font-size:1px;line-height:1px;color:${C.page};">${esc(s)}${'&#847;&zwnj;&nbsp;'.repeat(60)}</div>`;

const fontFaces = [400, 500, 600].map((w) => `@font-face{font-family:'wojciech-io';font-style:normal;font-weight:${w};font-display:swap;src:url(${ASSETS}/fonts/wojciech-io-${w}.woff2) format('woff2')}`).join('');
const CSS = `@media screen{${fontFaces}}
:root{color-scheme:light dark;supported-color-schemes:light dark}
body{margin:0;padding:0;width:100%;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;-webkit-font-smoothing:antialiased}
table{border-collapse:collapse;mso-table-lspace:0;mso-table-rspace:0}
img{-ms-interpolation-mode:bicubic}
a{text-decoration-thickness:1px}
@media (max-width:620px){.out{padding:12px 10px 0!important}.px{padding-left:20px!important;padding-right:20px!important}.h1{font-size:30px!important;line-height:34px!important}.h2{font-size:22px!important;line-height:27px!important}.ld{font-size:17px!important;line-height:26px!important}.tc{width:80px!important;padding-left:16px!important}.tcl{width:80px!important;padding-right:16px!important}.tl,.tll{width:80px!important;height:80px!important;border-radius:6px!important}.sw{display:block!important;width:100%!important}.st{display:block!important;width:100%!important;padding:14px 0 0!important}}
@media (prefers-color-scheme:dark){.pg{background-color:${D.page}!important}.sh{background-color:${D.sheet}!important}.ik{background-color:#202020!important}.i1{color:${D.ink}!important}.i2{color:${D.ink2}!important}.i3{color:${D.ink3}!important}.ln{border-color:${D.line}!important}.ins{background-color:${D.inset}!important}.mk,.bl{background-color:${C.lime}!important;color:${C.ink}!important}.bk{background-color:${D.ink}!important;border-color:${D.ink}!important;color:${C.ink}!important}.bo{border-color:${D.ink}!important;color:${D.ink}!important}.on .i1,.on .i2{color:${C.ink}!important}.on .bk{background-color:${C.ink}!important;border-color:${C.ink}!important;color:#FFFFFF!important}}
[data-ogsc] .i1{color:${D.ink}!important}[data-ogsc] .i2{color:${D.ink2}!important}[data-ogsc] .i3{color:${D.ink3}!important}[data-ogsb] .pg{background-color:${D.page}!important}[data-ogsb] .ik{background-color:#202020!important}[data-ogsb] .sh{background-color:${D.sheet}!important}[data-ogsb] .ins{background-color:${D.inset}!important}[data-ogsc] .mk,[data-ogsc] .bl,[data-ogsc] .on .i1,[data-ogsc] .on .i2{color:${C.ink}!important}`;

/** What a template returns: everything one send needs. */
export interface Mail { subject: string; preheader: string; html: string; text: string }

export interface FrameInput { lang: Lang; title: string; preheader: string; campaign: string; date?: string; cards: string; footer: string;
  /** Another head than AI Espresso's, for a mail of the site itself (functions/_utils/lead-mail-html.ts). */
  masthead?: string;
  /** Rules after the shared ones, for the same mails. */
  css?: string }

/** The whole document: the page, the head, the cards made with card(), the foot. */
export function frame(o: FrameInput): string {
  return `<!doctype html>
<html lang="${o.lang}" dir="ltr" xmlns="http://www.w3.org/1999/xhtml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="format-detection" content="telephone=no, date=no, address=no, email=no">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${esc(o.title)}</title>
<!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><style>body,table,td,p,h1,h2,h3,a{font-family:'Segoe UI',Arial,sans-serif!important}</style><![endif]-->
<style>${CSS}${o.css ?? ''}</style>
</head>
<body class="pg" style="margin:0;padding:0;background-color:${C.page};">
${preheaderHtml(o.preheader)}
${table(`<tr><td class="out" align="center" style="padding:28px 12px 0;">
<!--[if mso]><table role="presentation" width="600" align="center" cellpadding="0" cellspacing="0" border="0"><tr><td><![endif]-->
${table((o.masthead ?? masthead({ campaign: o.campaign, right: o.date })) + o.cards + o.footer + '<tr><td style="height:40px;line-height:40px;font-size:0;">&nbsp;</td></tr>', ' style="max-width:600px;margin:0 auto;"')}
<!--[if mso]></td></tr></table><![endif]-->
</td></tr>`, ` class="pg" bgcolor="${C.page}" style="background-color:${C.page};"`)}
</body>
</html>
`;
}

/** The plain part of a mail: the same words without the pictures, for readers and filters that want text. */
export function plain(lines: (string | false | undefined)[]): string {
  return `${lines.filter((l): l is string => typeof l === 'string').join('\n').replace(/\n{3,}/g, '\n\n').trim()}\n`;
}

export function plainFooter(o: FooterInput): string {
  const f = FOOT[o.lang];
  return plain([
    '--', SENDER, f.role, `${SITE}/`, '', o.reason,
    o.unsubscribeUrl && `${f.unsubscribe}: ${o.unsubscribeUrl}`,
    o.preferencesUrl && `${f.preferences}: ${o.preferencesUrl}`,
    `${f.contact}: ${SITE}/contact/`,
  ]);
}
