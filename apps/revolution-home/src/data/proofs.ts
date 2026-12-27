/* The small interactive panels of the note pages, one per page, rebuilt as data (the case pages have case-scene.tsx; two solution pages show the two work panels).
   States and wording come from the previous pages (assets/motion/r8-work.js and assets/v4/note-proof.js);
   every value is fictional and every panel says so. */

export type Row = { k?: string; b: string; sub?: string; s?: string; on?: boolean; hot?: boolean };
export type Bar = { k: string; n: string; w: number; note?: string; hot?: boolean };
export type Stat = { n: string; l: string; tag?: string; late?: boolean };
export type State = {
  label?: string;            // tab text (mode 'tabs')
  go?: string;               // button text that leads out of this state (mode 'button')
  rows?: Row[]; bars?: Bar[]; stats?: Stat[]; line?: string;
  dots?: { a: number; n: number; o: number; fail: boolean };
  legend?: string[];
  meter?: number;
  read: string;
  foot?: [string, string];
  walk?: string[];           // read text for each row as it lights up on replay
};
export type Proof = { t: string; k: string; aria: string; cap?: string; mode: 'tabs' | 'button' | 'toggle' | 'approval'; toggle?: string; start?: number; states: State[]; draft?: string };

const feeds = (late: boolean): Row[] => [
  { b: 'Ads', sub: 'Refreshed 06:10', s: 'Current', on: true },
  { b: 'Web analytics', sub: 'Refreshed 06:12', s: 'Current', on: true },
  late ? { b: 'CRM', sub: 'Waiting for the export', s: 'Delayed', hot: true } : { b: 'CRM', sub: 'Refreshed 06:41', s: 'Current', on: true },
];

