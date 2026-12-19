/* The stack as a tree, on /stack/ (19.12.2026, it replaced the slide deck): one root with the rule everything runs by,
   four branches in the order work flows through them, each saying what it does and why it is there, and under each the
   tools that do it, as keys. The tools come from the same list as the cards below, so the tree and the list never
   disagree; what each tool is for stays on its card. */
import './keys.css';
import './stack-map.css';
import { type ComponentType } from 'react';
import { Plate } from './toolkit';

type Branch = { cat: string; role: string; why: string };
const BRANCHES: Branch[] = [
  { cat: 'Build and host', role: 'Where people arrive', why: 'The site and the apps a buyer opens. They load fast and handle sign-in and payments on hosted services.' },
  { cat: 'Data and analytics', role: 'What people do', why: 'What they read, where they stop and what breaks, measured only after they agree to it.' },
  { cat: 'AI models and agents', role: 'The work', why: 'Agents read the signals, research the account and draft the next step.' },
  { cat: 'GTM and CRM', role: 'The pipeline', why: 'Outreach goes out in small batches, and every deal keeps one owner and one next step.' },
];

export function StackMap({ tools, Mark }: { tools: { n: string; cat: string }[]; Mark: ComponentType<{ n: string }> }) {
  return (
    <section className="wrap st" aria-labelledby="st-h">
      <p className="y-kick">How it fits</p>
      <h2 id="st-h">One stack, four jobs</h2>
      <div className="st-tree">
        <div className="st-root">
          <p className="st-root__n">{tools.length} tools</p>
          <p>An agent drafts, a person approves. Nothing reaches a customer before that yes.</p>
        </div>
        <ol className="st-branches">
          {BRANCHES.map((b) => (
            <li key={b.cat} className="st-branch">
              <div className="st-node">
                <p className="st-role">{b.role}</p>
                <h3>{b.cat}</h3>
                <p className="st-why">{b.why}</p>
              </div>
              <ul className="st-leaves">
                {tools.filter((t) => t.cat === b.cat).map((t) => (
                  <li key={t.n}><Plate n={t.n} Mark={Mark} /><span>{t.n}</span></li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
