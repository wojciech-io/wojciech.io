import { MAKER_MARK } from '../../data/model-marks';

/* The assistants people use, with the words an answer may call them by. Perplexity has no mark in the set: the picture draws its first letter. */
export const TOOLS: { name: string; mark?: string; also: RegExp }[] = [
  { name: 'ChatGPT', mark: MAKER_MARK.openai, also: /chat\s?gpt|openai|^gpt/i },
  { name: 'Claude', mark: MAKER_MARK.anthropic, also: /claude|anthropic/i },
  { name: 'Gemini', mark: MAKER_MARK.google, also: /gemini|google|bard/i },
  { name: 'Copilot', mark: MAKER_MARK.microsoft, also: /copilot|microsoft/i },
  { name: 'Grok', mark: MAKER_MARK.xai, also: /grok|xai/i },
  { name: 'Perplexity', also: /perplexity/i },
  { name: 'DeepSeek', mark: MAKER_MARK.deepseek, also: /deepseek/i },
  { name: 'Mistral', mark: MAKER_MARK.mistral, also: /mistral|le\s?chat/i },
  { name: 'Meta AI', mark: MAKER_MARK.meta, also: /meta|llama/i },
];
export const toolNamed = (s: unknown) => (typeof s === 'string' ? TOOLS.find((t) => t.also.test(s.trim())) : undefined);
/** The first assistant a longer text calls by its full name, as a whole word: "Meta" in "metadata" is no assistant. */
export const toolIn = (s: string) => TOOLS.map((t) => ({ t, at: s.search(new RegExp(`(?:^|[^\\p{L}\\p{N}])${t.name}(?![\\p{L}\\p{N}])`, 'iu')) })).filter((x) => x.at >= 0).sort((a, b) => a.at - b.at)[0]?.t;
