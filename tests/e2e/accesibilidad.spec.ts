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

test.describe('Cartelera — flujo funcional, filtros, idioma y accesibilidad WCAG 2.2 AA', () => {
  test('dark por defecto, 6 resultados, recarga automática ON/OFF, idioma y vistas', async ({
    page,
  }) => {
    // Incluso cuando el sistema prefiere modo claro, la web debe arrancar en modo oscuro
    await page.emulateMedia({ colorScheme: 'light' });
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/');

    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    await expect(page.getByRole('heading', { name: 'Tu cartelera de hoy' })).toBeVisible();
    await expect(page.getByRole('article')).toHaveCount(6);
    await expect(page.locator('body')).not.toContainText(/modo demostración/i);

    // Barra superior de búsqueda rápida visible sin hacer scroll y mostrando el estado de la última búsqueda
    const searchRegion = page.getByRole('region', { name: 'Barra de búsqueda rápida y estado' });
    await expect(searchRegion).toBeVisible();
    await expect(searchRegion).toContainText('Última búsqueda');
    await expect(searchRegion.getByRole('button', { name: 'Relanzar búsqueda' })).toBeInViewport();

    // 1. Modo oscuro con datos (6 resultados por defecto)
    await assertNoAxeViolations(page, 'Hoy (oscuro)');
    await maybeCapture(page, '01-hoy-oscuro.png');

    // 2. Con recarga automática ON (por defecto), cambiar Pelis y 10 recarga sin pulsar Buscar
    const autoReloadSwitch = page.getByRole('switch', { name: 'Recarga automática de resultados' });
    await expect(autoReloadSwitch).toHaveAttribute('aria-checked', 'true');

    await page.getByRole('button', { name: 'Pelis', exact: true }).click();
    await expect(searchRegion).toContainText('Pelis');
    await page.getByRole('button', { name: '10', exact: true }).click();
    await expect(page.getByRole('article')).toHaveCount(10);

    // Al hacer scroll abajo, el botón de relanzar búsqueda sigue visible en el viewport
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(searchRegion.getByRole('button', { name: 'Relanzar búsqueda' })).toBeInViewport();
    await page.evaluate(() => window.scrollTo(0, 0));

    // Desactivar recarga automática y comprobar que cambiar filtros espera al botón
    await autoReloadSwitch.click();
    await expect(autoReloadSwitch).toHaveAttribute('aria-checked', 'false');
    await page.getByRole('button', { name: 'Pelis + Series', exact: true }).click();
    await page.getByRole('button', { name: '20', exact: true }).click();
    await expect(page.getByRole('article')).toHaveCount(10);
    await searchRegion.getByRole('button', { name: 'Relanzar búsqueda' }).click();
    await expect(page.getByRole('article')).toHaveCount(20);

    // Reactivar recarga automática y volver a 6 resultados
    await autoReloadSwitch.click();
    await page.getByRole('button', { name: '6', exact: true }).click();
    await expect(page.getByRole('article')).toHaveCount(6);
    await page.evaluate(() => window.scrollTo(0, 0));

    // 3. Cambiar a inglés y comprobar traducción + accesibilidad WCAG 2.2 AA
    await page
      .getByRole('group', { name: 'Idioma de la interfaz' })
      .getByRole('button', { name: 'en' })
      .click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByRole('heading', { name: 'Your lineup for tonight' })).toBeVisible();
    await expect(page.locator('body')).not.toContainText(/demo mode/i);
    await expect(page.getByRole('region', { name: 'Quick search and status bar' })).toContainText(
      'Last search',
    );
    await assertNoAxeViolations(page, 'Today (English dark)');
    await maybeCapture(page, '02b-hoy-ingles-oscuro.png');

    // Volver a español
    await page
      .getByRole('group', { name: 'Interface language' })
      .getByRole('button', { name: 'es' })
      .click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');

    // 4. Cambiar a modo claro y revisar contraste y layout
    await page.getByRole('button', { name: 'Cambiar a modo claro' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await page.waitForTimeout(250);
    await assertNoAxeViolations(page, 'Hoy (claro)');
    await maybeCapture(page, '02-hoy-claro.png');

    // Volver a oscuro para revisar las vistas secundarias
    await page.getByRole('button', { name: 'Cambiar a modo oscuro' }).click();

    // 5. Vista En curso (estado vacío + añadir un título)
    await page.getByRole('button', { name: /^En curso/ }).click();
    await expect(page.getByRole('heading', { name: 'En curso y biblioteca local' })).toBeVisible();
    await expect(searchRegion.getByRole('button', { name: 'Relanzar búsqueda' })).toBeVisible();
    await assertNoAxeViolations(page, 'En curso (vacío, oscuro)');

    await page.getByLabel('Título').fill('Serie de prueba');
    await page.getByRole('button', { name: 'Añadir a En curso' }).click();
    await expect(page.getByText('Serie de prueba', { exact: true })).toBeVisible();
    await assertNoAxeViolations(page, 'En curso (con datos, oscuro)');
    await maybeCapture(page, '03-en-curso-oscuro.png');

    await page.getByRole('button', { name: 'Cambiar a modo claro' }).click();
    await page.waitForTimeout(200);
    await assertNoAxeViolations(page, 'En curso (con datos, claro)');
    await maybeCapture(page, '03b-en-curso-claro.png');
    await page.getByRole('button', { name: 'Cambiar a modo oscuro' }).click();

    // 6. Vista Mi perfil
    await page.getByRole('button', { name: 'Mi perfil' }).click();
    await expect(page.getByRole('heading', { name: 'Mi perfil de gustos' })).toBeVisible();
    await assertNoAxeViolations(page, 'Mi perfil (oscuro)');
    await maybeCapture(page, '04-perfil-oscuro.png');

    // 7. Vista Ajustes
    await page.getByRole('button', { name: 'Ajustes' }).click();
    await expect(page.getByRole('heading', { name: 'Ajustes y claves API' })).toBeVisible();
    await assertNoAxeViolations(page, 'Ajustes (oscuro)');
    await maybeCapture(page, '05-ajustes-oscuro.png');

    await page.getByRole('button', { name: 'Cambiar a modo claro' }).click();
    await assertNoAxeViolations(page, 'Ajustes (claro)');
    await maybeCapture(page, '05b-ajustes-claro.png');
  });

  test('aviso visible durante la búsqueda, estado de error (TMDB 401) y vista móvil', async ({
    page,
  }) => {
    await page.route('https://api.themoviedb.org/**', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 350));
      await route.fulfill({
        status: 401,
        contentType: 'application/json',
        body: JSON.stringify({ status_message: 'Invalid API key' }),
      });
    });

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.getByRole('article')).toHaveCount(6);
    await expect(
      page.getByRole('region', { name: 'Barra de búsqueda rápida y estado' }).getByRole('button'),
    ).toBeInViewport();
    await assertNoAxeViolations(page, 'Hoy móvil (oscuro)');
    await maybeCapture(page, '06-hoy-movil-oscuro.png');

    // Introducir clave falsa y relanzar directamente desde la barra superior (estando en Ajustes)
    await page.getByRole('button', { name: 'Ajustes' }).click();
    await page.getByLabel('TMDB (Read Access Token o API Key)').fill('clave-invalida-de-prueba');
    await page.getByRole('button', { name: 'Guardar ajustes' }).click();

    const searchRegion = page.getByRole('region', { name: 'Barra de búsqueda rápida y estado' });
    await searchRegion.getByRole('button', { name: 'Relanzar búsqueda' }).click();

    // Comprobar aviso visible durante la búsqueda en curso
    await expect(page.getByText('Realizando búsqueda…')).toBeVisible();
    await expect(searchRegion).toContainText('Buscando en TMDB ES');

    // Al fallar con 401, se muestra la alerta y el estado de la última búsqueda
    await expect(page.getByRole('alert')).toContainText('401');
    await expect(searchRegion).toContainText('error al consultar el catálogo');
    await assertNoAxeViolations(page, 'Hoy con error (móvil oscuro)');
  });

  test('acciones rápidas: Ver ahora, estrellas, Favorita, Ya vista, No me interesa, ¡La odio! y teclado', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.getByRole('article')).toHaveCount(6);
    await expect(page.getByRole('button', { name: 'Para luego' })).toHaveCount(0);

    // Comprobar skip-link y foco por teclado
    await page.keyboard.press('Tab');
    const firstFocused = page.locator(':focus');
    await expect(firstFocused).toHaveText('Saltar al contenido principal');

    // Valorar con 4,5 estrellas y comprobar que guarda en referencias del perfil
    const firstCard = page.getByRole('article').first();
    const firstTitle = (await firstCard.locator('h2').innerText()).split('(')[0].trim();
    const firstSlider = firstCard.getByRole('slider');
    await firstSlider.fill('4.5');
    await firstSlider.dispatchEvent('change');
    await expect(firstCard).toContainText('4,5 / 5');

    // Pulsar ¡Favorita! asigna 5 estrellas
    await firstCard.getByRole('button', { name: '¡Favorita!' }).click();
    await expect(firstCard).toContainText('5 / 5');

    // Ver ahora abre la plataforma en pestaña nueva y añade a En curso
    let openedExternalUrl = '';
    await page.context().route(/^https:\/\//, async (route) => {
      openedExternalUrl = route.request().url();
      await route.fulfill({
        status: 200,
        contentType: 'text/html',
        body: '<html><body>OK</body></html>',
      });
    });

    const [popup] = await Promise.all([
      page.waitForEvent('popup'),
      firstCard.getByRole('button', { name: 'Ver ahora' }).click(),
    ]);
    await popup.waitForLoadState('domcontentloaded');
    expect(openedExternalUrl).toMatch(
      /^https:\/\/www\.(netflix|primevideo|filmin|skyshowtime|youtube)\.|^https:\/\/play\.max\.com\//,
    );
    await popup.close();
    await expect(page.getByRole('button', { name: /^En curso/ })).toContainText('1');

    // No me interesa y comprobar botón Deshacer
    await page.getByRole('button', { name: 'No me interesa' }).first().click();
    await expect(page.getByRole('button', { name: 'Deshacer' })).toBeVisible();
    await page.getByRole('button', { name: 'Deshacer' }).click();
    await expect(page.locator('article h2').first()).toContainText(firstTitle);

    // ¡La odio! añade a Líneas rojas y asigna 0 estrellas; Deshacer revierte
    const secondTitle = (await page.locator('article h2').nth(1).innerText()).split('(')[0].trim();
    await page.getByRole('button', { name: '¡La odio!' }).nth(1).click();
    await expect(page.getByRole('button', { name: 'Deshacer' })).toBeVisible();
    await page.getByRole('button', { name: 'Mi perfil' }).click();
    await expect(page.getByLabel('Líneas rojas a evitar siempre (una por línea)')).toContainText(
      secondTitle,
    );
    await expect(
      page.getByLabel('Series de referencia (una por línea)'),
    ).toContainText(firstTitle);

    // Volver a Hoy, marcar primera opción como Ya vista y comprobar en En curso
    await page.getByRole('button', { name: 'Hoy' }).click();
    await page.getByRole('button', { name: 'Ya vista' }).first().click();
    await expect(page.getByRole('button', { name: 'Deshacer' })).toBeVisible();

    await page.getByRole('button', { name: /^En curso/ }).click();
    await expect(page.getByRole('heading', { name: 'Ya vistas (1)' })).toBeVisible();
    await expect(page.getByText(firstTitle)).toBeVisible();

    // Restaurar desde Ya vistas
    await page.getByRole('button', { name: 'Restaurar' }).first().click();
    await expect(page.getByRole('heading', { name: 'Ya vistas (0)' })).toBeVisible();
  });

  test('pósteres TMDB: todas las tarjetas tienen el mismo tamaño 2:3 sin recortar laterales', async ({
    page,
  }) => {
    const mockMovies = [
      { id: 101, title: 'Película de prueba Uno', release_date: '2021-10-06', poster_path: '/p101.svg' },
      { id: 102, title: 'Película de prueba Dos', release_date: '2022-11-11', poster_path: '/p102.svg' },
      { id: 103, title: 'Película de prueba Tres', release_date: '2023-09-18', poster_path: '/p103.svg' },
    ];
    const mockTv = [
      { id: 201, name: 'Serie de prueba Uno', first_air_date: '2020-02-08', poster_path: '/p201.svg' },
      { id: 202, name: 'Serie de prueba Dos', first_air_date: '2024-03-30', poster_path: '/p202.svg' },
      { id: 203, name: 'Serie de prueba Tres', first_air_date: '2019-10-18', poster_path: '/p203.svg' },
    ];

    await page.route('https://api.themoviedb.org/3/**', async (route) => {
      const url = new URL(route.request().url());
      if (url.pathname.endsWith('/discover/movie')) {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            results: mockMovies.map((m) => ({
              ...m,
              genre_ids: [878, 53],
              vote_average: 8.2,
              vote_count: 5000,
              overview:
                'Sinopsis de prueba extensa para forzar varias líneas en la tarjeta y comprobar que Flexbox no estira la altura del póster ni recorta los bordes.',
            })),
          }),
        });
        return;
      }
      if (url.pathname.endsWith('/discover/tv')) {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            results: mockTv.map((s) => ({
              ...s,
              genre_ids: [80, 18],
              vote_average: 8.6,
              vote_count: 4200,
              overview:
                'Sinopsis de prueba extensa para validar que todas las tarjetas secundarias mantienen exactamente el mismo tamaño de imagen que la primera tarjeta.',
            })),
          }),
        });
        return;
      }
      if (url.pathname.includes('/movie/') || url.pathname.includes('/tv/')) {
        const isTv = url.pathname.includes('/tv/');
        const id = Number(url.pathname.split('/').pop());
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            id,
            runtime: isTv ? undefined : 118,
            episode_run_time: isTv ? [50] : undefined,
            number_of_seasons: isTv ? 4 : undefined,
            'watch/providers': {
              results: {
                ES: {
                  flatrate: [{ provider_id: 8, provider_name: 'Netflix' }],
                },
              },
            },
          }),
        });
        return;
      }
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true }),
      });
    });

    await page.route('https://image.tmdb.org/t/p/**', async (route) => {
      const code = route.request().url().split('/').pop()?.replace('.svg', '') ?? 'POSTER';
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="342" height="513" viewBox="0 0 342 513">
        <rect width="342" height="513" fill="#1b263b"/>
        <rect x="6" y="6" width="330" height="501" fill="none" stroke="#e2a83b" stroke-width="6"/>
        <text x="171" y="240" text-anchor="middle" fill="#f1efea" font-family="sans-serif" font-size="30" font-weight="700">TITULO COMPLETO</text>
        <text x="171" y="290" text-anchor="middle" fill="#e2a83b" font-family="sans-serif" font-size="24" font-weight="700">${code.toUpperCase()}</text>
      </svg>`;
      await route.fulfill({ status: 200, contentType: 'image/svg+xml', body: svg });
    });

    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/');
    await page.getByRole('button', { name: 'Ajustes' }).click();
    await page.getByLabel('TMDB (Read Access Token o API Key)').fill('token-simulado-tmdb');
    await page.getByRole('button', { name: 'Guardar ajustes' }).click();
    await page
      .getByRole('region', { name: 'Barra de búsqueda rápida y estado' })
      .getByRole('button', { name: 'Relanzar búsqueda' })
      .click();

    await expect(page.getByRole('article')).toHaveCount(6);
    const posterImgs = page.locator('article img');
    await expect(posterImgs).toHaveCount(6);

    const boxes = await posterImgs.evaluateAll((imgs) =>
      imgs.map((el) => {
        const rect = el.getBoundingClientRect();
        const style = window.getComputedStyle(el);
        return {
          width: Math.round(rect.width),
          height: Math.round(rect.height),
          objectFit: style.objectFit,
        };
      }),
    );

    const first = boxes[0];
    expect(first.width).toBeGreaterThanOrEqual(140);
    expect(Math.abs(first.height / first.width - 1.5)).toBeLessThan(0.05);
    expect(first.objectFit).toBe('contain');

    for (const box of boxes) {
      expect(Math.abs(box.width - first.width)).toBeLessThanOrEqual(1);
      expect(Math.abs(box.height - first.height)).toBeLessThanOrEqual(1);
      expect(box.objectFit).toBe('contain');
    }

    await assertNoAxeViolations(page, 'Cartelera TMDB con pósteres (oscuro)');
    await maybeCapture(page, '07-tmdb-posteres-oscuro.png');

    await page.getByRole('button', { name: 'Cambiar a modo claro' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await page.waitForTimeout(250);
    await assertNoAxeViolations(page, 'Cartelera TMDB con pósteres (claro)');
    await maybeCapture(page, '07b-tmdb-posteres-claro.png');

    await page.getByRole('button', { name: 'Cambiar a modo oscuro' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.waitForTimeout(250);
    await page.setViewportSize({ width: 390, height: 844 });
    await assertNoAxeViolations(page, 'Cartelera TMDB con pósteres (móvil)');
    await maybeCapture(page, '07c-tmdb-posteres-movil.png');
  });
});
