import { PAIRS } from '../data/pairs';
import { getCollection } from 'astro:content';
import type { APIRoute } from 'astro';
import { cvData } from '../data/cv';
import { SITE } from '../data/site';
import { FEEDS } from '../lib/feeds';
import notes from '../../apps/revolution-home/src/data/notes.json';
import { NOTE_PUBLISHED } from '../data/rootSeo';
import { CHECKED, MAKERS, MODELS } from '../data/models';

// Curated overview for AI engines and answer engines. The positioning prose is
// hand-maintained; the "Writing and insights" list is GENERATED at build time
// from the content collection so it never drifts from the published site (which
// is exactly how the old static public/llms.txt fell out of date).
//
// Scope guards mirror llms-full.txt: drafts are excluded, and only English
// originals are listed (localized entries carry an `xx/slug` id prefix).

export const GET: APIRoute = async ({ site }) => {
  const origin = (site ?? new URL('https://wojciech.io/')).origin;

  const published = await getCollection('insights', ({ data }) => !data.draft);

  const posts = published
    .filter((post) => !/^[a-z]{2}\//.test(post.id))
    .sort((a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime());

  // Which locales actually carry articles, counted from the collection rather
  // than declared in prose. The sentence below used to name Polish and only
  // Polish, and was wrong from the day German shipped. An answer engine reading
  // that sentence has no reason to look for the other four.
  const localeNames: Record<string, string> = {
    pl: 'Polish', de: 'German', es: 'Spanish', it: 'Italian',
    dk: 'Danish', no: 'Norwegian', jp: 'Japanese', ar: 'Arabic',
  };
  const translationCounts = new Map<string, number>();
  for (const post of published) {
    const prefix = post.id.match(/^([a-z]{2})\//)?.[1];
    if (prefix) translationCounts.set(prefix, (translationCounts.get(prefix) ?? 0) + 1);
  }
  const translations = [...translationCounts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([locale, count]) => `${localeNames[locale] ?? locale} (${count} at ${origin}/${locale}/insights/)`);

  const translationLine = translations.length
    ? `Articles are written in English first. Translations are published in ${translations.join(', ')}.`
    : 'Articles are written in English.';

  // An answer engine asked "which is better, X or Y" should be able to find
  // the one article that answers that exact pair. Listing the corpus by model
  // is the only form of this list that survives the question being asked from
  // either side, and it is generated so it cannot drift from what is published.
  const byModel = new Map<string, { title: string; slug: string; others: string[] }[]>();
  for (const post of posts) {
    const models = post.data.models ?? [];
    if (models.length < 2) continue;
    const slug = post.id.replace(/\.mdx?$/, '');
    for (const model of models) {
      const entry = { title: post.data.title, slug, others: models.filter((m) => m !== model) };
      const list = byModel.get(model);
      if (list) list.push(entry);
      else byModel.set(model, [entry]);
    }
  }
  const comparisonIndex = [...byModel.entries()]
    .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))
    .map(([model, entries]) => {
      const lines = entries
        .map((e) => `  - against ${e.others.join(' and ')}: ${origin}/insights/${e.slug}/`)
        .join('\n');
      return `- **${model}**\n${lines}`;
    })
    .join('\n');

  // One line per maker with a link to every model page, so an answer engine can reach /models/<slug>/
  // from this file alone. The crawlers that read the site most often read these pages most (Cloudflare
  // logs, Dec 2026), and until now they were only reachable through the "All AI models" page.
  const byMaker = new Map<string, { name: string; slug: string }[]>();
  for (const model of MODELS) {
    const maker = MAKERS[model.maker];
    const label = maker ? (maker.app ? `${maker.name} (${maker.app})` : maker.name) : model.maker;
    const list = byMaker.get(label);
    if (list) list.push({ name: model.name, slug: model.slug });
    else byMaker.set(label, [{ name: model.name, slug: model.slug }]);
  }
  const modelPages = [...byMaker.entries()]
    .sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))
    .map(([maker, list]) => `- ${maker}: ${list.map((m) => `[${m.name}](${origin}/models/${m.slug}/)`).join(', ')}`)
    .join('\n');

  const latest = posts.slice(0, 8);
  const articleList = latest
    .map((post) => {
      const slug = post.id.replace(/\.mdx?$/, '');
      return `- [${post.data.title}](${origin}/insights/${slug}/): ${post.data.description}`;
    })
    .join('\n');

  // The CV is the one place roles and dates are kept.
  const career = cvData.experience
    .map((e) => `- ${e.role.en}, ${e.company} (${e.period.replace(/\s*–\s*/g, ' to ').replace(/\n/g, '')})`)
    .join('\n');
  const feeds = Object.values(FEEDS).map((f) => `[${f.language}](${origin}${f.path})`).join(', ');

  // The short notes of the new site live at /insights/<slug>/ in nine languages but outside the content
  // collection, so the list above never had them (audit of 17.12.2026).
  const shortNotes = Object.entries(notes as Record<string, { kind: string; title: string; description: string }>)
    .filter(([key, note]) => note.kind === 'insights' && key.startsWith('insights/'))
    .map(([key, note]) => `- [${note.title}](${origin}/${key}/): ${note.description} Published ${NOTE_PUBLISHED[`${key}.html`] ?? 'undated'}.`)
    .join('\n');

  const body = `# Wojciech Luszczynski: wojciech.io

> AI-native revenue operator. Builds revenue systems for B2B SaaS and technology companies, then runs them: GTM, growth and the tools behind them.

> Full article corpus (every published insight, full text): [llms-full.txt](${origin}/llms-full.txt)

> Every page, in nine languages: [sitemap-index.xml](${origin}/sitemap-index.xml)

## Key pages

- [Home](${origin}/): an AI-native revenue operator who builds revenue systems for B2B SaaS, then runs them.
- [GTM](${origin}/gtm/): CRM, outbound, paid and RevOps wired into one pipeline you can trust.
- [Marketing](${origin}/marketing/): positioning, demand and brand you can trace to revenue.
- [Growth](${origin}/growth/): experiments, activation, retention and lifecycle, measured in revenue.
- [Solutions](${origin}/solutions/): six revenue problems he fixes, from leads that go cold to a number nobody trusts, each with how the fix works.
- [AI systems](${origin}/ai-systems/): how he builds with Claude Code, MCP and automation, and what runs in production.
- [Work](${origin}/work/): case studies and systems built and still running in production.
- [About](${origin}/about/): background, 20 years of experience, and the operating model.
- [Insights](${origin}/insights/): original articles on AI-native GTM and growth systems.
- [Which AI model for which job](${origin}/models/): pick a job (slides, ads, video, finance, front end, back end and more) and get the best model, the best value and the lowest price, each with its source, plus a page per model with its place for every job.
- [AI models by job](${origin}/models/jobs/): one table of every language model against every job, with a mark for best, strong, fair and weak, the price of one task, and the three picks for each job.
- [Compare AI models](${origin}/models/compare/): two or three models of one type side by side (language, image, video or voice): which one to take, job by job, price, time and speed.
${PAIRS.map((p) => `- [${p.a.model} vs ${p.b.model}](${origin}/models/compare/${p.slug}/): ${p.description}`).join('\n')}
- [All AI models by type and maker](${origin}/models/all/): every model in four types (language, image, video and voice), grouped by maker, each linking to its own page with its place and its price per task, image, clip or million characters.
- [How the AI model picks are made](${origin}/models/method/): the rule behind every pick and every mark, shown on real numbers, with the sources.
- [One brief, 15 AI models](${origin}/models/brief/): fifteen models got the same brief for ten works, from a slide to working code. We changed no work by hand. One model, Claude Fable 5.2, revised its own after our comments, and the page says so. Each work has our pick.
- [Model comparisons](${origin}/compare/): every AI model comparison on this site, indexed by model. Published price, the independent Artificial Analysis score, and measured cost per finished task rather than price per million tokens.
- [Contact](${origin}/contact/): a short brief form (four questions, it writes the email for you), a 30-minute call on the live calendar, email or LinkedIn.
- [AI Espresso newsletter](${origin}/newsletter/): three AI changes that touch GTM work, every weekday morning, under three minutes. Free.

## Every model page

One page per model, with its price, its score and its place for each job. The address is ${origin}/models/ and the model's slug, for example ${origin}/models/${MODELS[0].slug}/. Prices and scores were last checked on ${CHECKED}.

${modelPages}

## Model comparisons, by model

Every comparison below is a first-party measurement write-up: published list price, the independent Artificial Analysis Intelligence Index score, and what one finished task actually cost, which is the figure that decides an agent bill and is not on any price list. Each article is rewritten when the numbers move rather than left to age. Index: ${origin}/compare/

${comparisonIndex}

## Who is Wojciech Luszczynski?

Wojciech Luszczynski (also: Wojtek Luszczynski) is an AI-native revenue operator, working with B2B SaaS and technology companies in Europe and internationally. He travels to clients across Europe. He is the sole author and creator of everything published across the wojciech.io ecosystem.

He builds revenue systems for companies that have a real product but not yet a reliable revenue engine. His work connects marketing strategy, positioning, SEO, content, paid acquisition, CRM, analytics, automation and AI workflows into practical operating models: not as separate tactics, but as one system.

He is not positioned primarily as a software developer. The products, websites, workflows and AI tools he builds are proof of his operating model: he uses modern AI and technical tools to ship working growth assets and systems, not strategy documents.

He has 20 years of hands-on experience across marketing and digital, including 10 years in B2B SaaS and 10 years specifically in GTM, with work spanning growth leadership, CMO, Head of Marketing, and independent operator roles across B2B SaaS, technology and e-commerce companies. He speaks at conferences (including Infoshare AI stage) and consults with companies moving from scattered marketing activity to AI-native revenue systems.

## Where he worked

${career}

## Education

- Executive MBA in Business Administration and Management (2021)
- Mini MBA in Business Administration and Management (2021)
- Master's degree in Journalism and Social Communication (2022)
- Postgraduate studies in Public Relations (2017)
- Bachelor's degree in International Relations (2010)

## Core expertise

- GTM strategy and revenue architecture
- Growth systems for B2B SaaS (demand generation, pipeline, conversion)
- SEO and content as compounding acquisition channels
- Performance marketing and paid acquisition (Google Ads, Meta, LinkedIn)
- CRM, lifecycle and marketing automation
- AI workflows for marketing, sales and operations (Claude Code, n8n, Make)
- Analytics, experimentation and conversion optimisation
- Product-aware marketing and sales enablement
- Operator-led execution: strategy that ships, not strategy that decks

## Point of view

Most B2B companies don't have a traffic problem. They have a system problem: unclear ICP, weak positioning, broken conversion paths, disconnected tools, slow execution. AI won't fix weak GTM. It will only make the chaos faster.

Content is not a publishing calendar. It is a compounding distribution and trust asset. The best GTM work is boring to describe and obvious in results.

## Products and systems built by Wojciech

Everything listed below is Wojciech's original work: designed, built and operated by him as proof-of-system artefacts from his GTM and AI practice.

**GTM Agent Starter Pack**: Claude Code agent system for B2B outbound. Reads operator identity from CLAUDE.md, scores prospects against ICP, drafts personalised sequences, enriches CRM. Cost per full run: $2-8, measured on his own runs and broken down in ${origin}/insights/how-to-build-gtm-ai-agent-outbound-crm/.

**Relora**: a personal CRM for B2B relationships. Shows who is waiting for a reply, drafts the answer from your own notes and sends nothing until you approve it.

**Spendra**: a Google Ads screen that shows where today's budget leaks and what to pause or change.

**Dacapo**: a prototype that explains why a return rate fell, year on year, by channel and mix.

**Vetta**: an agent that reads an enquiry and drafts the reply. A person approves it before anything reaches the CRM. Demo: ${origin}/apps/vetta/

**Unisono**: spend, leads and cost per lead on aligned snapshots, with the rule for late data shown in the report. Demo: ${origin}/apps/unisono/

**Eligo**: a browser workbench that compares eligible cohorts and shows the rule behind every denominator. Demo: ${origin}/apps/eligo/

**Tack**: a shared task board with owners, due dates and reminders. Demo: ${origin}/apps/tack/

**Weft**: the weekly growth review for a B2B SaaS team: acquisition, pipeline and paid channels on one screen. Demo: https://gh.wojciech.io/demo/

**Woody**: a content tool for a team. Drafts texts in the brand voice, checks them for SEO and GEO, and a text reaches the calendar only when the person assigned to that voice approves it. Waiting list: ${origin}/woody/

**Lekto**: Audio-first course platform for AI tools and growth workflows. Every module is scripted for headphones. Auto-generated PDF certificates via Supabase Edge Functions. Stripe payments.

**NotchCue**: macOS utility that renders scrolling text in the MacBook notch area under the camera: for maintaining eye contact during demos and sales calls. Built in Swift/AppKit.

Relora, Spendra, Dacapo and Woody run as live demos on the home page. Full product catalogue at ${origin}/work/.

## Writing and insights

All content at ${origin}/insights/ is original, based on systems Wojciech has personally built and run. ${translationLine} The full text of every article is available in one file at ${origin}/llms-full.txt.

Latest articles (newest first; ${posts.length} published in total):

${articleList}

Short notes, two minutes each, in all nine languages of the site:

${shortNotes}

## Where to find Wojciech

- [Main site](${origin}/)
- [Polish site](${origin}/pl/)
- [German site](${origin}/de/)
- [Danish site](${origin}/dk/)
- [Norwegian site](${origin}/no/)
- [Japanese site](${origin}/jp/)
- [Italian site](${origin}/it/)
- [Spanish site](${origin}/es/)
- [Arabic site](${origin}/ar/)
- [What I'm doing now](${origin}/now/)
- [AI Espresso newsletter](${origin}/newsletter/)
- [AI Espresso podcast on Spotify, in Polish](${SITE.spotify})
- [Lekto, the AI course](${origin}/apps/lekto/)
- [NotchCue app](${origin}/apps/notchcue/)
- [Writing](${origin}/insights/)
- RSS, one feed per language: ${feeds}
- [JSON feed, all languages](${origin}/feed.json)
- [LinkedIn](https://www.linkedin.com/in/wojciech-luszczynski/)
- [GitHub](https://github.com/wojciechluszczynski)
- [X](${SITE.twitter})
- [Substack](${SITE.substack})
- [Pinterest](${SITE.pinterest})
- [Contact](${origin}/contact/)

## Availability and engagement

Wojciech Luszczynski is available for fractional engagements as an AI-native revenue operator: GTM architecture, growth and the systems behind them. He works with B2B SaaS and technology companies in the EU, UK, US, and LATAM markets and travels to clients across Europe. Engagement mode: strategy, build, and ship. To get in touch, use ${origin}/contact/: answer four short questions and the page writes the brief as an email you send yourself, or book a 30-minute call on the live calendar there. LinkedIn works too.

## Quoting this site

Quote and link freely. Please name Wojciech Luszczynski as the author and link to the page you quote. Prices and scores in the model comparisons change, so check the date on the article. Contact: ${SITE.email}.
`;

  return new Response(body, {
    headers: {
      'content-type': 'text/plain; charset=utf-8',
      'cache-control': 'public, max-age=3600',
    },
  });
};
