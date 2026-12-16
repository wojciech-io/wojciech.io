/* The receipts: numbers from roles Wojciech held in house (TRESC-HOME 4.2, 4.4, 5.5 and benchmark change 6.1).
   At most two cards. The first confirmed number is the featured card, the second sits smaller next to it.
   A number shows only with status 'confirmed', which needs a definition, a period and a source. Until then the
   section renders nothing at all: no bracket, no "TBD", no empty slot. Today no number is confirmed (questions 1
   and 2), so this component returns null. The quote is optional and comes only from a decision maker.
   The third number of the PDF stays in Insights and gets no stand-in (question 3). */
import './home-sections.css';
import { Ph } from './ph';

type Receipt = {
  id: string;
  figure: string;
  metric: string;
  role: string;
  period: string | null;
  source: string | null;
  status: 'illustrative' | 'confirmed';
  quote: { text: string; name: string; title: string } | null;
  /* the company page (data/companies.ts); the /work cases stay anonymous (question 5) */
  story: string;
};

export const RECEIPTS: Receipt[] = [
  { id: 'sentione', figure: '+80%', metric: 'new customers at SentiOne', role: 'Global Head of Growth', period: null, source: null, status: 'illustrative', quote: null, story: 'work/sentione.html' },
  { id: 'tekhuset', figure: '+25%', metric: 'conversion in Nordic stores at Tekhuset', role: 'Chief Marketing Officer', period: null, source: null, status: 'illustrative', quote: null, story: 'work/tekhuset.html' },
];

export const shownReceipts = (all: Receipt[] = RECEIPTS) => all.filter((r) => r.status === 'confirmed' && r.period && r.source).slice(0, 2);

export function Receipts({ items = RECEIPTS }: { items?: Receipt[] }) {
  const shown = shownReceipts(items);
  if (!shown.length) return null;
  return (
    <section className="hs wrap" id="receipts" aria-labelledby="receipts-h">
      <div className="hs__top">
        <p className="eyebrow">Receipts</p>
        <h2 className="hs__h2" id="receipts-h">Results from roles I led</h2>
        <p className="hs__lede">Each number names the company, the period and the source.</p>
      </div>
      <div className={`hs-rcpts${shown.length === 1 ? ' is-one' : ''}`}>
        {shown.map((r, i) => (
          <figure key={r.id} className={`hs-rcpt${i === 0 ? ' is-lead' : ''}`}>
            <p className="hs-rcpt__n num"><b>{r.figure}</b> <span>{r.metric}</span></p>
            <p className="hs-rcpt__src">{r.period} · {r.role} · source: {r.source}</p>
            {r.quote && <blockquote className="hs-rcpt__q">“{r.quote.text}”</blockquote>}
            {r.quote && <figcaption className="hs-rcpt__by">{r.quote.name}, {r.quote.title}</figcaption>}
            <a className="hs-more" href={r.story}>Read the story<Ph n="arrow-right" /></a>
          </figure>
        ))}
      </div>
    </section>
  );
}
