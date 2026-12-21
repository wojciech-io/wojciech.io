/* The words printed on the picture, in the language of the page. They travel to the browser as plain data, so the plural
   of "days" is kept as its forms and picked there with Intl.PluralRules. */
import { EN, LANG_META, type T } from '../models-i18n';
import type { PersonaId } from './persona';

export interface Words {
  /** "My 2026" over "with AI": the two lines of the map's title. */ mine: string; withAi: string;
  /** The title of the layers. */ myYear: string;
  /** The title over the tools. */ myYearWithAi: string;
  best: string; typed: string; longest: string; skill: string;
  /** The question in this language's quotes: {text} is the question. */ quote: string;
  /** "{n} days" by plural form. */ days: Partial<Record<Intl.LDMLPluralRule, string>>;
  /** The locale of the plural rules. */ intl: string;
  /** The address under the picture. */ sign: string;
  /** Right to left: the picture is drawn as its mirror. */ rtl: boolean;
  /** The name of every persona, as the picture and the reveal print it. */ personas: Record<PersonaId, string>;
  /** "AI age {age}": the number on the picture. */ age: string;
}

/* The persona names, short enough for the badge on the picture in every language. */
export const personaNames = (t: T = EN): Record<PersonaId, string> => ({
  architect: t('The Architect'), analyst: t('The Analyst'), ghostwriter: t('The Ghostwriter'), explorer: t('The Explorer'), 'deep-diver': t('The Deep Diver'),
  marathoner: t('The Marathoner'), sprinter: t('The Sprinter'), 'night-owl': t('The Night Owl'), fixer: t('The Fixer'), scholar: t('The Scholar'),
});

export function pictureWords(t: T = EN, year = 2026): Words {
  const meta = LANG_META[t.lang], rules = new Intl.PluralRules(meta.intl), days: Words['days'] = {};
  for (const n of [0, 1, 2, 3, 4, 5, 7, 11, 12, 21, 22, 25, 100, 102]) { const cat = rules.select(n); days[cat] ??= t.n(n, '{n} day', '{n} days', { n: '{n}' }); }
  return {
    mine: t('My {year}', { year }), withAi: t('with AI'), myYear: t('My year with AI'), myYearWithAi: t('My {year} with AI', { year }),
    best: t('Best question'), typed: t('Typed most'), longest: t('Longest chat'), skill: t('New skill'), quote: t('“{text}”'),
    days, intl: meta.intl, sign: `wojciech.io${t.path('/wrapped')}`, rtl: meta.dir === 'rtl',
    personas: personaNames(t), age: t('AI age {age}'),
  };
}

export const EN_WORDS = pictureWords();
export const daysIn = (w: Words, n: number) => (w.days[new Intl.PluralRules(w.intl).select(n)] ?? w.days.other ?? '{n}').replace('{n}', String(n));

/** Items listed the way the language lists them: commas in Latin scripts, 、 in Japanese, ، in Arabic. `and` puts the word for "and" before the last. */
export function listOf(w: Words, items: string[], and = false) {
  if (and) { try { return new Intl.ListFormat(w.intl, { type: 'conjunction' }).format(items); } catch { /* an older browser lists them with commas */ } }
  return items.join(w.intl.startsWith('ja') ? '、' : w.intl.startsWith('ar') ? '، ' : ', ');
}
