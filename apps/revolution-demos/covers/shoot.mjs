/* node apps/revolution-demos/covers/shoot.mjs: writes the four pictures to public/revolution/h/library/tools */
import { createReadStream } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import sharp from 'sharp';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const OUT = join(ROOT, 'public/revolution/h/library/tools');
const server = createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  res.setHeader('content-type', extname(path) === '.woff2' ? 'font/woff2' : 'text/html');
  createReadStream(join(ROOT, path)).on('error', () => res.writeHead(404).end()).pipe(res);
}).listen(0, '127.0.0.1');
await new Promise((ok) => server.once('listening', ok));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 480, height: 348 }, deviceScaleFactor: 7 / 3 });
for (const app of ['growthhub', 'recruitify', 'notchcue', 'apex']) {
  for (const mode of ['light', 'dark']) {
    await page.goto(`http://127.0.0.1:${server.address().port}/apps/revolution-demos/covers/index.html?app=${app}&mode=${mode}`);
    await page.evaluate(() => document.fonts.ready);
    await sharp(await page.screenshot()).webp({ quality: 88 }).toFile(join(OUT, `${app}${mode === 'dark' ? '-dark' : ''}.webp`));
  }
}
await browser.close();
server.close();
