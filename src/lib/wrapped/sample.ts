import { MAKER_MARK } from '../../data/model-marks';
import { EN, type T } from '../models-i18n';
import type { Year } from './types';

/* Invented person, invented year, in the language of the page. Never replace with anybody's real data. */
export function sampleYear(t: T = EN): Year {
  const claude = 'Claude', gpt = 'ChatGPT', gemini = 'Gemini';
  return {
    year: 2026,
    tools: [
      { name: claude, model: 'Opus 5.5', mark: MAKER_MARK.anthropic },
      { name: gpt, model: 'GPT-6.2 Sol', mark: MAKER_MARK.openai },
      { name: gemini, model: 'Gemini 4 Carbon', mark: MAKER_MARK.google },
    ],
    themes: [
      { name: t('Pricing'), share: 26, level: 3, tool: claude },
      { name: t('Customer interviews'), share: 21, level: 3, tool: gpt },
      { name: t('SQL reports'), share: 18, level: 4, tool: claude },
      { name: t('Launch copy'), share: 15, level: 2, tool: gpt },
      { name: t('Learning Italian'), share: 12, level: 1, tool: gemini },
      { name: t('Garden plans'), share: 8, level: 1, tool: gemini },
    ],
    facts: { question: t('Can basil live with mint?'), request: t('Make it shorter'), threadDays: 11, learned: t('SQL') },
    persona: { id: 'analyst', why: t('Every launch this year waited until you had checked the numbers.') },
  };
}

export const SAMPLE: Year = sampleYear();
