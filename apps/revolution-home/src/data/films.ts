/* The finished films of the problem pages, the company pages and About (scene-film.tsx), by slug. l and d are light and dark for a wide window, lm and dm for a phone.
   A version that is not here shows its still. Kept out of the component, because the unit test reads it. */
export type FilmVersion = 'l' | 'd' | 'lm' | 'dm';
export const FILMS: Record<string, FilmVersion[]> = {
  'ad-budget-leaks': ['l', 'd', 'lm', 'dm'],
  'leads-go-cold': ['l', 'd', 'lm', 'dm'],
  'funnel-drops': ['l', 'd'],
  'nobody-trusts-the-number': ['l', 'd'],
  'crm-is-a-mess': ['d'],
  'internal-tool': ['d'],
  tekhuset: ['l', 'd', 'lm', 'dm'],
  codilime: ['l', 'd', 'lm', 'dm'],
  webwave: ['l', 'd', 'lm', 'dm'],
  sentione: ['l', 'd', 'lm', 'dm'],
  getresponse: ['l', 'd', 'lm', 'dm'],
  'gi-group': ['l', 'd', 'lm', 'dm'],
  'lilla-house': ['l', 'd', 'lm', 'dm'],
  moliera2: ['l', 'd', 'lm', 'dm'],
  'marquard-media': ['l', 'd', 'lm', 'dm'],
  'city-of-lodz': ['l', 'd', 'lm', 'dm'],
  about: ['l', 'd'],
};

/* Scenes that fill the first screen (a company page): the still is there once more at 2880 px (<name>-l-2x.webp), and the phone version is 3:5. */
export const FULL = new Set(['tekhuset', 'codilime', 'webwave', 'sentione', 'getresponse', 'gi-group', 'lilla-house', 'moliera2', 'marquard-media', 'city-of-lodz']);
/* How tall the subject of a company scene stands, in vw from the bottom, where it is taller than the usual 28.5: the text is set wider and ends above it. */
export const SUBJECT: Record<string, number> = { 'lilla-house': 34.5, moliera2: 32, 'marquard-media': 31.5, 'city-of-lodz': 30 };

/* The two lines over each film: what goes wrong, then what changes and the second at which the film shows it.
   A company page has none: its title stands on the scene (company.tsx). */
export const LINES: Record<string, { problem: string; fix: string; at: number }> = {
  'ad-budget-leaks': { problem: 'Two campaigns burn money.', fix: 'One sells. Keep that one.', at: 2.4 },
  'leads-go-cold': { problem: 'A lead waits for a reply.', fix: 'Now a draft is ready in an hour.', at: 3.3 },
  'funnel-drops': { problem: 'Everyone gets stuck at one step.', fix: 'Fix it and they move on.', at: 1.4 },
  'nobody-trusts-the-number': { problem: 'Three tools, three numbers.', fix: 'One report, one number.', at: 2 },
  'crm-is-a-mess': { problem: 'Duplicates nobody owns.', fix: 'One record, one owner.', at: 3 },
  'internal-tool': { problem: 'The ready-made tool does not fit.', fix: 'I build one that does.', at: 2 },
  about: { problem: 'I started in a city hall press room.', fix: 'Then came SaaS growth in five markets.', at: 3.4 },
};
