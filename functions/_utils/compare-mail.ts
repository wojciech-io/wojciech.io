// The comparison of models as an email. Plain tables and inline styles, because mail programs ignore the rest; the makers'
// marks are PNG pictures under /images/email/, because they show neither SVG nor web fonts.
import { SCALE, SOURCE, takeOf, type Line, type Sheet } from '../../src/lib/versus';
import type { Mail } from './lead-mail';
import { utm } from './utm';

const SITE = 'https://wojciech.io';
const FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const table = (inner: string, style = '') => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;table-layout:fixed;${style}">${inner}</table>`;

/** The name of the row stands over its numbers, so three models fit on a phone without any rules for small screens. */
/* The best in a row is black and the ones behind it are grey. Lime marks one thing in the whole email: the key of the model to take. */
const told = (l: Line) => l.cells.some((c) => c.win);
const row = (l: Line, n: number, size: number, note: boolean) => `
<tr><td colspan="${n}" class="soft line" style="padding:14px 0 0;border-top:1px solid #E2E2E2;color:#626262;font:400 13px/18px ${FONT};"><b class="ink" style="color:#0A0A0A;font-weight:600;">${esc(l.label)}</b>${note ? ` ${esc(l.note)}` : ''}</td></tr>
<tr>${l.cells.map((c) => `<td valign="top" style="padding:6px 8px 14px 0;"><span class="${c.big && (c.win || !told(l)) ? 'ink' : 'dim'}" style="display:inline-block;color:${c.big && (c.win || !told(l)) ? '#0A0A0A' : '#767676'};font:500 ${size}px/${size + 8}px ${FONT};letter-spacing:-.02em;">${esc(c.big || '–')}</span><br><span class="soft" style="color:#626262;font:400 12px/16px ${FONT};">${esc(c.small) || '&nbsp;'}</span></td>`).join('')}</tr>`;

export function compareMail(s: Sheet, to: string): Mail {
  const n = s.sides.length; const take = takeOf(s); const url = utm(`${SITE}${s.path}`, 'compare_result', 'open'); const href = esc(url);
  const heads = `<tr>${s.sides.map((x, i) => `<td valign="top" style="padding:0 8px 20px 0;"><img src="${SITE}/images/email/key-${x.maker}${i === take ? '-on' : ''}.png?v=1" width="52" height="56" alt="" style="display:block;border:0;"><b class="ink" style="display:block;margin-top:12px;color:#0A0A0A;font:600 15px/19px ${FONT};">${esc(x.name)}</b><span class="soft" style="color:#626262;font:400 13px/18px ${FONT};">${esc(x.line)}</span></td>`).join('')}</tr>`;
  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark"><title>${esc(s.title)}</title>
<style>a{color:inherit}@media (max-width:520px){.pad{padding:28px 20px!important}.take{font-size:32px!important;line-height:36px!important}}
@media (prefers-color-scheme:dark){body,.bg{background:#0A0A0A!important}.card{background:#161616!important}.ink{color:#FFFFFF!important}.soft{color:#ADADAD!important}.line{border-color:#333333!important}.dim{color:#8E8E8E!important}}</style></head>
<body style="margin:0;padding:0;background:#F3F3F3;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(s.why)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="bg" style="background:#F3F3F3;"><tr><td align="center" style="padding:28px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:620px;"><tr><td class="card pad" style="padding:40px 40px 36px;border-radius:16px;background:#FFFFFF;">
<a href="${esc(utm(`${SITE}/models/`, 'compare_result', 'logo'))}" style="text-decoration:none;"><img src="${SITE}/images/email/brand-mark.png?v=1" width="36" height="36" alt="wojciech.io" style="display:block;border:0;border-radius:7px;"></a>
<h1 class="ink take" style="margin:28px 0 0;color:#0A0A0A;font:500 40px/44px ${FONT};letter-spacing:-.035em;">${esc(s.take)}</h1>
<p class="soft" style="margin:12px 0 32px;color:#626262;font:400 17px/26px ${FONT};">${esc(s.why)}</p>
${table(heads + s.facts.map((l) => row(l, n, 24, true)).join(''))}
<h2 class="ink" style="margin:30px 0 4px;color:#0A0A0A;font:500 24px/30px ${FONT};letter-spacing:-.02em;">Points for each job</h2>
<p class="soft" style="margin:0 0 16px;color:#626262;font:400 13px/19px ${FONT};">${esc([SCALE, s.none].filter(Boolean).join(' '))}</p>
${table(s.jobs.map((l) => row(l, n, 20, false)).join(''))}
<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:20px 0 0;"><tr><td style="border-radius:10px;background:#D2FF00;"><a href="${href}" style="display:inline-block;padding:15px 24px;color:#0A0A0A;font:600 15px/18px ${FONT};text-decoration:none;">Open the comparison</a></td></tr></table>
</td></tr><tr><td class="soft" style="padding:22px 12px 0;color:#626262;font:400 12.5px/19px ${FONT};">${esc(SOURCE)}<br>Somebody typed this address on wojciech.io to get this comparison. It is one email, not a newsletter. If it was not you, you can ignore it.<br><br>Wojciech Luszczynski, <a href="${SITE}/" style="color:inherit;">wojciech.io</a></td></tr></table>
</td></tr></table></body></html>`;
  const plain = (l: Line) => `${l.label}: ${l.cells.map((c, i) => `${s.sides[i].name} ${c.big ? `${c.big} ${c.small}`.trim() : c.small.toLowerCase()}`).join('; ')}`;
  const text = [s.take, s.why, s.facts.map(plain).join('\n'), `Points for each job. ${[SCALE, s.none].filter(Boolean).join(' ')}`, s.jobs.map(plain).join('\n'), `Open the comparison: ${url}`, SOURCE, 'Somebody typed this address on wojciech.io to get this comparison. It is one email, not a newsletter. If it was not you, you can ignore it.', 'Wojciech Luszczynski\nwojciech.io'].join('\n\n');
  return { to, subject: s.title, html, text };
}
