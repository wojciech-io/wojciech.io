/**
 * The strings of the booking window, picked out of the full table of a language (src/data/revolution-i18n/<lang>.json). An
 * Astro page fetches only these when somebody clicks Book a call (src/components/ui/CalEmbed.astro): the full table is some
 * hundred kilobytes, this one is about ten.
 *
 * Nothing is listed by hand. A key belongs to the window when it stands in the window's own source as a whole string
 * ('…' or "…") or as the whole text of an element (>…<). `{k}:` puts a colon after a label, so "Problem:" counts as well.
 */
import { holdShortWords } from '../../apps/revolution-home/src/i18n';

const quoted = (source: string, s: string): boolean => {
  for (let at = source.indexOf(s); at >= 0; at = source.indexOf(s, at + 1)) {
    const before = source[at - 1];
    const after = source[at + s.length];
    if ((before === '>' && (after === '<' || after === '{')) || ((before === "'" || before === '"') && after === before)) return true;
  }
  return false;
};

export function bookTable(source: string, table: Record<string, string>, lang: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [en, translated] of Object.entries(table)) {
    if (!quoted(source, en) && !(en.endsWith(':') && quoted(source, en.slice(0, -1)))) continue;
    out[en] = lang === 'pl' ? holdShortWords(translated) : translated;
  }
  return out;
}
