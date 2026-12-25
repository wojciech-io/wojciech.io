// The pictures of the Book a call emails: node scripts/gen-lead-email-assets.mjs
//
// Gmail and Outlook load no web font, so the two things that carry the ticket are drawn here in the site's typeface: the
// hour and the lime buttons. Served from /images/email/call/. The words are also the alt texts in
// functions/_utils/lead-mail-html.ts: change both together.
//   time-<hhmm>.png     every quarter of a day, light on the ticket's black, cut to the ink. One picture for the whole
//                       hour, not one per digit: no gaps, one alt text. Any other minute is set as live text.
//   button-<name>.png   the buttons, 48 pixels high
// It also writes functions/_utils/lead-mail-pics.ts, the widths of all of them. Run it where Playwright can start a browser.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
import sharp from 'sharp';

const at = (p) => new URL(p, import.meta.url).pathname;
const OUT = at('../public/images/email/call/');
await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });

const SIZE = 112; // the hour on a computer; a phone shows it at PHONE
const PHONE = 88;
const font = async (w) => (await readFile(at(`../public/revolution/h/wojciech-io-${w}.woff2`))).toString('base64');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 640, height: 300 }, deviceScaleFactor: 2 });
await page.setContent(`<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:w;font-weight:600;src:url(data:font/woff2;base64,${await font(600)}) format('woff2')}
*{margin:0;box-sizing:border-box}
#t{display:inline-block;font-family:w,sans-serif;font-weight:600;white-space:nowrap}
#t.time{color:#f5f5f5;background:#0a0a0a;font-size:${SIZE}px;line-height:${SIZE}px;letter-spacing:-.05em;padding:0 20px}
#t.btn{background:#D2FF00;color:#0a0a0a;font-size:17px;line-height:22px;letter-spacing:-.01em;padding:13px 22px}
</style><div id="t"></div>`);
await page.evaluate(() => document.fonts.load('600 100px w'));
// a whole number of pixels, or the picture ends on a half-transparent column
const draw = async (cls, words) => {
  await page.evaluate(([c, h]) => { const t = document.getElementById('t'); t.className = c; t.style.width = ''; t.textContent = h; t.style.width = `${Math.ceil(t.getBoundingClientRect().width)}px`; }, [cls, words]);
  return page.locator('#t').screenshot({ type: 'png' });
};

// --- the hours: one top and one bottom for all of them, each cut to its own left and right
const ink = async (png) => { const { info } = await sharp(png).trim({ background: '#0a0a0a', threshold: 12 }).toBuffer({ resolveWithObject: true }); return { left: -info.trimOffsetLeft, top: -info.trimOffsetTop, width: info.width, height: info.height }; };
const box = await ink(await draw('time', '00:00'));
const times = {};
for (let q = 0; q < 96; q++) {
  const time = `${String(Math.floor(q / 4)).padStart(2, '0')}:${String((q % 4) * 15).padStart(2, '0')}`;
  const shot = await draw('time', time);
  const { left, width } = await ink(shot);
  await sharp(shot).extract({ left, top: box.top, width, height: box.height }).png({ palette: true, colours: 32 }).toFile(`${OUT}time-${time.replace(':', '')}.png`);
  times[time] = Math.round(width / 2 * PHONE / SIZE);
}
// --- the buttons
const buttons = {};
for (const [name, words] of [['calendar-en', 'Open my calendar'], ['calendar-pl', 'Otwórz kalendarz'], ['draft', 'Otwórz szkic'], ['write', 'Napisz maila']]) {
  const shot = await draw('btn', words);
  const { width } = await sharp(shot).metadata();
  await sharp(shot).png({ palette: true, colours: 64 }).toFile(`${OUT}button-${name}.png`);
  buttons[name] = Math.round(width / 2);
}
await browser.close();

const rows = Array.from({ length: 24 }, (_, h) => `  ${Object.entries(times).slice(h * 4, h * 4 + 4).map(([k, w]) => `'${k}': ${w}`).join(', ')},`).join('\n');
await writeFile(at('../functions/_utils/lead-mail-pics.ts'), `// Written by scripts/gen-lead-email-assets.mjs, do not edit: the pictures in public/images/email/call/ and their widths.

/** The height of an hour in pixels, on a phone and on a computer. */
export const TIME_H = { phone: ${Math.round(box.height / 2 * PHONE / SIZE)}, wide: ${Math.round(box.height / 2)} };
/** The width of an hour on a phone. */
export const TIME_W: Record<string, number> = {
${rows}
};
export const BUTTON_W = { ${Object.entries(buttons).map(([k, w]) => `'${k}': ${w}`).join(', ')} };
`);
