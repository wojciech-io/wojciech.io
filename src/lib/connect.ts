// The three answers on /models/connect/: a cheap model for photos, the best one for the words of a landing page, and one that
// costs less. The MCP server gives the same ones to the same questions; the tests hold the two together.
import { jobOf } from './media';
import { picks } from './models';
import { EN, type T } from './models-i18n';

export function answersOf(t: T = EN) {
  const photo = jobOf('images'), copy = jobOf('copy');
  const cheap = picks(photo, undefined, t); const words = picks(copy, undefined, t); const b = words[0];
  return { photo, copy, a: cheap.find((p) => p.role === 'cheap') ?? cheap[cheap.length - 1], b, c: words.filter((p) => p.cost < b.cost).sort((x, y) => y.pts - x.pts)[0] ?? b };
}
