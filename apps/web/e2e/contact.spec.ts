import { expect, test, type Page } from '@playwright/test';
import { createDatabase } from '@portfolio/db';
import { testContact } from './contactValues';
import { asNewVisitor, collectBodies, skipBoot } from './support';

const databaseUrl = process.env.DATABASE_URL ?? '';
const phoneDigits = testContact.phone.replaceAll(' ', '');

const containsContact = (text: string) =>
  [testContact.email, phoneDigits, testContact.phone].some((value) => text.includes(value));

test.beforeEach(async ({ page }) => {
  await skipBoot(page);
  await asNewVisitor(page);
});

test.describe('the email and the phone', () => {
  test('are in no document, script or data until the button is pressed', async ({ page }) => {
    const bodies = collectBodies(page);
    await page.goto('/es', { waitUntil: 'networkidle' });

    expect(page.url()).not.toContain(testContact.email);
    for (const body of await bodies()) expect(containsContact(body)).toBe(false);
    expect(containsContact(await page.content())).toBe(false);

    await page.getByRole('button', { name: 'Mostrar email y teléfono' }).click();

    const mail = page.getByRole('link', { name: testContact.email });
    await expect(mail).toHaveAttribute('href', `mailto:${testContact.email}`);
    await expect(page.getByRole('link', { name: testContact.phone })).toHaveAttribute(
      'href',
      `tel:${phoneDigits}`,
    );
  });

  test('are not in the English page either', async ({ page }) => {
    const bodies = collectBodies(page);
    await page.goto('/en', { waitUntil: 'networkidle' });

    for (const body of await bodies()) expect(containsContact(body)).toBe(false);
  });

  test('are refused to requests from another site', async ({ request, baseURL }) => {
    const missing = await request.post('/api/contact/reveal');
    const foreign = await request.post('/api/contact/reveal', {
      headers: { origin: 'https://example.com' },
    });
    const own = await request.post('/api/contact/reveal', { headers: { origin: baseURL ?? '' } });

    expect(missing.status()).toBe(403);
    expect(foreign.status()).toBe(403);
    expect(own.status()).toBe(200);
    expect(own.headers()['cache-control']).toContain('no-store');
    expect(own.headers()['x-robots-tag']).toContain('noindex');
  });

  test('stop being given after too many requests', async ({ page, request, baseURL }) => {
    test.slow();
    const address = `10.201.${String(Math.floor(Math.random() * 256))}.${String(Math.floor(Math.random() * 256))}`;
    const headers = { origin: baseURL ?? '', 'x-real-ip': address };
    const statuses: number[] = [];
    for (let attempt = 0; attempt < 11; attempt += 1) {
      statuses.push((await request.post('/api/contact/reveal', { headers })).status());
    }
    expect(statuses.slice(0, 10)).toEqual(Array<number>(10).fill(200));
    expect(statuses[10]).toBe(429);

    const limited = await request.post('/api/contact/reveal', { headers });
    expect(Number(limited.headers()['retry-after'])).toBeGreaterThan(0);
    expect(containsContact(await limited.text())).toBe(false);

    await page.context().setExtraHTTPHeaders({ 'x-real-ip': address });
    await page.goto('/es');
    await page.getByRole('button', { name: 'Mostrar email y teléfono' }).click();
    await expect(page.getByText('Demasiadas peticiones')).toBeVisible();
  });
});

test.describe('the message form', () => {
  const send = (page: Page) => page.getByRole('button', { name: 'Enviar', exact: true });

  test('explains what is missing in the language of the page', async ({ page }) => {
    await page.goto('/es');
    await send(page).click();

    await expect(page.getByText('Rellena este campo.')).toHaveCount(3);
    await expect(page.getByLabel('Nombre', { exact: true })).toBeFocused();

    await page.getByLabel('Nombre', { exact: true }).fill('Ada');
    await page.getByLabel('Tu email', { exact: true }).fill('no es un email');
    await page.getByLabel('Mensaje', { exact: true }).fill('Hola');
    await send(page).click();
    await expect(page.getByText('Escribe un email válido')).toBeVisible();
  });

  test('says the same in English', async ({ page }) => {
    await page.goto('/en');
    await page.getByRole('button', { name: 'Send', exact: true }).click();

    await expect(page.getByText('Fill in this field.')).toHaveCount(3);
  });

  test('stores a valid message', async ({ page }) => {
    const unique = `e2e-${String(Date.now())}`;
    await page.goto('/es');

    await page.getByLabel('Nombre', { exact: true }).fill(unique);
    // The form is only accepted a few seconds after the visitor starts on it.
    await page.waitForTimeout(3200);
    await page.getByLabel('Tu email', { exact: true }).fill('ada@portfolio.test');
    await page.getByLabel('Mensaje', { exact: true }).fill('Un mensaje de prueba.');
    await send(page).click();

    await expect(page.getByText('Transmisión enviada')).toBeVisible();

    const { pool } = createDatabase(databaseUrl);
    try {
      const { rows } = await pool.query<{ email: string; locale: string; ip_hash: string }>(
        'select email, locale, ip_hash from contact_messages where name = $1',
        [unique],
      );
      expect(rows).toHaveLength(1);
      expect(rows[0]?.email).toBe('ada@portfolio.test');
      expect(rows[0]?.locale).toBe('es');
      expect(rows[0]?.ip_hash).toMatch(/^[0-9a-f]{64}$/);
      await pool.query('delete from contact_messages where name = $1', [unique]);
    } finally {
      await pool.end();
    }
  });

  const submitWithoutTouching = (page: Page, name: string) =>
    page
      .locator('form[aria-labelledby="contact-form-title"]')
      .evaluate((form: HTMLFormElement, written) => {
        const set = (field: string, value: string) => {
          const input = form.elements.namedItem(field);
          if (input instanceof HTMLInputElement || input instanceof HTMLTextAreaElement)
            input.value = value;
        };
        set('name', written);
        set('email', 'ada@portfolio.test');
        set('message', 'Un guion que envía sin esperar.');
        form.requestSubmit();
      }, name);

  const storedWithName = async (name: string) => {
    const { pool } = createDatabase(databaseUrl);
    try {
      const { rows } = await pool.query('select 1 from contact_messages where name = $1', [name]);
      return rows.length;
    } finally {
      await pool.end();
    }
  };

  test('turns away a form sent at once', async ({ page }) => {
    const unique = `e2e-${String(Date.now())}`;
    await page.goto('/es');
    await expect(page.getByRole('button', { name: 'Enviar', exact: true })).toBeEnabled();

    await submitWithoutTouching(page, unique);

    await expect(page.getByText('El formulario aún no estaba listo')).toBeVisible();
    expect(await storedWithName(unique)).toBe(0);
  });

  test('answers as if it worked to a robot that fills the trap, and stores nothing', async ({
    page,
  }) => {
    const unique = `e2e-${String(Date.now())}`;
    await page.goto('/es');

    await page.getByLabel('Nombre', { exact: true }).focus();
    await page.waitForTimeout(3200);
    await page.locator('input[name="website"]').evaluate((input: HTMLInputElement) => {
      input.value = 'https://spam.test';
    });
    await submitWithoutTouching(page, unique);

    await expect(page.getByText('Transmisión enviada')).toBeVisible();
    expect(await storedWithName(unique)).toBe(0);
  });
});
