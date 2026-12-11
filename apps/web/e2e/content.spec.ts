import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import profile from '../../../perfil-publico.json' with { type: 'json' };
import { skipBoot } from './support';

const clients = (locale: 'es' | 'en') => [
  ...profile.experience.flatMap(({ projects }) =>
    projects.map(
      (project) =>
        (locale === 'es' && 'client_es' in project ? project.client_es : undefined) ??
        project.client,
    ),
  ),
  profile.personalProject.name,
];

const sections = {
  es: ['Sectores de proyecto', 'Hoja de servicio', 'Arsenal', 'Contacto'],
  en: ['Project sectors', 'Service record', 'Arsenal', 'Contact'],
} as const;

test.beforeEach(async ({ page }) => {
  await skipBoot(page);
});

for (const locale of ['es', 'en'] as const) {
  test(`shows the real profile in ${locale}`, async ({ page }) => {
    await page.goto(`/${locale}`);

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(profile.meta.name);
    for (const title of sections[locale]) {
      await expect(page.getByRole('heading', { name: title, exact: true }).first()).toBeVisible();
    }

    const bank = page.getByRole('region', { name: sections[locale][0] });
    for (const client of clients(locale)) await expect(bank).toContainText(client);

    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations).toEqual([]);
  });
}

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('still shows the content and says what needs a script', async ({ page }) => {
    await page.goto('/es');

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(profile.meta.name);
    await expect(
      page.getByRole('heading', { name: 'Hoja de servicio', exact: true }),
    ).toBeVisible();
    await expect(page.getByText('hace falta JavaScript')).toBeVisible();
  });
});

test('shows the content with reduced motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/en');

  await expect(page.getByRole('heading', { level: 1 })).toHaveText(profile.meta.name);
  await expect(page.getByRole('heading', { name: 'Arsenal', exact: true })).toBeVisible();
});

test('answers with a 404 for a project that does not exist', async ({ page }) => {
  const response = await page.goto('/es/proyectos/no-existe');
  expect(response?.status()).toBe(404);
});
