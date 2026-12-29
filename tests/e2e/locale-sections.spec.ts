import { test, expect } from '@playwright/test';

/**
 * The Home in every language shows its section headings in that language, not in English, and says its language.
 * The translations live in src/data/revolution-i18n/ and are swapped in by the build and again by React, so this
 * reads the page after React has started. Since 28.12.2026 a section has no small label above its heading, so the
 * headings alone are read.
 */

const SECTIONS = {
  '/': { lang: 'en', broken: 'What is broken?', apps: 'Apps I built', cases: 'Problems I fixed and what changed', work: 'Pick a way in', people: 'People I worked with', more: 'Read more' },
  '/de/': { lang: 'de-DE', broken: 'Was hakt?', apps: 'Apps, die ich gebaut habe', cases: 'Probleme, die ich gelöst habe, und was sich geändert hat', work: 'Womit fangen wir an?', people: 'Mit wem ich gearbeitet habe', more: 'Mehr lesen' },
  '/pl/': { lang: 'pl', broken: 'Co nie działa?', apps: 'Aplikacje, które zbudowałem', cases: 'Co naprawiłem i co się zmieniło', work: 'Od czego zaczynamy', people: 'Ludzie, z którymi pracowałem', more: 'Czytaj więcej' },
  '/jp/': { lang: 'ja-JP', broken: 'お困りごとは？', apps: 'つくったアプリ', cases: '解決した課題と、変わったこと', work: '始め方を選ぶ', people: '一緒に働いた人たち', more: '続きを読む' },
  '/it/': { lang: 'it-IT', broken: 'Cosa non funziona?', apps: 'App che ho costruito', cases: 'Problemi che ho risolto e cosa è cambiato', work: 'Scegli da dove partire', people: 'Persone con cui ho lavorato', more: 'Leggi altro' },
} as const;

for (const [path, { lang, ...words }] of Object.entries(SECTIONS)) {
  test(`${path} has its section headings in its own language`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(path);
    await page.waitForFunction(() => !(window as unknown as { __wioEarly?: unknown }).__wioEarly); // React has taken over
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    await expect(page.locator('#root h1').filter({ visible: true })).toHaveCount(1);
    const seen = () => page.locator('#root main').locator('h2').evaluateAll((els) => els.map((e) => (e as HTMLElement).innerText.replace(/\s+/g, ' ').trim().toLowerCase()));
    // a line that breaks before the marked words, or anywhere in Japanese, may or may not come out as a space
    const norm = (t: string) => t.replace(/\s/g, '').toLowerCase();
    for (const word of Object.values(words)) await expect.poll(async () => (await seen()).map(norm), `"${word}" on ${path}`).toContain(norm(word));
  });
}

test('the English Home has one headline and its Book a call link', async ({ page }) => {
  await page.goto('/?hero=a');
  const h1 = page.locator('h1');
  await expect(h1).toHaveCount(1);
  await expect(h1).toContainText(/Your CRM\s+(knows\s+who|knows\.)/); // the phone has the shorter line
  await expect(page.getByRole('link', { name: /Book a call/ }).first()).toBeAttached();
});
