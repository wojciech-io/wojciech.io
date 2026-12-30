/**
 * How sure the author is of a bet, in five plain steps. "65%" said little to readers, so the word leads and the number is
 * the footnote. The scale starts at a coin toss: a bet below 45 would be a bet on the opposite.
 */
export const LEVELS = [
  { from: 45, en: 'Coin toss', pl: 'Rzut monetą', de: 'Münzwurf', es: 'Cara o cruz', it: 'Testa o croce', dk: 'Plat eller krone', no: 'Mynt eller krone', jp: '五分五分', ar: 'احتمال متساوٍ' },
  { from: 55, en: 'Leaning yes', pl: 'Chyba tak', de: 'Eher ja', es: 'Quizá sí', it: 'Forse sì', dk: 'Måske', no: 'Kanskje', jp: 'たぶん', ar: 'ربما نعم' },
  { from: 65, en: 'Likely', pl: 'Raczej tak', de: 'Wahrscheinlich', es: 'Probable', it: 'Probabile', dk: 'Sandsynligt', no: 'Sannsynlig', jp: 'おそらく', ar: 'مرجّح' },
  { from: 75, en: 'Very likely', pl: 'Mocne tak', de: 'Sehr wahrscheinlich', es: 'Muy probable', it: 'Molto probabile', dk: 'Meget sandsynligt', no: 'Svært sannsynlig', jp: 'かなり確実', ar: 'مرجّح جداً' },
  { from: 85, en: 'Almost sure', pl: 'Prawie pewne', de: 'Fast sicher', es: 'Casi seguro', it: 'Quasi certo', dk: 'Næsten sikkert', no: 'Nesten sikkert', jp: 'ほぼ確実', ar: 'شبه مؤكد' },
] as const;

export type LevelLocale = Exclude<keyof (typeof LEVELS)[number], 'from'>;

/** 0 (coin toss) to 4 (almost sure). */
export function betLevel(odds: number): number {
  if (odds < LEVELS[0].from || odds > 99) throw new Error(`betLevel: ${odds} is off the scale, bet on the opposite instead`);
  return LEVELS.findLastIndex((l) => odds >= l.from);
}
export function levelWords(pathname: string): string[] {
  const first = pathname.split('/')[1] ?? '';
  const lang = (Object.hasOwn(LEVELS[0], first) && first !== 'from' ? first : 'en') as LevelLocale;
  return LEVELS.map((l) => l[lang]);
}
