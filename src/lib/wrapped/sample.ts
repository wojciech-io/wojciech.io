import { MAKER_MARK } from '../../data/model-marks';
import type { Year } from './types';

/* Invented person, invented year. Never replace with anybody's real data. */
export const SAMPLE: Year = {
  year: 2026,
  tools: [
    { name: 'Claude', model: 'Opus 5.5', mark: MAKER_MARK.anthropic },
    { name: 'ChatGPT', model: 'GPT-6.2 Sol', mark: MAKER_MARK.openai },
    { name: 'Gemini', model: 'Gemini 4 Carbon', mark: MAKER_MARK.google },
  ],
  themes: [
    { name: 'Pricing', share: 26, level: 3, tool: 'Claude' },
    { name: 'Customer interviews', share: 21, level: 3, tool: 'ChatGPT' },
    { name: 'SQL reports', share: 18, level: 4, tool: 'Claude' },
    { name: 'Launch copy', share: 15, level: 2, tool: 'ChatGPT' },
    { name: 'Learning Italian', share: 12, level: 1, tool: 'Gemini' },
    { name: 'Garden plans', share: 8, level: 1, tool: 'Gemini' },
  ],
  facts: { question: 'Can basil live with mint?', request: 'Make it shorter', threadDays: 11, learned: 'SQL' },
};
