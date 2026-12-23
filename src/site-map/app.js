// Prywatna mapa strony (functions/mapa/). Buduje ją scripts/site-map.mjs.
import { Graph } from '@cosmos.gl/graph';
import BODY from './body.html';
import { join, locs, read } from './extract.js';
import { CRIT, HUBS, SHORT, isPair, num, score } from './score.js';
import { SPOTS } from './spots.js';

document.body.innerHTML = BODY;
const $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const LANGS = ['en','pl','de','es','it','ar','jp','dk','no'];
const LN = {en:'angielski',pl:'polski',de:'niemiecki',es:'hiszpański',it:'włoski',ar:'arabski',jp:'japoński',dk:'duński',no:'norweski'};
const LOC = {en:'po angielsku',pl:'po polsku',de:'po niemiecku',es:'po hiszpańsku',it:'po włosku',ar:'po arabsku',jp:'po japońsku',dk:'po duńsku',no:'po norwesku'};
const MN = {seo:'SEO',geo:'GEO i AEO'};
const top1 = p => p.split('/')[1];
// Kolejność ma znaczenie: strona trafia do pierwszej pasującej gałęzi.
const BR = [
  {id:'home', name:'Strona główna', path:'/', f:p => p === '/'},
  {id:'services', name:'Usługi', path:'/gtm/, /marketing/, /growth/, /ai-systems/', f:p => ['gtm','marketing','growth','ai-systems'].includes(top1(p))},
  {id:'solutions', name:'Rozwiązania', path:'/solutions/', f:p => top1(p) === 'solutions'},
  {id:'insights', name:'Artykuły', path:'/insights/', f:p => top1(p) === 'insights', sub:[
    {id:'i-short', name:'Krótkie poradniki', f:p => SHORT.includes(p)},
    {id:'i-vs', name:'Porównania modeli i narzędzi', f:p => p.includes('-vs-')},
    {id:'i-rest', name:'Lista artykułów i pozostałe teksty', f:() => true}]},
  {id:'work', name:'Case studies', path:'/work/', f:p => top1(p) === 'work'},
  {id:'models', name:'Modele AI', path:'/models/', f:p => top1(p) === 'models', sub:[
    {id:'m-hub', name:'Strony zbiorcze i metoda', f:p => HUBS.includes(p)},
    {id:'m-pair', name:'Pary modeli', f:isPair},
    {id:'m-one', name:'Pojedyncze modele', f:() => true}]},
  {id:'compare', name:'Porównania', path:'/compare/', f:p => top1(p) === 'compare'},
  {id:'apps', name:'Aplikacje', path:'/apps/', f:p => top1(p) === 'apps'},
  {id:'packs', name:'Paczki', path:'/packs/', f:p => top1(p) === 'packs'},
  {id:'resources', name:'Materiały', path:'/resources/', f:p => top1(p) === 'resources'},
  {id:'rest', name:'O mnie i pozostałe', path:'/about/, /contact/, /library/, /newsletter/, /now/, /stack/, /wrapped/', f:() => true}
];
const band = n => n >= 90 ? 4 : n >= 75 ? 3 : n >= 50 ? 2 : 1;
const col = n => `var(--s${band(n)})`;
const pages = n => num(n,'strona','strony','stron'), addrs = n => num(n,'adres','adresy','adresów');
const avg = (a,m) => a.length ? Math.round(a.reduce((s,r) => s + r[m].n, 0)/a.length) : 0;
const url = r => 'https://wojciech.io' + (r.l === 'en' ? '' : '/' + r.l) + r.p;
const lost = (r,id) => ['seo','geo'].some(m => r[m].parts.some(x => x.c.id === id && !x.na && x.got < x.c.w));

let R = [], P = [], LINKS = [], view = 'web', focus = '', near = null, orgOpen = ['services'], metric = 'geo', zoom = '', full = false, OWN = [], SEEN = {};
const F0 = {q:'',b:'',l:'',x:'',m:'geo',r:'0-100',c:'',s:'low'}; let F = {...F0};

function boot({at,pages:rows,links}) {
  R = rows; LINKS = links; near = null; zoom = ''; pos = null; tall = null; live = false; if (G) { G.destroy(); G = null; $('#web').innerHTML = ''; }
  $('#when').textContent = `Stan z ${new Date(at).toLocaleString('pl-PL',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})}`;
  const by = new Map();
  R.forEach((r,i) => { r.id = i; r.seo = score(r,'seo'); r.geo = score(r,'geo'); if (!by.has(r.p)) by.set(r.p,{p:r.p,v:{}}); by.get(r.p).v[r.l] = r; });
  P = [...by.values()];
  P.forEach(p => { p.b = BR.find(b => b.f(p.p)); p.s = p.b.sub?.find(s => s.f(p.p)); p.r = LANGS.map(l => p.v[l]).filter(Boolean); p.t = p.r[0].t; p.r.forEach(r => r.pg = p); });
  const full = P.filter(p => p.r.length === 9).length;
  $('#keys').innerHTML = [[R.length,'stron'],[P.length,'adresów'],[full,'adresów w 9 językach'],[avg(R,'seo'),'średni wynik SEO'],[avg(R,'geo'),'średni wynik GEO i AEO']].map(([a,b]) => `<div><b>${a}</b> ${b}</div>`).join('');
  const opt = (v,t) => `<option value="${v}">${t}</option>`;
  $('#f-b').innerHTML = opt('','Wszystkie') + BR.map(b => opt(b.id,b.name) + (b.sub||[]).map(s => opt(s.id,'\u00a0\u00a0' + s.name)).join('')).join('');
  $('#f-l').innerHTML = opt('','Wszystkie') + LANGS.map(l => opt(l,LN[l])).join('');
  $('#f-x').innerHTML = opt('','Bez znaczenia') + opt('any','Dowolnym') + LANGS.map(l => opt(l,LN[l])).join('');
  $('#f-c').innerHTML = opt('','Bez znaczenia') + ['seo','geo'].map(m => `<optgroup label="${MN[m]}">` + CRIT[m].map(c => opt(c.id,c.name)).join('') + '</optgroup>').join('');
  for (const m of ['seo','geo']) $('#r-'+m).innerHTML = CRIT[m].map(c => `<li><b class="n">${c.w}</b><div><h3>${c.name}</h3><p>${c.rule}</p></div></li>`).join('');
  fixes(); langs(); draw();
}
let w0 = 0; new ResizeObserver(() => { const w = $('#top').clientWidth; if (w !== w0) { w0 = w; picture(); } }).observe($('#top'));

