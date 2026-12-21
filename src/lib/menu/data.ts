// What the menu holds. One list for the whole site: the React pages (apps/revolution-home) and the Astro pages render it
// with the same render.ts. Words are in English and looked up in src/data/revolution-i18n/<lang>.json. Addresses are the
// ones of the main domain; each side turns them into its own links.

/**
 * The pictures of the menu, in public/revolution/h/menu/<name>-light.webp and -dark.webp, 1120 × 882 (wrapped: 994 × 882, drawn by
 * apps/revolution-home/scripts/wrapped-pictures.mjs). `at` is the part that stays in view when the frame is narrower or lower than
 * the picture (object-position).
 */
export const COVERS = {
  calendar: '10% 30%',
  cost: '74% 100%',
  gauge: '50% 78%',
  keys: '50% 50%',
  layers: '9% 40%',
  markets: '60% 20%',
  pricing: '50% 78%',
  record: '25% 12%',
  score: '9% 0%',
  terminal: '10% 34%',
  versus: '50% 50%',
  wrapped: '100% 50%',
  year: '100% 25%',
} as const;
export type Cover = keyof typeof COVERS;

export interface MenuItem {
  t: string;
  d?: string;
  href: string;
  /** The picture shown while the item is pointed at. Without one the picture of the group stays. */
  cover?: Cover;
  /** A short word in a lime tag after the name: what is hot right now. At most one item of the menu carries it. */
  tag?: string;
}

export interface MenuGroup {
  k: 'solutions' | 'work' | 'insights';
  label: string;
  cover: Cover;
  main: { h: string; items: readonly MenuItem[]; all: MenuItem };
  side: { h: string; items: readonly MenuItem[] };
}

export const MENU: readonly MenuGroup[] = [
  {
    k: 'solutions',
    label: 'Solutions',
    cover: 'year',
    main: {
      h: 'What is broken?',
      items: [
        { t: 'Leads go cold', d: 'Replies drafted before the lead cools', href: '/solutions/leads-go-cold/' },
        { t: 'Ad budget leaks', d: 'Ad spend traced to pipeline', href: '/solutions/ad-budget-leaks/', cover: 'record' },
        { t: 'Funnel drops', d: 'Find the step that loses people', href: '/solutions/funnel-drops/', cover: 'pricing' },
        { t: 'Nobody trusts the number', d: 'Every team reads the same pipeline', href: '/solutions/nobody-trusts-the-number/', cover: 'gauge' },
        { t: 'The CRM is a mess', d: 'Duplicates, owners, stages', href: '/solutions/crm-is-a-mess/', cover: 'terminal' },
        { t: 'We need an internal tool', d: 'A small app your team runs', href: '/solutions/internal-tool/', cover: 'calendar' },
      ],
      all: { t: 'All solutions', href: '/solutions/' },
    },
    side: {
      h: 'Areas',
      items: [
        { t: 'GTM', href: '/gtm/', cover: 'keys' },
        { t: 'Marketing', href: '/marketing/', cover: 'record' },
        { t: 'Growth', href: '/growth/', cover: 'year' },
        { t: 'AI systems', href: '/ai-systems/', cover: 'layers' },
      ],
    },
  },
  {
    k: 'work',
    label: 'Work',
    cover: 'markets',
    main: {
      h: 'Companies',
      items: [
        { t: 'CodiLime', d: 'Which account to call first', href: '/work/codilime/', cover: 'gauge' },
        { t: 'GetResponse', d: 'What a customer hears after signing up', href: '/work/getresponse/' },
        { t: 'SentiOne', d: 'Five markets, one weekly rhythm', href: '/work/sentione/', cover: 'markets' },
        { t: 'mBank', d: 'Retail banking launches', href: '/work/mbank/' },
        { t: 'Tekhuset', d: 'An unknown brand loses at checkout', href: '/work/tekhuset/', cover: 'pricing' },
        { t: 'WebWave', d: 'From first visit to paid plan', href: '/work/webwave/', cover: 'year' },
      ],
      all: { t: 'All cases', href: '/work/' },
    },
    side: {
      h: 'My apps',
      items: [
        { t: 'Relora', href: '/app/?app=relora', cover: 'gauge' },
        { t: 'Spendra', href: '/app/?app=spendra', cover: 'record' },
        { t: 'Dacapo', href: '/app/?app=dacapo', cover: 'year' },
        { t: 'Woody', href: '/app/?app=woody', cover: 'terminal' },
      ],
    },
  },
  {
    k: 'insights',
    label: 'Insights',
    cover: 'score',
    main: {
      h: 'Read',
      items: [
        { t: 'The AI encyclopedia', d: 'Best result, best value, lowest price', href: '/models/', cover: 'score' },
        { t: 'AI Wrapped', d: 'How old are you with AI? One question, one picture', href: '/wrapped/', cover: 'wrapped', tag: 'Hot' },
        { t: 'Model comparisons', d: 'Head to head, scored on the work', href: '/compare/', cover: 'versus' },
        { t: 'Operator playbooks', d: 'What I run, step by step', href: '/insights/?cat=Operator%20Playbooks', cover: 'terminal' },
        { t: 'AI Espresso', d: 'One short note on what changed in AI', href: '/newsletter/', cover: 'cost' },
        { t: 'Library', d: 'Free tools, repos, prompts and demos', href: '/library/', cover: 'layers' },
        { t: 'Stack', d: 'The tools that power my CLI', href: '/stack/', cover: 'keys' },
        { t: 'Lekto', d: 'An AI course for GTM teams', href: '/apps/lekto/' },
      ],
      all: { t: 'All insights', href: '/insights/' },
    },
    side: {
      h: 'Latest',
      items: [
        { t: 'Claude Fable 5.2 vs GPT-6 Astra by effort level', href: '/insights/claude-fable-5-2-vs-gpt-6-astra/', cover: 'score' },
        { t: 'Lead scoring that survives contact with sales', href: '/insights/lead-scoring-that-survives-sales/', cover: 'gauge' },
      ],
    },
  },
];

