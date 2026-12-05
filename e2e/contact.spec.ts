import { expect, test, type Page, type TestInfo } from '@playwright/test';

import { CONTACT } from '../src/content/contact';
import { SITE } from '../src/content/site';
import { LOCALES, type Locale } from '../src/i18n/locales';
import { expectNoOverflow } from './helpers';

// The server runs with CONTACT_DRY_RUN=1, so nothing is mailed. Each test gets
// its own client address: the per-address limit is 3 messages in 10 minutes and
// the global one is 30 an hour per server run. This file sends at most 6 valid
// messages per project (12 for both).
function useOwnAddress(page: Page, info: TestInfo): Promise<void> {
  let hash = 0;
  for (const ch of `${info.project.name}:${info.title}`)
    hash = (hash * 31 + ch.charCodeAt(0)) % 65000;
  return page.context().setExtraHTTPHeaders({
    'cf-connecting-ip': `10.${hash >> 8}.${hash & 255}.7`,
  });
}

const MESSAGE = 'Hello, a message that is long enough to pass the check.';

async function fill(page: Page, message = MESSAGE) {
  await page.getByLabel(/^Name/).fill('Jana Nováková');
  await page.getByLabel(/^Reply to/).fill('jana@studio-jana.cz');
  await page.getByLabel(/^Message/).fill(message);
}

const form = (page: Page) => page.locator('form[data-contact-status]');
const send = (page: Page) => page.getByRole('button', { name: 'Send message' });

test('an empty submit shows three errors, marks three fields and focuses the name', async ({
  page,
}, info) => {
  await useOwnAddress(page, info);
  await page.goto('/contact');
  await send(page).click();
  await expect(page.locator('form small[id$="-e"]')).toHaveCount(3);
  await expect(page.locator('form [aria-invalid="true"]')).toHaveCount(3);
  await expect(page.getByLabel(/^Name/)).toBeFocused();
  await expect(page.getByLabel(/^Name/)).toHaveAccessibleDescription(
    CONTACT.errors.name_required.en
  );
  await expect(form(page)).toHaveAttribute('data-contact-status', 'idle');
});

test('a valid message shows the stamp; Write another clears the message and keeps the name', async ({
  page,
}, info) => {
  await useOwnAddress(page, info);
  await page.goto('/contact');
  await fill(page);
  const topic = page.getByLabel(new RegExp(CONTACT.topics.booking.title.en));
  await topic.check();
  await send(page).click();
  await expect(form(page)).toHaveAttribute('data-contact-status', 'sent');
  await expect(page.getByText('Received')).toBeVisible();
  await expect(page.getByText(/^TR-\d{4}-\d{2}-\d{4}$/).last()).toBeVisible();
  const again = page.getByRole('button', { name: 'Write another' });
  await expect(again).toBeFocused();
  await expect(again).toHaveAccessibleDescription(/Received\s+TR-\d{4}-\d{2}-\d{4}/);
  await again.click();
  await expect(page.getByText('Received')).toBeHidden();
  await expect(page.getByLabel(/^Message/)).toHaveValue('');
  await expect(page.getByLabel(/^Name/)).toHaveValue('Jana Nováková');
  await expect(page.getByLabel(/^Message/)).toBeFocused();
  await expect(topic).toBeChecked();
  await expect(page.locator('dt', { hasText: 'Topic' }).locator('xpath=..')).toContainText(
    CONTACT.topics.booking.title.en
  );
});

test('a filled honeypot still shows the stamp', async ({ page }, info) => {
  await useOwnAddress(page, info);
  await page.goto('/contact');
  await fill(page);
  await page.locator('#cf-hp').fill('https://example.com', { force: true });
  await send(page).click();
  await expect(page.getByText('Received')).toBeVisible();
});

test('the fourth valid message shows the rate-limit text and keeps what was typed', async ({
  page,
}, info) => {
  await useOwnAddress(page, info);
  await page.goto('/contact');
  for (let i = 0; i < 3; i += 1) {
    await fill(page, `${MESSAGE} ${i}`);
    await send(page).click();
    await expect(page.getByText('Received')).toBeVisible();
    await page.getByRole('button', { name: 'Write another' }).click();
  }
  await fill(page, `${MESSAGE} again`);
  await send(page).click();
  await expect(form(page)).toHaveAttribute('data-contact-status', 'rate_limited');
  await expect(page.locator('form output')).toContainText('Too many messages');
  await expect(page.locator('form output')).toContainText(SITE.email);
  await expect(page.getByLabel(/^Message/)).toHaveValue(`${MESSAGE} again`);
});

test('Control Enter in the message field submits', async ({ page }, info) => {
  await useOwnAddress(page, info);
  await page.goto('/contact');
  await fill(page);
  await page.getByLabel(/^Message/).press('Control+Enter');
  await expect(form(page)).toHaveAttribute('data-contact-status', 'sent');
});