const inB = (p,id) => !id || p.b.id === id || p.s?.id === id;
function hit(r) {
  const [a,b] = F.r.split('-').map(Number), p = r.pg, n = r[F.m].n;
  return inB(p,F.b) && (!F.l || r.l === F.l) && (!F.x || (F.x === 'any' ? p.r.length < 9 : !p.v[F.x])) && n >= a && n <= b && (!F.c || lost(r,F.c)) && (!F.q || (r.t + ' ' + url(r)).toLowerCase().includes(F.q.toLowerCase()));
}

function map() {
  const W = $('#map').clientWidth, one = !!zoom, big = W > 900;
  const GR = one ? [BR.find(b => b.id === zoom)].map(b => ({name:b.name,ids:[b.id]})) :
    [['models'],['work'],['services'],['home','compare','packs','rest'],['insights'],['solutions'],['apps'],['resources']].map(ids => ({ids,name:ids.length > 1 ? 'Pozostałe' : BR.find(b => b.id === ids[0]).name}));
  const st = one ? Math.max(20, Math.min(34, Math.floor((W-30)/Math.max(12,P.filter(p => p.b.id === zoom).length)))) : W >= 1180 ? 11 : big ? Math.floor((W-145)/99) : 9;
  const lab = one ? 28 : 0, per = Math.max(1,Math.floor((W-lab)/st));
  $('#map').innerHTML = GR.map(g => {
    const ps = g.ids.flatMap(id => P.filter(p => p.b.id === id).sort((a,b) => b.r.length - a.r.length || (a.p < b.p ? -1 : 1)));
    let svg = '';
    for (let k = 0; k < ps.length; k += per) {
      const part = ps.slice(k,k+per);
      svg += `<svg width="${lab+part.length*st}" height="${9*st}" role="img" aria-label="${esc(g.name)}, ${addrs(part.length)}. Te same dane są w tabeli niżej.">` +
        (one ? LANGS.map((l,y) => `<text x="0" y="${y*st+st/2+4}">${l.toUpperCase()}</text>`).join('') : '') +
        part.map((p,x) => LANGS.map((l,y) => { const r = p.v[l], w = st-(st > 14 ? 3 : 1.5), a = `x="${lab+x*st}" y="${y*st}" width="${w}" height="${w}" rx="${st > 14 ? 3 : 1}"`;
          return r ? `<rect ${a} data-i="${r.id}" fill="${col(r[metric].n)}"${hit(r) ? '' : ' opacity=".16"'}/>` : `<rect ${a} data-p="${esc(p.p)}" data-l="${l}" fill="transparent" stroke="#4a4a4a" stroke-width=".8"/>`; }).join('')).join('') + '</svg>';
    }
    const target = g.ids.length > 1 ? '' : g.ids[0];
    return `<figure><figcaption>${one ? `<button class="n" data-z="">Pokaż całą mapę</button> <span class="small">${g.name}, ${addrs(ps.length)}</span>` : target ? `<button class="n" data-z="${target}">${g.name}, ${ps.length}</button>` : `<span class="small n" style="display:block;padding:6px 0">${g.name}, ${ps.length}</span>`}</figcaption>${svg}</figure>`;
  }).join('');
  stat();
}
const LEAD = {web:'Każdy punkt to jedna strona, a każda linia to prawdziwy link w treści. Duży punkt znaczy, że linkuje do niego wiele stron. Strony układają się w działy, a modele w osobne skupisko dla każdego języka.',
  org:'Kto pod kim jest. Kliknij gałąź, żeby zobaczyć jej strony.', grid:'Każdy kwadrat to jedna strona. W pionie są języki, w poziomie kolejne adresy. Puste pole znaczy, że strony w tym języku nie ma.'};
