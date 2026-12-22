// The pictures of the AI Espresso emails: node scripts/gen-espresso-email-assets.mjs
//
// A mail cannot draw: mail programs show neither SVG nor WebP, and Gmail and Outlook never load a web font. So what has
// to look like the site is drawn here once, in the language of the covers (a full frame, black, white and one lime, a
// mark or a number cut by the edge), and served from /images/email/espresso/:
//   hero-<mark>.jpg   black, a maker's mark (OpenAI, Vercel, GitHub...) or a topic's icon, cut by the edge: the left half
//                     of the head of an issue, the lead story's company
//   day-<1..31>.jpg   lime, the day of the month in the site's typeface: the right half of that head
//   lime-<icon>.jpg   lime with an icon cut by the edge, for the confirmation and the welcome note
//   icon-<mark>.jpg   a small black tile with the mark whole: the picture beside every other story
//   head-<mail>.jpg   the head of the confirmation and the welcome note: black, the title in the site's typeface, an icon cut
//                     by the edge. The title is a picture because Gmail would set it in its own font.
//   button-confirm.png the one button of the confirmation, for the same reason
//   key-espresso.png  the lime key of the site with the cup: the mark of AI Espresso in every head
//   fonts/            the typeface of the site, for the programs that do load web fonts (Apple Mail among them)
// It also writes apps/subscribe/src/email/marks.ts: the marks that have a picture and the name each one shows.
// Chromium draws them (as it draws the covers), so run it where Playwright can start a browser. Run it again after a
// change to the topics, the marks or the typeface; it removes what it no longer draws.
import { copyFile, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { ESP_MARKS } from '../apps/revolution-home/src/data/espresso-marks.ts';
import { ICONS } from '../apps/revolution-home/src/icons.js';
import { TOPICS } from '../apps/subscribe/src/email/topics.ts';
import { MAKER_MARK } from '../src/data/model-marks.ts';

const at = (p) => new URL(p, import.meta.url).pathname;
const OUT = at('../public/images/email/espresso/');
await rm(OUT, { recursive: true, force: true });
await mkdir(`${OUT}fonts`, { recursive: true });

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const ph = await readFile(at('../apps/revolution-home/src/ph.tsx'), 'utf8');
// every Phosphor path in ph.tsx, read once with a fixed pattern
const PH = new Map([...ph.matchAll(/'([a-z0-9-]+)': '([^']+)'/g)].map((m) => [m[1], m[2]]));
// two topics whose icon no page uses any more, so ph.tsx no longer holds it
PH.set('squares-four', 'M104,40H56A16,16,0,0,0,40,56v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,104,40Zm0,64H56V56h48v48Zm96-64H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V56A16,16,0,0,0,200,40Zm0,64H152V56h48v48Zm-96,32H56a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,104,136Zm0,64H56V152h48v48Zm96-64H152a16,16,0,0,0-16,16v48a16,16,0,0,0,16,16h48a16,16,0,0,0,16-16V152A16,16,0,0,0,200,136Zm0,64H152V152h48v48Z');
PH.set('lock-key', 'M128,112a28,28,0,0,0-8,54.83V184a8,8,0,0,0,16,0V166.83A28,28,0,0,0,128,112Zm0,40a12,12,0,1,1,12-12A12,12,0,0,1,128,152Zm80-72H176V56a48,48,0,0,0-96,0V80H48A16,16,0,0,0,32,96V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V96A16,16,0,0,0,208,80ZM96,56a32,32,0,0,1,64,0V80H96ZM208,208H48V96H208V208Z');
const icon = (name) => {
  const d = PH.get(name);
  if (!d) throw new Error(`no icon "${name}" in ph.tsx`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><path d="${d}"/></svg>`;
};
const path24 = (d) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="${d}"/></svg>`;

// --- the marks: every company mark the site already holds, then a line icon for every topic. `name` is printed on the
// big tile; a topic prints nothing, because its name would need a language.
const MAKER_NAME = { anthropic: 'Anthropic', openai: 'OpenAI', google: 'Google', meta: 'Meta', deepseek: 'DeepSeek', mistral: 'Mistral', xai: 'xAI', alibaba: 'Alibaba', moonshot: 'Moonshot AI', zai: 'Z.ai', minimax: 'MiniMax', microsoft: 'Microsoft', amazon: 'Amazon', elevenlabs: 'ElevenLabs', bytedance: 'ByteDance', kuaishou: 'Kuaishou', bfl: 'Black Forest Labs', fishaudio: 'Fish Audio' };
const NOT_COMPANIES = new Set(['terminal', 'actions', 'workers', 'tag-manager', 'nano-banana', 'claude-code', 'ga4', 'google-ads']);
const marks = new Map();
for (const [name, svg] of Object.entries(ICONS)) if (!NOT_COMPANIES.has(slug(name))) marks.set(slug(name), { name, svg });
for (const [name, d] of Object.entries(ESP_MARKS)) marks.set(slug(name), { name, svg: path24(d) });
for (const [id, d] of Object.entries(MAKER_MARK)) if (!marks.has(id)) marks.set(id, { name: MAKER_NAME[id] ?? id, svg: path24(d) });
for (const [topic, { icon: name }] of Object.entries(TOPICS)) if (!marks.has(topic)) marks.set(topic, { name: '', svg: icon(name) });
marks.set('letter', { name: '', svg: icon('envelope-simple') }); // the confirmation's picture

// --- the tiles, drawn by the browser so the gradients and the type are the site's own
const font = async (w) => (await readFile(at(`../public/revolution/h/wojciech-io-${w}.woff2`))).toString('base64');
// Some marks come with attributes a strict parser refuses (one has xmlns twice), so each is rebuilt from its viewBox
// and its inner drawing before it becomes a mask.
const clean = (svg) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${svg.match(/viewBox="([^"]+)"/)?.[1] ?? '0 0 24 24'}">${svg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')}</svg>`;
const mask = (svg) => `url('data:image/svg+xml;base64,${Buffer.from(clean(svg)).toString('base64')}')`;
const browser = await chromium.launch();
// drawn at 520 CSS pixels and shot at 600, the width of a whole card: the head pictures stay sharp on a phone's screen
const page = await browser.newPage({ viewport: { width: 600, height: 600 }, deviceScaleFactor: 600 / 520 });
await page.setContent(`<!doctype html><style>
@font-face{font-family:w;font-weight:500;src:url(data:font/woff2;base64,${await font(500)}) format('woff2')}
@font-face{font-family:w;font-weight:600;src:url(data:font/woff2;base64,${await font(600)}) format('woff2')}
*{margin:0;box-sizing:border-box}
#t{position:relative;overflow:hidden;font-family:w,sans-serif}
.big{width:520px;height:520px}.small{width:240px;height:240px}.mid{width:280px;height:280px}
.black{background:radial-gradient(130% 100% at 0% 0%,#4a4f52 0%,#1d1f20 45%,#0a0a0a 80%)}
.lime{background:radial-gradient(130% 100% at 0% 0%,#f6ffc9 0%,#e2ff4d 36%,#D2FF00 70%)}
.label{position:absolute;left:30px;top:26px;font-size:36px;line-height:42px;font-weight:600;letter-spacing:-.01em}
.black .label{color:#f5f5f5}.lime .label{color:#0a0a0a}
.m{position:absolute;-webkit-mask:var(--m) center/contain no-repeat;mask:var(--m) center/contain no-repeat}
.big .m{right:-70px;bottom:-78px;width:380px;height:380px}
.small .m{left:62px;top:62px;width:116px;height:116px}
.mid .m{right:-22px;bottom:-26px;width:228px;height:228px}
.black .m{background:linear-gradient(155deg,#ffffff 30%,#b3babd 100%)}
.lime .m{background:#0a0a0a}
.head{width:600px;height:300px}
.head .t{position:absolute;left:32px;top:30px;color:#f5f5f5;font-size:56px;line-height:64px;font-weight:500;letter-spacing:-.035em}
.head .t b{display:inline-block;font-weight:500;background:#D2FF00;color:#0a0a0a;border-radius:7px;padding:0 9px 3px 8px;margin-top:6px}
.head .m{right:-34px;bottom:-62px;width:236px;height:236px}
.btn{display:inline-block;background:#D2FF00;color:#0a0a0a;font-size:17px;line-height:22px;font-weight:600;padding:13px 24px;white-space:nowrap}
.n{position:absolute;left:24px;bottom:-112px;color:#0a0a0a;font-size:560px;line-height:1;font-weight:500;letter-spacing:-.07em;white-space:nowrap}
.n.two{font-size:400px;bottom:-78px;left:18px}
</style><div id="t"></div>`);
await page.evaluate(async () => { await document.fonts.load('500 100px w'); await document.fonts.load('600 30px w'); });
const shot = async (cls, inner, file) => {
  await page.evaluate(([c, h]) => { const t = document.getElementById('t'); t.className = c; t.innerHTML = h; }, [cls, inner]);
  await page.locator('#t').screenshot({ path: `${OUT}${file}`, type: 'jpeg', quality: 82 });
};
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const label = (s) => (s ? `<div class="label">${esc(s)}</div>` : '');
for (const [id, { name, svg }] of marks) {
  await shot('big black', `${label(name)}<div class="m" style="--m:${mask(svg)}"></div>`, `hero-${id}.jpg`);
  await shot('small black', `<div class="m" style="--m:${mask(svg)}"></div>`, `icon-${id}.jpg`);
  await shot('mid black', `<div class="m" style="--m:${mask(svg)}"></div>`, `cut-${id}.jpg`); // a signal's tile: the mark cut by the edge, as on the covers
}
for (let d = 1; d <= 31; d++) await shot('big lime', `${label('AI Espresso')}<div class="n${d > 9 ? ' two' : ''}">${d}</div>`, `day-${d}.jpg`);
for (const [file, ic] of [['lime-check', 'check'], ['lime-coffee', 'coffee']]) await shot('big lime', `${label('AI Espresso')}<div class="m" style="--m:${mask(icon(ic))}"></div>`, `${file}.jpg`);
// the two titles and the button, at twice their size in the mail
const sharpPage = await browser.newPage({ viewport: { width: 600, height: 400 }, deviceScaleFactor: 2 });
await sharpPage.setContent(await page.content());
await sharpPage.evaluate(async () => { await document.fonts.load('500 100px w'); await document.fonts.load('600 30px w'); });
const draw = async (cls, inner, o) => {
  await sharpPage.evaluate(([c, h]) => { const t = document.getElementById('t'); t.className = c; t.innerHTML = h; }, [cls, inner]);
  await sharpPage.locator('#t').screenshot(o);
};
const head = (title, ic) => `<div class="t">${title}</div><div class="m" style="--m:${mask(icon(ic))}"></div>`;
await draw('head black', head('Confirm your<br><b>subscription</b>', 'envelope-simple'), { path: `${OUT}head-confirm.jpg`, type: 'jpeg', quality: 86 });
await draw('head black', head('You’re <b>in</b>', 'coffee'), { path: `${OUT}head-welcome.jpg`, type: 'jpeg', quality: 86 });
await draw('btn', 'Confirm subscription', { path: `${OUT}button-confirm.png`, type: 'png' });
await browser.close();

await writeFile(at('../apps/subscribe/src/email/marks.ts'), `// Written by scripts/gen-espresso-email-assets.mjs: every mark with a picture in public/images/email/espresso/
// (hero-<id>.jpg, cut-<id>.jpg and icon-<id>.jpg) and the name the big picture prints on it. A topic prints no name.
export const MARKS: Record<string, string> = ${JSON.stringify(Object.fromEntries([...marks].map(([id, { name }]) => [id, name]).sort(([a], [b]) => a.localeCompare(b))), null, 2)};
`);

// --- the lime key with the cup, the geometry of scripts/gen-model-email-keys.mjs
const cup = icon('coffee').match(/d="([^"]+)"/)[1];
await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 56" width="156" height="168"><defs><linearGradient id="g" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#f1ffab"/><stop offset=".5" stop-color="#D2FF00"/><stop offset="1" stop-color="#D2FF00"/></linearGradient></defs><rect x=".5" y="4.5" width="51" height="51" rx="14" fill="#8dad00"/><rect x=".5" y=".5" width="51" height="51" rx="14" fill="url(#g)" stroke="#0a0a0a" stroke-opacity=".08"/><path transform="translate(14 14) scale(.09375)" d="${cup}" fill="#0a0a0a"/></svg>`)).png({ palette: true, colours: 64 }).toFile(`${OUT}key-espresso.png`);

// --- the typeface
for (const w of [400, 500, 600]) await copyFile(at(`../public/revolution/h/wojciech-io-${w}.woff2`), `${OUT}fonts/wojciech-io-${w}.woff2`);

// a mark that drew nothing leaves the middle of its small tile dark: stop rather than ship a blank picture
for (const id of marks.keys()) {
  const { channels } = await sharp(`${OUT}icon-${id}.jpg`).extract({ left: 62, top: 62, width: 116, height: 116 }).stats();
  if (channels[0].max < 128) throw new Error(`the mark "${id}" drew nothing`);
}
const files = await readdir(OUT);
console.log(`${marks.size} marks, ${files.length} files`);
