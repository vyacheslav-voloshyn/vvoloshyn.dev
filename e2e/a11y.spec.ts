import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';

import { HEADER_ID } from '../src/components/shell/measure';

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

/**
 * Time-driven animations and transitions that will end have ended, so axe reads
 * final colours and positions. Scroll-driven and endless animations are not waited for.
 */
async function settle(page: Page) {
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          document
            .getAnimations()
            .filter(
              (a) =>
                a.timeline instanceof DocumentTimeline &&
                a.effect?.getComputedTiming().iterations !== Infinity &&
                a.playState !== 'finished' &&
                a.playState !== 'paused'
            ).length
      )
    )
    .toBe(0);
}

/** Dimension figures on the elevations sheet: text on its own opaque ground-coloured span. */
const DIMENSION = '[class*="_dim"] > span';
const WIRE_LABEL = '[data-xv="scene"] svg g > text';

/**
 * axe leaves two kinds of text undecided even in view: the wireframe labels
 * inside the exploded scene's SVG (text over a sibling rect) and the
 * elevations' dimension figures. Both are measured here: WCAG ratio of the
 * text colour against the box or span fill composited over the page ground.
 * Both are 11 px or smaller, so they need 4.5.
 */
async function expectMeasuredContrast(page: Page) {
  const ratios = await page.evaluate(
    ([wire, dim]) => {
      type Rgba = { r: number; g: number; b: number; a: number };
      const parse = (c: string): Rgba => {
        const m = c.match(/[\d.]+/g)!.map(Number);
        return { r: m[0]!, g: m[1]!, b: m[2]!, a: m[3] ?? 1 };
      };
      const over = (top: Rgba, under: Rgba): Rgba => ({
        r: top.r * top.a + under.r * (1 - top.a),
        g: top.g * top.a + under.g * (1 - top.a),
        b: top.b * top.a + under.b * (1 - top.a),
        a: 1,
      });
      const lum = ({ r, g, b }: Rgba) => {
        const f = (v: number) => {
          const x = v / 255;
          return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
        };
        return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
      };
      const ground = parse(getComputedStyle(document.body).backgroundColor);
      const ratio = (fg: Rgba, bg: Rgba) => {
        const [hi, lo] = [lum(over(fg, bg)), lum(bg)].sort((x, y) => y - x);
        return (hi! + 0.05) / (lo! + 0.05);
      };
      const wires = [...document.querySelectorAll(wire!)].map((text) => {
        const box = text.parentElement!.querySelector('rect')!;
        return ratio(
          parse(getComputedStyle(text).fill),
          over(parse(getComputedStyle(box).fill), ground)
        );
      });
      const dims = [...document.querySelectorAll(dim!)].map((span) => {
        const s = getComputedStyle(span);
        return ratio(parse(s.color), over(parse(s.backgroundColor), ground));
      });
      return [...wires, ...dims];
    },
    [WIRE_LABEL, DIMENSION]
  );
  for (const r of ratios) expect(r).toBeGreaterThanOrEqual(4.5);
}

/**
 * axe reads colours behind a node only while the node is in the viewport. A node
 * it left undecided is scrolled into view and checked again on its own.
 */
async function contrastVerdicts(page: Page) {
  const first = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();
  const violations = [...first.violations];
  const incomplete = [];
  let checked = first.passes.flatMap((r) => r.nodes).length;
  for (const node of first.incomplete.flatMap((r) => r.nodes)) {
    const target = node.target.join(' ');
    await page.evaluate(
      (sel) => document.querySelector(sel)?.scrollIntoView({ block: 'center' }),
      target
    );
    const again = await new AxeBuilder({ page })
      .include(target)
      .withRules(['color-contrast'])
      .analyze();
    violations.push(...again.violations);
    incomplete.push(...again.incomplete);
    checked += again.passes.flatMap((r) => r.nodes).length;
  }
  return { violations, incomplete, checked };
}

const summary = (violations: { id: string; nodes: { target: unknown[] }[] }[]) =>
  violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target.join(' ')) }));

