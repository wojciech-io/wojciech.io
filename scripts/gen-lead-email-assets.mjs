// The pictures of the Book a call emails: node scripts/gen-lead-email-assets.mjs
//
// The mails look like the booked screen of the booking window (apps/revolution-home/src/book.css): flat black, the title
// with one lime mark, the day as two rendered cubes. Gmail and Outlook load no web font and show no WebP for sure, so the
// titles and the button are drawn here in the site's typeface and the cubes are copied from the window's own renders as
// JPEG, with the same soft edges the window gives them. Served from /images/email/call/. The words are also the alt texts
// in functions/_utils/lead-mail-html.ts: change both together.
//   cubes-<1..31|blank>.jpg   the cubes of a day, or without one
//   title-<name>.png          a title on black: large over the cubes, small beside them in an alert
//   button-<lang>.png         the visitor's button
// Run it where Playwright can start a browser.
import { mkdir, readFile, rm } from 'node:fs/promises';
import { chromium } from 'playwright';
import sharp from 'sharp';

const at = (p) => new URL(p, import.meta.url).pathname;
const OUT = at('../public/images/email/call/');
await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });

// --- the cubes
const W = 1040; const H = Math.round(W * 868 / 1400);
const veil = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs>
<linearGradient id="x"><stop offset="0" stop-color="#0a0a0a"/><stop offset=".06" stop-color="#0a0a0a" stop-opacity="0"/><stop offset=".94" stop-color="#0a0a0a" stop-opacity="0"/><stop offset="1" stop-color="#0a0a0a"/></linearGradient>
<linearGradient id="y" x2="0" y2="1"><stop offset="0" stop-color="#0a0a0a"/><stop offset=".05" stop-color="#0a0a0a" stop-opacity="0"/><stop offset=".86" stop-color="#0a0a0a" stop-opacity="0"/><stop offset=".99" stop-color="#0a0a0a"/></linearGradient></defs>
<rect width="100%" height="100%" fill="url(#x)"/><rect width="100%" height="100%" fill="url(#y)"/></svg>`);
for (const day of ['blank', ...Array.from({ length: 31 }, (_, i) => String(i + 1))]) {
  await sharp(at(`../public/revolution/assets/book/${day.padStart(2, '0')}.webp`)).resize(W, H).composite([{ input: veil }]).jpeg({ quality: 80, mozjpeg: true }).toFile(`${OUT}cubes-${day}.jpg`);
}

// --- the words
const font = async (w) => (await readFile(at(`../public/revolution/h/wojciech-io-${w}.woff2`))).toString('base64');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 640, height: 400 }, deviceScaleFactor: 2 });
await page.setContent(`<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:w;font-weight:500;src:url(data:font/woff2;base64,${await font(500)}) format('woff2')}
@font-face{font-family:w;font-weight:600;src:url(data:font/woff2;base64,${await font(600)}) format('woff2')}
*{margin:0;box-sizing:border-box}
#t{font-family:w,sans-serif;font-weight:500;letter-spacing:-.035em;white-space:nowrap;color:#f5f5f5;background:#0a0a0a}
#t b{display:inline-block;font-weight:500;background:#D2FF00;color:#0a0a0a}
.large{width:600px;height:176px;padding:36px 0 0 32px;font-size:60px;line-height:64px}
.large b{border-radius:8px;padding:0 12px 5px;margin-top:4px}
.small{width:300px;height:186px;padding:34px 0 0 32px;font-size:42px;line-height:46px}
.small b{border-radius:7px;padding:0 9px 4px;margin-top:5px}
#t.btn{display:inline-block;background:#D2FF00;color:#0a0a0a;font-size:17px;line-height:22px;font-weight:600;letter-spacing:-.01em;padding:13px 24px}
</style><div id="t"></div>`);
await page.evaluate(async () => { await document.fonts.load('500 100px w'); await document.fonts.load('600 30px w'); });
const draw = async (cls, inner, file) => {
  await page.evaluate(([c, h]) => { const t = document.getElementById('t'); t.className = c; t.innerHTML = h; }, [cls, inner]);
  const shot = await page.locator('#t').screenshot({ type: 'png' });
  await sharp(shot).png({ palette: true, colours: 128 }).toFile(`${OUT}${file}`);
  return (await page.locator('#t').boundingBox()).width;
};
for (const [file, a, b] of [['booked-en', 'Your call', 'is booked'], ['booked-pl', 'Rozmowa', 'umówiona'], ['pick-en', 'Now pick', 'a time'], ['pick-pl', 'Wybierz', 'termin']]) await draw('large', `${a}<br><b>${b}</b>`, `title-${file}.png`);
for (const [file, a, b] of [['request', 'New call', 'request'], ['draft', 'Draft', 'ready']]) await draw('small', `${a}<br><b>${b}</b>`, `title-${file}.png`);
await draw('small', 'Brief<br>failed', 'title-failed.png'); // a failure is not marked in lime
for (const [lang, words] of [['en', 'Open my calendar'], ['pl', 'Otwórz kalendarz']]) console.log(`button-${lang}.png is ${await draw('btn', words, `button-${lang}.png`)} px wide (buttonW in lead-mail-html.ts)`);
await browser.close();
