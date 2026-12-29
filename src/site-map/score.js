// Czego brakuje na stronie. Kryterium zwraca [ile, powód]: 1 = jest, 0.5 = częściowo, 0 = brak, null = nie dotyczy tej strony.
export const SHORT = ['ai-review-before-crm-write','dashboard-with-late-data','evaluate-ai-search-visibility','find-ecommerce-friction','keep-ownership-through-handoffs','measure-mature-cohorts','overlap-safe-email-audiences'].map(s => `/insights/${s}/`);
export const HUBS = ['/models/','/models/all/','/models/compare/','/models/jobs/','/models/method/','/models/connect/'];
const isArt = r => r.p.startsWith('/insights/') && r.p !== '/insights/';
export const isPair = p => /^\/models\/compare\/.+/.test(p);
const isModel = r => r.p.startsWith('/models/') && !HUBS.includes(r.p) && !isPair(r.p);
const isService = r => ['/gtm/','/growth/','/marketing/','/ai-systems/'].includes(r.p) || (r.p.startsWith('/solutions/') && r.p !== '/solutions/');
const oneTask = r => ['/contact/','/newsletter/','/wrapped/'].includes(r.p);
// Japoński i arabski mają własne progi: ten sam sens zajmuje tam mniej znaków.
const LIM = {
  jp: {t:[15,20,45,55], d:[25,35,90,110], k:.5},
  ar: {t:[18,25,65,75], d:[40,55,150,170], k:.9},
  x:  {t:[18,30,65,75], d:[50,70,165,185], k:1}
};
const lim = r => LIM[r.l] || LIM.x;
const range = (n,[a,b,c,d]) => n >= b && n <= c ? 1 : n >= a && n <= d ? .5 : 0;
export const num = (n,one,few,many) => `${n} ${n === 1 ? one : n % 10 > 1 && n % 10 < 5 && (n % 100 < 12 || n % 100 > 14) ? few : many}`;
const zn = n => num(n,'znak','znaki','znaków');

const CRIT = [
    {id:'title', f:r => { const q = lim(r).t; return [range(r.tn,q), `${zn(r.tn)}, cel ${q[1]} do ${q[2]}`]; }},
    {id:'desc', f:r => { const q = lim(r).d, n = [...r.d].length; return [range(n,q), `${zn(n)}, cel ${q[1]} do ${q[2]}`]; }},
    {id:'inlinks', f:r => r.p === '/' ? null : [r.i > 2 ? 1 : r.i ? .5 : 0, `${num(r.i,'strona linkuje','strony linkują','stron linkuje')} w treści`]},
    {id:'text', f:r => { if (['/contact/','/newsletter/'].includes(r.p)) return null; const m = Math.round((isArt(r) ? 3000 : 1200) * lim(r).k); return [r.c >= m ? 1 : r.c >= m/2 ? .5 : 0, `${zn(r.c)}, cel ${m}`]; }},
    {id:'outlinks', f:r => oneTask(r) ? null : [r.o > 2 ? 1 : r.o ? .5 : 0, num(r.o,'link','linki','linków') + ' w treści']},
    {id:'lang', f:r => [r.ok, r.ok ? `w kodzie ${r.hl}` : `adres angielski, a w kodzie ${r.hl}`]},
    {id:'crumbs', f:r => r.p === '/' ? null : [r.bc, r.bc ? 'są' : 'brak']},
    {id:'kind', f:r => r.p === '/' ? null : [r.k.length ? 1 : 0, r.k.length ? r.k.join(', ') : 'tylko ogólne dane, takie same jak na każdej stronie']},
    {id:'sources', f:r => isArt(r) || r.p === '/compare/' || r.p === '/models/method/' ? [r.s > 1 ? 1 : r.s ? .5 : 0, num(r.s,'źródło','źródła','źródeł')] : null},
    // Krótkie notatki opisują jeden krok i nie mają pytań: dopisane na siłę powtarzałyby treść.
    {id:'faq', f:r => SHORT.includes(r.p) ? null : isArt(r) || isModel(r) || isService(r) ? [r.faq ? 1 : r.q > 2 ? .5 : 0, r.faq ? 'są, z danymi FAQPage' : r.q > 2 ? 'pytania są w treści, brak danych FAQPage' : 'brak'] : null},
    {id:'date', f:r => isArt(r) || /^\/(models|compare|resources|now|stack)\//.test(r.p) ? [r.dm ? 1 : 0, r.dm || 'brak'] : null},
    {id:'cite', f:r => { const n = Math.round(r.c / Math.max(1,r.hn)), k = lim(r).k; return [n <= 600*k ? 1 : n <= 1000*k ? .5 : 0, `średnio ${zn(n)} na nagłówek`]; }}
];
export const GAPS = {faq:'FAQ w danych',sources:'Źródła',kind:'Rodzaj strony w danych',date:'Data w danych',inlinks:'Linki do strony',outlinks:'Linki ze strony',text:'Treść',cite:'Śródtytuły',title:'Tytuł',desc:'Opis',lang:'Język w kodzie',crumbs:'Okruszki'};
/** Braki jednej wersji strony. Częściowe FAQ (pytania w treści, bez danych) też jest brakiem, bo zostało do zrobienia. */
export const gaps = r => CRIT.flatMap(c => { const v = c.f(r); return v && (!v[0] || (c.id === 'faq' && v[0] < 1)) ? [{id:c.id,why:v[1]}] : []; });
