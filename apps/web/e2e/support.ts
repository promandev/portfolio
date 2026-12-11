import { expect, type Page } from '@playwright/test';
import { BOOT_STORAGE_KEY } from '@portfolio/shared-ui/boot-session';

export const skipBoot = (page: Page) =>
  page.addInitScript((key) => {
    sessionStorage.setItem(key, '1');
  }, BOOT_STORAGE_KEY);

// Counts WebGL draw calls from outside the app, so the production build carries no test code.
export const countDrawCalls = (page: Page) =>
  page.addInitScript(() => {
    let calls = 0;
    const prototype = WebGL2RenderingContext.prototype as unknown as Record<
      string,
      (this: WebGL2RenderingContext, ...args: unknown[]) => unknown
    >;

    for (const name of ['drawArrays', 'drawElements']) {
      const draw = prototype[name];
      prototype[name] = function (...args) {
        calls += 1;
        return draw?.apply(this, args);
      };
    }
    Object.defineProperty(window, 'drawCalls', { get: () => calls });
  });

export const drawCallsDuring = async (page: Page, milliseconds: number) => {
  const read = () => page.evaluate(() => (window as unknown as { drawCalls: number }).drawCalls);
  const before = await read();
  await page.waitForTimeout(milliseconds);
  return (await read()) - before;
};

// Touch screens only start the 3D after an interaction; the key press may land before hydration.
export const startScene = (page: Page) =>
  expect(async () => {
    await page.keyboard.press('Shift');
    await expect(page.locator('canvas')).toBeAttached({ timeout: 500 });
  }).toPass({ timeout: 15_000 });

export const freezeAnimations = async (page: Page) => {
  const session = await page.context().newCDPSession(page);
  await session.send('Animation.enable');
  await session.send('Animation.setPlaybackRate', { playbackRate: 0 });
};
