import './wrapped-promo.css';
import { readConfig } from './i18n';

/* AI Wrapped on the Home, under the logos: a question, one sentence, one button and three pictures a visitor gets on /wrapped/, drawn by its own
   code from its sample year in the language of the page (apps/revolution-home/scripts/wrapped-pictures.mjs). Map stays dark in both
   themes, Layers and Tools take the theme's colours. The link is the main-domain address, so every language links its own page. */
const HREF = 'https://wojciech.io/wrapped/';
const LANGS = ['en', 'pl', 'de', 'es', 'it', 'dk', 'no', 'jp', 'ar'];
const pic = (variant: string, lang: string, dark: boolean) => `/revolution/h/wrapped/${variant}-${lang}-${dark ? 'dark' : 'light'}.webp`;

export function WrappedPromo({ theme }: { theme: string }) {
  const here = readConfig()?.lang ?? 'en';
  const lang = LANGS.includes(here) ? here : 'en';
  const dark = theme === 'dark';
  const card = (side: string, variant: string, night: boolean) => (
    <span className={`wrp__c wrp__c--${side}`}>
      <img src={pic(variant, lang, night)} alt="" width="720" height="900" loading="lazy" decoding="async" />
    </span>
  );
  return (
    <section className="wrp wrap" aria-labelledby="wrp-h">
      <div className="wrp__in">
        <div className="wrp__txt">
          <p className="wrp__k" translate="no">AI Wrapped 2026</p>
          <h2 className="h2" id="wrp-h">How old are you <mark>in AI?</mark></h2>
          <p className="wrp__p">Ask ChatGPT, Claude or Gemini one question and paste the answer. You get your AI persona, your AI age and the share of every topic in your 2026.</p>
          <a className="wrp__go" href={HREF} data-mp-cta="AI Wrapped" data-mp-location="home_wrapped">Reveal your AI age</a>
        </div>
        {/* the same link for the pointer; the button above is the one a keyboard and a screen reader get */}
        <a className="wrp__art" href={HREF} tabIndex={-1} aria-hidden="true" data-mp-cta="AI Wrapped" data-mp-location="home_wrapped_picture">
          {card('l', 'layers', dark)}
          {card('r', 'tools', dark)}
          {card('m', 'map', true)}
        </a>
      </div>
    </section>
  );
}
