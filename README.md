# <img src="public/icon.svg" alt="" width="48" height="48" align="center"> Cartelera

[![App online](https://img.shields.io/badge/Abrir%20app-GitHub%20Pages-0F766E?style=flat-square&logo=githubpages&logoColor=white)](https://dmgtools.github.io/recomendador-series/)
[![Licencia: MIT](https://img.shields.io/badge/Licencia-MIT-blue?style=flat-square)](./LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://github.com/microsoft/TypeScript)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white)](https://github.com/vitejs/vite)

> ⚠️ **Aviso: úsalo bajo tu propia responsabilidad**
>
> Este proyecto se ofrece «tal cual», sin garantías de ningún tipo. Si lo clonas, lo descargas o lo usas, la
> responsabilidad es solo tuya: en la medida en que lo permita la ley, el autor no responde de los daños, las pérdidas
> de datos ni otros problemas que pueda causar.

**Cartelera** es un recomendador personal de cine y series pensado para decidir qué ver en España en menos de un minuto, sin perder tiempo recorriendo menús infinitos.

👉 **[Abrir Cartelera en GitHub Pages](https://dmgtools.github.io/recomendador-series/)**

Es una aplicación web progresiva (PWA) **100 % estática**, sin servidor propio, sin cuentas de usuario y sin llamadas a servicios de IA externos:

- **Catálogo base integrado sin claves**: funciona al instante sin realizar peticiones externas hasta que añadas tu clave personal de TMDB.
- **Catálogo real en España con TMDB**: al añadir tu clave gratuita de TMDB, filtra disponibilidad real en tarifa plana (`watch_region=ES`, idioma `es-ES`) en tus plataformas activas.
- **Motor local determinista**: ordena y diversifica los candidatos directamente en tu navegador según tus plataformas, duración disponible, energía, géneros preferidos, líneas rojas y matiz opcional del día, sin costes por petición.

---

## ✨ Funcionalidades principales

| Área | Qué ofrece |
| --- | --- |
| **Selector «Cero Pensar»** | Elige **Tipo de contenido** (*Pelis*, *Series* o *Pelis + Series*), **Número de resultados** (*3*, *6* por defecto, *10* o *20*), **Tiempo disponible**, **Energía**, **Modo**, matiz opcional y el interruptor **Recarga automática de resultados** (*ON/OFF*). |
| **Barra fija de búsqueda y estado** | Siempre visible en la parte superior sin hacer *scroll* (en cualquier pestaña): muestra un aviso claro durante la búsqueda, el estado y hora de la última consulta y el botón para relanzar en cualquier momento. |
| **Opciones jerárquicas (de 3 a 20)** | El motor local determinista destaca las tres primeras fichas (**Elección directa para hoy**, **Alternativa o joya menos obvia** y **Comodín**) y numera el resto (6 por defecto, ampliable a 10 o 20). |
| **Valoración con estrellas y «¡Favorita!»** | Valora películas y series de **0 a 5 estrellas** (en pasos de media estrella). Cualquier título con **4 ★ o más** —o marcado con el botón directo **¡Favorita!** (5 ★)— se añade automáticamente a *Películas/Series de referencia* para afinar futuras búsquedas. |
| **Acciones rápidas con deshacer** | Cada tarjeta ofrece cuatro acciones con estilo unificado: **Ver ahora** (añade a *En curso* y abre la plataforma de *streaming* en una pestaña nueva), **Ya vista** (mueve a *Ya vistas* con **Deshacer**), **No me interesa** (oculta el título con **Deshacer**) y **¡La odio!** (asigna 0 ★ y añade el título a tus *Líneas rojas a evitar*). |
| **Lista «En curso» y biblioteca** | Añade series o películas a medias manualmente o buscándolas en TMDB, avanza capítulos con **+1 episodio**, márcalas como **Terminada** y gestiona *Ya vistas* (con valoración por estrellas) y *No me interesa* con restauración. |
| **Perfil de gustos en JSON** | Edita tus plataformas de España (Netflix, Amazon Prime Video, Filmin, SkyShowtime, HBO Max y YouTube para seguimiento manual), géneros, títulos de referencia, valores y líneas rojas. Permite **importar y exportar** tu archivo `perfil_gustos.json` en el navegador. |
| **Modo oscuro por defecto e idioma ES/EN** | Arranca siempre en modo oscuro (con conmutador a modo claro) e incluye selector instantáneo de interfaz en **español** (por defecto) e **inglés**. |
| **PWA instalable** | Manifiesto web (`public/manifest.webmanifest`) y Service Worker (`public/sw.js`) para instalarla en móvil o escritorio. |

---

## 🔑 Configurar la clave gratuita de TMDB (opcional)

Sin clave, **Cartelera** funciona sobre su catálogo base local integrado. Para consultar el catálogo real disponible en España en tus plataformas:

1. Crea una cuenta gratuita en TMDB y abre [Configuración de API de TMDB](https://www.themoviedb.org/settings/api).
2. Solicita una clave de uso personal y copia tu **API Read Access Token (v4)** o tu **API Key (v3)** (la app detecta automáticamente ambos formatos).
3. En la app, abre **Ajustes**, pega el token en el campo de TMDB, pulsa **Probar conexión** y guarda.

> 💡 **Consejo**
>
> Tu clave de TMDB se guarda exclusivamente en el `localStorage` de tu navegador (`cartelera.settings.v1`) y viaja directamente a la API de TMDB sin intermediarios. Puedes eliminarla en cualquier momento desde **Ajustes → Borrar clave**.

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
| `npm test` | Ejecuta las pruebas unitarias del motor local y almacenamiento con [Vitest](https://github.com/vitest-dev/vitest). |
| `npm run test:e2e` | Ejecuta las pruebas de extremo a extremo y accesibilidad WCAG 2.2 AA con [Playwright](https://github.com/microsoft/playwright). |

### Tecnologías principales

- Interfaz: [React](https://github.com/facebook/react), [TypeScript](https://github.com/microsoft/TypeScript), [Tailwind CSS](https://github.com/tailwindlabs/tailwindcss) e iconos de [Lucide](https://github.com/lucide-icons/lucide).
- Empaquetado: [Vite](https://github.com/vitejs/vite).
- Pruebas y accesibilidad: [Vitest](https://github.com/vitest-dev/vitest), [Playwright](https://github.com/microsoft/playwright) y [@axe-core/playwright](https://github.com/dequelabs/axe-core-npm) ([axe-core](https://github.com/dequelabs/axe-core)).

---

## 🚀 Despliegue en GitHub Pages

El proyecto incluye dos flujos en GitHub Actions:

- **`.github/workflows/ci.yml`**: en cada `push` o *pull request* hacia `main`, compila el proyecto, ejecuta las pruebas unitarias con [Vitest](https://github.com/vitest-dev/vitest) y pasa las pruebas E2E y de accesibilidad WCAG 2.2 AA con [Playwright](https://github.com/microsoft/playwright).
- **`.github/workflows/deploy.yml`**: en cada `push` a `main` (o lanzamiento manual con `workflow_dispatch`), ejecuta `npm test`, compila `./dist` con `base: './'` y publica automáticamente en **GitHub Pages**.

Para habilitarlo en tu repositorio de GitHub, ve a **Settings → Pages → Build and deployment** y selecciona **Source: GitHub Actions**.

---

## ♿ Accesibilidad

La suite `tests/e2e/accesibilidad.spec.ts` comprueba automáticamente los criterios **WCAG 2.2 AA** (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`) usando [Playwright](https://github.com/microsoft/playwright) y [@axe-core/playwright](https://github.com/dequelabs/axe-core-npm) ([axe-core](https://github.com/dequelabs/axe-core)) sobre:

- Las cuatro vistas (*Hoy*, *En curso*, *Mi perfil* y *Ajustes*).
- Modo oscuro (por defecto) y modo claro, y cambio de idioma español/inglés (`ES`/`EN`).
- Escritorio (`1280×900`) y vista móvil (`390×844`).
- Estado vacío, estado con datos, estado de error de TMDB (HTTP 401) y navegación por teclado (enlace de salto al contenido y acciones con deshacer).

> ℹ️ **Nota**
>
> Las comprobaciones automáticas con [axe-core](https://github.com/dequelabs/axe-core) detectan una parte importante de los fallos de accesibilidad, pero no sustituyen la revisión manual de navegación por teclado, orden de foco, lectura con lector de pantalla ni claridad de textos.

---

## 🔒 Seguridad

Consulta [SECURITY.md](./SECURITY.md) para ver el modelo de arquitectura estática, la privacidad del almacenamiento local, el comportamiento del Service Worker y cómo notificar vulnerabilidades de forma responsable.

---

## 📄 Atribución y licencia

- **TMDB**: Este producto utiliza la API de TMDB pero no está avalado ni certificado por TMDB.
- **Licencia**: publicado bajo licencia [MIT](./LICENSE) — `Copyright (c) 2026 dmgtools`.