test('the counter starts at 0 / 2000 and follows the message', async ({ page }) => {
  await page.goto('/contact');
  await expect(page.locator('#cf-len')).toHaveText('0 / 2000');
  await page.getByLabel(/^Message/).fill('abc');
  await expect(page.locator('#cf-len')).toHaveText('3 / 2000');
});

test('the length cell uses the Russian plural forms', async ({ page }) => {
  await page.goto('/ru/contact');
  const cell = page.locator('dt', { hasText: CONTACT.summary.length.ru }).locator('xpath=..');
  const message = page.getByLabel(/^Сообщение/);
  for (const [text, word] of [
    ['a', 'символ'],
    ['ab', 'символа'],
    ['abcde', 'символов'],
  ] as const) {
    await message.fill(text);
    await expect(cell).toContainText(`${text.length} ${word}`);
  }
});

test('the From cell shows a dash, never an em dash, until a name is typed', async ({ page }) => {
  await page.goto('/contact');
  const cell = page.locator('dt', { hasText: 'From' }).locator('xpath=..');
  await expect(cell).toContainText('–');
  await expect(cell).not.toContainText('—');
  await page.getByLabel(/^Name/).fill('Jana');
  await expect(cell).toContainText('Jana');
});

test('the Topic cell follows the chosen topic', async ({ page }) => {
  await page.goto('/contact');
  const cell = page.locator('dt', { hasText: 'Topic' }).locator('xpath=..');
  await expect(cell).toContainText(CONTACT.summary.notChosen.en);
  await page.getByLabel(new RegExp(CONTACT.topics.booking.title.en)).check();
  await expect(cell).toContainText(CONTACT.topics.booking.title.en);
});

for (const locale of LOCALES) {
  const path = locale === 'en' ? '/contact' : `/${locale}/contact`;
  const label: Record<Locale, string> = { en: 'EN', cs: 'CS', ru: 'RU' };

  test(`${locale}: Reply in reads ${label[locale]}, one H1, no value or topic at load`, async ({
    page,
  }) => {
    await page.goto(path);
    const cell = page
      .locator('dt', { hasText: CONTACT.summary.replyIn[locale] })
      .locator('xpath=..');
    await expect(cell).toContainText(label[locale]);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveText(CONTACT.heading[locale]);
    for (const input of await page.locator('form input:not([type=hidden]), form textarea').all()) {
      await expect(input).toHaveValue('');
    }
    await expect(page.locator('input[name="topic-choice"]:checked')).toHaveCount(0);
  });

  test(`${locale}: no overflow, also with the three errors shown`, async ({ page }) => {
    await page.goto(path);
    await expectNoOverflow(page);
    await page.locator('form button[type="submit"]').click();
    await expect(page.locator('form small[id$="-e"]')).toHaveCount(3);
    await expectNoOverflow(page);
    await page.setViewportSize({ width: 360, height: 740 });
    await expectNoOverflow(page);
  });
}

test('home has the section under an H2', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#contact h2')).toHaveText(CONTACT.heading.en);
  await expect(page.locator('#contact h1')).toHaveCount(0);
  await expect(page.locator('h1')).toHaveCount(1);
});

test('scrolling #contact into view lights A-03 in the header index', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.getElementById('contact')?.scrollIntoView());
  await expect(page.locator('header a[href$="#contact"]')).toHaveAttribute(
    'aria-current',
    'location'
  );
});

test('the page HTML holds the address as text between the email_off markers', async ({
  request,
}) => {
  const html = await (await request.get('/contact')).text();
  expect(html).toContain(
    `<!--email_off--><a href="mailto:${SITE.email}">${SITE.email}</a><!--/email_off-->`
  );
});

test('the topic radios and the submit button show a pointer cursor', async ({ page }) => {
  await page.goto('/contact');
  const cursors = await page.evaluate(() => [
    getComputedStyle(document.querySelector('input[name="topic-choice"]')!).cursor,
    getComputedStyle(document.querySelector('form button[type="submit"]')!).cursor,
  ]);
  expect(cursors).toEqual(['pointer', 'pointer']);
});

test.describe('reduced motion requested', () => {
  test.use({ reducedMotion: 'reduce' });

  test('the stamp has no animation', async ({ page }, info) => {
    await useOwnAddress(page, info);
    await page.goto('/contact');
    await fill(page);
    await send(page).click();
    const stamp = page.getByText('Received');
    await expect(stamp).toBeVisible();
    expect(await stamp.evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
  });
});

test('the head has no bottom margin: the topics rule sits 28 px under the intro, as in the prototype', async ({
  page,
}) => {
  await page.goto('/contact');
  const gap = await page.evaluate(() => {
    const intro = document.querySelector('#contact-heading')!.parentElement!.querySelector('p')!;
    const topics = document.querySelector('fieldset')!;
    return topics.getBoundingClientRect().top - intro.getBoundingClientRect().bottom;
  });
  expect(gap).toBeGreaterThan(24);
  expect(gap).toBeLessThan(32);
});
