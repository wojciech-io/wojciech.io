import { test, expect, type Page } from '@playwright/test';

// The question a visitor typed into a prompt arrives on the contact page as ?q=, and AI Espresso can be subscribed to
// from the menu. Nothing here reaches a real inbox: the form posts only on wojciech.io, and /api/subscribe is refused.
const QUESTION = 'Leads go cold & <b>nobody</b> "calls" 100%?';
const field = (page: Page) => page.locator('.c-card textarea');

test.describe('Contact page: ?q=', () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (r) => r.abort());
  });

  test('puts the question into the message field as plain text and into the brief', async ({ page }) => {
    await page.goto(`/revolution/contact.html?q=${encodeURIComponent(QUESTION)}`);
    await expect(field(page)).toHaveValue(QUESTION);
    await expect(page.locator('.c-pre')).toContainText(QUESTION);
    await expect(page.locator('.c-pre b')).toHaveCount(0);
  });

  test('takes the question out of the address and keeps it over a reload, with other parameters left alone', async ({ page }) => {
    await page.goto(`/revolution/contact.html?size=1&q=${encodeURIComponent(QUESTION)}`);
    await expect(field(page)).toHaveValue(QUESTION);
    await expect.poll(() => new URL(page.url()).search).toBe('?size=1');
    await page.reload();
    await expect(field(page)).toHaveValue(QUESTION);
  });

  test('cuts a question that is too long and ignores an empty one', async ({ page }) => {
    await page.goto(`/revolution/contact.html?q=${'a'.repeat(1500)}`);
    await expect(field(page)).toHaveValue('a'.repeat(1000));
    await page.goto('/revolution/contact.html?q=%20%20');
    await expect(page.locator('.c-card__acts button')).toBeVisible();
    await expect(field(page)).toHaveValue('');
  });

  test('works on a translated page', async ({ page }) => {
    await page.goto(`/revolution/pl/contact.html?q=${encodeURIComponent('Leady stygną po demo')}`);
    await expect(field(page)).toHaveValue('Leady stygną po demo');
  });
});

test.describe('AI Espresso in the menu', () => {
  async function openRead(page: Page, device: 'desktop' | 'phone', path = '/revolution/about.html') {
    await page.setViewportSize(device === 'phone' ? { width: 390, height: 844 } : { width: 1440, height: 900 });
    const posts: string[] = [];
    await page.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (r) => r.abort());
    await page.route('**/api/subscribe', (r) => { posts.push(r.request().url()); return r.abort(); });
    await page.goto(path);
    if (device === 'phone') {
      await page.locator('header .nav__menu').click();
      await page.locator('#menu nav[aria-label="Main"] li button').nth(2).click();
    } else {
      // Pointing at a group opens it. The header slides in on load, so wait until the button stands still.
      const group = page.locator('header .nav__groups > button').nth(2);
      let last = NaN;
      await expect.poll(async () => { const y = (await group.boundingBox())!.y, still = y === last; last = y; return still; }, { intervals: [200] }).toBe(true);
      await group.hover();
      await expect(page.locator('.mm__wrap')).toHaveClass(/is-open/);
    }
    const card = page.locator('.mnl').filter({ visible: true });
    await card.scrollIntoViewIfNeeded();
    return { card, form: card.locator('form'), posts };
  }

  for (const device of ['desktop', 'phone'] as const) {
    test(`needs an email address and the consent, then asks to confirm by email (${device})`, async ({ page }) => {
      const { card, form, posts } = await openRead(page, device);
      const button = form.getByRole('button', { name: 'Subscribe free' });
      await button.click();
      await expect(form.getByRole('status')).toHaveText('Please enter a valid email address.');
      await form.getByRole('textbox', { name: 'Email address' }).fill('reader@example.com');
      await button.click();
      await expect(form.getByRole('status')).toContainText('tick the consent box');
      await form.getByRole('checkbox').check();
      await button.click();
      await expect(card.getByText('One click left. Check your inbox.')).toBeVisible();
      expect(posts).toEqual([]); // the endpoint is called on wojciech.io only
    });
  }

  test('stays open while someone types and the pointer leaves, and closes on Escape', async ({ page }) => {
    const { form } = await openRead(page, 'desktop');
    const panel = page.locator('.mm__wrap');
    const email = form.getByRole('textbox', { name: 'Email address' });
    await email.click();
    await page.keyboard.type('reader@');
    await page.mouse.move(700, 880);
    await page.waitForTimeout(600);
    await expect(panel).toHaveClass(/is-open/);
    await page.keyboard.type('example.com');
    await expect(email).toHaveValue('reader@example.com');
    await page.keyboard.press('Escape');
    await expect(panel).not.toHaveClass(/is-open/);
  });

  test('closes on a click outside, also while typing', async ({ page }) => {
    const { form } = await openRead(page, 'desktop');
    await form.getByRole('textbox', { name: 'Email address' }).click();
    await page.mouse.click(700, 880);
    await expect(page.locator('.mm__wrap')).not.toHaveClass(/is-open/);
  });

  for (const lang of ['pl', 'de', 'ar']) test(`speaks the language of the page (${lang})`, async ({ page }) => {
    const { card, form } = await openRead(page, 'desktop', `/revolution/${lang}/about.html`);
    const button = form.locator('button');
    await expect(button).not.toContainText('Subscribe');
    await form.locator('input[type="email"]').fill('reader@example.com');
    await button.click();
    await expect(form.getByRole('status')).not.toBeEmpty();
    await expect(form.getByRole('status')).not.toContainText('consent');
    await form.locator('input[type="checkbox"]').check();
    await button.click();
    await expect(card.locator('.q-nlok b')).toBeVisible();
    await expect(card.locator('.q-nlok')).not.toContainText(/One click left|We sent|Nothing after/);
  });
});
