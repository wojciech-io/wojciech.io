/* People on the Home: still quotes from decision makers, and a link to the rest on About
   (Wojciech, 15.12.2026, BENCHMARKI-STATUS 5.4; TRESC-HOME 4.4 and 5.9). Nothing moves on its own.
   The count in the link is the references on About minus the ones shown here, never a typed number.
   References is the other half: everyone in the data, on About. */
import './home-sections.css';
import './references.css';
import { references } from './data/about';
import { useLit } from './lit';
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
                {p.img && <img src={p.img} alt="" width="88" height="88" loading="lazy" decoding="async" />}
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
          <li><a className="rf-more" href={RECS} target="_blank" rel="noopener"><span><Ph n="arrow-up-right" /></span><b>All on LinkedIn</b></a></li>
        </ul>
      </div>
    </section>
  );
}
