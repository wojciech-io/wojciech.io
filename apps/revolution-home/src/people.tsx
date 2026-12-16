/* People on the Home: still quotes from decision makers, and a link to the rest on About
   (Wojciech, 15.12.2026, BENCHMARKI-STATUS 5.4; TRESC-HOME 4.4 and 5.9). Nothing moves on its own.
   The count in the link is the references on About minus the ones shown here, never a typed number.
   References is the other half: everyone in the data, on About, in one grid. */
import './home-sections.css';
import './references.css';
import { references } from './data/about';
import { Ph } from './ph';

/* TRESC-HOME 5.9: decision makers or people above Wojciech, in this fixed order. A third card waits for Wojciech. */
const ON_HOME = ['Daniel Kajak', 'Rob Sikorski'];

export function People() {
  const shown = ON_HOME.map((n) => references.find((r) => r.name === n)).filter((r): r is (typeof references)[number] => !!r);
  const more = references.length - shown.length;
  return (
    <section className="hs wrap" id="people" aria-labelledby="people-h">
      <div className="hs__top">
        <p className="eyebrow">References</p>
        <h2 className="hs__h2" id="people-h">People I worked with</h2>
      </div>
      <ul className="hs-people">
        {shown.map((p) => (
          <li key={p.name}>
            <figure className="hs-person">
              <blockquote>“{p.text}”</blockquote>
              <figcaption>
                {p.img && <img src={p.img} alt="" width="48" height="48" loading="lazy" decoding="async" />}
                <span><b>{p.name}</b><small>{p.role}</small><small>{p.rel}</small>{p.translated && <small>Translated from Polish</small>}</span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
      {more > 0 && <a className="hs-link" href="about.html#references">{`${more} more people I worked with`}<Ph n="arrow-right" /></a>}
    </section>
  );
}

const initials = (n: string) => n.split(/\s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join('').toUpperCase();

/* About: every reference at once, in the order of the data and word for word. The people quoted on the Home get the wide
   cards. Someone without a photo gets initials. */
export function References() {
  return (
    <section className="rf wrap" id="references" aria-labelledby="references-h">
      <h2 className="h2" id="references-h">People I <mark>worked with</mark></h2>
      <ul className="rf-grid">
        {references.map((p, i) => (
          <li key={p.name} className={ON_HOME.includes(p.name) ? 'is-wide' : undefined}>
            <figure className="rf-card">
              <blockquote dir="auto">“{p.text}”</blockquote>
              <figcaption>
                {p.img ? <img src={p.img} alt="" width="56" height="56" loading="lazy" decoding="async" /> : <span className="rf-ini" aria-hidden="true">{initials(p.name)}</span>}
                <div>
                  <p><b id={`rf-${i}`}>{p.name}</b><a href={p.li} id={`rf-${i}-in`} aria-labelledby={`rf-${i}-in rf-${i}`} target="_blank" rel="noopener">LinkedIn<Ph n="arrow-up-right" /></a></p>
                  <small>{p.role}</small>
                  <small>{p.rel}</small>
                  {p.translated && <small>Translated from Polish</small>}
                </div>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  );
}
