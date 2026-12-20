import { MAKER_MARK } from '../../data/model-marks';

/* The assistants people use, with the words an answer may call them by. Perplexity has no mark in the set: the picture draws its first letter. */
export const TOOLS: { name: string; mark?: string; also: RegExp; word: RegExp }[] = [
  { name: 'ChatGPT', mark: MAKER_MARK.openai, also: /chat\s?gpt|openai|^gpt/i, word: /(?:^|[^\p{L}\p{N}])chatgpt(?![\p{L}\p{N}])/iu },
  { name: 'Claude', mark: MAKER_MARK.anthropic, also: /claude|anthropic/i, word: /(?:^|[^\p{L}\p{N}])claude(?![\p{L}\p{N}])/iu },
  { name: 'Gemini', mark: MAKER_MARK.google, also: /gemini|google|bard/i, word: /(?:^|[^\p{L}\p{N}])gemini(?![\p{L}\p{N}])/iu },
  { name: 'Copilot', mark: MAKER_MARK.microsoft, also: /copilot|microsoft/i, word: /(?:^|[^\p{L}\p{N}])copilot(?![\p{L}\p{N}])/iu },
  { name: 'Grok', mark: MAKER_MARK.xai, also: /grok|xai/i, word: /(?:^|[^\p{L}\p{N}])grok(?![\p{L}\p{N}])/iu },
  { name: 'Perplexity', also: /perplexity/i, word: /(?:^|[^\p{L}\p{N}])perplexity(?![\p{L}\p{N}])/iu },
  { name: 'DeepSeek', mark: MAKER_MARK.deepseek, also: /deepseek/i, word: /(?:^|[^\p{L}\p{N}])deepseek(?![\p{L}\p{N}])/iu },
  { name: 'Mistral', mark: MAKER_MARK.mistral, also: /mistral|le\s?chat/i, word: /(?:^|[^\p{L}\p{N}])mistral(?![\p{L}\p{N}])/iu },
  { name: 'Meta AI', mark: MAKER_MARK.meta, also: /meta|llama/i, word: /(?:^|[^\p{L}\p{N}])meta ai(?![\p{L}\p{N}])/iu },
];
export const toolNamed = (s: unknown) => (typeof s === 'string' ? TOOLS.find((t) => t.also.test(s.trim())) : undefined);
/** The first assistant a longer text calls by its full name, as a whole word: "Meta" in "metadata" is no assistant. */
export const toolIn = (s: string) => TOOLS.map((t) => ({ t, at: s.search(t.word) })).filter((x) => x.at >= 0).sort((a, b) => a.at - b.at)[0]?.t;