export const PROOFS: Record<string, Proof> = {
  'work/form-to-crm-handoff': {
    t: 'Handoff', k: 'One submission', aria: 'One form submission traced to a CRM record with an owner. Fictional values.', cap: 'Illustration with fictional data. Send the submission through again.', mode: 'button',
    states: [{
      go: 'Send the submission again',
      rows: [{ k: 'Form', b: 'Demo request, website', s: 'Received' }, { k: 'Fields', b: '6 of 6 mapped to the CRM', s: 'Mapped' }, { k: 'Owner', b: 'Picked by the routing rule', s: 'Assigned' }, { k: 'Event', b: 'form_submit recorded', s: 'Tracked', on: true }],
      read: 'One submission created one CRM record with one owner.',
      walk: ['Submitting a demo request on the website.', 'The form received it.', 'Six of six fields went to the matching CRM fields.', 'The routing rule picked the owner.', 'The measurement event was recorded.'],
      foot: ['Form to sales record', '1 record, 1 owner'],
    }],
  },  'work/multichannel-data-engine': {
    t: 'Feeds', k: '3 sources', aria: 'Source feeds with their own run state, one of them late. Fictional values.', cap: 'Illustration with fictional data. Deliver the late export and watch the snapshot.', mode: 'button',
    states: [
      { go: 'Deliver the CRM export', rows: feeds(true), read: 'The CRM export is late. Ads and web analytics keep their own refresh and their own snapshot.', foot: ['Snapshot, 3 Nov', 'Held back for the CRM'] },
      { go: 'Make the CRM late again', rows: feeds(false), read: 'The export arrived. Its snapshot is saved and the period validates.', foot: ['Snapshot, 3 Nov', 'Validated for the period'] },
    ],
  },  'insights/ai-review-before-crm-write': {
    t: 'Approval', k: 'Fictional draft · edit it and watch the approval', aria: 'A draft reply approved as version 3 for one action, the CRM note. Fictional values.', mode: 'approval',
    draft: 'Thanks for the details. You are comparing vendors this quarter, so I will send the integration list and ask when you plan to decide.',
    states: [{ read: 'Version 3 is approved for one action: the CRM note. Change one character in the draft.' }],
  },
  'insights/dashboard-with-late-data': {
    t: 'One dashboard', k: 'Fictional data · same window', aria: 'Spend, leads and cost per lead for one window. Fictional values.', mode: 'toggle', toggle: 'CRM a day late',
    states: [
      { stats: [{ n: '600', l: 'Spend, updated 08:00' }, { n: '24', l: 'Leads' }, { n: '25', l: 'Cost per lead' }], read: 'All three inputs cover the same window, so you can read the ratio.' },
      { stats: [{ n: '600', l: 'Spend, updated 08:00' }, { n: '24', l: 'Leads', tag: 'as of yesterday', late: true }, { n: '25', l: 'Cost per lead', tag: 'earlier snapshot', late: true }], read: 'Spend stands on its own with its timestamp. The ratio is marked, so nobody decides on it by accident.' },
    ],
  },
  'insights/find-ecommerce-friction': {
    t: 'Funnel', k: 'Fictional funnel · one period', aria: 'Funnel: 1,200 product views, 180 basket additions, 108 checkout starts, 72 orders. Fictional values.', mode: 'toggle', toggle: 'Show where to test first',
    states: [
      { bars: [{ k: 'Product views', n: '1,200', w: 100 }, { k: 'Basket additions', n: '180', w: 15, note: '15% of viewers' }, { k: 'Checkout starts', n: '108', w: 9, note: '60% of baskets' }, { k: 'Completed orders', n: '72', w: 6, note: 'about 67% of checkouts' }], read: 'Illustrative numbers, not a client result.' },
      { bars: [{ k: 'Product views', n: '1,200', w: 100 }, { k: 'Basket additions', n: '180', w: 15, note: '15% of viewers. Test here first.', hot: true }, { k: 'Checkout starts', n: '108', w: 9, note: '60% of baskets' }, { k: 'Completed orders', n: '72', w: 6, note: 'about 67% of checkouts' }], read: 'Illustrative numbers, not a client result.' },
    ],
  },
  'insights/keep-ownership-through-handoffs': {
    t: 'Integration brief for a new lead', k: 'Fictional card · column Review', aria: 'A card in the Review column with its owner and next action. Fictional values.', mode: 'toggle', toggle: 'Hand off',
    states: [
      { rows: [{ k: 'Status', b: 'Review' }, { k: 'Owner', b: 'Writer', s: 'Writer', on: true }, { k: 'Next action', b: 'Revise the intro after comments' }], read: 'The card is in Review, and the writer owns the next step. A status like “Waiting” wouldn’t say who.' },
      { rows: [{ k: 'Status', b: 'Review' }, { k: 'Owner', b: 'Editor', s: 'Editor', on: true }, { k: 'Next action', b: 'Check the claims and approve by Thursday' }], read: 'Still Review, new owner, new action. “Waiting” became “Sales owner to confirm integration scope on Thursday”.' },
    ],
  },
  'insights/measure-mature-cohorts': {
    t: 'Activation rate', k: 'Fictional sample · 200 users', aria: '200 users: 36 activated, 84 completed the window without activating, 80 still in observation', mode: 'toggle', toggle: 'Divide by all 200',
    states: [
      { stats: [{ n: '30%', l: '36 of 120, mature' }], dots: { a: 36, n: 84, o: 80, fail: false }, legend: ['Activated, 36', 'Window complete, did not activate, 84', 'Still in observation, 80'], read: '120 users completed the window and 36 activated, a mature rate of 30%. The 80 newer users stay their own group.' },
      { stats: [{ n: '18%', l: '36 of 200, a different question' }], dots: { a: 36, n: 84, o: 80, fail: true }, legend: ['Activated, 36', 'Window complete, did not activate, 84', 'Still in observation, 80'], read: 'Dividing 36 by all 200 gives 18%, which answers a different question.' },
    ],
  },
  'insights/overlap-safe-email-audiences': {
    t: 'Two sends', k: 'Fictional contact set', aria: 'Two sets: 300 onboarding candidates, 140 renewal candidates, 50 in both', mode: 'toggle', toggle: 'Priority to renewal',
    states: [
      { line: '300 onboarding candidates · 140 renewal candidates · 50 eligible for both', stats: [{ n: '300', l: 'sent onboarding' }, { n: '90', l: 'sent renewal' }], read: 'Onboarding has priority, so the 50 in both go to onboarding. 140 minus 50 is 90. Raw counts stay visible so a reviewer can reproduce the split.' },
      { line: '300 onboarding candidates · 140 renewal candidates · 50 eligible for both', stats: [{ n: '250', l: 'sent onboarding' }, { n: '140', l: 'sent renewal' }], read: 'Renewal has priority, so the 50 in both go to renewal. 300 minus 50 is 250. Raw counts stay visible so a reviewer can reproduce the split.' },
    ],
  },
};
