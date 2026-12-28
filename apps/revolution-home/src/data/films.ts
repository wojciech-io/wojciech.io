/* The finished films of the problem pages (scene-film.tsx), by slug. l and d are light and dark for a wide window, lm and dm for a phone.
   A version that is not here shows its still. Kept out of the component, because the unit test reads it. */
export type FilmVersion = 'l' | 'd' | 'lm' | 'dm';
export const FILMS: Record<string, FilmVersion[]> = {
  'ad-budget-leaks': ['l', 'd'],
  'leads-go-cold': ['d'],
  'funnel-drops': ['d'],
  'nobody-trusts-the-number': ['d'],
  'crm-is-a-mess': ['d'],
  'internal-tool': ['d'],
};
