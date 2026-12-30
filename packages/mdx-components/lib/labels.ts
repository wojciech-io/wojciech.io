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
  yes: { en: 'Yes', pl: 'Tak', de: 'Ja', es: 'Sí', it: 'Sì', dk: 'Ja', no: 'Ja', jp: 'はい', ar: 'نعم' },
  no: { en: 'No', pl: 'Nie', de: 'Nein', es: 'No', it: 'No', dk: 'Nej', no: 'Nei', jp: 'いいえ', ar: 'لا' },
  agree: { en: 'bets where you agree with me', pl: 'zakładów, w których się zgadzamy', de: 'Wetten, bei denen Sie mir zustimmen', es: 'apuestas en las que coincides conmigo', it: 'scommesse su cui sei d’accordo con me', dk: 'væddemål, hvor du er enig med mig', no: 'veddemål der du er enig med meg', jp: 'あなたと私の予想が一致した数', ar: 'رهانات تتفق فيها معي' },
  copyBets: { en: 'Copy my answers', pl: 'Skopiuj odpowiedzi', de: 'Antworten kopieren', es: 'Copiar respuestas', it: 'Copia le risposte', dk: 'Kopiér mine svar', no: 'Kopier svarene mine', jp: '回答をコピー', ar: 'انسخ إجاباتي' },
  copied: { en: 'Copied', pl: 'Skopiowane', de: 'Kopiert', es: 'Copiado', it: 'Copiato', dk: 'Kopieret', no: 'Kopiert', jp: 'コピーしました', ar: 'تم النسخ' },
  myBets: { en: 'My bets for 2027', pl: 'Moje zakłady na 2027', de: 'Meine Wetten für 2027', es: 'Mis apuestas para 2027', it: 'Le mie scommesse per il 2027', dk: 'Mine væddemål for 2027', no: 'Mine veddemål for 2027', jp: '2027年の私の予想', ar: 'رهاناتي لعام 2027' },
  outOf: { en: '{n} out of 100', pl: '{n} na 100', de: '{n} von 100', es: '{n} de 100', it: '{n} su 100', dk: '{n} ud af 100', no: '{n} av 100', jp: '100のうち{n}', ar: '{n} من 100' },
  sure: { en: 'How sure I am', pl: 'Jak bardzo jestem pewien', de: 'Wie sicher ich bin', es: 'Qué tan seguro estoy', it: 'Quanto sono sicuro', dk: 'Hvor sikker jeg er', no: 'Hvor sikker jeg er', jp: '私の確信度', ar: 'مدى ثقتي' },
  today: { en: 'Today', pl: 'Dziś', de: 'Heute', es: 'Hoy', it: 'Oggi', dk: 'I dag', no: 'I dag', jp: '現在', ar: 'اليوم' },
  winAt: { en: 'I win at', pl: 'Wygrywam, gdy', de: 'Ich gewinne bei', es: 'Gano con', it: 'Vinco con', dk: 'Jeg vinder ved', no: 'Jeg vinner ved', jp: '的中の条件', ar: 'أكسب عند' },
  pause: { en: 'Pause the animation', pl: 'Zatrzymaj animację', de: 'Animation anhalten', es: 'Pausar la animación', it: 'Metti in pausa l’animazione', dk: 'Sæt animationen på pause', no: 'Sett animasjonen på pause', jp: 'アニメーションを一時停止', ar: 'إيقاف الحركة مؤقتًا' },
  play: { en: 'Play the animation', pl: 'Uruchom animację', de: 'Animation starten', es: 'Reproducir la animación', it: 'Avvia l’animazione', dk: 'Afspil animationen', no: 'Spill av animasjonen', jp: 'アニメーションを再生', ar: 'تشغيل الحركة' },
} as const;

export type BoxLabel = keyof typeof LABELS;
export type LabelLocale = keyof (typeof LABELS)['takeaway'];

export function boxLabel(kind: BoxLabel, pathname: string): string {
  const first = pathname.split('/')[1] ?? '';
  const names: Record<string, string> = LABELS[kind];
  return Object.hasOwn(names, first) ? names[first] : names.en;
}
