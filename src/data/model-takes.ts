// The words around the numbers on /models/: one piece of advice for every job, and what people type when they ask.
// TAKES are drafts in Wojciech's voice. They go live only after he has read and changed them.
import { _, _say } from '../lib/models-i18n';
export const TAKES: Record<string, string> = {
  images: _('Ask for ten and throw away nine. That makes the price of one image matter more than the last few points of quality.'),
  ads: _('Read every word out loud before it goes to print. A beautiful poster with one typo is a reprint.'),
  video: _('Start from a still you already like and let the clip move it. Keep it under ten seconds.'),
  voice: _('Test it on your names and your numbers. That is where a voice gives itself away.'),
  copy: _('Paste in three lines you wrote yourself. Without them every model sounds like everyone else.'),
  articles: _('Bring the facts, the quotes and the opinion. A model can arrange them. It does not have them.'),
  stories: _('Go scene by scene and keep one page with who is who. Long books break on small details.'),
  research: _('Ask for the source next to every claim, then open it. Even the best one here is far from a full score.'),
  slides: _('Write the headline of every slide first. A model fills a clear slide well and a vague one badly.'),
  finance: _('Treat it as a first draft and check the formulas. Even the best one fails most of the tasks.'),
  reports: _('Tell it who decides and by when. The document gets shorter and better.'),
  automation: _('Let it prepare everything and stop before anything is sent or paid. The last click belongs to a person.'),
  quick: _('Take the cheap one. On a small job nobody will see the difference.'),
  frontend: _('Pay for the best one on the page your clients see. Use a cheap one for the ten drafts before it.'),
  backend: _('Ask for the tests before the code. A mistake in production costs more than any model.'),
};

/** What can stand after "I need". The first five show up before anyone types. */
export const SAY: { text: string; jobs: string[] }[] = [
  { text: _say('a pitch deck for investors'), jobs: ['slides'] },
  { text: _say('a landing page that sells'), jobs: ['frontend'] },
  { text: _say('a product launch: website, ad and film'), jobs: ['frontend', 'ads', 'video'] },
  { text: _say('a product photo on a black background'), jobs: ['images'] },
  { text: _say('the cheapest way to clean up a list'), jobs: ['quick'] },
  { text: _say('an illustration of my team'), jobs: ['images'] },
  { text: _say('a poster for a trade show'), jobs: ['ads'] },
  { text: _say('an ad with the right spelling'), jobs: ['ads'] },
  { text: _say('a ten second clip for Instagram'), jobs: ['video'] },
  { text: _say('a voice for my podcast intro'), jobs: ['voice'] },
  { text: _say('a cold email people answer'), jobs: ['copy'] },
  { text: _say('ten headlines to choose from'), jobs: ['copy'] },
  { text: _say('a blog article about pricing'), jobs: ['articles'] },
  { text: _say('a novel, chapter by chapter'), jobs: ['stories'] },
  { text: _say('facts I can quote with a source'), jobs: ['research'] },
  { text: _say('slides for a Monday meeting'), jobs: ['slides'] },
  { text: _say('a cash flow forecast'), jobs: ['finance'] },
  { text: _say('a spreadsheet with my unit costs'), jobs: ['finance'] },
  { text: _say('a one-page memo for the board'), jobs: ['reports'] },
  { text: _say('an agent that sorts my inbox'), jobs: ['automation'] },
  { text: _say('a process that runs on its own'), jobs: ['automation'] },
  { text: _say('a quick summary of a long thread'), jobs: ['quick'] },
  { text: _say('an app screen from a sketch'), jobs: ['frontend'] },
  { text: _say('an API that takes orders'), jobs: ['backend'] },
  { text: _say('a bug fixed for good'), jobs: ['backend'] },
];

/** The example that stands in the prompt while a job is open. */
export const phraseOf = (job: string) => SAY.find((s) => s.jobs.length === 1 && s.jobs[0] === job)!.text;

/** Word beginnings that point to a job, English and Polish without accents. "=" in front means the whole word. */
export const WORDS: Record<string, string> = {
  images: 'image photo picture illustrat graphic drawing =logo =logos =cover =covers icon visual portrait grafik zdjec obraz ilustrac okladk',
  ads: '=ad =ads advert banner poster billboard packag flyer reklam plakat baner ulotk',
  video: 'video clip =film =films filmik movie animat reel trailer tiktok wideo rolk animac',
  voice: 'voice narrat audio podcast speech =sound lektor =glos =glosu glosow',
  copy: '=copy copywrit headline email =mail mailing newsletter tagline slogan caption naglow haslo =tekst =teksty =tekstow',
  articles: 'article =blog blogpost essay =seo artykul =wpis =wpisy =wpisu',
  stories: '=book =books novel =story =stories fiction =script screenplay poem chapter ksiazk powiesc opowiad scenariusz wiersz',
  research: '=fact =facts research =source =sources trust medical legal =fakt fakty faktow badan zrodl',
  slides: 'slide =deck =decks presentation =pitch powerpoint keynote prezentac slajd',
  finance: 'financ forecast budget excel spreadsheet valuation =cash revenue =costs accounting finans prognoz arkusz =koszty budzet',
  reports: 'report =memo =memos document proposal brief =offer =offers raport dokument =oferta =oferte =oferty',
  automation: 'automat workflow =agent =agents agentic process =crm zapier n8n integrat routine proces',
  frontend: 'website =site landing =app =apps =ui frontend front-end interface dashboard =shop =store webshop aplikac sklep =strona =strone =strony =stronie',
  backend: 'backend back-end =api =apis server database =code coding =bug =bugs endpoint python =test =tests =kod =kodu serwer',
  quick: '',
};
/** Counted only when nothing above was said. */
export const WEAK: Record<string, string> = {
  quick: 'quick small summar translat rename clean =list sort szybk drobn przetlumacz stresc streszcz =liste proste prostego',
  copy: '=post =posts linkedin =text write napis =tekstu marketing', frontend: '=page =pages', research: 'question answer pytan analiz analys',
};
export const BUNDLES: Record<string, string[]> = { launch: ['copy', 'ads', 'video', 'frontend'], campaign: ['copy', 'ads', 'video'], kampani: ['copy', 'ads', 'video'], premier: ['copy', 'ads', 'video', 'frontend'] };

/** Articles on how I do the job itself: what it is about and its slug. Jobs without one only get the comparison of the model. */
export const GUIDES: Record<string, [about: string, slug: string]> = {
  ads: [_('The dashboard I run ads from'), 'google-ads-ai-management-dashboard-guide'], copy: [_('My marketing setup'), 'ai-cmo-claude-skills-marketing-system'],
  articles: [_('My content studio'), 'ai-content-studio-approval-workflow'], reports: [_('What a long document costs'), 'openai-272k-long-context-pricing-vs-claude'],
  automation: [_('Agents compared'), 'autonomous-ai-agents-compared'], frontend: [_('How I built this site'), 'astro-cloudflare-pages-portfolio-ai-workflow'], backend: [_('Coding agents compared'), 'claude-code-vs-codex'],
};
