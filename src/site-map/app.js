// Prywatna mapa strony (functions/mapa/): drzewo zagnieżdżeń z brakami i sieć linków. Buduje ją scripts/site-map.mjs.
import BODY from './body.html';
import { LANGS, join, locs, read } from './extract.js';
import { net } from './net.js';
import { GAPS, HUBS, SHORT, gaps, isPair, num } from './score.js';

document.body.innerHTML = BODY;
const $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const LN = {en:'angielski',pl:'polski',de:'niemiecki',es:'hiszpański',it:'włoski',ar:'arabski',jp:'japoński',dk:'duński',no:'norweski'};
const pages = n => num(n,'strona','strony','stron'), addrs = n => num(n,'adres','adresy','adresów');
const url = r => (r.l === 'en' ? '' : '/' + r.l) + r.p;
const top = p => p.split('/')[1];

/* Działy w kolejności na mapie. Strona trafia do pierwszego, który pasuje. */
const SECTIONS = [
  {id:'services',name:'Usługi',f:p => ['gtm','marketing','growth','ai-systems'].includes(top(p))},
  {id:'solutions',name:'Rozwiązania',hub:'/solutions/'},
  {id:'work',name:'Case studies',hub:'/work/'},
  {id:'apps',name:'Aplikacje',hub:'/apps/'},
  {id:'models',name:'Modele AI',hub:'/models/',sub:[
    {id:'m-pair',name:'Pary modeli',hub:'/models/compare/',f:isPair},{id:'m-one',name:'Modele',f:p => !HUBS.includes(p) && !isPair(p)}]},
  {id:'insights',name:'Artykuły',hub:'/insights/',sub:[
    {id:'i-vs',name:'Porównania',f:p => p.includes('-vs-')},{id:'i-short',name:'Krótkie poradniki',f:p => SHORT.includes(p)},{id:'i-rest',name:'Pozostałe',f:p => p !== '/insights/'}]},
  {id:'resources',name:'Materiały',hub:'/resources/'},
  {id:'rest',name:'Pozostałe',f:() => true}
];
const under = (d,p) => d.f ? d.f(p) || p === d.hub : p.startsWith(d.hub);

let R = [], LINKS = [], P = new Map(), ROOT = null, NODES = new Map(), PARENT = new Map(), OWN = [], SEEN = {};
let open = new Set(['root']), shut = new Set(), sel = 'root', zoom = 1, view = 'tree', gap = '', lang = '', only = false, q = '', web = null;

