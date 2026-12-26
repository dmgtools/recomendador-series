import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const CAPTURAS_DIR = process.env.CAPTURAS;

async function assertNoAxeViolations(page: Page, contextLabel: string) {
  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  const formatted = results.violations.map(
    (v) =>
      `${v.id} (${v.impact}): ${v.help} -> ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`,
  );
  expect(formatted, `Fallos WCAG 2.2 AA en ${contextLabel}`).toEqual([]);
}

async function maybeCapture(page: Page, filename: string) {
  if (!CAPTURAS_DIR) return;
  fs.mkdirSync(CAPTURAS_DIR, { recursive: true });
  await page.screenshot({ path: path.join(CAPTURAS_DIR, filename), fullPage: true });
}

test.describe('Cartelera — flujo funcional y accesibilidad WCAG 2.2 AA', () => {
  test('modo oscuro y modo claro en vista principal, perfil, biblioteca y ajustes', async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/');

    await expect(page.getByRole('heading', { name: 'Tu cartelera de hoy' })).toBeVisible();
    await expect(page.getByRole('article')).toHaveCount(3);
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    // 1. Modo oscuro con datos
    await assertNoAxeViolations(page, 'Hoy (oscuro)');
    await maybeCapture(page, '01-hoy-oscuro.png');

    // 2. Cambiar a modo claro y revisar contraste y layout
    await page.getByRole('button', { name: 'Cambiar a modo claro' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await page.waitForTimeout(250);
    await assertNoAxeViolations(page, 'Hoy (claro)');
    await maybeCapture(page, '02-hoy-claro.png');

    // Volver a oscuro para revisar las vistas secundarias
    await page.getByRole('button', { name: 'Cambiar a modo oscuro' }).click();

    // 3. Vista En curso (estado vacío + añadir un título)
    await page.getByRole('button', { name: /^En curso/ }).click();
    await expect(page.getByRole('heading', { name: 'En curso y biblioteca local' })).toBeVisible();
    await assertNoAxeViolations(page, 'En curso (vacío, oscuro)');

    await page.getByLabel('Título').fill('Serie de prueba');
    await page.getByRole('button', { name: 'Añadir a En curso' }).click();
    await expect(page.getByText('Serie de prueba', { exact: true })).toBeVisible();
    await assertNoAxeViolations(page, 'En curso (con datos, oscuro)');
    await maybeCapture(page, '03-en-curso-oscuro.png');

    // 4. Vista Mi perfil
    await page.getByRole('button', { name: 'Mi perfil' }).click();
    await expect(page.getByRole('heading', { name: 'Mi perfil de gustos' })).toBeVisible();
    await assertNoAxeViolations(page, 'Mi perfil (oscuro)');
    await maybeCapture(page, '04-perfil-oscuro.png');

    // 5. Vista Ajustes
    await page.getByRole('button', { name: 'Ajustes' }).click();
    await expect(page.getByRole('heading', { name: 'Ajustes y claves API' })).toBeVisible();
    await assertNoAxeViolations(page, 'Ajustes (oscuro)');
    await maybeCapture(page, '05-ajustes-oscuro.png');

    // Revisar también Ajustes en claro
    await page.getByRole('button', { name: 'Cambiar a modo claro' }).click();
    await assertNoAxeViolations(page, 'Ajustes (claro)');
    await maybeCapture(page, '05b-ajustes-claro.png');
  });

  test('estado de error (token TMDB inválido) y vista móvil', async ({ page }) => {
    await page.route('https://api.themoviedb.org/**', async (route) => {
      await route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({ status_message: 'Invalid API key' }),
      });
    });

    await page.emulateMedia({ colorScheme: 'dark' });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await expect(page.getByRole('article')).toHaveCount(3);
    await assertNoAxeViolations(page, 'Hoy móvil (oscuro)');
    await maybeCapture(page, '06-hoy-movil-oscuro.png');

    // Introducir clave falsa para provocar estado de error accesible
    await page.getByRole('button', { name: 'Ajustes' }).click();
    await page.getByLabel('TMDB (Read Access Token o API Key)').fill('clave-invalida-de-prueba');
    await page.getByRole('button', { name: 'Guardar ajustes' }).click();

    await page.getByRole('button', { name: 'Hoy' }).click();
    await page.getByRole('button', { name: /Buscar otras 3 opciones|Elegir 3 opciones/ }).click();

    await expect(page.getByRole('alert')).toContainText('401');
    await assertNoAxeViolations(page, 'Hoy con error (móvil oscuro)');
  });

  test('acciones rápidas: descartar con deshacer y navegación por teclado', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('article')).toHaveCount(3);

    // Comprobar skip-link y foco por teclado
    await page.keyboard.press('Tab');
    const firstFocused = page.locator(':focus');
    await expect(firstFocused).toHaveText('Saltar al contenido principal');

    // Descartar primera opción y comprobar botón Deshacer
    const firstTitle = await page.locator('article h2').first().innerText();
    await page.getByRole('button', { name: 'Descartar' }).first().click();
    await expect(page.getByRole('button', { name: 'Deshacer' })).toBeVisible();

    await page.getByRole('button', { name: 'Deshacer' }).click();
    await expect(page.locator('article h2').first()).toContainText(firstTitle.split('(')[0].trim());
  });
});