function picture() {
  if (!P.length) return;
  for (const [k,id] of [['web','#web'],['org','#org'],['grid','#map']]) $(id).hidden = view !== k;
  $('#lead').textContent = LEAD[view]; $('#top .key span:last-child').hidden = view !== 'grid'; $('#more').hidden = true;
  if (view === 'web') web(); else if (view === 'org') org(); else map();
}
$('#view').addEventListener('click', e => { const v = e.target.dataset.v; if (v) { view = v; document.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', b === e.target)); picture(); } });

/* Sieć: rysuje ją cosmos.gl na karcie graficznej. Każdy punkt to jedna strona, każda linia to prawdziwy link w treści. */
const NEAR = {'/about/':'O mnie','/compare/':'Porównania','/contact/':'Kontakt','/library/':'Biblioteka','/newsletter/':'Newsletter','/now/':'Teraz','/packs/gtm-agent/':'Paczka GTM','/stack/':'Stack','/wrapped/':'Wrapped'};
const nameOf = p => NEAR[p.p] || (p.b.id === 'models' ? p.r[0].h : p.t);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(hover:none)').matches;
const HUB = {home:'Strona główna',services:'Usługi',solutions:'Rozwiązania','i-short':'Krótkie poradniki','i-vs':'Artykuły porównawcze','i-rest':'Pozostałe artykuły',work:'Case studies','m-hub':'Modele AI','m-pair':'Pary modeli',compare:'Porównania',apps:'Aplikacje',packs:'Paczki',resources:'Materiały',rest:'O mnie i pozostałe'};
const BIG = ['m-hub','i-rest','work','i-vs','solutions','services'];
const SIM = {simulationCluster:.9,simulationRepulsion:16,simulationGravity:.3,simulationLinkSpring:.08,simulationLinkDistance:20,simulationCollision:.6,simulationCollisionPadding:5,simulationDecay:250};
let G = null, pos = null, NB = [], INN = [], GR = [], tall = null, wide = 0, fitK = 1, fitting = true, far = false, live = false, over = null, lblRaf = 0, noGL = false;
const groupOf = r => { const s = r.pg.s?.id || r.pg.b.id; return s === 'm-one' ? 'm-' + r.l : s; };
const rgb = h => [1,3,5].map(i => parseInt(h.slice(i,i+2),16)/255);
const D = ms => calm ? 0 : ms;
/* Początek układu: działy stoją w stałych miejscach, strony działu w spirali, a algorytm rozsuwa je po linkach. */
function spots(t) {
  const n = {}, out = new Float32Array(R.length*2);
  R.forEach((r,i) => { const g = groupOf(r), [x0,y0] = SPOTS[g] || [2048,2048], k = n[g] = (n[g] ?? -1) + 1, a = k*2.39996, q = 11*Math.sqrt(k), x = x0+Math.cos(a)*q, y = y0+Math.sin(a)*q; out[2*i] = t ? y : x; out[2*i+1] = t ? 4096-x : y; });
  return out;
}
function relax() { live = true; $('#again').disabled = true; G.render(1); G.start(1); label(); $('#stat').textContent = 'Układam sieć: linki ściągają strony do siebie, a działy trzymają się razem.'; }
function web() {
  const el = $('#web'), W = el.clientWidth; if (!W) return;
  if (noGL) return;
  if (!G) {
    if (!document.createElement('canvas').getContext('webgl2')) { noGL = true; el.innerHTML = '<p style="padding:32px 0">Ta przeglądarka nie ma WebGL 2, więc sieci nie narysuję. Te same strony są w widoku Schemat.</p>'; return; }
    el.innerHTML = `<div class="ctl"><button class="btn" id="back" hidden>Cała sieć</button><button class="btn" id="again">Ułóż od nowa</button><button class="btn" id="zo" aria-label="Oddal">−</button><button class="btn" id="zi" aria-label="Przybliż">+</button></div><div id="gl" role="img" aria-label="Sieć ${R.length} stron i ${LINKS.length} linków. Te same strony są w schemacie i w tabeli niżej."></div><canvas id="names" aria-hidden="true"></canvas><div id="lab"></div>`;
  }
  const t = W < 700; const H = Math.round(t ? W*1.4 : Math.min(W*.6,820)); for (const id of ['#gl','#names']) $(id).style.height = H + 'px'; $('#lab').style.bottom = H + 'px';
  const flip = t !== tall; if (flip) { tall = t; pos = spots(t); }
  const fresh = !G; if (fresh) start(); else if (flip) { G.setPointPositions(pos,true); G.setConfigPartial({pointSizeScale:t ? 1.5 : 1}); }
  paintNet(); near = null; hint();
  if (flip || wide !== W) { wide = W; requestAnimationFrame(() => home(0)); }
  if (fresh) relax();
}
function start() {
  NB = R.map(() => []); INN = R.map(() => 0); LINKS.forEach(([a,b],k) => { NB[a].push([b,k]); NB[b].push([a,k]); INN[b]++; });
  const by = new Map(); R.forEach((r,i) => { const g = groupOf(r); if (!by.has(g)) by.set(g,[]); by.get(g).push(i); });
  GR = [...by].map(([id,ix]) => ({id,ix,name:HUB[id] || LN[id.slice(2)]}));
  $('#lab').innerHTML = GR.map((g,i) => `<button data-g="${i}" class="n"${LN[g.id.slice(2)] ? ` aria-label="Modele ${LOC[g.id.slice(2)]}, ${g.ix.length}"` : ""}><span>${g.name}</span> <small>${g.ix.length}</small></button>`).join('');
  G = new Graph($('#gl'), {spaceSize:4096,rescalePositions:false,backgroundColor:'#0a0a0a',randomSeed:3,scalePointsOnZoom:true,pointSizeScale:tall ? 1.5 : 1,fitViewOnInit:false,enableDrag:false,renderHoveredPointRing:false,hoveredPointCursor:'pointer',pointGreyoutOpacity:.14,
    linkDefaultWidth:.7,linkOpacity:1,linkGreyoutOpacity:.12,linkDefaultArrows:false,curvedLinks:true,outlinedPointRingColor:'#ffffff',attribution:'',enableZoom:!touch,...SIM,
    onZoom:(e,user) => { const k = G.getZoomLevel(); if (user) fitting = false; if (fitting) fitK = k; far = !fitting && k > fitK*1.03; $('#back').hidden = !far; label(); },
    onSimulationTick:() => { if (!live) return; G.getPointPositionsArray(pos); G.setZoomTransformByPointPositions(pos,0,undefined,.05); },
    onSimulationEnd:() => { if (!live) return; live = false; G.getPointPositionsArray(pos); $('#again').disabled = false; home(0); hint(); }});
  G.setPointPositions(pos,true); G.setPointSizes(new Float32Array(R.map((_,i) => 5 + Math.sqrt(INN[i])*1.7))); G.setLinks(new Float32Array(LINKS.flat()));
  G.setPointClusters(R.map(r => GR.findIndex(g => g.id === groupOf(r)))); wire();
}
/* kolory z wyniku, a przy wskazanej stronie limonkowe linki */
function paintNet() {
  const cs = getComputedStyle($('#top')), C = [1,2,3,4].map(i => rgb(cs.getPropertyValue('--s'+i).trim())), c = new Float32Array(R.length*4);
  R.forEach((r,i) => c.set([...C[band(r[metric].n)-1],1],i*4)); G.setPointColors(c); lines();
}
function lines() {
  const c = new Float32Array(LINKS.length*4), mine = new Set(near ? NB[near.id].map(x => x[1]) : []), w = new Float32Array(LINKS.length);
  const all = R.every(hit), ok = R.map(hit);
  LINKS.forEach(([a,b],k) => { const on = mine.has(k); c.set(on ? [.83,1,0,.9] : [1,1,1,all || (ok[a] && ok[b]) ? .13 : .02],k*4); w[k] = on ? 1.5 : .7; });
  G.setLinkColors(c); G.setLinkWidths(w);
  G.setConfigPartial(near ? {linkVisibilityDistanceRange:[0,1e6],highlightedPointIndices:[near.id,...NB[near.id].map(x => x[0])],highlightedLinkIndices:[...mine],outlinedPointIndices:[near.id]} : {linkVisibilityDistanceRange:[50,150],highlightedPointIndices:all ? undefined : R.flatMap((_,i) => ok[i] ? [i] : []),highlightedLinkIndices:undefined,outlinedPointIndices:undefined});
  G.render(live ? undefined : 0); label();
}
const at = i => G.spaceToScreenPosition([pos[2*i],pos[2*i+1]]);
function home(ms = 500) { if (!G) return; fitting = true; G.setZoomTransformByPointPositions(pos,D(ms),undefined,tall ? .06 : .05); if (touch) lock(true); const f = () => { if (!fitting) return; fitK = G.getZoomLevel(); far = false; $('#back').hidden = true; label(); }; ms && !calm ? setTimeout(f,ms+60) : requestAnimationFrame(f); }
/* na telefonie palec przewija stronę, dopóki nic nie jest przybliżone */
function lock(on) { G.setConfigPartial({enableZoom:!on}); $('#web').classList.toggle('free',!on); }
function into(ix) { if (touch) lock(false); fitting = false; far = true; $('#back').hidden = false; G.setZoomTransformByPointPositions(new Float32Array(ix.flatMap(i => [pos[2*i],pos[2*i+1]])),D(600),undefined,.14); }
const label = () => { if (!lblRaf) lblRaf = requestAnimationFrame(() => { lblRaf = 0; labels(); }); };
function labels() {
  const cv = $('#names'), W = cv.clientWidth, H = cv.clientHeight, dpr = Math.min(2,devicePixelRatio || 1), c = cv.getContext('2d'); if (cv.width !== W*dpr || cv.height !== H*dpr) { cv.width = W*dpr; cv.height = H*dpr; }
  c.setTransform(dpr,0,0,dpr,0,0); c.clearRect(0,0,W,H); const box = [], z = G.getZoomLevel()/fitK, free = b => b[0] > 0 && b[2] < W && b[1] > 0 && b[3] < H && !box.some(o => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
  const bs = [...$('#lab').children];
  const order = GR.map((g,i) => i).sort((a,b) => (BIG.includes(GR[b].id) - BIG.includes(GR[a].id)) || GR[b].ix.length - GR[a].ix.length);
  for (const i of order) { const g = GR[i], b = bs[i]; b.classList.remove('on'); if (live) continue;
    const xy = g.ix.map(at), x = xy.reduce((s,p) => s+p[0],0)/xy.length, y0 = Math.min(...xy.map(p => p[1])), y1 = Math.max(...xy.map(p => p[1])), w = b.offsetWidth, h = b.offsetHeight;
    if (z > 3.4) continue;
    for (const y of g.ix.length > 30 ? [(y0+y1-h)/2,(y0+y1-h)/2-h-2,(y0+y1-h)/2+h+2,y0-h-5] : [y0-h-5,y1+5,(y0+y1-h)/2]) { const cx = Math.max(w/2+2,Math.min(W-w/2-2,x)); if (Math.abs(cx-x) > w/2+20) break; const q = [cx-w/2,y,cx+w/2,y+h]; if (free(q)) { box.push(q); b.style.transform = `translate(${q[0].toFixed(1)}px,${y.toFixed(1)}px)`; b.classList.add('on'); break; } } }
  if (live) return;
  c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = '#0a0a0a'; c.lineWidth = 4; const ff = getComputedStyle(document.body).fontFamily;
  const put = (i,force) => { const r = R[i], [x,y] = at(i); if (x < 0 || x > W || y < 0 || y > H) return; const ls = cut(wrap(short(r),24)), rad = G.spaceToScreenRadius(G.getPointRadiusByIndex(i) || 4); c.font = '400 13px ' + ff; const w = Math.max(...ls.map(l => c.measureText(l).width)), t = y+rad+5, X = force ? Math.max(w/2+4,Math.min(W-w/2-4,x)) : x, q = [X-w/2-4,t-2,X+w/2+4,t+15*ls.length+15]; if (!force && !free(q)) return; box.push(q);
    if (force) { c.fillStyle = '#0a0a0a'; c.fillRect(q[0],q[1],q[2]-q[0],q[3]-q[1]); }
    c.font = '400 12px ' + ff; c.strokeText(r.l.toUpperCase(),X,t+10); c.fillStyle = '#adadad'; c.fillText(r.l.toUpperCase(),X,t+10); c.font = '400 13px ' + ff; ls.forEach((l,k) => { c.strokeText(l,X,t+25+k*15); c.fillStyle = '#f5f5f5'; c.fillText(l,X,t+25+k*15); }); };
  if (near) put(near.id,1); else if (z > 3.4) for (const i of R.map((_,i) => i).sort((a,b) => INN[b]-INN[a])) if (hit(R[i])) put(i);
}
const short = r => r.pg.b.id === 'models' && r.h ? r.h : r.t.split(/ [·|] /)[0];
const cut = l => l.length > 3 ? [l[0],l[1],l[2] + '…'] : l;
const wrap = (t,n) => t.split(' ').reduce((a,w) => { const l = a[a.length-1]; if (l && (l + ' ' + w).length <= n) a[a.length-1] = l + ' ' + w; else a.push(w); return a; },[]);
const hint = () => { $('#stat').textContent = touch ? 'Dotknij nazwy działu, żeby go przybliżyć, albo punktu, żeby zobaczyć stronę i jej linki.' : 'Kliknij nazwę działu, żeby go przybliżyć. Najedź na punkt, żeby zobaczyć jego linki, kliknij, żeby otworzyć szczegóły. Ctrl albo ⌘ i kółko myszy przybliża.'; $('#more').hidden = true; };
function find(x,y) { let best = null, d = touch ? 18 : 9; if (live) return null; for (let i = 0; i < R.length; i++) { const [a,b] = at(i), q = Math.hypot(a-x,b-y) - G.spaceToScreenRadius(G.getPointRadiusByIndex(i) || 4); if (q < d) { d = q; best = R[i]; } } return best; }
function pick(r) {
  if (r === near) return; near = r; $('#gl').classList.toggle('hot',!!r); lines(); if (!r) return hint();
  const out = NB[r.id].length - INN[r.id];
  $('#stat').textContent = `${r.t} (${r.l.toUpperCase()}). SEO ${r.seo.n}, GEO i AEO ${r.geo.n}. Linkuje do ${num(out,'strony','stron','stron')}, a ${num(INN[r.id],'strona linkuje','strony linkują','stron linkuje')} tutaj.`; $('#more').hidden = !touch;
}
function wire() {
  const el = $('#gl'), xy = e => { const s = el.getBoundingClientRect(); return [e.clientX-s.left,e.clientY-s.top]; }; let down = null, wait = 0;
  el.addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey) e.stopPropagation(); }, {capture:true,passive:true});
  el.addEventListener('dblclick', e => e.stopPropagation(), true);
  el.addEventListener('pointerdown', e => { down = xy(e); });
  el.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || e.buttons || wait) return; const p = xy(e); wait = requestAnimationFrame(() => { wait = 0; pick(find(...p)); }); });
  el.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') pick(null); });
  el.addEventListener('click', e => { const p = xy(e); if (down && Math.hypot(p[0]-down[0],p[1]-down[1]) > 6) return; const r = find(...p); if (touch || !r) return pick(r); show(r); });
  $('#lab').addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (b) { pick(null); into(GR[b.dataset.g].ix); } });
  const zoomBy = f => { const k = G.getZoomLevel()*f; if (k <= fitK*1.03) return home(300); if (touch) lock(false); fitting = false; far = true; $('#back').hidden = false; G.setZoomLevel(k,D(250)); };
  $('#web .ctl').addEventListener('click', e => { const i = e.target.id; if (i === 'back') { pick(null); home(); } if (i === 'zi') zoomBy(1.7); if (i === 'zo') zoomBy(1/1.7);
    if (i === 'again') { pick(null); R.forEach((r,i) => { const a = Math.random()*6.283, q = Math.sqrt(Math.random())*900; pos[2*i] = 2048+Math.cos(a)*q; pos[2*i+1] = 2048+Math.sin(a)*q; }); G.setPointPositions(pos,true); relax(); } });
}
$('#more').onclick = () => near && show(near);

