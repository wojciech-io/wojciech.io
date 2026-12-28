/* Cases on the Home: three cards, filtered by the role (TRESC-HOME 4.1 and 5.4, benchmark change 6.1.3).
   The result is the card headline and the case name drops to a small label. Every line is taken from what the
   case pages under /work already publish: no numbers, no company names (question 5). Lifecycle interventions
   (a take-home) and Content studio (a redirect to Woody) stay off the Home (question 7). */
import './home-sections.css';
import { Cover } from './covers';
import { tag } from './track';
import { ROLE_LABEL, useRole, type RoleId } from './role';

/* `pic` is a cover that shows this very problem or its result (covers.tsx) */
type Case = { slug: string; pic: string; t: string; status: string; result: string; problem: string; built: string };

const CASES: Record<string, Case> = {
  handoff: { slug: 'form-to-crm-handoff', pic: 'b2b-crm-revenue-operations-system-guide', t: 'Form-to-CRM handoff', status: 'In use',
    result: 'Each submission becomes one CRM record with one owner.',
    problem: 'Forms arrive in a shared inbox and nobody knows who owns them.',
    built: 'One flow from form field to CRM record, owner, and tracking event.' },
  funnel: { slug: 'ecommerce-funnel-diagnosis', pic: 'page-funnel-drops', t: 'Ecommerce funnel diagnosis', status: 'Delivered',
    result: 'The first test targets the step from product page to cart.',
    problem: 'Traffic is fine. Orders are not. Where do people stop?',
    built: 'A step-by-step funnel from product page to order.' },
  engine: { slug: 'multichannel-data-engine', pic: 'page-nobody-trusts-the-number', t: 'Multichannel data engine', status: 'In use',
    result: 'Every report reads one mapping. A late feed stays in its own lane.',
    problem: 'Every channel reports its own number and none of them add up.',
    built: 'One reporting model across independent feeds, with a run state per source.' },
  landing: { slug: 'industry-landing-pages', pic: 'resource-page-optimizer', t: 'Industry landing pages', status: 'Documented rollout',
    result: 'Each segment has its own page, measured the same way.',
    problem: 'One product page tries to answer every segment and answers none.',
    built: 'A page per segment with one structure and one tracked next step.' },
  migration: { slug: 'website-migration', pic: 'enterprise-website-replatform-without-losing-pipeline', t: 'Website migration', status: 'Documented rollout',
    result: 'Every old URL has a live successor, released in batches.',
    problem: 'We are changing the site and cannot afford to lose the pipeline.',
    built: 'A URL inventory, a redirect map and readiness checks by page group.' },
  rebuild: { slug: 'saas-website-rebuild', pic: 'wordpress-to-astro-workers-visual-editor', t: 'Website rebuild with a visual editor', status: 'Live',
    result: 'The team edits on the page, and one approved release goes live.',
    problem: 'Every edit waits for a developer, and the site is slow on phones.',
    built: 'A static site with an on-page editor, a tested redirect map, and releases you can roll back.' },
  ledger: { slug: 'tool-cost-ledger', pic: 'saas-tool-costs-ledger-growth-dashboard', t: 'Tool cost ledger and growth dashboard', status: 'In use',
    result: 'Every tool is one monthly line, checked against the books.',
    problem: 'Nobody knows what our software costs a month, or which growth number is right.',
    built: 'A cost ledger that updates only after a person applies the entries, and a dashboard with a definition for every number.' },
};

/* the three cards per filter, in page order (TRESC-HOME 4.1) */
const PICK: Record<RoleId | 'all', string[]> = {
  all: ['handoff', 'funnel', 'engine'],
  founder: ['funnel', 'engine', 'landing'],
  sales: ['handoff', 'landing', 'engine'],
  marketing: ['funnel', 'landing', 'migration'],
  revops: ['handoff', 'engine', 'landing'],
};
const FILTERS: [RoleId | null, string][] = [[null, 'All'], ...(Object.entries(ROLE_LABEL) as [RoleId, string][])];

/* `full` is the Cases page: every case until a role is picked, and no link to itself */
export function Cases({ full = false }: { full?: boolean }) {
  const [role, setRole] = useRole();
  const cards = full && !role ? Object.values(CASES) : PICK[role ?? 'all'].map((k) => CASES[k]);
  return (
    <section className={`hs wrap${full ? ' hs--full' : ''}`} id="cases" aria-labelledby="cases-h">
      <div className="hs__top hs__top--row">
        <div>
          {!full && <p className="eyebrow">Cases</p>}
          <h2 className="hs__h2" id="cases-h">Problems I fixed and what changed</h2>
        </div>
        <div className="hs-filter" role="group" aria-label="Show cases for">
          {FILTERS.map(([id, label]) => (
            <button key={label} type="button" aria-pressed={role === id} onClick={() => setRole(id)}>{label}</button>
          ))}
        </div>
      </div>
      <ul className="hs-cases" aria-live="polite">
        {cards.map((c) => (
          <li key={c.slug}>
            <a className="hs-case" href={`work/${c.slug}.html`} {...tag('Case', full ? 'cases_problems' : 'home_cases')}>
              <Cover id={c.pic} className="hs-case__pic" sizes="(max-width: 899px) 92vw, 448px" />
              <span className="hs-case__k">{c.t}</span>
              <h3 className="hs-case__h">{c.result}</h3>
              <dl className="hs-case__dl">
                <div><dt>Problem</dt><dd>“{c.problem}”</dd></div>
                <div><dt>Built</dt><dd>{c.built}</dd></div>
              </dl>
              <span className="hs-case__ft"><em className="hs-tag">{c.status}</em></span>
            </a>
          </li>
        ))}
      </ul>
      {!full && <a className="hs-link" href="cases.html">All cases</a>}
    </section>
  );
}
