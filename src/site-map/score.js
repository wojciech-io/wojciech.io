// Zasady punktacji. Każde kryterium zwraca [ile, powód]: 1 = całość, 0.5 = połowa, 0 = nic, null = nie dotyczy tej strony.
// Kryteria, które nie dotyczą strony, wypadają z obu stron ułamka, więc wynik zawsze mieści się w skali 0 do 100.
export const SHORT = ['ai-review-before-crm-write','dashboard-with-late-data','evaluate-ai-search-visibility','find-ecommerce-friction','keep-ownership-through-handoffs','measure-mature-cohorts','overlap-safe-email-audiences'].map(s => `/insights/${s}/`);
export const HUBS = ['/models/','/models/all/','/models/compare/','/models/jobs/','/models/method/'];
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

export const CRIT = {
  seo: [
    {id:'title', w:20, name:'Długość tytułu', rule:'30 do 65 znaków, po japońsku 20 do 45, po arabsku 25 do 65. Trochę poza zakresem: połowa.',
      f:r => { const q = lim(r).t; return [range(r.tn,q), `${zn(r.tn)}, cel ${q[1]} do ${q[2]}`]; }},
    {id:'desc', w:20, name:'Długość opisu', rule:'70 do 165 znaków, po japońsku 35 do 90, po arabsku 55 do 150. Trochę poza zakresem: połowa.',
      f:r => { const q = lim(r).d, n = [...r.d].length; return [range(n,q), `${zn(n)}, cel ${q[1]} do ${q[2]}`]; }},
    {id:'inlinks', w:20, name:'Linki do tej strony', rule:'Co najmniej 3 inne strony linkują do niej w treści. Jedna lub dwie: połowa. Menu i stopka się nie liczą. Nie dotyczy strony głównej.',
      f:r => r.p === '/' ? null : [r.i > 2 ? 1 : r.i ? .5 : 0, `${num(r.i,'strona linkuje','strony linkują','stron linkuje')} w treści`]},
    {id:'text', w:15, name:'Ilość treści', rule:'Artykuł co najmniej 3000 znaków, inna strona 1200. Połowa progu: połowa punktów. Po japońsku próg jest o połowę niższy, po arabsku o 10%. Nie dotyczy kontaktu i newslettera.',
      f:r => { if (['/contact/','/newsletter/'].includes(r.p)) return null; const m = Math.round((isArt(r) ? 3000 : 1200) * lim(r).k); return [r.c >= m ? 1 : r.c >= m/2 ? .5 : 0, `${zn(r.c)}, cel ${m}`]; }},
    {id:'outlinks', w:10, name:'Linki do innych stron', rule:'Co najmniej 3 linki w treści do innych stron wojciech.io. Jeden lub dwa: połowa. Nie dotyczy kontaktu, newslettera i Wrapped.',
      f:r => oneTask(r) ? null : [r.o > 2 ? 1 : r.o ? .5 : 0, num(r.o,'link','linki','linków') + ' w treści']},
    {id:'lang', w:10, name:'Język zgodny z adresem', rule:'Język zapisany w kodzie strony pasuje do adresu.',
      f:r => [r.ok, r.ok ? `w kodzie ${r.hl}` : `adres angielski, a w kodzie ${r.hl}`]},
    {id:'crumbs', w:5, name:'Okruszki w danych', rule:'Dane strukturalne pokazują miejsce strony w serwisie. Nie dotyczy strony głównej.',
      f:r => r.p === '/' ? null : [r.bc, r.bc ? 'są' : 'brak']}
  ],
  geo: [
    {id:'kind', w:25, name:'Dane o rodzaju strony', rule:'Dane strukturalne mówią, czym jest strona, na przykład artykułem, usługą albo listą. Ogólne dane, które ma każda strona, się nie liczą. Nie dotyczy strony głównej.',
      f:r => r.p === '/' ? null : [r.k.length ? 1 : 0, r.k.length ? r.k.join(', ') : 'tylko ogólne dane, takie same jak na każdej stronie']},
    {id:'sources', w:20, name:'Źródła zewnętrzne', rule:'Co najmniej 2 linki do cudzych źródeł. Jeden: połowa. Dotyczy tylko artykułów, porównań i strony o metodzie. Udostępnianie, kalendarz i własny LinkedIn się nie liczą.',
      f:r => isArt(r) || r.p === '/compare/' || r.p === '/models/method/' ? [r.s > 1 ? 1 : r.s ? .5 : 0, num(r.s,'źródło','źródła','źródeł')] : null},
    {id:'faq', w:15, name:'Pytania i odpowiedzi', rule:'Dane FAQPage. Same pytania w treści, co najmniej 3, bez tych danych: połowa. Dotyczy artykułów, usług, rozwiązań i pojedynczych modeli.',
      f:r => isArt(r) || isModel(r) || isService(r) ? [r.faq ? 1 : r.q > 2 ? .5 : 0, r.faq ? 'są, z danymi FAQPage' : r.q > 2 ? 'pytania są w treści, brak danych FAQPage' : 'brak'] : null},
    {id:'date', w:15, name:'Data aktualizacji w danych', rule:'Dane strukturalne podają datę zmiany. Dotyczy artykułów, modeli, porównań, materiałów oraz stron Now i Stack.',
      f:r => isArt(r) || /^\/(models|compare|resources|now|stack)\//.test(r.p) ? [r.dm ? 1 : 0, r.dm || 'brak'] : null},
    {id:'cite', w:15, name:'Podział na śródtytuły', rule:'Najwyżej 600 znaków na jeden nagłówek, po japońsku 300, po arabsku 540. Do 1000 znaków (500 i 900): połowa.',
      f:r => { const n = Math.round(r.c / Math.max(1,r.hn)), k = lim(r).k; return [n <= 600*k ? 1 : n <= 1000*k ? .5 : 0, `średnio ${zn(n)} na nagłówek`]; }}
  ]
};
export function score(r, set) {
  let got = 0, max = 0;
  const parts = CRIT[set].map(c => { const v = c.f(r); if (!v) return {c, na:true}; got += v[0]*c.w; max += c.w; return {c, got:v[0]*c.w, why:v[1]}; });
  return {n: Math.round(100*got/max), got, max, parts};
}