/* Schemat organizacyjny */
const mark = rs => { const n = avg(rs,metric); return `<small class="n"><i style="background:${col(n)}"></i>${n}</small>`; };
function org() {
  const W = $('#org').clientWidth, wide = matchMedia('(min-width:901px)').matches, home = P.find(p => p.p === '/'), bs = BR.filter(b => b.id !== 'home');
  const mid = (i,n) => `${((i+.5)*(W-(n-1)*10)/n + i*10).toFixed(1)}px`;
  const box = (b,ps,o) => `<button class="o-b" data-o="${b.id}" aria-expanded="${o}"><span>${b.id === 'rest' ? 'Pozostałe' : b.name}</span><span class="n"><small>${addrs(ps.length)}</small></span>${mark(ps.flatMap(p => p.r))}</button>`;
  const leaves = (ps,x) => `<div class="o-leaves" style="--at:${x}">` + [...ps].sort((a,b) => avg(a.r,metric)-avg(b.r,metric)).map(p => `<button class="o-p" data-i="${p.r[0].id}"${p.r.some(hit) ? '' : ' style="opacity:.3"'}><span>${esc(nameOf(p))}</span><small class="n"><i style="background:${col(avg(p.r,metric))}"></i>${avg(p.r,metric)}, ${num(p.r.length,'język','języki','języków')}</small></button>`).join('') + '</div>';
  const level = (list,depth,from,pick) => {
    const o = list.findIndex(b => b.id === orgOpen[depth]), x = mid(o,list.length), b = list[o], kids = o < 0 ? '' : b.sub ? level(b.sub,depth+1,x,p => p.b === b) : leaves(P.filter(p => inB(p,b.id)),x);
    const row = list.map((c,i) => box(c,P.filter(p => inB(p,c.id)),i === o) + (!wide && i === o ? `<div class="o-in">${kids}</div>` : '')).join('');
    return `<div class="o-row" style="--n:${list.length};--at:${from}">${row}</div>` + (wide ? kids : '');
  };
  $('#org').innerHTML = `<button class="o-root" data-i="${home.r[0].id}">wojciech.io<small class="n">strona główna, ${avg(home.r,metric)}</small></button>` + level(bs,0,'50%');
  $('#stat').textContent = 'Liczba przy kolorze to średni wynik. Kliknij stronę, żeby zobaczyć, za co traci punkty.';
}
$('#org').addEventListener('click', e => {
  const i = e.target.closest('[data-i]'); if (i) return show(R[i.dataset.i]);
  const b = e.target.closest('[data-o]'); if (!b) return;
  const id = b.dataset.o, sub = BR.some(x => x.sub?.some(s => s.id === id)); orgOpen = sub ? (orgOpen[1] === id ? [orgOpen[0]] : [orgOpen[0],id]) : orgOpen[0] === id ? [] : [id];
  org(); $(`[data-o="${id}"]`).focus({preventScroll:true});
});
function stat(t) { $('#stat').textContent = t || (zoom ? (touch ? 'Dotknij kwadratu, żeby zobaczyć stronę.' : 'Najedź na kwadrat, żeby zobaczyć stronę. Kliknij go, żeby otworzyć szczegóły.') : touch ? 'Dotknij nazwy grupy, żeby ją powiększyć. Potem dotknij kwadratu, żeby zobaczyć stronę.' : 'Najedź na kwadrat, żeby zobaczyć stronę. Kliknij nazwę grupy, żeby ją powiększyć.') + (zoom ? '' : ' Języki od góry: ' + LANGS.map(l => l.toUpperCase()).join(', ') + '.'); }
$('#map').addEventListener('pointerover', e => { const d = e.target.dataset; if (d.i) { const r = R[d.i]; stat(`${r.t} (${r.l.toUpperCase()}). SEO ${r.seo.n}, GEO i AEO ${r.geo.n}.`); } else if (d.p) stat(`${d.p} nie ma strony ${LOC[d.l]}.`); else if (e.target.id === 'map') stat(); });
$('#map').addEventListener('pointerleave', () => { if (!touch) stat(); });
$('#map').addEventListener('click', e => {
  const b = e.target.closest('[data-z]'); if (b) { zoom = b.dataset.z; map(); return; }
  const g = e.target.closest('figure'); if (!g) return;
  if (touch && !zoom) { const z = g.querySelector('[data-z]'); if (z) { zoom = z.dataset.z; map(); return; } }
  if (e.target.dataset.i) show(R[e.target.dataset.i]);
});

