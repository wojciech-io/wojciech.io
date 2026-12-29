// The banner of the model ranking. It stands in the issue of every Wednesday, and the three of them take turns, so each one
// comes back after three weeks. Its figures are the answers the ranking gives on the day the Worker was last deployed; a
// change of the ranking deploys it again (.github/workflows/espresso-deploy.yml).
import { answersOf } from '../../../src/lib/connect';
import { translator } from '../../../src/lib/models-i18n';
import { KEYS, type Connect } from '../../subscribe/src/email/connect.ts';
import type { Lang } from '../../subscribe/src/email/topics.ts';

const DAY = 86_400_000;
const WEDNESDAY = 3;
const TURNS = ['pad', 'photos', 'copy'] as const;
/** The Wednesday the turns are counted from. */
const FIRST = Date.UTC(2027, 0, 6);

export function connectFor(lang: Lang, date: string): Connect | undefined {
  const day = Date.parse(`${date}T00:00:00Z`);
  if (new Date(day).getUTCDay() !== WEDNESDAY) return undefined;
  const week = Math.round((day - FIRST) / (7 * DAY));
  const banner = TURNS[((week % TURNS.length) + TURNS.length) % TURNS.length];
  if (banner === 'pad') return { banner };
  const { a, c } = answersOf(translator(lang));
  const p = banner === 'photos' ? a : c;
  // a maker whose key has no picture yet: the pad needs none
  return KEYS[banner].includes(p.maker) ? { banner, model: p.name, maker: p.maker, price: p.amount, points: p.pts } : { banner: 'pad' };
}
