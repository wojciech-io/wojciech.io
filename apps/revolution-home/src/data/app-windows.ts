/* What the four app windows of the apps section say, on sample data. Each window is one scene (a number and a visual)
   and one decision on a card; every text that a decision changes comes as a pair, before and after. The numbers are the
   ones the rest of the Home uses: Daniel Park at 82, €680 a day, Generic software at €190. */
export const SPRITE = "<svg width=\"0\" height=\"0\" style=\"position:absolute\" aria-hidden=\"true\"><symbol id=\"ax-i-flask\" viewBox=\"0 0 24 24\"><path d=\"M9 4h6M10 4v5.5L5 19h14l-5-9.5V4M7.5 15h9\"/></symbol><symbol id=\"ax-i-check\" viewBox=\"0 0 24 24\"><path d=\"M5 12.5l4.5 4.5L19 7\"/></symbol><symbol id=\"ax-i-chev\" viewBox=\"0 0 24 24\"><path d=\"M9 6l6 6-6 6\"/></symbol><symbol id=\"ax-i-pause\" viewBox=\"0 0 24 24\"><path d=\"M9 6v12M15 6v12\"/></symbol><symbol id=\"ax-i-mail\" viewBox=\"0 0 24 24\"><path d=\"M4 6h16v12H4zM4 7l8 6 8-6\"/></symbol><symbol id=\"ax-m-relora\" viewBox=\"0 0 24 24\"><path d=\"M5 5.5h14v10h-6.5L8 19v-3.5H5z\" fill=\"currentColor\"/><path d=\"M9 10.5h6\" stroke=\"#0A0A0A\" stroke-width=\"2\" stroke-linecap=\"round\"/></symbol><symbol id=\"ax-m-adsai\" viewBox=\"0 0 24 24\"><path d=\"M5 14h3.5v5H5zM10.25 9h3.5v10h-3.5zM15.5 5H19v8.5h-3.5z\" fill=\"currentColor\"/><path d=\"M15.5 16.5H19\" stroke=\"currentColor\" stroke-width=\"2.2\"/></symbol><symbol id=\"ax-m-growth\" viewBox=\"0 0 24 24\"><path d=\"M7 9h7.5a4 4 0 0 1 0 8H9\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.6\" stroke-linecap=\"round\"/><path d=\"M10.5 5.2 6.4 9l4.1 3.8\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.6\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></symbol><symbol id=\"ax-m-woody\" viewBox=\"0 0 24 24\"><path d=\"M5 19C5 10.5 10.5 5 19 5c0 8.5-5.5 14-14 14z\" fill=\"currentColor\"/><path d=\"M6.5 17.5 13.5 10.5\" stroke=\"#0A0A0A\" stroke-width=\"1.8\" stroke-linecap=\"round\"/></symbol><symbol id=\"ax-i-lock\" viewBox=\"0 0 24 24\"><path d=\"M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3\"/></symbol></svg>";

export type Pair = [before: string, after: string];
export type Win = {
  title: string; crumb: Pair;
  /* the scene: what is counted, the number, the words after it, the remark on the right (late = soft orange) */
  label: string; n: Pair; unit: Pair; note?: Pair; late?: boolean;
  /* the decision: who or what, the question, the button, what it says once it is done */
  who: string; sub: string; ask: string; go: string; done: string;
  /* the line under the scene: the promise before, the result after */
  rule: Pair;
};

export const WINDOWS: Record<string, Win> = {
  relora: {
    title: 'Inbox', crumb: ['Draft ready', 'Sent'],
    label: 'Warmth', n: ['82', '82'], unit: ['/100', '/100'], note: ['Cools to 48 by 9 Dec without an answer', 'Holds at 87'], late: true,
    who: 'Daniel Park', sub: 'Eastgate Utilities', ask: 'Can you re-price it for 12 technicians?', go: 'Approve and send', done: 'Sent',
    rule: ['Nothing is sent until you approve.', 'Sent from your own inbox.'],
  },
  adsai: {
    title: 'Today', crumb: ['Fernwood, Google Ads', 'Fernwood, Google Ads'],
    label: 'Outside your segments', n: ['€166', '€36'], unit: ['of €680 today', 'of €490 today'],
    who: 'Generic software', sub: 'Google Ads', ask: 'Pause Generic software', go: 'Approve pause', done: 'Paused',
    rule: ['Google Ads stays as it is until you approve.', '€190 a day is free for your segments.'],
  },
  growth: {
    title: 'Why it changed', crumb: ['Return within 90 days', 'Return within 90 days'],
    label: 'New patients who came back', n: ['18.0%', '18.0%'], unit: ['24.8% a year ago', '24.8% a year ago'],
    who: 'Meta ads', sub: 'The biggest cause', ask: 'Cap Meta prospecting at 80%', go: 'Approve test', done: 'In test',
    rule: ['The test waits for your approval.', 'Starts Mon 7 Dec, result after 90 days.'],
  },
  woody: {
    title: 'Review', crumb: ['Fernwood · December', 'Fernwood · December'],
    label: 'Voice fit', n: ['96', '100'], unit: ['/100', '/100'],
    who: 'Newsletter', sub: 'Question 4', ask: 'One line sounds off', go: 'Approve and publish', done: 'Published',
    rule: ['Nothing is published until you approve.', 'Published with the new line.'],
  },
};

/* Spendra: today's euros, campaign by campaign, into field teams, studios, workspaces and outside of them */
export const SPEND: { n: string; to: [number, number, number, number] }[] = [
  { n: 'Competitor', to: [80, 90, 80, 30] },
  { n: 'Generic software', to: [20, 30, 10, 130] },
  { n: 'Brand Fernwood', to: [22, 70, 48, 0] },
  { n: 'Retargeting', to: [20, 30, 14, 6] },
];
export const INTO = ['Field teams', 'Studios', 'Workspaces', 'Outside your segments'];

/* Growth: what took the return rate from 24.8% to 18.0%, in percentage points */
export const CAUSES: [string, number][] = [['Meta ads', 2.5], ['Google', 1.6], ['Other channels', 1.4], ['Mix of services', 1.3]];