for (const theme of THEMES) {
  for (const path of PAGES) {
    test(`axe: no violations on ${path} in the ${theme} theme`, async ({ page }) => {
      await openIn(page, path, theme);
      await settle(page);
      const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
      expect(summary(violations)).toEqual([]);
    });

    // axe cannot resolve a colour behind background images, pseudo-elements,
    // 3D-transformed plates or SVG shapes, and leaves such text "incomplete".
    // Every pseudo-element in the site has empty content (rules and ticks), the
    // body images are grid and noise, and the exploded scene's screenshot is a
    // decorative image beside the text. With those removed the ground is the plain
    // token colour and each text node gets a verdict. The wireframe labels inside
    // the scene's SVG are measured directly below.
    test(`axe: every text node on ${path} gets a contrast verdict in the ${theme} theme`, async ({
      page,
    }) => {
      await openIn(page, path, theme);
      await settle(page);
      await expectMeasuredContrast(page);
      await page.addStyleTag({
        content: `body{background-image:none !important}
          *::before,*::after{content:none !important}
          [data-xv="scene"] img,[data-xv="scene"] svg,[data-xv="lead"],${DIMENSION}{visibility:hidden !important}`,
      });
      const results = await contrastVerdicts(page);
      expect(summary(results.violations)).toEqual([]);
      expect(summary(results.incomplete)).toEqual([]);
      expect(results.checked).toBeGreaterThan(0);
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
  const { top, headerBottom } = await page.evaluate(
    (id) => ({
      top: document.activeElement!.getBoundingClientRect().top,
      headerBottom: document.getElementById(id)!.getBoundingClientRect().bottom,
    }),
    HEADER_ID
  );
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
  const header = page.locator(`#${HEADER_ID}`);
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
    if (!(await stop.evaluate((el) => el.closest('#site-header') || el.matches('a[href="#main"]'))))
      await expectNotUnderHeader(page);
  }
});

/**
 * Walks back from `from` with Shift+Tab until the focus leaves `while`, and
 * checks every stop sits at or below the sticky header's bottom edge.
 */
async function shiftTabBack(page: Page, from: Locator, stops: number) {
  await tabTo(page, from);
  for (let i = 0; i < stops; i++) {
    await page.keyboard.press('Shift+Tab');
    await expectNotUnderHeader(page);
  }
}

test('Shift+Tab up the register keeps focus below the header', async ({ page }) => {
  await page.goto('/');
  await shiftTabBack(page, page.locator('[data-sheet]').last(), 8);
  await expect(page.locator('[data-sheet]').first()).toBeFocused();
});

test('Shift+Tab up the assembly balloons keeps focus below the header', async ({ page }) => {
  await page.goto('/work/connect-local');
  const balloons = page.locator('button[aria-describedby^="part-"]');
  const count = await balloons.count();
  await shiftTabBack(page, balloons.last(), count - 1);
  await expect(balloons.first()).toBeFocused();
});

test('Shift+Tab up from Send keeps focus below the header', async ({ page }) => {
  await page.goto('/contact');
  const name = page.getByLabel(/^Name/);
  await tabTo(page, page.getByRole('button', { name: 'Send message' }));
  for (let i = 0; i < 20 && !(await name.evaluate((el) => el === document.activeElement)); i++) {
    await page.keyboard.press('Shift+Tab');
    await expectNotUnderHeader(page);
  }
  await expect(name).toBeFocused();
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

  const topics = page.locator('fieldset input[type="radio"]');
  await tabTo(page, topics.first());
  await expectOutline(topics.first());
  await page.keyboard.press('ArrowDown');
  await expect(topics.nth(1)).toBeChecked();

  const name = page.getByLabel(/^Name/);
  await tabTo(page, name);
  await expectOutline(name);
  await page.keyboard.type('Jana Nováková');
  await page.keyboard.press('Tab');
  const mail = page.getByLabel(/^Reply to/);
  await expect(mail).toBeFocused();
  await expectOutline(mail);
  await page.keyboard.type('jana@studio-jana.cz');
  const message = page.getByLabel(/^Message/);
  await tabTo(page, message);
  await expectOutline(message);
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
  await expectTargets(page, page.locator(`#${HEADER_ID} a, #${HEADER_ID} button`));
});

test('target size: balloons are at least 24 px', async ({ page }) => {
  await page.goto('/work/connect-local');
  await expectTargets(page, page.locator('button[aria-describedby^="part-"]'));
});

test('target size: form controls and topic labels are at least 24 px', async ({ page }) => {
  await page.goto('/contact');
  const form = 'form[data-contact-status]';
  await expectTargets(
    page,
    page.locator(`${form} input:not([type="hidden"]):not(#cf-hp), ${form} textarea, ${form} button`)
  );
  // The label is the radio's target: the input itself is not the click area.
  await expectTargets(page, page.locator('fieldset label:has(input[type="radio"])'));
});
