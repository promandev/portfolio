import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { countDrawCalls, drawCallsDuring, skipBoot, startScene } from './support';

test.beforeEach(async ({ page }) => {
  await skipBoot(page);
  await countDrawCalls(page);
  await page.goto('/es');
  await startScene(page);
  await expect.poll(() => drawCallsDuring(page, 1000)).toBeGreaterThan(0);
});

test('waits for the visitor on touch screens before loading', async ({ page, hasTouch }) => {
  test.skip(!hasTouch, 'Other screens load it on their own.');

  await page.reload({ waitUntil: 'networkidle' });
  // Longer than the idle wait that starts the scene on a capable computer.
  await page.waitForTimeout(2500);
  await expect(page.locator('canvas')).toHaveCount(0);
});

test('stops drawing once the first view is scrolled away, and resumes', async ({ page }) => {
  // The page is still too short to leave the first view behind on a large screen.
  await page.evaluate(() => {
    document.body.style.paddingBottom = '300vh';
    window.scrollTo({ top: window.innerHeight * 2, behavior: 'instant' });
  });
  await expect.poll(() => drawCallsDuring(page, 1000)).toBe(0);

  await page.evaluate(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  });
  await expect.poll(() => drawCallsDuring(page, 1000)).toBeGreaterThan(0);
});

test('stops drawing while the tab is hidden', async ({ page }) => {
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect.poll(() => drawCallsDuring(page, 1000)).toBe(0);
});

test('has no accessibility violations with the scene behind the plates', async ({ page }) => {
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});
