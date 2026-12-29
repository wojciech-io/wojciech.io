import './home-sections.css';
import './references.css';
import React, { useState } from 'react';
import { references } from './data/about';
import { ON_HOME, quoteLabels, quotes } from './data/home-quotes';
import { readConfig } from './i18n';
import { useLit } from './lit';
import { Ph } from './ph';

const logos = {
  'Daniel Kajak': { src: '/revolution/assets/logos/sentione.png', alt: 'SentiOne' },
  'Rob Sikorski': { src: '/revolution/assets/logos/getresponse.svg', alt: 'GetResponse' },
};
const shown = ON_HOME.map((name) => {
  const person = references.find((p) => p.name === name);
  if (!person) throw new Error(`Missing reference for ${name}`);
  return { ...person, name };
});
const rest = references.filter((p) => !shown.some(({ name }) => name === p.name));
const more = rest.length;
const faces = rest.filter((p) => p.img).slice(0, 5);

export function People({ lang = readConfig()?.lang ?? 'en' }: { lang?: string }) {
  const [active, select] = useState(0);
  const [original, setOriginal] = useState(false);
  return (
    <section className="hs wrap" id="people" aria-labelledby="people-h">
      <div className="hs__top">
        <h2 className="hs__h2" id="people-h">People I <mark>worked with</mark></h2>
      </div>
      <div className="hs-voices" aria-live="polite">
        {shown.map((p, i) => {
          const translations: Record<string, string> = quotes[p.name];
          const translation = translations[lang];
          return (
            <figure key={p.name} id={`voice-${i}`} className="hs-person" aria-hidden={active !== i}>
              <div className="hs-portrait">
                <img src={p.img} alt="" width="800" height="704" loading="lazy" decoding="async" />
              </div>
              <div className="hs-words">
                <img className="hs-logo" {...logos[p.name]} loading="lazy" decoding="async" />
                {translation && !original
                  ? <blockquote data-own>{translation}</blockquote>
                  : <blockquote data-own lang="en" dir="ltr">“{p.text}”</blockquote>}
              </div>
              <figcaption>
                <span><b>{p.name}</b><small>{p.role}</small><small>{p.rel}</small></span>
                {translation && (
                  <span className="hs-original">
                    <span aria-hidden={original}>{quoteLabels.source}</span>
                    <button type="button" onClick={() => setOriginal(!original)}>{original ? quoteLabels.translation : quoteLabels.original}</button>
                  </span>
                )}
              </figcaption>
            </figure>
          );
        })}
      </div>
      <div className="hs-selector">
        {shown.map((p, i) => (
          <button key={p.name} type="button" aria-controls={`voice-${i}`} aria-pressed={i === active}
            onClick={() => { select(i); setOriginal(false); }}>
            <Face p={p} size={44} kind="wall" />
            <span><b>{p.name}</b><small>{p.role}</small></span>
          </button>
        ))}
        {more > 0 && (
          <a href="about.html#references">
            <span className="hs-faces" aria-hidden="true">
              {faces.map((p) => <Face key={p.name} p={p} size={36} kind="wall" />)}
            </span>
            <b>{`${more} more people I worked with`}</b>
          </a>
        )}
      </div>
    </section>
  );
}

const initials = (n: string) => n.split(/\s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join('').toUpperCase();

/* About: a wall of faces and one voice. The pointed, focused or tapped person is lit and their words take the stage, word for
   word. Every quote is in the page, stacked in one cell, so the stage keeps its height whoever speaks. Someone without a
   photo gets initials. The last tile leads to LinkedIn, where the recommendations were written. */
const RECS = 'https://www.linkedin.com/in/wojciech-luszczynski/details/recommendations/';
/* refs/sq/ holds each person's own photo at its real resolution (mostly 640 px, square): no upscaling, no painted-in edges.
   refs/wall/ is the same photo cropped so every face has the same size and eye line, for the wall (17.12, Wojciech:
   one standard). The 800 x 704 files next to them stay for the small faces elsewhere on the site. */
const pic = (src: string, kind: 'sq' | 'wall') => src.replace('/refs/', `/refs/${kind}/`);
const Face = ({ p, size, kind }: { p: (typeof references)[number]; size: number; kind: 'sq' | 'wall' }) => (p.img ? <img src={pic(p.img, kind)} alt="" width={size} height={size} loading="lazy" decoding="async" /> : <span className="rf-ini" aria-hidden="true">{initials(p.name)}</span>);
const long = (t: string) => (t.length > 230 ? 'is-long' : t.length > 150 ? 'is-mid' : undefined);
export function References() {
  const [at, on] = useLit();
  return (
    <section className="rf wrap" id="references" aria-labelledby="references-h">
      <h2 className="h2" id="references-h">People I <mark>worked with</mark></h2>
      <div className="rf-room">
        <div className="rf-stage">
          {references.map((p, i) => { const [rel, when] = p.rel.split(' · '); return (
            <figure key={p.name} id={`rf-say-${i}`} className={`rf-say${i === at ? ' is-on' : ''}`}>
              <Face p={p} size={360} kind="sq" />
              <div className="rf-words">
                <p className="rf-rel"><b>{rel}</b>{when && <span>{when}</span>}</p>
                <blockquote className={long(p.text)} dir="auto">“{p.text}”</blockquote>
                <figcaption>
                  <div><b id={`rf-${i}`}>{p.name}</b><small>{p.role}</small>{p.translated && <small>Translated from Polish</small>}</div>
                  <a href={p.li} id={`rf-${i}-in`} aria-labelledby={`rf-${i}-in rf-${i}`} target="_blank" rel="noopener">LinkedIn<Ph n="arrow-up-right" /></a>
                </figcaption>
              </div>
            </figure>); })}
        </div>
        <ul className="rf-wall">
          {references.map((p, i) => (
            <li key={p.name}><button type="button" className={i === at ? 'is-on' : undefined} aria-pressed={i === at} aria-controls={`rf-say-${i}`} {...on(i)}><Face p={p} size={160} kind="wall" /><span>{p.name}</span></button></li>
          ))}
          <li><a className="rf-more" href={RECS} target="_blank" rel="noopener"><span>All on LinkedIn</span></a></li>
        </ul>
      </div>
    </section>
  );
}
