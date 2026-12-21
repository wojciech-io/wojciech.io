// The one mail a pack request sends: the link to the folder, in the language of the page it was asked for on. Built
// here from the list of packs, so the visitor picks the pack and the address and nothing else. Plain tables and inline
// styles, because mail programs ignore the rest. The address appears only in the To line, never in the link.
import { LINK_DAYS, type Pack } from '../../src/lib/packs';
import { LANG_META, packT, type Lang } from '../../src/lib/packs-i18n';
import type { Mail } from './lead-mail';
import { utm } from './utm';

const SITE = 'https://wojciech.io';
const FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const downloadUrl = (code: string) => `${SITE}/download/${code}`;

export function packMail(pack: Pack, lang: Lang, to: string, code: string, expiresAt: string): Mail {
  const t = packT(lang);
  const title = t(pack.title); const link = downloadUrl(code); const until = t.date(expiresAt.slice(0, 10));
  const subject = t('Your folder: {title}', { title });
  const lines = {
    intro: t('Here is the folder you asked for on wojciech.io.'),
    button: t('Download the folder'),
    until: t.n(LINK_DAYS, 'The link works for {n} day, until {date}.', 'The link works for {n} days, until {date}.', { date: until }),
    start: t('Open the folder in Claude Code and start with README.md. The example runs on invented companies, so you see the whole path before you add your own.'),
    english: lang === 'en' ? '' : t('The folder and its files are in English.'),
    who: t('Somebody typed this address on wojciech.io to get this folder. If it was not you, ignore this email. Nothing else will come, except one question in two weeks if you said yes to it.'),
  };
  const body = `<p class="soft" style="margin:14px 0 28px;color:#626262;font:400 17px/26px ${FONT};">${esc(lines.intro)}</p>
<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr><td style="border-radius:8px;background:#D2FF00;"><a href="${esc(link)}" style="display:inline-block;padding:16px 26px;color:#0A0A0A;font:600 16px/18px ${FONT};text-decoration:none;">${esc(lines.button)}</a></td></tr></table>
<p class="soft" style="margin:16px 0 0;color:#626262;font:400 14px/21px ${FONT};">${esc(lines.until)}</p>
<p class="ink" style="margin:28px 0 0;color:#0A0A0A;font:400 16px/25px ${FONT};">${esc(lines.start)}${lines.english ? ` ${esc(lines.english)}` : ''}</p>`;
  const html = shell(lang, 'pack_delivery', subject, title, lines.until, body, lines.who);
  const text = [title, lines.intro, `${lines.button}: ${link}`, lines.until, [lines.start, lines.english].filter(Boolean).join(' '), lines.who, 'Wojciech Luszczynski\nwojciech.io'].join('\n\n');
  return { to, subject, html, text };
}

/** The frame both pack mails share: the mark, a big title, the body, and small print under the card. */
function shell(lang: Lang, campaign: string, subject: string, title: string, preheader: string, body: string, small: string): string {
  const dir = LANG_META[lang].dir;
  return `<!DOCTYPE html>
<html lang="${LANG_META[lang].html}" dir="${dir}"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark"><title>${esc(subject)}</title>
<style>a{color:inherit}@media (max-width:520px){.pad{padding:28px 20px!important}.big{font-size:30px!important;line-height:34px!important}}
@media (prefers-color-scheme:dark){body,.bg{background:#0A0A0A!important}.card{background:#161616!important}.ink{color:#FFFFFF!important}.soft{color:#ADADAD!important}}</style></head>
<body style="margin:0;padding:0;background:#F3F3F3;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="bg" style="background:#F3F3F3;"><tr><td align="center" style="padding:28px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;"><tr><td class="card pad" dir="${dir}" style="padding:40px 40px 36px;border-radius:16px;background:#FFFFFF;">
<a href="${esc(utm(`${SITE}/`, campaign, 'logo'))}" style="text-decoration:none;"><img src="${SITE}/images/email/brand-mark.png?v=1" width="36" height="36" alt="wojciech.io" style="display:block;border:0;border-radius:7px;"></a>
<h1 class="ink big" style="margin:28px 0 0;color:#0A0A0A;font:500 36px/40px ${FONT};letter-spacing:-.03em;">${esc(title)}</h1>
${body}
</td></tr><tr><td class="soft" dir="${dir}" style="padding:22px 12px 0;color:#626262;font:400 12.5px/19px ${FONT};">${small ? `${esc(small)}<br><br>` : ''}Wojciech Luszczynski, <a href="${esc(utm(`${SITE}/`, campaign, 'footer'))}" style="color:inherit;">wojciech.io</a></td></tr></table>
</td></tr></table></body></html>`;
}

/**
 * The one question, 14 days after the request, only to people who said yes to it on the page (follow_up_consent = 1).
 * Sent once by the leads cron (functions/api/leads/run.ts through sendPackFollowUps). A reply goes to LEAD_REPLY_TO, or to the sender.
 */
export function packFollowUpMail(pack: Pack, lang: Lang, to: string): Mail {
  const t = packT(lang);
  const title = t(pack.title);
  const subject = t('{title}: one question', { title });
  const lines = [
    t('Two weeks ago I sent you the folder “{title}” from wojciech.io, and you said yes to one question.', { title }),
    t('The question: did it help? Reply with a line or two on what worked and what got in the way.'),
    t('This is the only email about it. Nothing will come after it.'),
  ];
  const body = `<p class="ink" style="margin:18px 0 0;color:#0A0A0A;font:400 17px/26px ${FONT};">${esc(lines[0])}</p>
<p class="ink" style="margin:16px 0 0;color:#0A0A0A;font:600 17px/26px ${FONT};">${esc(lines[1])}</p>
<p class="soft" style="margin:16px 0 0;color:#626262;font:400 15px/23px ${FONT};">${esc(lines[2])}</p>`;
  const html = shell(lang, 'pack_followup', subject, t('One question'), lines[1], body, '');
  const text = [lines[0], lines[1], lines[2], 'Wojciech Luszczynski\nwojciech.io'].join('\n\n');
  return { to, subject, html, text };
}
