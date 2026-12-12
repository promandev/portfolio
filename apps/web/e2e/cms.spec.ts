import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Locator, type Page } from '@playwright/test';
import {
  createDatabase,
  insertContactMessage,
  languageStore,
  projectStore,
  type Database,
} from '@portfolio/db';
import { generate } from 'otplib';
import { testAdmin } from './adminValues';
import { asNewVisitor, skipBoot } from './support';

// These tests change the content, so they run alone and after the others, one at a time.
test.describe.configure({ mode: 'serial' });

const markup = '<script>window.injected = true</script>';
const client = { es: 'Proyecto E2E', en: 'E2E project' };
const renamed = 'Proyecto E2E renombrado';
const sender = 'Persona E2E';

const withDatabase = async (work: (db: Database) => Promise<unknown>) => {
  const { db, pool } = createDatabase(process.env.DATABASE_URL ?? '');
  try {
    await work(db);
  } finally {
    await pool.end();
  }
};

// Whatever a run that failed half way left behind.
const removeLeftovers = () =>
  withDatabase(async (db) => {
    for (const { id } of await projectStore.list(db)) {
      if (id.startsWith('e2e-')) await projectStore.remove(db, id);
    }
    for (const { id } of await languageStore.list(db)) {
      if (id.startsWith('e2e-')) await languageStore.remove(db, id);
    }
  });

test.beforeAll(removeLeftovers);
test.afterAll(removeLeftovers);

const signIn = async (page: Page) => {
  await page.goto('/es/bridge-access', { waitUntil: 'networkidle' });
  await page.getByLabel('Email').fill(testAdmin.email);
  await page.getByLabel('Contraseña').fill(testAdmin.password);
  await page.getByRole('button', { name: 'Continuar' }).click();
  const code = await generate({ secret: process.env.E2E_TOTP_SECRET ?? '' });
  await page.getByLabel('Código').fill(code);
  await page.getByRole('button', { name: 'Entrar' }).click();
  await expect(page.getByRole('heading', { name: 'Puente de mando' })).toBeVisible();
};

test.beforeEach(async ({ page }) => {
  // The 3D scene is not under test here and would slow every visit to the home page.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await skipBoot(page);
  await asNewVisitor(page);
  await signIn(page);
});

const bank = (page: Page) => page.getByRole('region', { name: 'Sectores de proyecto' });
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true });
const field = (page: Page, label: string) => page.getByLabel(label, { exact: true });

const save = async (page: Page) => {
  await button(page, 'Guardar').click();
};

test('a new project appears on the site in both languages, with its text as text', async ({
  page,
}) => {
  await page.goto('/es/bridge-control/projects/new');
  await field(page, 'Cliente o nombre (ES)').fill(client.es);
  await field(page, 'Cliente o nombre (EN)').fill(client.en);
  await field(page, 'Inicio (AAAA o AAAA-MM)').fill('2026-01');
  await button(page, 'Añadir: Frases').click();
  await field(page, 'Texto (ES)').fill(`Hizo algo ${markup}`);
  await field(page, 'Texto (EN)').fill(`Did something ${markup}`);
  await save(page);
  await expect(page).toHaveURL(/\/es\/bridge-control\/projects$/);
  await expect(page.getByText(client.es)).toBeVisible();

  await page.goto('/es');
  await expect(bank(page)).toContainText(client.es);
  // The assistant answers from a file that is refreshed along with the pages.
  expect(await (await page.request.get('/api/assistant/es')).text()).toContain(client.es);
  await page.goto('/en');
  await expect(page.getByRole('region', { name: 'Project sectors' })).toContainText(client.en);

  await page.goto('/es/proyectos/e2e-project');
  await expect(page.getByText(`Hizo algo ${markup}`)).toBeVisible();
  expect(await page.evaluate(() => 'injected' in window)).toBe(false);
});

test('editing, reordering, hiding and deleting reach the site', async ({ page }) => {
  await page.goto('/es/bridge-control/projects/e2e-project');
  await expect(field(page, 'Cliente o nombre (ES)')).toHaveValue(client.es);
  await field(page, 'Cliente o nombre (ES)').fill(renamed);
  await save(page);
  await expect(page.getByRole('main').getByRole('status')).toContainText('Guardado.');

  const names = async () => {
    await page.goto('/es');
    await expect(bank(page)).toContainText('E2E');
    return bank(page).getByRole('link').allInnerTexts();
  };
  const placeOf = async () => (await names()).findIndex((text) => text.includes(renamed));
  const last = await placeOf();
  expect(last).toBeGreaterThan(0);

  await page.goto('/es/bridge-control/projects');
  await button(page, `Subir: ${renamed}`).click();
  await expect(button(page, `Bajar: ${renamed}`)).toBeEnabled();
  await expect(button(page, `Subir: ${renamed}`)).toBeFocused();
  expect(await placeOf()).toBe(last - 1);

  await page.goto('/es/bridge-control/projects');
  await button(page, `Ocultar: ${renamed}`).click();
  await expect(button(page, `Mostrar: ${renamed}`)).toBeVisible();
  await page.goto('/es');
  await expect(bank(page)).not.toContainText(renamed);
  expect((await page.goto('/es/proyectos/e2e-project'))?.status()).toBe(404);

  await page.goto('/es/bridge-control/projects');
  await button(page, `Borrar: ${renamed}`).click();
  await button(page, `Confirmar borrado de ${renamed}`).click();
  await expect(page.getByText(renamed)).toHaveCount(0);
});

