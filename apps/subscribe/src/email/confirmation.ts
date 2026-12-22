/* The first mail a reader gets: one button that confirms the address (double opt-in). Sent by functions/api/subscribe.ts. */
import { bleed, buttonPicture, card, esc, footer, frame, headPicture, link, plain, plainFooter, row, rule, text, type Mail } from './frame.ts';

interface ConfirmationEmailProps {
  email: string;
  confirmUrl: string;
}

const CAMPAIGN = 'ai_espresso_confirm';
const TITLE = 'Confirm your subscription';
const LEAD = 'One click and AI Espresso starts landing in this inbox: three changes in AI that touch GTM work, on weekday mornings, in under three minutes.';
const REASON = 'You get this because this address was entered at wojciech.io/newsletter. No click, no subscription.';
const AFTER = 'The link works for 24 hours. If you did not sign up, ignore this mail and nothing happens.';

export function confirmationEmail({ email, confirmUrl }: ConfirmationEmailProps): Mail {
  const subject = 'Confirm your AI Espresso subscription';
  const preheader = 'One click and the next issue lands here on a weekday morning.';
  const foot = { lang: 'en', campaign: CAMPAIGN, reason: REASON, year: new Date().getUTCFullYear() } as const;
  const small = (html: string, top: number) => text(html, { size: 13, lh: 20, tone: 'ink2', top });
  const html = frame({
    lang: 'en',
    title: subject,
    preheader,
    campaign: CAMPAIGN,
    cards: card(
      bleed(headPicture('head-confirm.jpg', TITLE))
      + row(text(esc(LEAD), { size: 18, lh: 27, tone: 'ink2', cls: 'ld' }), 28)
      + row(text(`The button confirms <b style="font-weight:600;">${esc(email)}</b>.`), 16)
      + row(buttonPicture('button-confirm.png', 'Confirm subscription', confirmUrl, 212, 48), 22)
      + rule(30)
      + row(small('Button not working? Paste this link into your browser:', 0)
        + small(`<span style="word-break:break-all;">${link(confirmUrl, confirmUrl, { tone: 'ink2', weight: 400 })}</span>`, 4)
        + small(esc(AFTER), 12), 20),
    ),
    footer: footer(foot),
  });
  const body = plain(['AI Espresso', '', TITLE, '', LEAD, '', `Confirm ${email}:`, confirmUrl, '', AFTER, '']);
  return { subject, preheader, html, text: `${body}\n${plainFooter(foot)}` };
}