const strip = (p,ok) => `<div class="lg">` + LANGS.map(l => { const r = p.v[l]; return r ? `<button data-i="${r.id}" class="${!ok || ok(r) ? '' : 'dim'}" style="background:${col(r[metric].n)}" aria-label="${LN[l]}, ${MN[metric]} ${r[metric].n}, pokaż szczegóły">${l.toUpperCase()}</button>` : `<span class="no" aria-label="${LN[l]}, brak strony">${l.toUpperCase()}</span>`; }).join('') + '</div>';

const TOP = 40;
function draw() {
  const ok = new Set(R.filter(hit)), filtered = Object.keys(F).some(k => !['m','s'].includes(k) && F[k] !== F0[k]);
  const rs = p => p.r.filter(r => ok.has(r)), PS = P.filter(p => rs(p).length), path = (x,y) => x.p < y.p ? -1 : 1;
  PS.sort(F.s === 'path' ? path : F.s === 'in' ? (x,y) => rs(x)[0].i - rs(y)[0].i || path(x,y) : (x,y) => avg(rs(x),F.m) - avg(rs(y),F.m) || path(x,y));
  const list = full ? PS : PS.slice(0,TOP);
  $('#tree').innerHTML = PS.length ? `<table><thead><tr><th>Strona</th><th>Dział</th><th>Języki</th><th class="r">Linki do niej</th><th class="r">Linki z niej</th><th class="r">SEO</th><th class="r">GEO</th></tr></thead><tbody>` + list.map(p => { const v = rs(p), r = v[0];
    return `<tr><td class="ti"><a href="${esc(url(r))}" target="_blank" rel="noopener"${r.l === 'pl' ? '' : ` lang="${esc(r.hl)}"`}>${esc(r.t)}</a><span class="sub">${esc(url(r).slice(19))}</span></td><td class="dz">${p.s?.name || p.b.name}</td><td class="jz">${strip(p,x => ok.has(x))}</td><td class="r n" data-h="Linki do niej">${r.i}</td><td class="r n" data-h="Linki z niej">${r.o}</td>${['seo','geo'].map(m => { const n = avg(v,m); return `<td class="r n" data-h="${m.toUpperCase()}"><i style="background:${col(n)}"></i>${n}</td>`; }).join('')}</tr>`; }).join('') + '</tbody></table>' : '<p class="none-found">Żadna strona nie pasuje do tych filtrów.</p>';
  $('#count').textContent = filtered ? `Pasuje ${pages(ok.size)} z ${R.length}, ${addrs(PS.length)}.` : `${pages(R.length)}, ${addrs(P.length)}.`;
  $('#clear').hidden = !filtered; $('#rest').hidden = PS.length <= TOP; $('#rest').textContent = full ? 'Pokaż mniej' : `Pokaż wszystkie ${addrs(PS.length)}`;
  picture();
}
$('#tree').addEventListener('click', e => { const i = e.target.closest('[data-i]'); if (i) show(R[i.dataset.i]); });
$('#rest').onclick = () => { full = !full; draw(); };
const IDS = {q:'f-q',b:'f-b',l:'f-l',x:'f-x',m:'f-m',r:'f-r',c:'f-c',s:'f-s'};
function set(n) { F = {...F,...n}; for (const k in IDS) $('#'+IDS[k]).value = F[k]; if (n.m) paint(n.m); draw(); }
for (const k in IDS) $('#'+IDS[k]).addEventListener('input', e => set({[k]:e.target.value}));
$('#clear').onclick = () => { set({...F0,m:F.m,s:F.s}); };
function paint(m) { metric = m; document.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m)); }
$('#metric').addEventListener('click', e => { const m = e.target.dataset.m; if (m) set({m}); });