function boot(data) {
  R = data.pages; LINKS = data.links; P = new Map();
  R.forEach((r,i) => { r.id = i; r.gaps = gaps(r); if (!P.has(r.p)) P.set(r.p,{p:r.p,v:{}}); const g = P.get(r.p); g.v[r.l] = r; r.pg = g; });
  for (const g of P.values()) { g.r = LANGS.map(l => g.v[l]).filter(Boolean); g.t = ((g.p.startsWith('/models/') && g.r[0].h) || g.r[0].t.split(/ [·|] /)[0]).replace(/ \d+ of \d+ jobs won|, one tie/g,''); }
  $('#when').textContent = `${pages(R.length)}, stan z ${new Date(data.at).toLocaleString('pl-PL',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}`;
  web?.stop(); web = null; plant(); draw();
}
const leaf = g => ({id:g.p,name:g.t,page:g,kids:[]});
/** Drzewo z adresów. Rzeczy zaplanowane stoją w nim tam, gdzie mają powstać. */
function plant() {
  const left = new Map(P), take = f => { const out = [...left.values()].filter(g => f(g.p)).sort((a,b) => a.t.localeCompare(b.t)); out.forEach(g => left.delete(g.p)); return out; };
  const home = left.get('/'); left.delete('/');
  const make = d => { const mine = take(p => under(d,p)), hub = mine.find(g => g.p === d.hub), n = {id:d.id,name:d.name,page:hub,kids:[],d}; let rest = mine.filter(g => g !== hub);
    for (const s of d.sub || []) { const k = rest.filter(g => under(s,g.p)); rest = rest.filter(g => !k.includes(g)); const h = k.find(g => g.p === s.hub); if (k.length) n.kids.push({id:s.id,name:s.name,page:h,kids:k.filter(g => g !== h).map(leaf),d:s}); }
    n.kids.push(...rest.map(leaf)); return n; };
  ROOT = {id:'root',name:'wojciech.io',page:home,kids:SECTIONS.map(make).filter(n => n.page || n.kids.length)};
  for (const x of OWN) {
    if (P.has(x.path)) continue; const p = x.path.replace(/^\/[a-z]{2}\//,m => LANGS.includes(m.slice(1,3)) ? '/' : m); let n = ROOT;
    for (let k = n; k; k = n.kids.find(c => c.d && under(c.d,p) && c.d.id !== 'i-rest' && c.d.id !== 'm-one')) n = k;
    n.kids.unshift({id:'x:' + x.id,name:x.title,plan:x,kids:[]});
  }
  NODES = new Map(); PARENT = new Map(); (function walk(n,up) { NODES.set(n.id,n); PARENT.set(n.id,up); n.all = [...(n.page ? [n.page] : []),...n.kids.flatMap(k => walk(k,n))]; return n.all; })(ROOT,null);
  if (!NODES.has(sel)) sel = 'root';
}

/* Filtry działają na całe drzewo: zostają strony, które pasują, i droga do nich. */
const lacks = r => gap ? r.gaps.filter(x => x.id === gap) : lang ? [] : r.gaps;
const isBad = g => g.r.some(r => lacks(r).length) || (lang ? !g.v[lang] : !gap && g.r.length < 9);
const filtering = () => !!(gap || lang || only || q);
const hit = g => (!(gap || lang || only) || isBad(g)) && (!q || (g.r.map(r => r.t).join(' ') + g.p).toLowerCase().includes(q));
const shown = n => n.plan ? !gap && !lang && (!q || n.name.toLowerCase().includes(q)) : n.all.some(hit) || n.kids.some(k => k.plan && shown(k));

const X = [0,190,455,730], W = [150,225,235,300], ROW = 46;
const langs = g => '<span class="ls" aria-hidden="true">' + LANGS.map(l => { const r = g.v[l]; return `<i class="${r ? lacks(r).length ? 'bad' : 'ok' : 'no'}"></i>`; }).join('') + '</span>';
function box(n) {
  if (n.plan) return `<span class="nm">${esc(n.name)}</span><span class="mt">${STATE[SEEN[n.plan.id]] || 'do zbudowania'}</span>`;
  if (!n.kids.length) return `<span class="nm">${esc(n.name)}</span>${langs(n.page)}`;
  /* Pasek liczy wersje językowe tak samo jak kratki przy stronach: brak, nie ma strony, reszta w porządku. */
  const ls = lang ? [lang] : LANGS, all = n.all.length*ls.length, bad = n.all.flatMap(g => ls.filter(l => g.v[l] && lacks(g.v[l]).length)).length, no = n.all.flatMap(g => ls.filter(l => !g.v[l])).length;
  return `<span class="nm">${esc(n.name)}</span><span class="mt">${n.all.length}</span><span class="bar" aria-hidden="true"><i class="bad" style="width:${100*bad/all}%"></i><i class="gone" style="width:${100*no/all}%"></i></span><span class="tw" aria-hidden="true">${isOpen(n) ? '−' : '+'}</span>`;
}
const isOpen = n => n.kids.length > 0 && (n === ROOT || (filtering() ? !shut.has(n.id) && (open.has(n.id) || n.all.filter(hit).length < 40) : open.has(n.id)));
function draw() {
  let y = 0, html = '', d = ''; const at = [];
  /* Rodzic stoi na wysokości pierwszego dziecka, więc rozwinięcie nic nie przesuwa pod palcem. */
  (function place(n,depth) {
    const y0 = y, kids = isOpen(n) ? n.kids.filter(shown) : [], x = X[depth];
    html += `<button class="nd d${depth}${n.plan ? ' plan' : ''}${n.kids.length ? ' has' : ''}" data-n="${esc(n.id)}" style="left:${x}px;top:${y0}px;width:${W[depth]}px"${n.kids.length && n !== ROOT ? ` aria-expanded="${isOpen(n)}"` : ''}${sel === n.id ? ' aria-current="true"' : ''}>${box(n)}</button>`;
    at.push([x + W[depth],y0]);
    if (!kids.length) { y += ROW; return; }
    const x1 = x + W[depth], xm = X[depth+1], my = y0 + 19;
    kids.forEach(k => { const ky = y + 19; d += ky === my ? `M${x1} ${my}H${xm}` : `M${x1} ${my}h${(xm-x1)/2-8}q8 0 8 8V${ky-8}q0 8 8 8H${xm}`; place(k,depth+1); });
  })(ROOT,0);
  const w = Math.max(...at.map(a => a[0])) + 24, h = y + 24;
  $('#canvas').style.cssText = `width:${w}px;height:${h}px;zoom:${zoom}`;
  $('#lines').setAttribute('viewBox',`0 0 ${w} ${h}`); $('#lines').innerHTML = `<path d="${d}"/>`; $('#nodes').innerHTML = html;
  $('#fold').disabled = !ROOT.kids.some(isOpen); panel(); paint();
}
function paint() {
  const t = view === 'tree'; $('#scroll').hidden = !t; $('#web').hidden = t; $('#fold').hidden = !t;
  if (t) return; const state = r => !hit(r.pg) ? 'off' : lacks(r).length ? 'bad' : 'ok';
  if (!web) web = net($('#web'),R,LINKS,{state,group,pick:r => { sel = r.pg.p === '/' ? 'root' : find(r.pg.p); reveal(); panel(); }}); else web.paint();
}
const group = r => { const n = NODES.get(find(r.p)), s = n === ROOT ? ROOT : n.d ? n : PARENT.get(n.id); return s.id === 'm-one' ? {id:'m-' + r.l,name:LN[r.l]} : {id:s === ROOT ? 'home' : s.id,name:s === ROOT ? 'Strona główna' : s.id === 'i-rest' ? 'Pozostałe artykuły' : s.id === 'i-vs' ? 'Artykuły porównawcze' : s.name}; };
/** Id węzła, na którym stoi strona: własny albo działu, którego jest stroną główną. */
const find = p => { for (const n of NODES.values()) if (n.page?.p === p) return n.id; return 'root'; };
function reveal() { for (let n = PARENT.get(sel); n; n = PARENT.get(n.id)) { open.add(n.id); shut.delete(n.id); } }
function go(id) { if (!NODES.has(id)) return; sel = id; reveal(); view = 'tree'; seg(); draw(); node(id)?.scrollIntoView({block:'center',inline:'center'}); node(id)?.focus({preventScroll:true}); }
const node = id => document.querySelector(`#nodes [data-n="${CSS.escape(id)}"]`);
const seg = () => document.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed',b.dataset.v === view));

$('#nodes').addEventListener('click', e => {
  const b = e.target.closest('[data-n]'); if (!b || moved) return; const id = b.dataset.n, n = NODES.get(id);
  if (n.kids.length && n !== ROOT) { if (!isOpen(n)) { open.add(id); shut.delete(id); } else if (sel === id) { open.delete(id); shut.add(id); } } sel = id; draw();
  const s = $('#scroll'), el = node(id); el.focus({preventScroll:true});
  /* Po rozwinięciu podgrupa ma być widoczna, a nie schowana za krawędzią. */
  if (isOpen(n) && n.kids.length && n !== ROOT) { const right = (el.offsetLeft + el.offsetWidth + 330)*zoom - s.clientWidth; if (right > s.scrollLeft) s.scrollTo({left:Math.min(right,el.offsetLeft*zoom - 16),behavior:calm ? 'auto' : 'smooth'}); }
});
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let moved = false, drag = null;
$('#scroll').addEventListener('pointerdown', e => { moved = false; if (e.pointerType === 'mouse' && !e.button) drag = [e.clientX,e.clientY,$('#scroll').scrollLeft,$('#scroll').scrollTop]; });
addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX-drag[0], dy = e.clientY-drag[1]; if (!moved && Math.hypot(dx,dy) < 5) return; moved = true; $('#scroll').scrollTo(drag[2]-dx,drag[3]-dy); });
addEventListener('pointerup', () => { drag = null; });
function scale(k,cx,cy) { const s = $('#scroll'), z = Math.max(.35,Math.min(1.6,k)); cx ??= s.clientWidth/2; cy ??= s.clientHeight/2; const fx = (s.scrollLeft+cx)/zoom, fy = (s.scrollTop+cy)/zoom; zoom = z; $('#canvas').style.zoom = z; s.scrollTo(fx*z-cx,fy*z-cy); }
$('#scroll').addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); const b = $('#scroll').getBoundingClientRect(); scale(zoom*Math.exp(-e.deltaY/300),e.clientX-b.left,e.clientY-b.top); },{passive:false});
$('#zi').onclick = () => view === 'tree' ? scale(zoom*1.25) : web.zoom(1.6); $('#zo').onclick = () => view === 'tree' ? scale(zoom/1.25) : web.zoom(1/1.6);
$('#fold').onclick = () => { open = new Set(['root']); shut = new Set(ROOT.kids.map(n => n.id)); sel = 'root'; draw(); $('#scroll').scrollTo(0,0); };
$('#view').onclick = e => { if (e.target.dataset.v) { view = e.target.dataset.v; seg(); draw(); } };
$('#q').oninput = e => { q = e.target.value.trim().toLowerCase(); shut.clear(); draw(); $('#scroll').scrollTo(0,0); };
$('#only').onclick = e => { only = !only; shut.clear(); e.target.setAttribute('aria-pressed',only); draw(); };

