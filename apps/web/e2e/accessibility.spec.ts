import { expect, test, type Page } from '@playwright/test';
import { asNewVisitor, auditor, skipBoot } from './support';

const pages = [
  '/es',
  '/en',
  '/es/privacidad',
  '/en/privacy',
  '/es/proyectos/colliers',
  '/en/projects/colliers',
  '/es/nothing-here',
  '/es/bridge-access',
];

// 1280 wide at 200% and at 400% zoom.
const zoomed = [
  { width: 640, height: 512 },
  { width: 320, height: 256 },
];

// The spacing a visitor may force on any text (WCAG 1.4.12).
const forcedSpacing = `
  * {
    line-height: 1.5 !important;
    letter-spacing: 0.12em !important;
    word-spacing: 0.16em !important;
  }
  p { margin-bottom: 2em !important; }
`;

// Text that ends beyond the side of the screen, whether or not the page lets it scroll there.
const textOutside = (page: Page) =>
  page.evaluate(() => {
    const limit = document.documentElement.clientWidth + 1;
    return [...document.querySelectorAll<HTMLElement>('body *')]
      .filter((element) => {
        const ownText = [...element.childNodes].some(
          (node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim(),
        );
        if (!ownText || element.closest('[aria-hidden="true"]')) return false;
        if (!element.checkVisibility({ opacityProperty: true, visibilityProperty: true }))
          return false;
        const box = element.getBoundingClientRect();
        // Screen reader text is a box of a pixel.
        return box.width > 1 && (box.right > limit || box.left < -1);
      })
      .map((element) => element.textContent.trim().slice(0, 40));
  });

// Text cut off by a box that neither grows nor scrolls.
const textClipped = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('body *')]
      .filter((element) => {
        if (element.closest('[aria-hidden="true"]') || !element.textContent.trim()) return false;
        if (element.clientWidth <= 1) return false;
        const { overflowX, overflowY } = getComputedStyle(element);
        const hidden = ['hidden', 'clip'];
        return (
          (hidden.includes(overflowX) && element.scrollWidth > element.clientWidth + 1) ||
          (hidden.includes(overflowY) && element.scrollHeight > element.clientHeight + 1)
        );
      })
      .map((element) => element.textContent.trim().slice(0, 40)),
  );

// Walks the page with Tab and names the controls that something else covers completely.
const hiddenFocus = async (page: Page) => {
  const hidden: string[] = [];
  for (let press = 0; press < 150; press += 1) {
    await page.keyboard.press('Tab');
    const result = await page.evaluate(() => {
      const focused = document.activeElement as HTMLElement | null;
      if (!focused || focused === document.body) return { done: true };
      if (focused.dataset.walked) return { done: true };
      focused.dataset.walked = 'true';
      const box = focused.getBoundingClientRect();
      const across = [box.left + 2, box.left + box.width / 2, box.right - 2];
      const down = [box.top + 2, box.top + box.height / 2, box.bottom - 2];
      const seen = across.some((x) =>
        down.some((y) => {
          const top = document.elementFromPoint(x, y);
          return Boolean(
            top && (focused.contains(top) || top.closest('label')?.control === focused),
          );
        }),
      );
      return { done: false, hidden: seen ? undefined : focused.outerHTML.slice(0, 80) };
    });
    if (result.done) return hidden;
    if (result.hidden) hidden.push(result.hidden);
  }
  throw new Error('The focus never came back to the start');
};

test.beforeEach(async ({ page }) => {
  await skipBoot(page);
  await asNewVisitor(page);
});

for (const path of pages) {
  test(`has no violations at ${path}`, async ({ page }) => {
    await page.goto(path, { waitUntil: 'networkidle' });
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    const results = await auditor(page).analyze();
    expect(results.violations).toEqual([]);
  });
}

test('has no violations once the contact details are shown', async ({ page }) => {
  await page.goto('/es', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Mostrar email y teléfono' }).click();
  await expect(page.getByRole('link', { name: /@/ })).toBeVisible();

  const results = await auditor(page).analyze();
  expect(results.violations).toEqual([]);
});

test('has no violations while the form shows what is missing', async ({ page }) => {
  await page.goto('/es', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Enviar', exact: true }).click();
  await expect(page.locator('[aria-invalid="true"]').first()).toBeVisible();

  const results = await auditor(page).analyze();
  expect(results.violations).toEqual([]);
});

test.describe('for a visitor who zooms or spaces the text', () => {
  // The sizes are set by the tests themselves: once is enough.
  test.skip(({ viewport }) => viewport?.width !== 1440, 'independent of the screen of the project');

  for (const size of zoomed) {
    test(`fits every page in ${String(size.width)} pixels`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.emulateMedia({ reducedMotion: 'reduce' });
      for (const path of pages) {
        await page.goto(path, { waitUntil: 'networkidle' });
        const scrolls = await page.evaluate(
          () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
        );
        expect(scrolls, `${path} scrolls sideways`).toBe(false);
        expect(await textOutside(page), `${path} has text off screen`).toEqual([]);
      }
    });
  }

  test('cuts no text when the spacing grows', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    for (const path of pages) {
      await page.goto(path, { waitUntil: 'networkidle' });
      await page.addStyleTag({ content: forcedSpacing });
      expect(await textClipped(page), `${path} clips text`).toEqual([]);
      expect(await textOutside(page), `${path} has text off screen`).toEqual([]);
    }
  });
});

test.describe('for a visitor with a keyboard', () => {
  for (const path of ['/es', '/es/privacidad', '/es/proyectos/colliers']) {
    test(`never hides the focused control at ${path}`, async ({ page }) => {
      await page.goto(path, { waitUntil: 'networkidle' });
      // Looked at the moment each control takes the focus, so the page must not glide to it.
      await page.addStyleTag({ content: 'html { scroll-behavior: auto !important; }' });
      expect(await hiddenFocus(page)).toEqual([]);
    });
  }
});
