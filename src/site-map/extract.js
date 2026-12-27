// Czyta jedną stronę z jej HTML. Ten sam kod działa przy budowaniu (pliki z dist) i w przeglądarce (żywa strona).
const KIND = new Set(['BlogPosting','Article','TechArticle','Blog','ItemList','CollectionPage','Service','Dataset','WebApplication','SoftwareApplication','Course','ProfilePage','ContactPage','PodcastSeries','LearningResource','SoftwareSourceCode']);
const HTML_LANG = {jp:'ja',no:'nb',dk:'da'};
export const LANGS = ['en','pl','de','es','it','ar','jp','dk','no'];
const SITE = 'https://wojciech.io';
/* Udostępnianie, kalendarz i własne profile to nie źródła. */
const NOT_SOURCE = /(^|\.)(cal\.com|threads\.net|reddit\.com|creativecommons\.org|lnkd\.in|wojciech\.io)$/;
const ENT = {amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:'\u00a0'};
const text = s => s.replace(/&(#x?[\da-f]+|[a-z]+);/gi, (m,e) => e[0] === '#' ? String.fromCodePoint(/^#x/i.test(e) ? parseInt(e.slice(2),16) : +e.slice(1)) : ENT[e.toLowerCase()] ?? m);
const strip = s => text(s.replace(/<[^>]*>/g,' ')).replace(/\s+/g,' ').trim();
const ATTR = /([^\s"'<>/=]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g;
const attr = (tag,name) => { for (const m of tag.matchAll(ATTR)) if (m[1].toLowerCase() === name) return text(m[2] ?? m[3] ?? m[4]); return ''; };

/* Do skutku: po wycięciu jednego komentarza z resztek może się złożyć następny. */
const uncomment = s => { for (let was = ''; was !== s;) { was = s; s = s.replace(/<!--[\s\S]*?-->/g,''); } return s; };

/** Adres strony rozbity na język i ścieżkę bez języka. */
export function split(path) { const m = path.match(/^\/([a-z]{2})(\/.*)$/); return m && LANGS.includes(m[1]) ? {l:m[1],p:m[2]} : {l:'en',p:path}; }
const slash = p => p.endsWith('/') || /\.[a-z\d]+$/i.test(p) ? p : p + '/';
export const locs = xml => [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => text(m[1]));

export function read(path, html) {
  const {l,p} = split(path), head = html.split(/<\/head>/i)[0];
  const main = uncomment(html.match(/<main[\s>][\s\S]*<\/main>/i)?.[0] || '').replace(/<(script|style|svg|noscript|template)\b[\s\S]*?<\/\1>/gi,' ');
  const desc = (head.match(/<meta\b[^>]*>/gi) || []).find(t => attr(t,'name') === 'description') || '';
  const title = strip(head.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || ''), hl = attr(html.match(/<html\b[^>]*>/i)?.[0] || '','lang');
  /* Dane osoby i firmy są takie same na każdej stronie (z aplikacjami osoby w środku), więc o rodzaju strony nic nie mówią. */
  const types = new Set(); let dm = '';
  const walk = v => {
    if (Array.isArray(v)) return v.forEach(walk);
    if (!v || typeof v !== 'object') return;
    const t = [v['@type'] ?? []].flat(); if (t.includes('Person') || t.includes('Organization')) return;
    t.forEach(x => types.add(x)); if (String(v.dateModified || '') > dm) dm = String(v.dateModified);
    Object.values(v).forEach(walk);
  };
  for (const [,json] of html.matchAll(/<script[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try { walk(JSON.parse(json)); } catch { /* zepsute dane: strona po prostu nie dostanie za nie punktów */ }
  }
  const out = new Set(), src = new Set();
  for (const [a] of main.matchAll(/<a\b[^>]*>/gi)) {
    let u; try { u = new URL(attr(a,'href'), SITE + path); } catch { continue; }
    if (u.origin === SITE) { const t = slash(u.pathname); if (t !== path) out.add(t); }
    else if (/^https?:$/.test(u.protocol) && !NOT_SOURCE.test(u.hostname) && !/share-offsite|linkedin\.com\/in\/wojciech|x\.com\/intent|^https:\/\/github\.com\/wojciechluszczynski\/?$/.test(u.href)) src.add(u.href);
  }
  const bits = main.split(/<[^>]*>/).map(t => text(t).replace(/\s+/g,' ').trim()).filter(Boolean);
  return {l,p,t:title.replace(' · wojciech.io',''),tn:[...title].length,d:attr(desc,'content'),h:strip(main.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)?.[1] || ''),
    hn:(main.match(/<h[1-6]\b/gi) || []).length,c:[...bits.join(' ')].length,k:[...types].filter(t => KIND.has(t)).sort(),faq:+types.has('FAQPage'),q:bits.filter(t => t.length > 8 && /[?？؟]$/.test(t)).length,
    bc:+types.has('BreadcrumbList'),dm:dm.slice(0,10),s:src.size,hl,ok:+(hl.slice(0,2) === (HTML_LANG[l] || l)),out:[...out]};
}

/** Wszystkie strony razem: liczy linki między nimi. */
export function join(rows) {
  rows = [...rows].sort((a,b) => a.p < b.p ? -1 : a.p > b.p ? 1 : a.l < b.l ? -1 : 1);
  const at = new Map(rows.map((r,i) => [(r.l === 'en' ? '' : '/' + r.l) + r.p, i])), links = [], inn = rows.map(() => 0);
  const pages = rows.map(({out,...r},i) => { const to = out.map(u => at.get(u)).filter(j => j !== undefined && j !== i); to.forEach(j => { links.push([i,j]); inn[j]++; }); return {...r,o:to.length}; });
  pages.forEach((r,i) => { r.i = inn[i]; });
  return {pages,links};
}
