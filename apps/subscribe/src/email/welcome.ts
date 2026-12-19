/* The note sent right after the confirming click (functions/api/confirm.ts): the reader is in, what comes next, the way out. */
import { SITE, bleed, button, card, esc, footer, frame, marked, pair, pic, plain, plainFooter, row, rule, table, text, tracked, unmarked, type Mail } from './frame.ts';
import { meetingCard, meetingPlain, podcastCard, podcastPlain } from './promo.ts';

interface WelcomeEmailProps {
  email: string;
  /** The reader's own one-click link; without it the foot offers the contact page only. */
  unsubscribeUrl?: string;
  preferencesUrl?: string;
}

const CAMPAIGN = 'ai_espresso_welcome';
const TITLE = 'You’re *in*';
const REASON = 'You get this because you confirmed your subscription to AI Espresso at wojciech.io.';
const NEXT = [
  ['models', 'Three changes in AI', 'Models, agents and tools, picked for people who run GTM.'],
  ['ops', 'Under three minutes', 'Each story says what changed and what I would do about it.'],
  ['espresso', 'Weekday mornings', 'With the first coffee. Nothing at the weekend.'],
] as const;

export function welcomeEmail({ email, unsubscribeUrl, preferencesUrl }: WelcomeEmailProps): Mail {
  const subject = 'You’re in. Thanks for confirming.';
  const preheader = 'The next issue lands on a weekday morning. Here is what to expect.';
  const lead = `${email} is on the AI Espresso list. The next issue lands on a weekday morning.`;
  const reply = 'If an issue is useful, reply to it. I read every answer.';
  const foot = { lang: 'en', campaign: CAMPAIGN, reason: REASON, unsubscribeUrl, preferencesUrl, year: new Date().getUTCFullYear(), photo: false } as const;
  const item = ([topic, head, body]: readonly [string, string, string], i: number) => (i ? rule(18) : '')
    + row(table(`<tr>
<td width="48" valign="top" style="width:48px;">${pic({ src: `icon-${topic}.jpg`, w: 48, h: 48, alt: '', radius: '6px' })}</td>
<td valign="top" style="padding-left:16px;">${text(esc(head), { tag: 'h3', size: 17, lh: 22, weight: 500, track: '-0.015em', top: 1 })}${text(esc(body), { size: 15, lh: 22, tone: 'ink2', top: 3 })}</td>
</tr>`), 18);
  const html = frame({
    lang: 'en',
    title: subject,
    preheader,
    campaign: CAMPAIGN,
    cards: card(
      bleed(pair({ src: 'hero-espresso.jpg', alt: '' }, { src: 'lime-check.jpg', alt: 'AI Espresso' }), 12)
      + row(text(marked(TITLE), { tag: 'h1', size: 36, lh: 40, weight: 500, track: '-0.035em', cls: 'h1' }), 28)
      + row(text(esc(lead), { size: 18, lh: 27, tone: 'ink2', cls: 'ld' }), 12)
      + rule(28)
      + NEXT.map(item).join('')
      + rule(18)
      + row(text(esc(reply)), 22)
      + row(button('Read recent issues', tracked(`${SITE}/newsletter/`, CAMPAIGN, 'recent_issues'), 'line'), 20),
    ) + podcastCard('en') + meetingCard('en', CAMPAIGN),
    footer: footer(foot),
  });
  const body = plain([
    'AI Espresso', '', unmarked(TITLE), '', lead, '',
    ...NEXT.map(([, head, line]) => `${head}. ${line}`), '',
    reply, '', `Recent issues: ${SITE}/newsletter/`, '',
    ...podcastPlain('en'), ...meetingPlain('en'),
  ]);
  return { subject, preheader, html, text: `${body}\n${plainFooter(foot)}` };
}
