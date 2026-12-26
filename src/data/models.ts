// Everything the model pages say. The scores and prices of the main list of every job live in models.json and the other
// public lists of a job in model-boards.json; this file holds the jobs, the makers and the examples.
import raw from './models.json';
import more from './model-boards.json';
import { _ } from '../lib/models-i18n';

export interface Model {
  name: string; slug: string; maker: string; prev?: string | null;
  /** The day its maker stopped offering it in the API. It stays on the lists; no pick names it. */
  retired?: string;
  index?: number; task?: number; minutes?: number; context?: number; open?: boolean; priceIn?: number; priceOut?: number; speed?: number;
}
export type Row = [name: string, score: number, cost: number, setting?: string];
export const CHECKED = raw.checked;
export const MODELS = raw.models as Model[];
export const ROWS = raw.rows as unknown as Record<string, Row[]>;

export const MAKERS: Record<string, { name: string; app?: string }> = {
  anthropic: { name: 'Anthropic', app: 'Claude' }, openai: { name: 'OpenAI', app: 'ChatGPT' }, google: { name: 'Google', app: 'Gemini' },
  deepseek: { name: 'DeepSeek' }, mistral: { name: 'Mistral' }, meta: { name: 'Meta' }, xai: { name: 'xAI', app: 'Grok' },
  alibaba: { name: 'Alibaba' }, moonshot: { name: 'Moonshot AI' }, zai: { name: 'Z.ai' }, minimax: { name: 'MiniMax' }, microsoft: { name: 'Microsoft' }, amazon: { name: 'Amazon' },
  elevenlabs: { name: 'ElevenLabs' }, bytedance: { name: 'ByteDance' }, kuaishou: { name: 'Kuaishou' }, bfl: { name: 'Black Forest Labs' }, fishaudio: { name: 'Fish Audio' },
  reve: { name: 'Reve' }, skywork: { name: 'Skywork' }, moss: { name: 'MOSS' }, stepfun: { name: 'StepFun' }, speechify: { name: 'Speechify' }, cartesia: { name: 'Cartesia' }, ideogram: { name: 'Ideogram' },
};
/** Makers of the models that are not language models. */
export const MEDIA_MAKER: Record<string, string> = {
  'GPT Image 2.5 Sunburst': 'openai', 'GPT Image 2.6 Sunburst': 'openai', 'GPT Image 2.5 Flare': 'openai', 'GPT Image 2.6 Flare': 'openai', 'Sora 2 Pro': 'openai',
  'MAI-Image-2.7': 'microsoft', 'Muse Image 2': 'meta', 'Muse Video 2': 'meta', 'Nano Banana 3': 'google', 'Gemini Omni 1.2 Flash': 'google', 'Gemini 3.8 Flash TTS': 'google',
  'Grok Imagine 2.0': 'xai', 'Grok Imagine Video 1.5': 'xai', 'Reve 2.1': 'reve', 'Seedream 5.5': 'bytedance', 'Seedance 2.5': 'bytedance', 'Kling 4.0': 'kuaishou', 'Wan 3.0': 'alibaba',
  'SkyReels V4': 'skywork', 'FLUX 3 Video': 'bfl', 'MiniMax H3': 'minimax', 'Qwen Audio 3.1 TTS': 'alibaba', 'Eleven v4 Turbo': 'elevenlabs', 'Eleven v4': 'elevenlabs', 'Fish Audio S3 Pro': 'fishaudio',
  'MOSS TTS 2.0 Pro': 'moss', 'StepAudio 3': 'stepfun', 'Simba 3.5': 'speechify', 'Sonic 3.6': 'cartesia', 'Voxtral 3.1 TTS': 'mistral',
};

export interface Output { src: string; alt: string; by: string; maker: string; model?: string; video?: string; note: string }
const OPUS = { by: 'Claude Opus 5.5', maker: 'anthropic', model: 'Claude Opus 5.5' };
const FABLE = { by: 'Claude Fable 5.2', maker: 'anthropic', model: 'Claude Fable 5.2' };
/**
 * Models that got the same brief as the ten works signed FABLE. Their pictures are served from
 * /models/made/<slug>/<src>.webp as they came: nobody edited them. The Claude models ran their own
 * tests and renders. The others have no tools, so a script ran `node --test` and rendered the page
 * for them, then showed them the true output and the pictures, for at most three renders.
 */