/** The one plain link of the bar. */
export const ABOUT: MenuItem = { t: 'About', href: '/about/' };

/** What is hot on the site: one small link in the header bar of every page, both halves, with a lime `tag`. Set to null to take it
    down. It asks the question Wrapped answers (how old you are with AI, your AI age) in three lengths: `t` on a wide screen, `short` where the bar has some
    room (a phone included), and `xs`, the bare name, where it has little. `name` is the label of the click tracking (data-mp-cta)
    and the name on the first screen of the phone menu. The permanent entries, such as the encyclopedia of models, live in the menu,
    not here. */
export interface News { tag: string; name: string; t: string; short: string; xs: string; href: string }
export const NEWS: News | null = { tag: 'Hot', name: 'AI Wrapped', t: 'AI Wrapped: how old are you with AI?', short: 'Your AI age?', xs: 'Wrapped', href: '/wrapped/' };

/** Every word the menu shows, for the test that checks the translations. */
export const MENU_WORDS: readonly string[] = [
  ...MENU.flatMap((g) => [g.label, g.main.h, g.side.h, g.main.all.t, ...[...g.main.items, ...g.side.items].flatMap((i) => (i.d ? [i.t, i.d] : [i.t]))]),
  ABOUT.t, 'Main', 'Menu', 'Close', 'Back', 'Search', 'Language', 'Book a call', 'Switch to dark mode', 'Switch to light mode', 'Wojciech Luszczynski, home',
  ...(NEWS ? [NEWS.tag, NEWS.t, NEWS.short, NEWS.xs] : []),
  ...MENU.flatMap((g) => [...g.main.items, ...g.side.items].flatMap((i) => (i.tag ? [i.tag] : []))),
];
