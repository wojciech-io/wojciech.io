/**
 * The label a box shows when the article gives it no title, in the language of the page.
 * The language comes from the address (/dk/insights/...), so every article gets it without a prop.
 */
const LABELS = {
  takeaway: { en: 'Key takeaway', pl: 'Najważniejsze', de: 'Das Wichtigste', es: 'Lo esencial', it: 'In sintesi', dk: 'Det vigtigste', no: 'Det viktigste', jp: '要点', ar: 'الخلاصة' },
  warning: { en: 'Watch out', pl: 'Uwaga', de: 'Achtung', es: 'Atención', it: 'Attenzione', dk: 'Pas på', no: 'Pass på', jp: '注意', ar: 'انتبه' },
  result: { en: 'Result', pl: 'Wynik', de: 'Ergebnis', es: 'Resultado', it: 'Risultato', dk: 'Resultat', no: 'Resultat', jp: '結果', ar: 'النتيجة' },
  tip: { en: 'Tip', pl: 'Wskazówka', de: 'Tipp', es: 'Consejo', it: 'Consiglio', dk: 'Tip', no: 'Tips', jp: 'ヒント', ar: 'نصيحة' },
  check: { en: 'Confirmed', pl: 'Potwierdzone', de: 'Bestätigt', es: 'Confirmado', it: 'Confermato', dk: 'Bekræftet', no: 'Bekreftet', jp: '確認済み', ar: 'مؤكد' },
  up: { en: 'Up', pl: 'W górę', de: 'Steigt', es: 'Sube', it: 'In aumento', dk: 'Op', no: 'Opp', jp: '上がる', ar: 'يرتفع' },
  down: { en: 'Down', pl: 'W dół', de: 'Sinkt', es: 'Baja', it: 'In calo', dk: 'Ned', no: 'Ned', jp: '下がる', ar: 'ينخفض' },
} as const;

export type BoxLabel = keyof typeof LABELS;
export type LabelLocale = keyof (typeof LABELS)['takeaway'];

export function boxLabel(kind: BoxLabel, pathname: string): string {
  const first = pathname.split('/')[1] ?? '';
  const names: Record<string, string> = LABELS[kind];
  return Object.hasOwn(names, first) ? names[first] : names.en;
}
