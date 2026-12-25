// The pictures of the Book a call emails: node scripts/gen-lead-email-assets.mjs
//
// Same reason and same language as scripts/gen-espresso-email-assets.mjs: Gmail and Outlook load no web font and show no
// SVG, so the titles, the day of the call and the visitor's button are drawn here in the site's typeface and served from
// /images/email/call/. The words are also the alt texts in functions/_utils/lead-mail-html.ts: change both together.
//   booked-<lang>.jpg   black, "Your call is booked": the left half of the head of a confirmation with a time
//   day-<1..31>.jpg     lime, the day of the month: the right half
//   pick-<lang>.jpg     black, the whole head of a confirmation without a time
//   button-<lang>.png   its button
//   alert-<kind>.jpg    the low head of the three alerts to the owner
// Run it where Playwright can start a browser.
import { mkdir, readFile, rm } from 'node:fs/promises';
import { chromium } from 'playwright';

const at = (p) => new URL(p, import.meta.url).pathname;
const OUT = at('../public/images/email/call/');
await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });

const font = async (w) => (await readFile(at(`../public/revolution/h/wojciech-io-${w}.woff2`))).toString('base64');
const stroke = (d) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const ICON = {
  calendar: stroke('M4 5.5h16v15H4zM4 10h16M8 3v4M16 3v4'),
  chat: stroke('M3.5 4.5h17v12.5H11L6.5 20.5V17h-3zM8 9h8M8 12.5h5'),
  page: stroke('M5.5 3h9l4 4v14h-13zM14.5 3v4h4M9 12h6M9 16h6'),
  warning: stroke('M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 7.5v5.5M12 16.4v.1'),
};
const mark = (name) => `<div class="m" style="--m:url('data:image/svg+xml;base64,${Buffer.from(ICON[name]).toString('base64')}')"></div>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 640, height: 400 }, deviceScaleFactor: 2 });
await page.setContent(`<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:w;font-weight:500;src:url(data:font/woff2;base64,${await font(500)}) format('woff2')}
@font-face{font-family:w;font-weight:600;src:url(data:font/woff2;base64,${await font(600)}) format('woff2')}
*{margin:0;box-sizing:border-box}
#t{position:relative;overflow:hidden;font-family:w,sans-serif;font-weight:500}
.black{background:radial-gradient(130% 100% at 0% 0%,#4a4f52 0%,#1d1f20 45%,#0a0a0a 80%);color:#f5f5f5}
.lime{background:radial-gradient(130% 100% at 0% 0%,#f6ffc9 0%,#e2ff4d 36%,#D2FF00 70%);color:#0a0a0a}
.half{width:300px;height:300px}.full{width:600px;height:300px}.low{width:600px;height:160px}
.t{position:absolute;left:32px;top:30px;letter-spacing:-.035em;white-space:nowrap}
.t b{display:inline-block;font-weight:500;background:#D2FF00;color:#0a0a0a;border-radius:7px;padding:0 9px 3px 8px;margin-top:6px}
.half .t{left:28px;top:26px;font-size:46px;line-height:54px}.full .t{font-size:56px;line-height:64px}.low .t{font-size:44px;line-height:50px;top:26px}
.m{position:absolute;-webkit-mask:var(--m) center/contain no-repeat;mask:var(--m) center/contain no-repeat;background:linear-gradient(155deg,#fff 30%,#b3babd 100%)}
.full .m{right:-34px;bottom:-62px;width:236px;height:236px}.low .m{right:-18px;bottom:-52px;width:180px;height:180px}
.n{position:absolute;left:0;right:0;top:50px;text-align:center;font-size:200px;line-height:200px;letter-spacing:-.05em;text-indent:-.05em;white-space:nowrap}
.btn{display:inline-block;background:#D2FF00;color:#0a0a0a;font-size:17px;line-height:22px;font-weight:600!important;padding:13px 24px;white-space:nowrap}
</style><div id="t"></div>`);
await page.evaluate(async () => { await document.fonts.load('500 100px w'); await document.fonts.load('600 30px w'); });
const draw = async (cls, inner, file) => {
  await page.evaluate(([c, h]) => { const t = document.getElementById('t'); t.className = c; t.innerHTML = h; }, [cls, inner]);
  const o = file.endsWith('.png') ? { type: 'png' } : { type: 'jpeg', quality: 86 };
  await page.locator('#t').screenshot({ path: `${OUT}${file}`, ...o });
  return (await page.locator('#t').boundingBox()).width;
};
const title = (a, b, sep = '<br>') => `<div class="t">${a}${sep}<b>${b}</b></div>`;

await draw('half black', title('Your call', 'is booked'), 'booked-en.jpg');
await draw('half black', title('Rozmowa', 'umówiona'), 'booked-pl.jpg');
await draw('full black', title('Pick', 'a time') + mark('calendar'), 'pick-en.jpg');
await draw('full black', title('Wybierz', 'termin') + mark('calendar'), 'pick-pl.jpg');
await draw('low black', title('New call', 'request') + mark('chat'), 'alert-request.jpg');
await draw('low black', title('Draft', 'ready') + mark('page'), 'alert-draft.jpg');
// a failure is not marked in lime
await draw('low black', `<div class="t">Brief<br>failed</div>${mark('warning')}`, 'alert-failed.jpg');
for (let d = 1; d <= 31; d++) await draw('half lime', `<div class="n">${d}</div>`, `day-${d}.jpg`);
for (const [lang, words] of [['en', 'Open my calendar'], ['pl', 'Otwórz kalendarz']]) console.log(`button-${lang}.png is ${await draw('btn', words, `button-${lang}.png`)} px wide (buttonW in lead-mail-html.ts)`);
await browser.close();
