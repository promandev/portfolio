import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { asNewVisitor, skipBoot } from './support';

test.beforeEach(async ({ page }) => {
  await skipBoot(page);
  await asNewVisitor(page);
});

test('is refused to other sites and to unknown languages', async ({ request, baseURL }) => {
  const foreign = await request.post('/api/cv/es', {
    headers: { origin: 'https://example.com' },
  });
  const unknown = await request.post('/api/cv/fr', { headers: { origin: baseURL ?? '' } });
  const fetched = await request.get('/api/cv/es');

  expect(foreign.status()).toBe(403);
  expect(unknown.status()).toBe(404);
  expect(fetched.status()).toBe(405);
});

test.describe('with the key of the sealed files', () => {
  test.skip(!process.env.CV_KEY, 'Needs CV_KEY, from the shell or .env.local.');

  for (const [path, button, name] of [
    ['/es', 'Descargar CV', 'Pablo_Román_CV_2026_ES.pdf'],
    ['/en', 'Download CV', 'Pablo_Román_CV_2026_EN.pdf'],
  ] as const) {
    test(`downloads the CV in the language of ${path}`, async ({ page }) => {
      await page.goto(path);
      const [download] = await Promise.all([
        page.waitForEvent('download'),
        page.getByRole('button', { name: button }).first().click(),
      ]);

      expect(download.suggestedFilename()).toBe(name);
      const file = readFileSync(await download.path());
      expect(file.subarray(0, 5).toString()).toBe('%PDF-');
    });
  }
});
