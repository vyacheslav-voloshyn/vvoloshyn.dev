import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';

const PAGES = [
  '/',
  '/contact',
  '/work/be-fit-prg',
  '/work/pulmonology',
  '/work/connect-local',
  '/cs',
  '/ru/work/elections',
  '/nope',
] as const;
const THEMES = ['light', 'dark'] as const;
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'];

/** Both the system scheme and the stored choice are set, so the page is in the theme under test. */
async function openIn(page: Page, path: string, theme: (typeof THEMES)[number]) {
  await page.emulateMedia({ colorScheme: theme });
  await page.addInitScript((t) => localStorage.setItem('vv-theme', t), theme);
  await page.goto(path);
  await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
}

for (const theme of THEMES) {
  for (const path of PAGES) {
    test(`axe: no violations on ${path} in the ${theme} theme`, async ({ page }) => {
      await openIn(page, path, theme);
      const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
      expect(
        violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target.join(' ')) }))
      ).toEqual([]);
    });
  }
}

/** The stop's outline is drawn: a visible style and width on the focused element. */
async function expectOutline(locator: Locator) {
  const outline = await locator.evaluate((el) => {
    const s = getComputedStyle(el);
    return { style: s.outlineStyle, width: parseFloat(s.outlineWidth) };
  });
  expect(outline.style).not.toBe('none');
  expect(outline.width).toBeGreaterThan(0);
}

/** The focused element's top edge is at or below the sticky header's bottom edge. */
async function expectNotUnderHeader(page: Page) {
  const { top, headerBottom } = await page.evaluate(() => ({
    top: document.activeElement!.getBoundingClientRect().top,
    headerBottom: document.querySelector('header')!.getBoundingClientRect().bottom,
  }));
  expect(top).toBeGreaterThanOrEqual(headerBottom - 0.5);
}

async function tabTo(page: Page, target: Locator, limit = 60) {
  for (let i = 0; i < limit; i++) {
    await page.keyboard.press('Tab');
    if (await target.evaluate((el) => el === document.activeElement)) return;
  }
  throw new Error('the keyboard never reached the target');
}

test('Tab order on the home page: skip link, mark, index, languages, theme, nine rows', async ({
  page,
}) => {
  await page.goto('/');
  const header = page.locator('header');
  const rows = page.locator('[data-sheet]');
  await expect(rows).toHaveCount(9);

  const expected = [
    page.getByRole('link', { name: 'Skip to content' }),
    header.locator('a').first(),
    ...(await header.locator('nav').first().locator('a').all()),
    ...(await header.locator('nav').nth(1).locator('a').all()),
    page.locator('#theme'),
    ...(await rows.all()),
  ];
  expect(expected).toHaveLength(1 + 1 + 3 + 3 + 1 + 9);

  for (const stop of expected) {
    await page.keyboard.press('Tab');
    await expect(stop).toBeFocused();
    await expectOutline(stop);
    // The skip link and the header's own controls sit over or inside the header on purpose.
    if (!(await stop.evaluate((el) => el.closest('header') || el.matches('a[href="#main"]'))))
      await expectNotUnderHeader(page);
  }
});

test('focus is not under the sticky header after scrolling to the register rows', async ({
  page,
}) => {
  await page.goto('/');
  const rows = page.locator('[data-sheet]');
  await tabTo(page, rows.last());
  await expectNotUnderHeader(page);
});

test('assembly balloons are reachable with the keyboard', async ({ page }) => {
  await page.goto('/work/connect-local');
  const balloons = page.locator('button[aria-describedby^="part-"]');
  const count = await balloons.count();
  expect(count).toBeGreaterThan(0);
  for (let i = 0; i < count; i++) {
    await tabTo(page, balloons.nth(i));
    await expectOutline(balloons.nth(i));
    await expectNotUnderHeader(page);
  }
});

// Each send counts against the global limit of 30 per server run; the contact
// spec sends 12, this one at most 1 per project.
test('the contact form is filled and sent with the keyboard only', async ({ page }, info) => {
  const octet = info.project.name === 'desktop' ? 201 : 202;
  await page.context().setExtraHTTPHeaders({ 'cf-connecting-ip': `10.${octet}.26.7` });
  await page.goto('/contact');
  const form = page.locator('form[data-contact-status]');

  await tabTo(page, page.getByLabel(/^Name/));
  await page.keyboard.type('Jana Nováková');
  await page.keyboard.press('Tab');
  await expect(page.getByLabel(/^Reply to/)).toBeFocused();
  await page.keyboard.type('jana@studio-jana.cz');
  await tabTo(page, page.getByLabel(/^Message/));
  await page.keyboard.type('Hello, a message that is long enough to pass the check.');
  await tabTo(page, page.getByRole('button', { name: 'Send message' }));
  await expectOutline(page.getByRole('button', { name: 'Send message' }));
  await page.keyboard.press('Enter');
  await expect(form).toHaveAttribute('data-contact-status', 'sent');
  await expect(page.getByRole('button', { name: 'Write another' })).toBeFocused();
});

async function expectTargets(page: Page, locator: Locator) {
  const boxes = await locator.evaluateAll((els) =>
    els.map((el) => {
      const r = el.getBoundingClientRect();
      return { label: el.outerHTML.slice(0, 80), w: r.width, h: r.height };
    })
  );
  expect(boxes.length).toBeGreaterThan(0);
  for (const b of boxes) {
    expect(b.w, b.label).toBeGreaterThanOrEqual(24);
    expect(b.h, b.label).toBeGreaterThanOrEqual(24);
  }
}

test('target size: header links, language links and the theme button are at least 24 px', async ({
  page,
}) => {
  await page.goto('/');
  await expectTargets(page, page.locator('header a, header button'));
});

test('target size: balloons are at least 24 px', async ({ page }) => {
  await page.goto('/work/connect-local');
  await expectTargets(page, page.locator('button[aria-describedby^="part-"]'));
});

test('target size: form controls are at least 24 px', async ({ page }) => {
  await page.goto('/contact');
  await expectTargets(
    page,
    page.locator(
      'form[data-contact-status] input:not([type="hidden"]):not(#cf-hp), form[data-contact-status] textarea, form[data-contact-status] button, form[data-contact-status] [role="radio"], form[data-contact-status] label:has(input[type="radio"])'
    )
  );
});
