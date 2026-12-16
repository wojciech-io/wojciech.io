/* People on the Home: still quotes from decision makers, and a link to the rest on About
   (Wojciech, 15.12.2026, BENCHMARKI-STATUS 5.4; TRESC-HOME 4.4 and 5.9). Nothing moves on its own.
   The count in the link is the references on About minus the ones shown here, never a typed number. */
import './home-sections.css';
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