function fixes() {
  const L = [
    {t:'Język w kodzie zgodny z adresem', d:'Adres mówi jedno, a kod strony podaje inny język.', set:{c:'lang'}},
    {t:'Dane o rodzaju strony', d:'Google i AI powinny wiedzieć z danych, czym jest strona: artykułem, usługą, aplikacją albo listą.', set:{c:'kind'}},
    {t:'Dane FAQPage na stronach modeli', d:'Pytania i odpowiedzi są w treści, brakuje ich zapisu w danych strukturalnych.', set:{b:'m-one',c:'faq'}},
    {t:'Źródła w krótkich poradnikach', d:'Tekst linkuje do mniej niż dwóch cudzych źródeł.', set:{b:'i-short',c:'sources'}},
    {t:'Źródła w artykułach porównawczych', d:'Teksty porównawcze podają liczby, więc potrzebują co najmniej dwóch źródeł.', set:{b:'i-vs',c:'sources'}},
    {t:'Data aktualizacji w danych', d:'Dane strukturalne nie podają daty zmiany.', set:{c:'date'}},
    {t:'Linki do strony', d:'Do strony linkują w treści mniej niż trzy inne strony.', set:{c:'inlinks'}},
    {t:'Artykuły we wszystkich językach', d:'Tu brakuje wersji w co najmniej jednym języku. Najpierw warto tłumaczyć te, które mają ruch.', set:{b:'insights',x:'any'}, addr:true}
  ];
  const save = F;
  $('#fix ol').innerHTML = L.map((x,i) => { F = {...F0,...x.set}; const h = R.filter(hit), n = x.addr ? new Set(h.map(r => r.p)).size : h.length; x.n = n; return {n,i,x}; }).sort((a,b) => !a.n - !b.n).map(({n,i,x}) =>
    `<li><b class="st ${n ? '' : 'yes'}">${n ? `Brakuje<small class="n">${(x.addr ? addrs : pages)(n)}</small>` : 'Jest'}</b><div><h3>${x.t}</h3>${n ? `<p>${x.d}</p>` : ''}</div>${n ? `<button class="btn" data-f="${i}">Pokaż strony</button>` : ''}</li>`).join('');
  F = save;
  $('#fix ol').onclick = e => { const b = e.target.closest('[data-f]'); if (b) { const x = L[b.dataset.f].set, seo = ['lang','inlinks'].includes(x.c); set({...F0,...x,m:seo ? 'seo' : 'geo'}); $('#pages').scrollIntoView({behavior:calm ? 'auto' : 'smooth'}); } };
}

