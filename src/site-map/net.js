// Sieć linków: każdy punkt to strona, każda linia to link w treści. Rysuje ją cosmos.gl na karcie graficznej.
import { Graph } from '@cosmos.gl/graph';
import { SPOTS } from './spots.js';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, touch = matchMedia('(hover:none)').matches;
const COLOR = {ok:[.83,1,0,1],bad:[.9,.28,.36,1],off:[.35,.35,.35,.25]};
const SIM = {simulationCluster:.9,simulationRepulsion:16,simulationGravity:.3,simulationLinkSpring:.08,simulationLinkDistance:20,simulationCollision:.6,simulationCollisionPadding:5,simulationDecay:250};

/** Rysuje sieć w `el`. `state(r)` daje kolor strony, `group(r)` jej dział, `pick(r)` dostaje klikniętą stronę. */
export function net(el, R, LINKS, {state,group,pick}) {
  if (!document.createElement('canvas').getContext('webgl2')) { el.innerHTML = '<p>Ta przeglądarka nie ma WebGL 2, więc sieci nie narysuję.</p>'; return {paint() {},zoom() {},stop() { el.innerHTML = ''; }}; }
  el.innerHTML = `<div id="gl" role="img" aria-label="Sieć ${R.length} stron i ${LINKS.length} linków. Te same strony są w widoku Drzewo."></div><canvas id="names" aria-hidden="true"></canvas><div id="lab"></div>`;
  const [gl,cv,lab] = el.children, tall = el.clientWidth < el.clientHeight, pos = new Float32Array(R.length*2), NB = R.map(() => []), INN = R.map(() => 0);
  LINKS.forEach(([a,b],k) => { NB[a].push([b,k]); NB[b].push([a,k]); INN[b]++; });
  const by = new Map(), gid = R.map((r,i) => { const g = group(r); if (!by.has(g.id)) by.set(g.id,{...g,ix:[]}); by.get(g.id).ix.push(i); return g.id; }), GR = [...by.values()];
  for (const g of GR) { const [x0,y0] = SPOTS[g.id] || [2048,2048]; g.ix.forEach((i,k) => { const a = k*2.39996, q = 11*Math.sqrt(k), x = x0+Math.cos(a)*q, y = y0+Math.sin(a)*q; pos[2*i] = tall ? y : x; pos[2*i+1] = tall ? 4096-x : y; }); }
  lab.innerHTML = GR.map((g,i) => `<button data-g="${i}">${g.name} <small>${g.ix.length}</small></button>`).join('');
  let near = null, live = true, fitK = 1, fitting = true, raf = 0, dead = false;
  const D = ms => calm ? 0 : ms;
  const G = new Graph(gl, {spaceSize:4096,rescalePositions:false,backgroundColor:'#0a0a0a',randomSeed:3,scalePointsOnZoom:true,pointSizeScale:tall ? 1.5 : 1,fitViewOnInit:false,enableDrag:false,renderHoveredPointRing:false,pointGreyoutOpacity:.14,
    linkDefaultWidth:.7,linkOpacity:1,linkGreyoutOpacity:.12,linkDefaultArrows:false,curvedLinks:true,outlinedPointRingColor:'#ffffff',attribution:'',...SIM,
    onZoom:(e,user) => { if (user) fitting = false; if (fitting) fitK = G.getZoomLevel(); label(); },
    onSimulationTick:() => { if (!live || dead) return; G.getPointPositionsArray(pos); G.setZoomTransformByPointPositions(pos,0,undefined,.05); },
    onSimulationEnd:() => { if (!live || dead) return; live = false; G.getPointPositionsArray(pos); home(); }});
  G.setPointPositions(pos,true); G.setPointSizes(new Float32Array(R.map((_,i) => 5 + Math.sqrt(INN[i])*1.7))); G.setLinks(new Float32Array(LINKS.flat()));
  G.setPointClusters(gid.map(id => GR.findIndex(g => g.id === id)));

  function paint() {
    const c = new Float32Array(R.length*4), s = R.map(state); s.forEach((k,i) => c.set(COLOR[k],i*4)); G.setPointColors(c);
    const lc = new Float32Array(LINKS.length*4), w = new Float32Array(LINKS.length), mine = new Set(near ? NB[near.id].map(x => x[1]) : []);
    LINKS.forEach(([a,b],k) => { const on = mine.has(k); lc.set(on ? [.83,1,0,.9] : [1,1,1,s[a] === 'off' || s[b] === 'off' ? .02 : .13],k*4); w[k] = on ? 1.5 : .7; });
    G.setLinkColors(lc); G.setLinkWidths(w);
    G.setConfigPartial(near ? {linkVisibilityDistanceRange:[0,1e6],highlightedPointIndices:[near.id,...NB[near.id].map(x => x[0])],highlightedLinkIndices:[...mine],outlinedPointIndices:[near.id]} : {linkVisibilityDistanceRange:[50,150],highlightedPointIndices:undefined,highlightedLinkIndices:undefined,outlinedPointIndices:undefined});
    G.render(live ? undefined : 0); label();
  }
  const at = i => G.spaceToScreenPosition([pos[2*i],pos[2*i+1]]), rad = i => G.spaceToScreenRadius(G.getPointRadiusByIndex(i) || 4);
  function home() { fitting = true; G.setZoomTransformByPointPositions(pos,0,undefined,.06); requestAnimationFrame(() => { if (dead) return; fitK = G.getZoomLevel(); label(); }); }
  const label = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (!dead) names(); }); };
  function names() {
    const w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(2,devicePixelRatio || 1), c = cv.getContext('2d'); cv.width = w*dpr; cv.height = h*dpr; c.setTransform(dpr,0,0,dpr,0,0);
    const box = [], z = G.getZoomLevel()/fitK, free = b => b[0] > 0 && b[2] < w && b[1] > 0 && b[3] < h && !box.some(o => b[0] < o[2] && b[2] > o[0] && b[1] < o[3] && b[3] > o[1]);
    const order = GR.map((g,i) => i).sort((a,b) => GR[b].ix.length - GR[a].ix.length);
    for (const i of order) { const g = GR[i], b = lab.children[i]; b.classList.remove('on'); if (live || z > 3.4) continue;
      const xy = g.ix.map(at), x = xy.reduce((s,p) => s+p[0],0)/xy.length, y0 = Math.min(...xy.map(p => p[1])), y1 = Math.max(...xy.map(p => p[1])), bw = b.offsetWidth, bh = b.offsetHeight;
      for (const y of g.ix.length > 30 ? [(y0+y1-bh)/2,y0-bh-5] : [y0-bh-5,y1+5,(y0+y1-bh)/2]) { const cx = Math.max(bw/2+2,Math.min(w-bw/2-2,x)), r = [cx-bw/2,y,cx+bw/2,y+bh]; if (free(r)) { box.push(r); b.style.transform = `translate(${r[0].toFixed(1)}px,${y.toFixed(1)}px)`; b.classList.add('on'); break; } } }
    if (live) return;
    c.textAlign = 'center'; c.font = '400 13px ' + getComputedStyle(document.body).fontFamily;
    const put = (i,force) => { const [x,y] = at(i); if (x < 0 || x > w || y < 0 || y > h) return; const t = `${R[i].pg.t} ${R[i].l.toUpperCase()}`, s = t.length > 44 ? t.slice(0,42) + '…' : t, tw = c.measureText(s).width/2+5, X = Math.max(tw+4,Math.min(w-tw-4,x)), top = y+rad(i)+4, r = [X-tw,top,X+tw,top+20]; if (!force && !free(r)) return; box.push(r); c.fillStyle = '#0a0a0a'; c.fillRect(r[0],top,tw*2,20); c.fillStyle = '#f5f5f5'; c.fillText(s,X,top+14); };
    if (near) put(near.id,true); if (z > 3.4) R.map((_,i) => i).sort((a,b) => INN[b]-INN[a]).forEach(i => put(i));
  }
  function find(x,y) { let best = null, d = touch ? 18 : 9; if (!live) R.forEach((r,i) => { const [a,b] = at(i), q = Math.hypot(a-x,b-y) - rad(i); if (q < d) { d = q; best = r; } }); return best; }
  const hover = r => { if (r !== near) { near = r; gl.classList.toggle('hot',!!r); paint(); } };
  const xy = e => { const s = gl.getBoundingClientRect(); return [e.clientX-s.left,e.clientY-s.top]; }; let down = null, wait = 0;
  gl.onpointerdown = e => { down = xy(e); };
  gl.onpointermove = e => { if (e.pointerType !== 'mouse' || e.buttons || wait) return; const p = xy(e); wait = requestAnimationFrame(() => { wait = 0; if (!dead) hover(find(...p)); }); };
  gl.onclick = e => { const p = xy(e); if (down && Math.hypot(p[0]-down[0],p[1]-down[1]) > 6) return; const r = find(...p); hover(r); if (r) pick(r); };
  lab.onclick = e => { const b = e.target.closest('[data-g]'); if (b) { fitting = false; G.setZoomTransformByPointPositions(new Float32Array(GR[b.dataset.g].ix.flatMap(i => [pos[2*i],pos[2*i+1]])),D(600),undefined,.14); } };
  const ro = new ResizeObserver(() => { if (!live && el.clientWidth && fitting) home(); }); ro.observe(el);
  paint(); G.render(1); G.start(1);
  return {paint,zoom:f => { const k = G.getZoomLevel()*f; if (k <= fitK*1.03) return home(); fitting = false; G.setZoomLevel(k,D(250)); },stop() { dead = true; ro.disconnect(); G.destroy(); el.innerHTML = ''; }};
}