export const SAME_BRIEF = [
  'Claude Opus 5.6',
  'Claude Sonnet 5.6',
  'Claude Haiku 5.5',
  'GPT-6.3 Astra',
  'Gemini 4 Neon',
  'Muse Wonder',
  'Grok 4.7',
  'Kimi K3.1 Pro',
  'Qwen4 Max',
  'GLM-5.4',
  'Amazon Ergo',
  'Mistral 5 Flash',
  'DeepSeek V4.1 Flash',
  'MiniMax-M4',
];
/**
 * Our pick for each of the ten jobs, out of the models above plus Claude Fable 5.2. An editor's choice
 * made by looking at all the pictures side by side, not a score.
 */
export const BRIEF_PICKS: Record<string, string> = {
  slides: 'GPT-6.3 Astra',
  finance: 'Claude Opus 5.6',
  reports: 'GPT-6.3 Astra',
  articles: 'GPT-6.3 Astra',
  stories: 'Claude Fable 5.2',
  copy: 'GPT-6.3 Astra',
  automation: 'Claude Opus 5.6',
  quick: 'Claude Opus 5.6',
  backend: 'GPT-6.3 Astra',
  frontend: 'Claude Sonnet 5.6',
};
const IDEOGRAM = { by: 'P-Image by Ideogram', maker: 'ideogram' };
export interface Job {
  id: string; group: 'Make' | 'Write' | 'Work' | 'Build'; name: string; ask: string;
  /** vote: two results are compared and one wins. share: tasks solved of 100. points: right answers minus wrong ones. index: a blend of signals. */
  kind: 'vote' | 'share' | 'points' | 'index';
  unit: string; source: string; url: string; test: string; lead?: 'cheap'; output?: Output;
  /** How much the main list counts next to the other lists of this job. 2 when not set. */
  weight?: number;
}
/** One more public list for a job, next to the main one in JOBS. `weight`: how much it counts. `low`: a smaller number is better. `via`: who republishes the list we read. `rows`: a model's name as we write it, and its score there. */
export interface Board { id: string; job: string; by: string; url: string; kind: Job['kind']; weight: number; low?: boolean; test: string; read: string; dated?: string; via?: { by: string; url: string }; rows: [name: string, score: number, setting?: string][] }
export const BOARDS = more.boards as unknown as Board[];
const arena = (path: string) => `https://arena.ai/leaderboard/${path}`;
const aa = (path: string) => `https://artificialanalysis.ai/${path}`;
export const JOBS: Job[] = [
  { id: 'images', group: 'Make', name: _('Images'), ask: 'I need a photo or an illustration', kind: 'vote', unit: _('an image'), source: 'Arena', url: arena('image/text-to-image'), test: _('People see two images made from the same prompt and pick one. The names stay hidden until they vote.'),
    output: { ...IDEOGRAM, src: 'images', alt: _('Product photo of a black Slow Monday cold brew can with a slice of lime'), note: _('One prompt, first try') } },
  { id: 'ads', group: 'Make', name: _('Ads'), ask: 'I need an ad with words that are spelled right', kind: 'vote', unit: _('an image'), source: 'Arena', url: arena('image/text-to-image/commercial-design'), test: _('The same blind vote, only on posters, packaging and other commercial design.'),
    output: { ...IDEOGRAM, src: 'ads', alt: _('Two lime posters for Slow Monday: Brewed for 18 hours. Gone by nine.'), note: _('Two takes, every word spelled right') } },
  { id: 'video', group: 'Make', name: _('Video'), ask: 'I need a short clip', kind: 'vote', unit: _('a clip'), source: 'Arena', url: arena('video/text-to-video'), test: _('People watch two clips made from the same prompt and pick one.'),
    output: { ...OPUS, src: 'video', video: '/models/video.mp4', alt: _('A lime level rises behind a clock that runs from Sunday 15:00 to Monday 09:00'), note: _('Seven seconds, drawn in code') } },
  { id: 'voice', group: 'Make', name: _('Voice'), ask: 'I need a voice that reads my text', kind: 'vote', unit: _('per million characters'), source: 'Artificial Analysis', url: aa('text-to-speech/leaderboard/provider-voice'), test: _('People hear two voices read the same line and pick one.') },
  { id: 'copy', group: 'Write', name: _('Marketing copy'), ask: 'I need a headline, an email, a landing page', kind: 'vote', unit: _('an answer'), source: 'Arena', url: arena('chat/text/industry-business-and-management-and-financial-operations'), test: _('A blind vote on real business prompts. It covers marketing, sales and management, not copy alone.'),
    output: { ...FABLE, src: 'copy', alt: _('Poster, sticker and subject line for Slow Monday: We did the waiting. You do the meeting.'), note: _('A poster, a sticker, a subject line') } },
  { id: 'articles', group: 'Write', name: _('Articles'), ask: 'I need an article people finish', kind: 'vote', unit: _('an answer'), source: 'Arena', url: arena('chat/text/industry-writing-and-literature-and-language'), test: _('A blind vote on prompts from people who write and edit for a living.'),
    output: { ...FABLE, src: 'articles', alt: _('Opening of an article titled The coffee that takes all night'), note: _('The opening of a magazine piece') } },
  { id: 'stories', group: 'Write', name: _('Books and stories'), ask: 'I am writing a book', kind: 'vote', unit: _('an answer'), source: 'Arena', url: arena('chat/text/creative-writing'), test: _('A blind vote on creative writing: scenes, characters, dialogue.'),
    output: { ...FABLE, src: 'stories', alt: _('First page of a novel called Slow Monday'), note: _('Page one of a novel about the same can') } },
  { id: 'research', group: 'Write', name: _('Facts'), ask: 'I need answers I can trust', kind: 'points', unit: _('a question'), source: 'Artificial Analysis', url: aa('evaluations/omniscience'), test: _('Hard questions from many fields. A right answer adds a point, a made-up one takes a point away.') },
  { id: 'slides', group: 'Work', name: _('Slides'), ask: 'I need a deck', kind: 'vote', unit: _('a task'), source: 'Artificial Analysis', url: aa('evaluations/aa-briefcase'), test: _('Finished office files are compared in pairs, here only for how they are presented. Prices are for an average task of a broad test.'),
    output: { ...FABLE, src: 'slides', alt: _('Slide: Cafés pay from month one. Shops only break even.'), note: _('The slide that decides where to sell') } },
  { id: 'finance', group: 'Work', name: _('Finance'), ask: 'I need a model, a forecast, an analysis', kind: 'share', unit: _('a task'), source: 'Artificial Analysis', url: aa('evaluations/atlas-finance-aa'), test: _('The modeling work of an investment banker in a simulated firm. A task counts only when all of it is right, so even the best score looks low.'),
    output: { ...FABLE, src: 'finance', alt: _('Break-even chart: we stop losing money at 20,000 cans a month'), note: _('Break-even and what moves it') } },
  { id: 'reports', group: 'Work', name: _('Reports'), ask: 'I need a document my boss will read', kind: 'vote', unit: _('a task'), source: 'Artificial Analysis', url: aa('evaluations/aa-briefcase'), test: _('The same office files, scored for everything: the analysis, the form and a checklist of facts. Prices are for an average task of a broad test.'),
    output: { ...FABLE, src: 'reports', alt: _('One-page memo to the board: Launch in 40 cafés. Leave the shops for summer.'), note: _('One page, with a way to prove it wrong') } },
  { id: 'automation', group: 'Work', name: _('Automations'), ask: 'I want it to run a process on its own', kind: 'share', unit: _('a task'), source: 'Artificial Analysis', url: aa('evaluations/automationbench-aa'), test: _('Work across simulated business apps such as mail, sheets and a CRM. The score is the share of goals met without breaking a rule.'),
    output: { ...FABLE, src: 'automation', alt: _('A café order read from an email in five steps, with one question left for a person'), note: _('It stops where a person should decide') } },
  { id: 'quick', group: 'Work', name: _('Quick tasks'), ask: 'I need something small, now', kind: 'vote', unit: _('an answer'), source: 'Arena', url: arena('chat/text/instruction-following'), test: _('A blind vote on prompts with clear instructions, where following them is the whole job.'), lead: 'cheap',
    output: { ...FABLE, src: 'quick', alt: _('Messy handwritten orders turned into a clean table of 23 trays'), note: _('Notes in, table out') } },
  { id: 'frontend', group: 'Build', name: _('Front end'), ask: 'I need a page or an app screen', kind: 'vote', unit: _('a page'), source: 'Arena', url: arena('code/webdev'), test: _('People see two working pages built from the same prompt and pick one.'),
    output: { ...FABLE, src: 'frontend', alt: _('Landing page: Brewed for 18 hours. Gone by nine.'), note: _('A shop page, photo by P-Image') } },
  { id: 'backend', group: 'Build', name: _('Back end'), ask: 'I need code that does not break', kind: 'index', unit: _('a task'), source: 'Arena', url: arena('agent/code'), weight: 1, test: _('Models work as coding agents on tasks people bring. The index blends several signals, one of them being whether the person says the task is done.'),
    output: { ...FABLE, src: 'backend', alt: _('Order endpoint in twelve lines with five passing tests'), note: _('An order endpoint, 5 tests, 5 pass') } },
];
export const GROUPS = [_('Make'), _('Write'), _('Work'), _('Build')] as const;
