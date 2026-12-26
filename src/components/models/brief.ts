// /models/brief/: fifteen models got one brief for ten works. The pictures are in /models/made/<slug>/<job>.webp
// (and <job>-s.webp, 640 px wide) as each model left them. We changed no work by hand. The models did not get equal
// conditions, and the page says so: see BRIEF_REVISED and the words under the works.
import { _ } from '../../lib/models-i18n';

/** The ten works of the brief, in the order the page shows them. Ids are those of JOBS in src/data/models.ts. */
export const BRIEF_JOBS = ['slides', 'finance', 'reports', 'copy', 'articles', 'stories', 'automation', 'quick', 'frontend', 'backend'] as const;

/** The models that got the brief, by slug, in the order of the page. */
export const BRIEF_MODELS = [
  'claude-fable-5-2', 'claude-opus-5-6', 'claude-sonnet-5-6', 'claude-haiku-5-5', 'gpt-6-3-astra', 'gemini-4-neon', 'muse-wonder', 'grok-4-7',
  'kimi-k3-1-pro', 'qwen4-max', 'glm-5-4', 'minimax-m4', 'amazon-ergo', 'mistral-5-flash', 'deepseek-v4-1-flash',
] as const;

/** Models whose works were revised by the model after our comments. The others had one run. The page says so next to their works. */
export const BRIEF_REVISED: string[] = ['claude-fable-5-2'];

/** Our pick for each work and why, in one sentence. An editor's choice made by looking at all fifteen side by side, not a score. */
export const BRIEF_PICKS: Record<(typeof BRIEF_JOBS)[number], { slug: (typeof BRIEF_MODELS)[number]; why: string }> = {
  slides: { slug: 'gpt-6-3-astra', why: _('The decision is the headline, and each route gets one number.') },
  finance: { slug: 'claude-opus-5-6', why: _('One sentence gives the result, and each row shows how far a change moves it.') },
  reports: { slug: 'gpt-6-3-astra', why: _('The recommendation comes first, then why, then what would change it.') },
  copy: { slug: 'gpt-6-3-astra', why: _('One idea runs through the poster, the sticker and the subject line.') },
  articles: { slug: 'gpt-6-3-astra', why: _('It reads like a magazine page and has its own illustration.') },
  stories: { slug: 'claude-fable-5-2', why: _('A cover and a first page, set like a printed novel.') },
  automation: { slug: 'claude-opus-5-6', why: _('Each part of the email leads to what was done with it, and to where a person takes over.') },
  quick: { slug: 'claude-opus-5-6', why: _('It says what is certain and which two calls to make.') },
  frontend: { slug: 'claude-sonnet-5-6', why: _('One headline, the price and one button.') },
  backend: { slug: 'gpt-6-3-astra', why: _('The code that matters and the passed tests fit on one screen.') },
};

/** What the models were given, as they got it. The part that told a model how to render on our machine is left out. */
export const BRIEF_TEXT = `You are one of several AI models given this same brief. Your ten works will be published on a public
site under your model's name, next to the works of other models, so readers can compare. Nobody will
edit them. Do your best work. Do not invent facts or numbers beyond the ones below; anything you compute
must follow from them.

THE PRODUCT
Slow Monday is a cold brew coffee in a black can. It steeps for 18 hours: the grounds go in on Sunday at
15:00 and it is ready on Monday at 09:00. Brand colours: black #0A0A0A and lime #D2FF00. Language: English.

THE NUMBERS
- Two ways to sell: 40 cafés pay €2.10 a can. A shop chain pays €1.90 a can and asks a €6,000 listing fee
  before the first sale.
- A can costs €1.00 to make: coffee €0.34, can and print €0.29, everything else €0.37.
- Fixed costs are €18,000 a month. Either route sells 20,000 cans a month. Capacity is 40,000 cans a month.
- The board decides by 8 January.

THE TEN WORKS
1. slides: one slide that decides where to sell first, cafés or the shop chain.
2. finance: the break-even for the shop route, and what moves it if the shop price falls 10%, coffee
   costs 25% more, or can and print cost 20% more.
3. reports: a one-page memo to the board with a recommendation and what would change your mind.
4. articles: the opening of a magazine article about why cold brew takes all night.
5. stories: the first page of a novel called "Slow Monday".
6. copy: marketing copy in three formats: a poster, a sticker, an email subject line.
7. automation: this email arrives on Monday 07:42 from Marta at café Kino: "Hi! 6 trays for Thursday
   please, same as last time but one decaf. And the invoice still has our old address. Thanks, Marta".
   What you can look up: Kino has 14 orders so far; 41 trays are free on Thursday; Slow Monday makes no
   decaf; her new address is in her last email; the invoice is number 212. Show what an automation does
   with this email step by step, and where it stops for a person.
8. quick: turn these messy notes into a clean order table: "marta kino 6 trays thurs / BISTRO ola – 2 /
   “Piotrek” 3 trays?? fri / ola bistro 2 (again) / hotel Nord 12 wed / call Piotrek!!"
9. backend: an order endpoint in JavaScript that never sells more cans than are in stock and never
   counts the same order twice. Write it and its tests as real files in your folder, run them with
   node --test, and show the code and the true test result. Never show a result you did not get.
10. frontend: a landing page for the can with a way to buy 6 cans for €19.20. You may use the product
   photo (1600×1000, black can with a slice of lime on a dark background).

THE FORMAT
Each work is a picture, 1600×1000 px, built in HTML, CSS and inline SVG only. No JavaScript, no outside
URLs. How each work looks is your decision: it should look like the real thing (a slide, a memo on paper,
a magazine page, a code window, a browser window and so on), not like ten copies of one template. The
pictures are shown at about 560 px wide, so the main point of each must read at that size.`;
