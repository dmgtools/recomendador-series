# 🎬 Cartelera

[![Licencia: MIT](https://img.shields.io/badge/Licencia-MIT-blue?style=flat-square)](./LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://github.com/microsoft/TypeScript)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white)](https://github.com/vitejs/vite)
[![GitHub Pages](https://img.shields.io/badge/Despliegue-GitHub%20Pages-222222?style=flat-square&logo=githubpages&logoColor=white)](#-despliegue-en-github-pages)

**Cartelera** es un recomendador personal de cine y series pensado para decidir qué ver en España en menos de un minuto, sin perder tiempo recorriendo menús infinitos.

Es una aplicación web progresiva (PWA) **100 % estática** preparada para **GitHub Pages**, sin servidor propio ni cuentas de usuario:

- **Funciona al instante en modo demostración** sin introducir ninguna clave.
- **Catálogo real en España con TMDB**: al añadir tu clave gratuita de TMDB, filtra disponibilidad real en tarifa plana (`watch_region=ES`, idioma `es-ES`) en tus plataformas activas.
- **Afinado opcional con Gemini API**: si añades una clave de Google Gemini, el modelo ordena los candidatos ya verificados y redacta una razón breve para hoy; si no la configuras (o si falla), actúa un **motor local determinista** sin coste ni peticiones a Google.

---

## ✨ Funcionalidades principales

| Área | Qué ofrece |
| --- | --- |
| **Selector «Cero Pensar»** | Tres ajustes rápidos —**Tiempo disponible** (*Menos de 45 min*, *90 a 120 min*, *Sin límite*), **Energía** (*Desconectar*, *Engancharme*, *Cine denso*) y **Modo** (*Algo nuevo*, *Retomar a medias*, *Sorpréndeme*)— más un campo de matiz opcional para hoy. |
| **3 opciones jerárquicas** | Propone siempre un máximo de tres fichas claras: **Elección directa para hoy**, **Alternativa o joya menos obvia** y **Comodín** (*Para retomar hoy* en modo retomar). |
| **Acciones rápidas con deshacer** | Cada tarjeta permite **Ver ahora** (pasa a *En curso*), **Para luego** (guarda en tu biblioteca) y **Descartar** (oculta el título con botón inmediato **Deshacer** y opción de restaurar después). |
| **Lista «En curso» y biblioteca** | Añade series o películas a medias manualmente o buscándolas en TMDB, avanza capítulos con **+1 episodio**, márcalas como **Terminada** y gestiona guardadas y descartadas. |
| **Perfil de gustos en JSON** | Edita tus plataformas de España (Netflix, Amazon Prime Video, Filmin, SkyShowtime, HBO Max y YouTube para seguimiento manual), géneros, títulos de referencia, valores y líneas rojas. Permite **importar y exportar** tu archivo `perfil_gustos.json` en el navegador. |
| **Modo oscuro y claro** | Conmutador accesible en la cabecera con detección inicial de la preferencia del sistema. |
| **PWA instalable** | Manifiesto web (`public/manifest.webmanifest`) y Service Worker (`public/sw.js`) para instalarla en móvil o escritorio. |

---

## 🔑 Configurar claves gratuitas (opcionales)

Todas las claves y preferencias se guardan **exclusivamente en el `localStorage` de tu navegador** (`cartelera.settings.v1`) y viajan directamente desde tu navegador a TMDB o Google Gemini. Puedes borrarlas en cualquier momento desde **Ajustes → Borrar claves**.

### 1. Catálogo real de España con TMDB

1. Crea una cuenta gratuita en TMDB y abre [Configuración de API de TMDB](https://www.themoviedb.org/settings/api).
2. Solicita una clave de uso personal y copia tu **API Read Access Token (v4)** o tu **API Key (v3)** (Cartelera detecta automáticamente ambos formatos).
3. En la app, abre **Ajustes**, pega el token en el campo de TMDB, pulsa **Probar conexión** y guarda.

### 2. Afinado opcional con Google Gemini API

1. Entra en [Google AI Studio](https://aistudio.google.com/apikey) y crea una API Key.
2. En **Ajustes**, pega la clave, pulsa **Probar conexión** (para cargar los modelos activos de tu cuenta) y guarda. Si el modelo por defecto (`gemini-flash-latest`) cambia en Google AI Studio, la app detecta automáticamente uno compatible.

> 💡 **Consejo**
>
> Puedes usar **Cartelera** solo con TMDB y dejar vacía la clave de Gemini: el motor local determinista filtra por plataformas, duración, géneros y líneas rojas sin enviar datos a ningún modelo de lenguaje.

---

## 🛠️ Desarrollo local

Requiere [Node.js](https://github.com/nodejs/node) 22 o superior.

```bash
npm install
npm run dev
```

### Comandos disponibles

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Inicia el servidor de desarrollo con [Vite](https://github.com/vitejs/vite). |
| `npm run build` | Comprueba tipos con [TypeScript](https://github.com/microsoft/TypeScript) y genera el paquete estático en `dist/`. |
| `npm run preview` | Sirve la compilación de `dist/` en local (`http://127.0.0.1:4173`). |
| `npm run typecheck` | Verifica tipos de [TypeScript](https://github.com/microsoft/TypeScript) sin emitir archivos. |
| `npm test` | Ejecuta las pruebas unitarias y de seguridad LLM con [Vitest](https://github.com/vitest-dev/vitest). |
| `npm run test:e2e` | Ejecuta las pruebas de extremo a extremo y accesibilidad WCAG 2.2 AA con [Playwright](https://github.com/microsoft/playwright). |

### Tecnologías principales

- Interfaz: [React](https://github.com/facebook/react), [TypeScript](https://github.com/microsoft/TypeScript), [Tailwind CSS](https://github.com/tailwindlabs/tailwindcss) e iconos de [Lucide](https://github.com/lucide-icons/lucide).
- Empaquetado: [Vite](https://github.com/vitejs/vite).
- Pruebas y accesibilidad: [Vitest](https://github.com/vitest-dev/vitest), [Playwright](https://github.com/microsoft/playwright) y [@axe-core/playwright](https://github.com/dequelabs/axe-core-npm) ([axe-core](https://github.com/dequelabs/axe-core)).

---

## 🚀 Despliegue en GitHub Pages

El proyecto incluye dos flujos en GitHub Actions:

- **`.github/workflows/ci.yml`**: en cada `push` o *pull request* hacia `main`, compila el proyecto, ejecuta las pruebas unitarias y de *prompt injection* con [Vitest](https://github.com/vitest-dev/vitest) y pasa las pruebas E2E y de accesibilidad con [Playwright](https://github.com/microsoft/playwright).
- **`.github/workflows/deploy.yml`**: en cada `push` a `main` (o lanzamiento manual con `workflow_dispatch`), ejecuta `npm test`, compila `./dist` con `base: './'` y publica automáticamente en **GitHub Pages**.

Para habilitarlo en tu repositorio de GitHub, ve a **Settings → Pages → Build and deployment** y selecciona **Source: GitHub Actions**.

---

## ♿ Accesibilidad

La suite `tests/e2e/accesibilidad.spec.ts` comprueba automáticamente los criterios **WCAG 2.2 AA** (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`) usando [Playwright](https://github.com/microsoft/playwright) y [@axe-core/playwright](https://github.com/dequelabs/axe-core-npm) ([axe-core](https://github.com/dequelabs/axe-core)) sobre:

- Las cuatro vistas (*Hoy*, *En curso*, *Mi perfil* y *Ajustes*).
- Modo oscuro y modo claro.
- Escritorio y vista móvil (`390×844`).
- Estado vacío, estado con datos, estado de error de API y enlace de salto al contenido por teclado.

> ℹ️ **Nota**
>
> Las comprobaciones automáticas con [axe-core](https://github.com/dequelabs/axe-core) detectan una parte importante de los fallos de accesibilidad, pero no sustituyen la revisión manual de navegación por teclado, orden de foco, lectura con lector de pantalla ni claridad de textos.

---

## 🔒 Seguridad

Consulta [SECURITY.md](./SECURITY.md) para ver los detalles de privacidad en cliente, las defensas frente a *prompt injection* y alucinaciones del modelo, y cómo notificar vulnerabilidades de forma responsable.

---

## 📄 Atribución y licencia

- **TMDB**: Este producto utiliza la API de TMDB pero no está avalado ni certificado por TMDB.
- **Licencia**: publicado bajo licencia [MIT](./LICENSE) — `Copyright (c) 2026 dmgtools`.
