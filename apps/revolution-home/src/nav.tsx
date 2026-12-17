import '../../../src/styles/menu.css';
import { useLayoutEffect, useRef, useState } from 'react';
import { PREVIEW_LOCALES } from '../../../src/data/revolution-i18n/locales';
import { renderHeader, renderSheet, type MenuLanguage, type MenuOptions } from '../../../src/lib/menu/render';
import { openSearch, searchKeys } from '../../../src/lib/menu/search';
import { wireMenu } from '../../../src/lib/menu/wire';
import { readConfig } from './i18n';

/**
 * The header of the React pages: the same markup, styles and behaviour as on the Astro pages (src/lib/menu/). The words are
 * English here, i18n.ts translates them in the page like the rest of what React draws. The language list keeps the shape
 * src/lib/revolutionLocalePages.ts rewrites in the prerendered page, so the page without JavaScript links the same languages.
 */
const CAL = 'https://cal.com/wojciech-luszczynski/30-minutes';

/** A main-domain address as the pages of public/revolution/ write it (src/lib/rootPages.ts reads it back). */
function previewHref(path: string): string {
  const [, at, rest] = /^([^?#]*)(.*)$/.exec(path)!;
  if (at === '/') return `./index.html${rest}`;
  if (at === '/work/') return `cases.html${rest}`;
  if (/^\/(?:(?:work|solutions)\/[\w-]+|about|app|gtm|marketing|growth|newsletter|library|stack|solutions)\/$/.test(at)) return `${at.slice(1, -1)}.html${rest}`;
  return `https://wojciech.io${path}`;
}

function languages(): MenuLanguage[] {
  const cfg = readConfig(), here = cfg?.lang ?? 'en';
  const list = cfg?.langs ?? PREVIEW_LOCALES.map((l) => ({ key: l.key, code: l.code, name: l.name, lang: l.htmlLang, href: l.key === 'en' ? '/revolution/' : `/revolution/${l.key}/` }));
  return list.map((l) => ({ code: l.code, name: l.name, lang: l.lang, href: l.href, current: l.key === here, attrs: `data-lang="${l.key}"` }));
}

const options = (): MenuOptions => ({ t: (en) => en, href: previewHref, languages: languages(), book: { href: CAL, attrs: 'target="_blank" rel="noopener"' } });

export function Nav({ flip }: { flip: () => void }) {
  const box = useRef<HTMLDivElement>(null), theme = useRef(flip);
  theme.current = flip;
  const [html] = useState(() => renderHeader(options()));
  // before boot.tsx hands over a click made on the prerendered bar
  useLayoutEffect(() => {
    const header = box.current!.querySelector('header')!;
    const stop = wireMenu(header, { sheet: () => renderSheet(options()), onTheme: () => theme.current(), onSearch: () => void openSearch() });
    const keys = searchKeys();
    return () => { stop(); keys(); };
  }, []);
  return <div style={{ display: 'contents' }} ref={box} dangerouslySetInnerHTML={{ __html: html }} />;
}