/* Własna lista: leży w bazie, a wynik ostatniego sprawdzenia w tej przeglądarce. */
const KEEP = 'mapa-sprawdzone';
try { SEEN = JSON.parse(localStorage.getItem(KEEP)) || {}; } catch { SEEN = {}; }
const STATE = {yes:'Jest',no:'Nie ma',part:'Bez tekstu',err:'Błąd',undefined:'Nie sprawdzone'};
const WHY = {no:'Pod tym adresem nie ma strony.',part:'Strona jest, ale nie ma na niej tego tekstu.',err:'Nie udało się wczytać strony. Sprawdź jeszcze raz.'};
function mine() {
  $('#mine').innerHTML = OWN.map(x => { const s = SEEN[x.id]; return `<li><b class="st ${s === 'yes' ? 'yes' : ''}">${STATE[s]}</b><div><h3>${esc(x.title)}</h3><p><a href="${esc(x.path)}" target="_blank" rel="noopener">${esc(x.path)}</a>${x.text ? `, tekst: „${esc(x.text)}”` : ''}${WHY[s] ? `<br>${WHY[s]}` : ''}</p></div><div class="acts"><button class="btn" data-c="${esc(x.id)}" aria-label="Sprawdź: ${esc(x.title)}">Sprawdź</button><button class="btn" data-x="${esc(x.id)}" aria-label="Usuń: ${esc(x.title)}">Usuń</button></div></li>`; }).join('') || '<li class="none">Lista jest pusta. Dodaj pierwszą rzecz powyżej.</li>';
}
const plain = s => s.replace(/\s+/g,' ').toLowerCase();
async function look(x) {
  try {
    const r = await fetch(x.path,{cache:'no-cache'}); if (!r.ok || new URL(r.url).pathname !== x.path) return r.status >= 500 || r.status === 429 ? 'err' : 'no';
    if (!x.text) return 'yes';
    const d = new DOMParser().parseFromString(await r.text(),'text/html'); d.querySelectorAll('script,style').forEach(e => e.remove());
    return plain(d.body.textContent).includes(plain(x.text)) ? 'yes' : 'part';
  } catch { return 'err'; }
}
async function verify(list) { await pool(list,4,async x => { SEEN[x.id] = await look(x); }); try { localStorage.setItem(KEEP,JSON.stringify(SEEN)); } catch { /* prywatne okno */ } mine(); }
async function pool(list,n,f) { const q = [...list]; await Promise.all(Array.from({length:n}, async () => { while (q.length) await f(q.shift()); })); }
const api = async (q,o) => { const r = await fetch('/mapa/todo' + q,o); if (!r.ok) throw Error(String(r.status)); return r.json(); };
$('#mine').addEventListener('click', async e => {
  const c = e.target.dataset.c, x = e.target.dataset.x; if (!c && !x) return; e.target.disabled = true;
  if (c) return verify(OWN.filter(o => o.id === c));
  try { await api('?id=' + encodeURIComponent(x),{method:'DELETE'}); OWN = OWN.filter(o => o.id !== x); $('#addmsg').textContent = ''; } catch { $('#addmsg').textContent = 'Nie udało się usunąć. Spróbuj jeszcze raz.'; }
  mine();
});
$('#add').addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, b = f.querySelector('button'); b.disabled = true;
  try { const {item} = await api('',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(f)))}); OWN.unshift(item); f.reset(); $('#addmsg').textContent = ''; mine(); f.title.focus(); }
  catch (err) { $('#addmsg').textContent = err.message === '400' ? 'Podaj nazwę i adres na wojciech.io, na przykład /work/nazwa/.' : 'Nie udało się zapisać. Spróbuj jeszcze raz.'; }
  b.disabled = false;
});