test('an employer with projects cannot be deleted', async ({ page }) => {
  await page.goto('/es/bridge-control/employers');
  const first = page.getByRole('main').getByRole('listitem').first();
  await first.getByRole('button', { name: /^Borrar/ }).click();
  await first.getByRole('button', { name: /^Confirmar/ }).click();

  await expect(page.getByRole('main').getByRole('status')).toContainText('todavía tiene proyectos');
});

test('errors are told in the language of the panel', async ({ page }) => {
  await page.goto('/en/bridge-control/projects/new');
  await page.getByLabel('Demo link').fill('javascript:alert(1)');
  await page.getByRole('button', { name: 'Save' }).click();

  await expect(field(page, 'Client or name (ES)')).toHaveAccessibleDescription('This is missing.');
  await expect(page.getByLabel('Demo link')).toHaveAccessibleDescription(/https/);
  await expect(page.getByRole('main').getByRole('status')).toContainText(
    'Check the marked fields.',
  );
});

test('a language can be added and deleted with the keyboard alone', async ({ page }) => {
  // Every step is a key press followed by a look at where the focus is.
  test.slow();
  const tabTo = async (target: Locator, key = 'Tab') => {
    for (let presses = 0; presses < 60; presses += 1) {
      if (await target.evaluate((element) => element === document.activeElement)) return;
      await page.keyboard.press(key);
    }
    throw new Error('The keyboard did not reach the control');
  };
  const write = async (label: string, value: string) => {
    await tabTo(field(page, label));
    await page.keyboard.type(value);
  };

  await page.goto('/es/bridge-control/languages', { waitUntil: 'networkidle' });
  await tabTo(page.getByRole('link', { name: 'Añadir nuevo' }));
  await page.keyboard.press('Enter');
  await expect(field(page, 'Nombre (ES)')).toBeVisible();
  await write('Nombre (ES)', 'Idioma E2E');
  await write('Nombre (EN)', 'E2E language');
  await write('Nivel (ES)', 'Básico');
  await write('Nivel (EN)', 'Basic');
  await tabTo(button(page, 'Guardar'));
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/es\/bridge-control\/languages$/);

  // The key may arrive before the list is interactive: press it until the question shows.
  await expect(async () => {
    await tabTo(button(page, 'Borrar: Idioma E2E'));
    await page.keyboard.press('Enter');
    await expect(button(page, 'Cancelar')).toBeFocused({ timeout: 1000 });
  }).toPass({ timeout: 15_000 });
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Enter');
  await expect(page.getByText('Idioma E2E')).toHaveCount(0);
});

test('a message of a visitor can be read and deleted', async ({ page }) => {
  await withDatabase((db) =>
    insertContactMessage(db, {
      name: sender,
      email: 'visitor@portfolio.test',
      message: markup,
      locale: 'es',
      ipHash: 'e2e',
    }),
  );
  await page.goto('/es/bridge-control/messages');
  const message = page.getByRole('main').getByRole('listitem').filter({ hasText: sender }).first();
  await expect(message).toContainText(markup);
  await expect(message).toContainText('Sin leer');

  await message.getByRole('button', { name: `Marcar como leído: ${sender}` }).click();
  await expect(message).not.toContainText('Sin leer');

  await message.getByRole('button', { name: `Borrar: ${sender}` }).click();
  await message.getByRole('button', { name: `Confirmar borrado de ${sender}` }).click();
  await expect(page.getByText(sender)).toHaveCount(0);
});

test('the pages of the panel have no accessibility violations, on a phone too', async ({
  page,
}) => {
  const paths = ['', '/profile', '/projects', '/projects/new', '/skills/new', '/messages'];
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of paths) {
      await page.goto(`/es/bridge-control${path}`);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

      const results = await new AxeBuilder({ page }).analyze();
      expect(results.violations, `${path} at ${String(width)}px`).toEqual([]);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      );
      expect(overflow, `${path} overflows at ${String(width)}px`).toBe(false);
    }
  }
});
