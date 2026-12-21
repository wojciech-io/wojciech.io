/* The prompt people paste into their assistant, in the language of the page. The JSON keys stay English in every
   language, because the page reads them; the example values around them are translated, and the page knows them so it
   can drop any the assistant leaves as they were. */
import { EN, type T } from '../models-i18n';
import { MAX } from './answer';
import { PERSONAS } from './persona';

/** The example values of the template, in this language. An answer that repeats one of them said nothing there. */
export function templateValues(t: T = EN) {
  return {
    tool: t('ChatGPT, Claude, Gemini or your own name'),
    model: t('the model I used most, only if you know it'),
    theme: t.n(MAX.theme, 'two words, max {n} character', 'two words, max {n} characters'),
    question: t.n(MAX.question, 'the loveliest or most curious thing I asked, max {n} character', 'the loveliest or most curious thing I asked, max {n} characters'),
    request: t.n(MAX.request, 'the short request I repeated most, max {n} character', 'the short request I repeated most, max {n} characters'),
    learned: t.n(MAX.learned, 'one skill I started from zero, max {n} character', 'one skill I started from zero, max {n} characters'),
    persona: t('one word from the list below'),
    why: t.n(MAX.why, 'one warm sentence on why it fits me, max {n} character', 'one warm sentence on why it fits me, max {n} characters'),
  };
}

export function promptFor(t: T = EN, year = 2026) {
  const v = templateValues(t);
  return `${t('Look back at my {year} with you. Use only what you can really see: our chats, your memory, my saved instructions. If you cannot see something, leave it out. Never guess.', { year })}

${t('Reply with one JSON block and nothing else:')}
{
  "tool": "${v.tool}",
  "model": "${v.model}",
  "themes": [{ "name": "${v.theme}", "share": 40, "level": 2 }],
  "question": "${v.question}",
  "request": "${v.request}",
  "threadDays": 5,
  "learned": "${v.learned}",
  "persona": "${v.persona}",
  "why": "${v.why}"
}

${t('The values above are only examples. Keep the keys exactly as they are. Give 3 to 6 themes. Shares add up to 100 and are your best estimate.')}
${t('Level: 1 quick questions, 2 drafts, 3 analysis, 4 things we built.')}
${t('threadDays: how many days our longest conversation went on.')}
${t('persona: the one that fits my year best, written exactly as in this list: {list}. Pick night-owl only if you can see the times we talked.', { list: PERSONAS.join(', ') })}
${t('Write in English. Keep it warm and never make fun of me.')}
${t('Leave out names of people, clients and companies, and anything about health, money or private life.')}`;
}

/** The English prompt, as it was before the page had other languages. */
export const PROMPT = promptFor();
