import { expect, test, type Page } from '@playwright/test';

const FILM = 'rgb(238, 241, 240)';
const CYANOTYPE = 'rgb(18, 63, 115)';

const bodyBackground = (page: Page) =>
  page.evaluate(() => getComputedStyle(document.body).backgroundColor);

test.describe('light system', () => {
  test.use({ colorScheme: 'light' });

  test('paints film with empty storage', async ({ page }) => {
    await page.goto('/');
    expect(await bodyBackground(page)).toBe(FILM);
  });

  test('the button flips the theme and the choice survives a reload', async ({ page }) => {
    await page.goto('/');
    const button = page.locator('#theme');
    await expect(button).toHaveAttribute('aria-pressed', 'false');
    await button.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(button).toHaveAttribute('aria-pressed', 'true');
    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.locator('#theme')).toHaveAttribute('aria-pressed', 'true');
    await expect.poll(() => bodyBackground(page)).toBe(CYANOTYPE);
  });

  test('a stored dark choice paints cyanotype at domcontentloaded', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('vv-theme', 'dark'));
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    expect(await bodyBackground(page)).toBe(CYANOTYPE);
  });

  test('a throwing localStorage does not break the page', async ({ page }) => {
    const errors: Error[] = [];
    page.on('pageerror', (error) => errors.push(error));
    await page.addInitScript(() => {
      Storage.prototype.getItem = () => {
        throw new Error('storage blocked');
      };
    });
    await page.goto('/');
    await expect(page.locator('h1')).toBeVisible();
    await page.locator('#theme').click();
    expect(errors).toEqual([]);
  });
});

test.describe('dark system', () => {
  test.use({ colorScheme: 'dark' });

  test('paints cyanotype with empty storage', async ({ page }) => {
    await page.goto('/');
    expect(await bodyBackground(page)).toBe(CYANOTYPE);
  });

  test('a stored light choice wins over the system', async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('vv-theme', 'light'));
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    expect(await bodyBackground(page)).toBe(FILM);
  });
});

for (const [path, sample] of [
  ['/ru', 'Жщя'],
  ['/cs', 'ěščřž'],
] as const) {
  test(`${path} display face covers its glyphs`, async ({ page }) => {
    await page.goto(path);
    const loaded = await page.evaluate(
      async ([text]) => {
        const first = getComputedStyle(document.querySelector('h1')!)
          .fontFamily.split(',')[0]!
          .trim()
          .replace(/^["']|["']$/g, '');
        return (await document.fonts.load(`850 40px "${first}"`, text)).length;
      },
      [sample]
    );
    expect(loaded).toBeGreaterThan(0);
  });
}

test('links keep their underline', async ({ page }) => {
  await page.goto('/nope');
  const line = await page
    .locator('a')
    .first()
    .evaluate((a) => getComputedStyle(a).textDecorationLine);
  expect(line).toBe('underline');
});
