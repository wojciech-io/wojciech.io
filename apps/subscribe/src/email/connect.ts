/* The banner of the model ranking: a reader connects it to Claude or ChatGPT (wojciech.io/models/connect/) and asks there.
   Three of them take turns, one a week (apps/espresso/src/connect.ts). The words and the figures are text, so they are there
   when a program blocks pictures; the pictures come from scripts/gen-connect-promo.mjs. A dark banner has no class for the
   dark theme: its picture and its ground are the same black, and a turned ground would show the edge of the picture. */
import { C, button, esc, keep, pic, row, bleed, table, text, tracked } from './frame.ts';
import { light } from './promo.ts';
import type { Lang } from './topics.ts';

export type Connect = { banner: 'pad' } | { banner: 'photos' | 'copy'; model: string; maker: string; price: string; points: number };

export const CONNECT_URL = { en: 'https://wojciech.io/models/connect/', pl: 'https://wojciech.io/pl/models/connect/' } as const;
/** The makers with a picture of their key: on white for photos, on black for texts. */
export const KEYS: Record<'photos' | 'copy', readonly string[]> = {
  photos: ['openai', 'google', 'meta', 'microsoft', 'xai', 'bytedance', 'reve'],
  copy: ['openai', 'google', 'anthropic', 'meta', 'xai', 'deepseek', 'alibaba', 'moonshot', 'mistral'],
};

type Figures = Extract<Connect, { model: string }>;
const T = {
  en: {
    pad: { title: 'Your assistant can read my AI encyclopedia', text: 'Prices, test scores and sources for AI models. Connect it once over MCP, then ask Claude or ChatGPT which model fits the job. Free, with no new account.', go: 'Connect' },
    photos: { ask: 'Cheap model for product photos?', text: (c: Figures) => `per photo with ${c.model}. Claude gets this from my ranking.` },
    copy: { ask: 'What writes good copy cheaply?', of: 'of 100', text: (c: Figures) => `and ${c.price} per draft. Claude picks ${c.model} from my ranking.` },
    go: 'Connect the ranking',
  },
  pl: {
    pad: { title: 'Twój asystent przeczyta moją encyklopedię AI', text: 'Ceny, wyniki testów i źródła dla modeli AI. Podłącz ją raz przez MCP i pytaj Claude albo ChatGPT, który model pasuje do zadania. Za darmo i bez zakładania konta.', go: 'Podłącz' },
    photos: { ask: 'Tani model do zdjęć produktu?', text: (c: Figures) => `za zdjęcie z ${c.model}. Claude wie to z mojego rankingu.` },
    copy: { ask: 'Co dobrze i tanio pisze teksty?', of: 'na 100', text: (c: Figures) => `i ${c.price} za tekst. Claude poleca ${c.model} z mojego rankingu.` },
    go: 'Podłącz ranking',
  },
} as const;

/** Rules for a phone: the two halves of a banner stand one under the other, the picture as a strip. */
export const CONNECT_CSS = '@media (max-width:480px){.cw,.cp{display:block!important;width:auto!important}.cw{padding:24px 20px!important}.cp img{height:220px!important;max-width:none!important;object-fit:cover;border-radius:0!important}}';

const box = (rows: string, ground: string, cls = '') => `<tr><td style="padding:12px 0 0;">${table(rows, `${cls ? ` class="${cls}"` : ''} bgcolor="${ground}" style="background-color:${ground};border-radius:8px;"`)}</td></tr>`;
const gap = (h: number) => `<div style="height:${h}px;line-height:${h}px;font-size:0;">&nbsp;</div>`;
/** A model keeps its name and its number on one line. */
const whole = (html: string, name?: string) => (name ? html.replace(esc(name), esc(name).replace(/ /g, '&nbsp;')) : html);

export function connectCard(lang: Lang, campaign: string, c: Connect): string {
  const t = T[lang];
  const url = tracked(CONNECT_URL[lang], campaign, `connect_${c.banner}`);
  const picture = (file: string, h: number, w: number, radius: string) => `<a href="${esc(url)}" style="display:block;text-decoration:none;">${pic({ src: file, w, h, alt: '', fluid: true, radius })}</a>`;
  if (c.banner === 'pad') {
    return box(bleed(picture('connect-pad.jpg', 240, 600, '8px 8px 0 0'))
      + row(light(esc(keep(t.pad.title)), { tag: 'h2', size: 28, lh: 33, weight: 500, track: '-0.03em', color: '#F5F5F5' })
        + light(esc(t.pad.text), { size: 16, lh: 24, color: '#A9A9A9', top: 10 }) + gap(20) + button(t.pad.go, url, 'lime'), 20, 32), C.ink);
  }
  const dark = c.banner === 'copy';
  const big = dark ? `${c.points}<span style="font-size:24px;line-height:24px;letter-spacing:-0.02em;"> ${t.copy.of}</span>` : esc(c.price);
  // a one-letter Polish word never ends a line
  const said = whole(esc(t[c.banner].text(c)), c.model).replace(/ ([a-z]) /g, ' $1&nbsp;');
  const words = dark
    ? light(esc(t.copy.ask), { tag: 'h2', size: 16, lh: 22, weight: 600, color: '#A9A9A9' }) + light(big, { size: 60, lh: 62, weight: 500, track: '-0.055em', color: '#F5F5F5', top: 8 }) + light(said, { size: 16, lh: 23, color: '#F5F5F5', top: 8 })
    : text(esc(t.photos.ask), { tag: 'h2', size: 16, lh: 22, weight: 600, tone: 'ink2' }) + text(big, { size: 60, lh: 62, weight: 500, track: '-0.055em', top: 8 }) + text(said, { size: 16, lh: 23, top: 8 });
  const left = `<td class="cw" width="300" valign="middle" style="width:300px;padding:0 20px 0 32px;">${words}${gap(20)}${button(t.go, url, dark ? 'lime' : 'ink')}</td>`;
  const right = `<td class="cp" width="300" valign="top" style="width:300px;font-size:0;line-height:0;">${picture(`connect-${c.banner}-${c.maker}.jpg`, 300, 300, dark ? '8px 0 0 8px' : '0 8px 8px 0')}</td>`;
  return box(`<tr>${dark ? right + left : left + right}</tr>`, dark ? C.ink : C.sheet, dark ? '' : 'sh');
}

export function connectPlain(lang: Lang, c: Connect): string[] {
  const t = T[lang];
  const [title, said, go] = c.banner === 'pad' ? [t.pad.title, t.pad.text, t.pad.go]
    : c.banner === 'photos' ? [t.photos.ask, `${c.price} ${t.photos.text(c)}`, t.go] : [t.copy.ask, `${c.points} ${t.copy.of} ${t.copy.text(c)}`, t.go];
  return [`== ${title} ==`, '', said, `${go}: ${CONNECT_URL[lang]}`, ''];
}