/* Panel: co wybrano na mapie, czego tam brakuje i co można z tym zrobić. */
const STATE = {yes:'jest',no:'nie ma',part:'bez tekstu',err:'błąd'};
const WHY = {yes:'Zbudowane.',no:'Pod tym adresem nie ma strony.',part:'Strona jest, ale nie ma na niej tego tekstu.',err:'Nie udało się wczytać strony.'};
const chip = (k,v,on,t,n) => `<button class="chip" data-${k}="${v}" aria-pressed="${on}"><span>${t}</span><b>${n}</b></button>`;
function panel() {
  const n = NODES.get(sel), g = n.page, el = $('#panel'); let h = '';
  if (n.plan) { const x = n.plan; h = `<h2>${esc(x.title)}</h2><p class="mut">${esc(x.path)}${x.text ? `<br>Tekst: „${esc(x.text)}”` : ''}</p><p>${WHY[SEEN[x.id]] || 'Jeszcze nie sprawdzone.'}</p><div class="acts"><button class="btn go" data-c="${esc(x.id)}">Sprawdź</button><button class="btn" data-x="${esc(x.id)}">Usuń</button></div>`; }
  else {
    h = `<h2>${esc(n.name)}</h2>`;
    if (g) h += `<p><a href="${esc(g.p)}" target="_blank" rel="noopener">${esc(g.p)}</a></p>`;
    if (n.kids.length) {
      const mine = OWN.filter(x => n === ROOT || P.has(x.path) || n.kids.some(k => k.plan === x)).filter(x => n === ROOT || n.all.some(a => a.p === x.path) || n.kids.some(k => k.plan === x));
      h += `<h3>Do zbudowania</h3>${mine.map(x => `<div class="own"><button data-go="${esc(NODES.has('x:' + x.id) ? 'x:' + x.id : find(x.path))}">${esc(x.title)}</button><span class="${SEEN[x.id] === 'yes' ? 'yes' : ''}">${STATE[SEEN[x.id]] || 'nie sprawdzone'}</span><button data-x="${esc(x.id)}" aria-label="Usuń: ${esc(x.title)}">Usuń</button></div>`).join('')}
        <details><summary>Dodaj</summary><form id="add"><label>Co ma powstać<input name="title" required maxlength="160" autocomplete="off"></label><label>Adres<input name="path" required maxlength="300" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(n.d?.hub || '/')}"></label><label>Tekst na stronie (opcjonalnie)<input name="text" maxlength="200" autocomplete="off"></label><button class="btn">Dodaj na mapę</button><p id="msg" role="status"></p></form></details>`;
      const c = {}, m = {}; for (const a of n.all) { for (const id of new Set(a.r.flatMap(r => r.gaps.map(x => x.id)))) c[id] = (c[id] || 0) + 1; for (const l of LANGS) if (!a.v[l]) m[l] = (m[l] || 0) + 1; }
      const by = o => Object.entries(o).sort((a,b) => b[1]-a[1]);
      h += `<h3>Braki, na ${addrs(n.all.length)}</h3><div class="chips">${by(c).map(([id,k]) => chip('gap',id,gap === id,GAPS[id],k)).join('') || '<p class="mut">Nie ma.</p>'}</div>`;
      if (by(m).length) h += `<h3>Nie ma wersji językowej</h3><div class="chips">${by(m).map(([l,k]) => chip('lang',l,lang === l,LN[l],k)).join('')}</div>`;
    } else {
      h += '<h3>Wersje i braki</h3><ul class="vers">' + LANGS.map(l => { const r = g.v[l]; return `<li><i class="${r ? r.gaps.length ? 'bad' : 'ok' : 'no'}"></i>${r ? `<a href="${esc(url(r))}" target="_blank" rel="noopener">${LN[l]}</a>` : `<span class="mut">${LN[l]}</span>`}<span class="mut">${r ? r.gaps.map(x => `${GAPS[x.id]}: ${esc(x.why)}`).join('<br>') : 'nie ma strony'}</span></li>`; }).join('') + '</ul>';
      const r = g.r[0], end = (a,b) => [...new Set(LINKS.filter(k => k[a] === r.id).map(k => R[k[b]].pg))].sort((x,y) => x.t.localeCompare(y.t));
      for (const [t,list] of [['Linkują tutaj',end(1,0)],['Linkuje do',end(0,1)]]) h += `<details><summary>${t}: ${list.length}</summary><ul class="to">${list.map(x => `<li><button data-go="${esc(find(x.p))}">${esc(x.t)}</button></li>`).join('')}</ul></details>`;
    }
  }
  el.innerHTML = h; if (el.dataset.s !== sel) { el.scrollTop = 0; el.dataset.s = sel; }
}
$('#panel').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.gap || d.lang) { if (d.gap) { gap = gap === d.gap ? '' : d.gap; lang = ''; } else { lang = lang === d.lang ? '' : d.lang; gap = ''; } shut.clear(); draw(); document.querySelector(d.gap ? `[data-gap="${d.gap}"]` : `[data-lang="${d.lang}"]`)?.focus(); }
  if (d.go) go(d.go);
  if (d.c) { b.disabled = true; await verify(OWN.filter(x => x.id === d.c)); }
  if (d.x) { b.disabled = true; try { await api('?id=' + encodeURIComponent(d.x),{method:'DELETE'}); OWN = OWN.filter(x => x.id !== d.x); plant(); draw(); } catch { b.disabled = false; b.textContent = 'Nie udało się'; } }
});
$('#panel').addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, b = f.querySelector('button'); b.disabled = true;
  try { const {item} = await api('',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(f)))}); OWN.unshift(item); plant(); const id = 'x:' + item.id; go(NODES.has(id) ? id : find(item.path)); await verify([item]); }
  catch (err) { $('#msg').textContent = err.message === '400' ? 'Podaj nazwę i adres na wojciech.io.' : 'Nie udało się zapisać. Spróbuj jeszcze raz.'; b.disabled = false; }
});

