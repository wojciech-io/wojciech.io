import './lang.css';
import { useEffect, useRef, useState } from 'react';
import { PREVIEW_LOCALES } from '../../../src/data/revolution-i18n/locales';
import { readConfig, type LangLink } from './i18n';

/**
 * The language switch in the nav. Its markup is the one src/lib/revolutionLocalePages.ts rewrites in the
 * prerendered page (`.lang__b`, `.lang__p` and its list), so the page without JavaScript links the same
 * languages. In the browser the links come from the config the build embeds in every preview page.
 */
const DEFAULT: LangLink[] = PREVIEW_LOCALES.map((l) => ({ key: l.key, code: l.code, name: l.name, lang: l.htmlLang, href: l.key === 'en' ? '/revolution/' : `/revolution/${l.key}/` }));

const Check = () => <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>;
const Globe = () => <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3Z" /></svg>;

function useLangs() {
  const [cfg] = useState(readConfig);
  const langs = cfg?.langs ?? DEFAULT;
  const current = cfg?.lang ?? 'en';
  return { langs, current, here: langs.find((l) => l.key === current) ?? langs[0] };
}

/** The same languages as a row of codes, in the phone menu (the nav bar has no room there). */
export function LangRow() {
  const { langs, current } = useLangs();
  return (
    <div className="mn__lang" aria-label="Language" role="group">
      {langs.map((l) => (l.href
        ? <a key={l.key} href={l.href} hrefLang={l.lang} lang={l.lang} data-lang={l.key} title={l.name} aria-current={l.key === current ? 'true' : undefined}>{l.code}</a>
        : <span key={l.key} lang={l.lang} title={l.name} aria-disabled="true">{l.code}</span>))}
    </div>
  );
}

export function LangPick() {
  const { langs, current, here } = useLangs();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    const out = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    addEventListener('keydown', esc);
    addEventListener('pointerdown', out);
    return () => { removeEventListener('keydown', esc); removeEventListener('pointerdown', out); };
  }, [open]);
  return (
    <div className={`lang${open ? ' is-open' : ''}`} ref={ref}>
      <button className="lang__b" type="button" aria-expanded={open} aria-controls="lang-p" aria-label="Language" onClick={() => setOpen((v) => !v)}><Globe /><b>{here.code}</b></button>
      <div className="lang__p" id="lang-p">
        <p className="lang__h"><span>Language</span><span>{`${langs.indexOf(here) + 1} / ${langs.length}`}</span></p>
        <ul>{langs.map((l) => (
          <li key={l.key}>{l.href
            ? <a href={l.href} hrefLang={l.lang} lang={l.lang} data-lang={l.key} aria-current={l.key === current ? 'true' : undefined}><b>{l.code}</b><span>{l.name}</span><em>{l.key === current ? <Check /> : null}</em></a>
            : <span className="soon" lang={l.lang} aria-disabled="true"><b>{l.code}</b><span>{l.name}</span><em>Soon</em></span>}</li>
        ))}</ul>
      </div>
    </div>
  );
}
