import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';
import { BOOT_STORAGE_KEY } from '@portfolio/shared-ui/boot-session';

export const skipBoot = (page: Page) =>
  page.addInitScript((key) => {
    sessionStorage.setItem(key, '1');
  }, BOOT_STORAGE_KEY);

// A body that arrives after the last reading is still being read when the test ends. That rejection
// is nobody's to handle; whoever awaits the body still gets it.
const readLater = (body: Promise<string>) => {
  body.catch(() => undefined);
  return body;
};

// Gathers every script the page downloads; call the returned function to read them.
export const collectScripts = (page: Page) => {
  const scripts: Promise<string>[] = [];
  page.on('response', (response) => {
    if (response.url().endsWith('.js')) scripts.push(readLater(response.text()));
  });
  return () => Promise.all(scripts);
};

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

// Counts the buffers and shader programs handed to the graphics card, from outside the app too.
export const countGpuObjects = (page: Page) =>
  page.addInitScript(() => {
    let objects = 0;
    const prototype = WebGL2RenderingContext.prototype as unknown as Record<
      string,
      (this: WebGL2RenderingContext) => unknown
    >;

    for (const name of ['createBuffer', 'createProgram']) {
      const create = prototype[name];
      prototype[name] = function () {
        objects += 1;
        return create?.apply(this);
      };
    }
    Object.defineProperty(window, 'gpuObjects', { get: () => objects });
  });

export const gpuObjects = (page: Page) =>
  page.evaluate(() => (window as unknown as { gpuObjects: number }).gpuObjects);

export const drawCallsDuring = async (page: Page, milliseconds: number) => {
  const read = () => page.evaluate(() => (window as unknown as { drawCalls: number }).drawCalls);
  const before = await read();
  await page.waitForTimeout(milliseconds);
  return (await read()) - before;
};

// Tablets only start the 3D after an interaction; the key press may land before hydration.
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

// Each test is a different visitor to the rate limits, which tell visitors apart by address.
export const asNewVisitor = (page: Page) => {
  const address = `10.${[1, 2, 3].map(() => String(Math.floor(Math.random() * 256))).join('.')}`;
  return page.context().setExtraHTTPHeaders({ 'x-real-ip': address });
};

// Every text the page downloads: documents, scripts and the data React Server Components stream.
export const collectBodies = (page: Page) => {
  const bodies: Promise<string>[] = [];
  page.on('response', (response) => {
    const type = response.headers()['content-type'] ?? '';
    if (/html|javascript|x-component|json/.test(type)) bodies.push(readLater(response.text()));
  });
  return () => Promise.all(bodies);
};

// axe leaves the target size rule of WCAG 2.2 off unless it is asked for.
export const auditor = (page: Page) =>
  new AxeBuilder({ page }).options({ rules: { 'target-size': { enabled: true } } });