/* Sprawdzanie na życzenie. */
const KEEP = 'mapa-sprawdzone';
try { SEEN = JSON.parse(localStorage.getItem(KEEP)) || {}; } catch { SEEN = {}; }
const plain = s => s.replace(/\s+/g,' ').toLowerCase();
async function look(x) {
  try {
    const r = await fetch(x.path,{cache:'no-cache'}); if (!r.ok || new URL(r.url).pathname !== x.path) return r.status >= 500 || r.status === 429 ? 'err' : 'no';
    if (!x.text) return 'yes';
    const d = new DOMParser().parseFromString(await r.text(),'text/html'); d.querySelectorAll('script,style').forEach(e => e.remove());
    return plain(d.body.textContent).includes(plain(x.text)) ? 'yes' : 'part';
  } catch { return 'err'; }
}
async function pool(list,n,f) { const w = [...list]; await Promise.all(Array.from({length:n}, async () => { while (w.length) await f(w.shift()); })); }
async function verify(list) { await pool(list,4,async x => { SEEN[x.id] = await look(x); }); try { localStorage.setItem(KEEP,JSON.stringify(SEEN)); } catch { /* prywatne okno */ } draw(); }
const api = async (s,o) => { const r = await fetch('/mapa/todo' + s,o); if (!r.ok) throw Error(String(r.status)); return r.json(); };
$('#check').onclick = async e => {
  const b = e.target, say = t => { $('#when').textContent = t; }; b.disabled = true; say('Czytam mapę witryny…');
  const get = async u => { const r = await fetch(u,{cache:'no-cache'}); if (!r.ok) throw Error(`${r.status}`); return r.text(); };
  try {
    const maps = locs(await get('/sitemap-index.xml')), all = (await Promise.all(maps.map(u => get(new URL(u).pathname)))).flatMap(locs), paths = [...new Set(all.map(u => new URL(u).pathname))], rows = [], bad = []; let n = 0;
    await pool(paths,8,async p => { try { rows.push(read(p,await get(p))); } catch { bad.push(p); } if (++n % 20 === 0) say(`${n} z ${paths.length} stron`); });
    if (!rows.length) throw Error('0');
    boot({at:new Date().toISOString(),...join(rows)}); await verify(OWN);
    if (bad.length) $('#when').textContent += `. Nie wczytało się ${pages(bad.length)}: ${bad.slice(0,3).join(', ')}`;
  } catch { say('Nie udało się sprawdzić. Widzisz stan z ostatniego wdrożenia.'); }
  b.disabled = false;
};

Promise.all([fetch('/mapa/data.json').then(r => { if (!r.ok) throw Error(r.status); return r.json(); }),api('').then(r => r.items).catch(() => null)])
  .then(([data,items]) => { OWN = items || []; boot(data); if (!items) $('#when').textContent += '. Lista do zbudowania się nie wczytała'; })
  .catch(e => { $('#when').textContent = 'Nie udało się wczytać danych. Odśwież stronę.'; console.error(e); });