/* Sprawdź teraz: czyta od nowa wszystkie strony z mapy witryny i własną listę. */
$('#check').addEventListener('click', async e => {
  const b = e.target, say = t => { $('#when').textContent = t; }; b.disabled = true; say('Czytam mapę witryny…');
  const get = async u => { const r = await fetch(u,{cache:'no-cache'}); if (!r.ok) throw Error(`${r.status}`); return r.text(); };
  try {
    const maps = locs(await get('/sitemap-index.xml')), all = (await Promise.all(maps.map(u => get(new URL(u).pathname)))).flatMap(locs), paths = [...new Set(all.map(u => new URL(u).pathname))], rows = [], bad = []; let n = 0;
    await pool(paths,8,async p => { try { rows.push(read(p,await get(p))); } catch { bad.push(p); } if (++n % 20 === 0) say(`${n} z ${paths.length} stron`); });
    if (!rows.length) throw Error('0');
    await verify(OWN); boot({at:new Date().toISOString(),...join(rows)});
    if (bad.length) $('#when').textContent += `. Nie wczytało się ${pages(bad.length)}: ${bad.slice(0,3).join(', ')}`;
  } catch { say('Nie udało się sprawdzić. Dane na stronie są z ostatniego wdrożenia.'); }
  b.disabled = false;
});

function langs() {
  const cell = (n,d,l) => { const q = n/d; return n ? `<span style="background:${q === 1 ? 'var(--s4)' : q >= .5 ? 'var(--s3)' : 'var(--s2)'}"><small>${l.toUpperCase()}</small>${n}</span>` : `<span class="no"><small>${l.toUpperCase()}</small>0</span>`; };
  const row = (name,ps) => { const n = ps.reduce((s,p) => s + p.r.length,0); return `<div><div><h3>${name}</h3><span class="small mut">${addrs(ps.length)}, ${Math.floor(100*n/(9*ps.length))}% możliwych wersji</span></div><div class="lg">${LANGS.map(l => cell(ps.filter(p => p.v[l]).length,ps.length,l)).join('')}</div></div>`; };
  $('.cov').innerHTML = row('Cała strona',P) + BR.map(b => row(b.name,P.filter(p => p.b === b))).join('') +
    `<div class="head" style="display:block"><div class="key"><span><i style="background:var(--s4)"></i>komplet</span><span><i style="background:var(--s3)"></i>co najmniej połowa</span><span><i style="background:var(--s2)"></i>mniej niż połowa</span><span><i class="no"></i>brak</span></div></div>`;
}

function show(r) {
  const part = m => { const s = r[m], na = s.parts.filter(x => x.na).map(x => x.c.name.toLowerCase());
    const li = s.parts.filter(x => !x.na).sort((a,b) => (b.c.w-b.got)-(a.c.w-a.got)).map(x => `<li class="${x.got === x.c.w ? '' : x.got ? 'half' : 'bad'}"><b>${x.c.name}</b><b class="p n">${x.got === x.c.w ? '' : ''}${String(x.got).replace('.',',')} z ${x.c.w}</b><span>${esc(x.why)}</span></li>`).join('');
    return `<h3>${MN[m]}<b class="n" style="border-color:${col(s.n)}">${s.n}</b></h3><p class="small mut n" style="margin-bottom:10px">${String(s.got).replace('.',',')} z ${s.max} możliwych punktów</p><ul>${li}</ul>${na.length ? `<p class="na">Nie dotyczy tej strony: ${na.join(', ')}.</p>` : ''}`; };
  const miss = LANGS.filter(l => !r.pg.v[l]);
  const rtl = r.l === 'ar' ? ' dir="auto"' : '', hl = ` lang="${esc(r.hl)}"`;
  $('.dl').innerHTML = `<header><span class="small mut">${r.pg.b.name}, ${LN[r.l]}</span><button class="btn" id="x">Zamknij</button></header><h2 id="dt"${rtl}${hl}>${esc(r.t)}</h2><p class="url">${esc(url(r))}</p><a class="btn go" href="${esc(url(r))}" target="_blank" rel="noopener">Otwórz stronę</a>${strip(r.pg)}<p class="small mut">${miss.length ? 'Brakuje: ' + miss.map(l => LN[l]).join(', ') + '.' : 'Strona istnieje we wszystkich 9 językach.'}</p>${part('seo')}${part('geo')}<h3>Opis w wyszukiwarce</h3><p${rtl}${hl} style="font-size:15px">${esc(r.d)}</p>`;
  $(`.dl [data-i="${r.id}"]`).setAttribute('aria-current','true');
  const d = $('#dlg'); if (!d.open) d.showModal(); d.scrollTop = 0;
}
$('#dlg').addEventListener('click', e => { if (e.target.id === 'dlg' || e.target.id === 'x') $('#dlg').close(); const i = e.target.closest('[data-i]'); if (i) show(R[i.dataset.i]); });

fetch('/mapa/data.json').then(r => { if (!r.ok) throw Error(r.status); return r.json(); }).then(boot).catch(e => { $('#keys').innerHTML = '<div>Nie udało się wczytać danych. Odśwież stronę.</div>'; console.error(e); });
api('').then(r => { OWN = r.items; mine(); }).catch(() => { $('#mine').innerHTML = '<li class="none">Nie udało się wczytać listy. Odśwież stronę.</li>'; });
