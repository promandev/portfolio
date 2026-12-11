import { expect, test } from '@playwright/test';
import { skipBoot } from './support';

const audioContexts = () => (window as unknown as { audioContexts: number }).audioContexts;

test.beforeEach(async ({ page }) => {
  await skipBoot(page);
  await page.addInitScript(() => {
    let created = 0;
    window.AudioContext = class extends window.AudioContext {
      constructor(options?: AudioContextOptions) {
        super(options);
        created += 1;
      }
    };
    Object.defineProperty(window, 'audioContexts', { get: () => created });
  });
  await page.goto('/es');
});

test('is off until the visitor turns it on, and then survives a language change', async ({
  page,
}) => {
  const toggle = page.getByRole('button', { name: 'Sonido' });
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');

  await page.getByRole('link', { name: 'Hoja de servicio' }).click();
  expect(await page.evaluate(audioContexts)).toBe(0);

  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  expect(await page.evaluate(audioContexts)).toBe(1);

  await page.getByRole('link', { name: 'English' }).click();
  await expect(page.getByRole('button', { name: 'Sound' })).toHaveAttribute('aria-pressed', 'true');
});
