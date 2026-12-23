// Two models against each other, one landing page per pair: /models/compare/<slug>/.
// Only the words live here. Every number on the page comes from models.json, and pair.test.ts fails when a new
// score makes one of these sentences untrue.
import { _ } from '../lib/models-i18n';

/** `short`: what the page calls the model after its full name was said once. */
export interface PairSide { model: string; short: string; when: string; jobs: { id: string; why: string }[] }
/** The picture of a pair, see PairArt.astro: the score on a seam, two prices, two scores, the minutes of a task, a key for every job, one maker cut in two, two coins as large as their prices. */
export type Art = 'seam' | 'slabs' | 'score' | 'dial' | 'keys' | 'star' | 'coins';
/** `a` is the model that wins more jobs. */
export interface Pair { slug: string; art: Art; a: PairSide; b: PairSide; description: string }

export const PAIRS: Pair[] = [
  {
    slug: 'gpt-6-3-astra-vs-gemini-4-neon', art: 'seam',
    description: _('GPT-6.3 Astra or Gemini 4 Neon? Eleven jobs scored side by side, with the price of a finished task and a race at real writing speed.'),
    a: { model: 'GPT-6.3 Astra', short: 'Astra', when: _('when a customer will see it'), jobs: [
      { id: 'frontend', why: _('Pages, forms and calculators people click. The widest gap of all.') },
      { id: 'copy', why: _('Headlines, ads and landing pages.') },
      { id: 'finance', why: _('Margins, forecasts and pricing sheets.') },
    ] },
    b: { model: 'Gemini 4 Neon', short: 'Neon', when: _('when it runs without you'), jobs: [
      { id: 'research', why: _('Answers you will quote to somebody else.') },
      { id: 'automation', why: _('Steps across mail, sheets and the CRM.') },
      { id: 'articles', why: _('Long drafts. Close to a tie, and the words come faster.') },
    ] },
  },
  {
    slug: 'gpt-6-3-astra-vs-claude-fable-5-2', art: 'slabs',
    description: _('GPT-6.3 Astra or Claude Fable 5.2? The tokens cost the same and the finished task does not. Eleven jobs scored side by side, with price and speed.'),
    a: { model: 'GPT-6.3 Astra', short: 'Astra', when: _('for most of the week'), jobs: [
      { id: 'frontend', why: _('Pages and app screens. The widest gap of all.') },
      { id: 'copy', why: _('Emails, ads and landing pages.') },
      { id: 'slides', why: _('Decks you put in front of a client.') },
    ] },
    b: { model: 'Claude Fable 5.2', short: 'Fable', when: _('when a wrong fact costs you'), jobs: [
      { id: 'research', why: _('Answers you will quote to somebody else. Its one wide lead.') },
      { id: 'reports', why: _('Documents that get read line by line.') },
      { id: 'backend', why: _('Almost a tie, so let the price decide.') },
    ] },
  },
  {
    slug: 'gpt-6-3-astra-vs-gemini-4-carbon', art: 'score',
    description: _('GPT-6.3 Astra or Gemini 4 Carbon? Ten jobs scored side by side, and why the model with the cheaper tokens has the dearer finished task.'),
    a: { model: 'GPT-6.3 Astra', short: 'Astra', when: _('when you build something'), jobs: [
      { id: 'frontend', why: _('Pages and app screens. The widest gap of all.') },
      { id: 'slides', why: _('Decks. The second widest.') },
      { id: 'reports', why: _('Documents with an analysis inside.') },
    ] },
    b: { model: 'Gemini 4 Carbon', short: 'Carbon', when: _('when the text is long'), jobs: [
      { id: 'articles', why: _('Drafts people read to the end.') },
      { id: 'stories', why: _('Scenes, characters and dialogue.') },
      { id: 'research', why: _('The facts that go into the draft.') },
    ] },
  },
  {
    slug: 'gemini-4-neon-vs-claude-fable-5-2', art: 'dial',
    description: _('Gemini 4 Neon or Claude Fable 5.2? Six jobs to five, and a finished task that costs four times as much on one of them. Scores, prices and speed.'),
    a: { model: 'Gemini 4 Neon', short: 'Neon', when: _('when there is a lot of it'), jobs: [
      { id: 'copy', why: _('Ads and emails in many versions.') },
      { id: 'quick', why: _('Small things you need now.') },
      { id: 'automation', why: _('Steps across mail, sheets and the CRM.') },
    ] },
    b: { model: 'Claude Fable 5.2', short: 'Fable', when: _('when there is one and it matters'), jobs: [
      { id: 'research', why: _('Answers you will quote to somebody else. The widest gap of all.') },
      { id: 'reports', why: _('The document for the board.') },
      { id: 'backend', why: _('Code that has to keep working.') },
    ] },
  },
  {
    slug: 'claude-fable-5-2-vs-gemini-4-carbon', art: 'keys',
    description: _('Claude Fable 5.2 or Gemini 4 Carbon? One wins the checking and the building, the other wins all the writing. Ten jobs, prices and speed.'),
    a: { model: 'Claude Fable 5.2', short: 'Fable', when: _('when it has to be right'), jobs: [
      { id: 'reports', why: _('Documents that get read line by line. The widest gap of all.') },
      { id: 'research', why: _('Answers you will quote to somebody else.') },
      { id: 'backend', why: _('Code that has to keep working.') },
    ] },
    b: { model: 'Gemini 4 Carbon', short: 'Carbon', when: _('when it has to read well'), jobs: [
      { id: 'copy', why: _('Emails, ads and landing pages. Its widest lead.') },
      { id: 'articles', why: _('Drafts people read to the end.') },
      { id: 'stories', why: _('Scenes, characters and dialogue.') },
    ] },
  },
  {
    slug: 'gemini-4-neon-vs-gemini-4-carbon', art: 'star',
    description: _('Gemini 4 Neon or Gemini 4 Carbon? Same maker, two characters: one works, the other writes. Ten jobs scored side by side, with price and speed.'),
    a: { model: 'Gemini 4 Neon', short: 'Neon', when: _('when it is work'), jobs: [
      { id: 'slides', why: _('Decks. The widest gap of all.') },
      { id: 'automation', why: _('Steps across mail, sheets and the CRM.') },
      { id: 'reports', why: _('Documents with an analysis inside.') },
    ] },
    b: { model: 'Gemini 4 Carbon', short: 'Carbon', when: _('when it is words'), jobs: [
      { id: 'copy', why: _('Emails, ads and landing pages.') },
      { id: 'stories', why: _('Scenes, characters and dialogue.') },
      { id: 'articles', why: _('Drafts people read to the end.') },
    ] },
  },
  {
    slug: 'deepseek-v4-1-flash-vs-grok-4-7', art: 'coins',
    description: _('DeepSeek V4.1 Flash or Grok 4.7? One finishes a task for under a dollar, the other knows more facts. Six jobs scored side by side, with price and speed.'),
    a: { model: 'DeepSeek V4.1 Flash', short: 'DeepSeek', when: _('when you count every dollar'), jobs: [
      { id: 'slides', why: _('Decks for the team.') },
      { id: 'automation', why: _('Steps that run a thousand times a month.') },
      { id: 'backend', why: _('Scripts and small tools.') },
    ] },
    b: { model: 'Grok 4.7', short: 'Grok', when: _('when you need to look things up'), jobs: [
      { id: 'research', why: _('The widest gap of all.') },
      { id: 'reports', why: _('A small lead, for a much bigger bill.') },
    ] },
  },
];
/** What both models write in the race. */
export const RACE_TEXT = _('Your pipeline review starts with the wrong question. You ask how much is in it. Ask what moved since last Monday. A deal that sits in one stage for six weeks is not a deal, it is a name in a list. Take the ten largest ones and write down the next step for each, with a date and a person on the other side. No date means it leaves the forecast today. You will lose a third of the number and none of the revenue. Then look at what is left. Two or three deals will need you this week, and now you know which. Call those people first. The rest of the meeting can be an email. Do this four Mondays in a row and the forecast stops being a mood. It becomes a list of things somebody promised to do, and you can check whether they did.');
