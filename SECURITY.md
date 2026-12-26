# 🛡️ Política de seguridad

Este documento describe el modelo de seguridad y privacidad de **Cartelera** (`dmgtools`), una aplicación web estática sin servidor propio ni llamadas a servicios de IA externos, así como el canal para notificar vulnerabilidades de forma responsable.

---

## 🔒 Arquitectura 100 % estática y privacidad de credenciales

**Cartelera** se ejecuta íntegramente en el navegador del usuario. No utiliza servidor propio, ni base de datos remota, ni servicios de IA externos:

- **Almacenamiento exclusivo en `localStorage`**: toda la información del usuario se guarda únicamente en el navegador bajo claves con prefijo `cartelera.*.v1` (`src/services/storage.ts`):
  - `cartelera.profile.v1`: perfil de gustos y plataformas activas.
  - `cartelera.settings.v1`: guarda únicamente el campo `tmdbToken`. Al leer o guardar ajustes (`loadSettings` y `saveSettings`), la aplicación limpia automáticamente cualquier campo obsoleto que pudiera haber quedado almacenado.
  - `cartelera.library.v1`: listas locales (*En curso*, *Para luego*, vistos y descartados).
  - `cartelera.theme.v1`: preferencia de modo oscuro o claro.
- **Comunicación directa solo con TMDB**: cuando el usuario introduce una credencial de TMDB, la aplicación consulta directamente `https://api.themoviedb.org/3` (`src/services/tmdb.ts`). Los **API Read Access Tokens (v4)** se envían en la cabecera `Authorization: Bearer` y las **API Keys (v3)** en el parámetro `api_key`. Si no hay token configurado, la aplicación funciona sobre el catálogo de demostración local sin realizar ninguna petición externa.
- **Service Worker sin caché de orígenes externos**: `public/sw.js` ignora explícitamente cualquier petición cuyo origen sea distinto al de la aplicación (`url.origin !== self.location.origin`), evitando cachear respuestas o cabeceras dirigidas a TMDB.
- **Sin secretos en el repositorio**: el perfil por defecto es genérico y los despliegues en GitHub Pages no incluyen claves ni datos personales.

> ⚠️ **Aviso**
>
> Al ser una aplicación web estática, cualquier dato guardado en `localStorage` es accesible desde el propio origen y potencialmente por extensiones del navegador con permisos sobre la página. Utiliza claves personales de TMDB y pulsa **Ajustes → Borrar clave** si usas un dispositivo compartido.

---

## 🧱 Integridad de datos y renderizado seguro

| Área | Medida aplicada |
| --- | --- |
| **Motor local determinista** | Las recomendaciones se calculan íntegramente en el navegador (`src/services/recommender.ts`) a partir de los candidatos verificados de TMDB o del catálogo local de demostración, sin delegar decisiones ni generación de texto en modelos externos. |
| **Renderizado escapado por [React](https://github.com/facebook/react)** | Todos los metadatos externos recibidos de TMDB (títulos, sinopsis, géneros) y los textos introducidos por el usuario se renderizan como texto escapado en el DOM por [React](https://github.com/facebook/react), sin usar `dangerouslySetInnerHTML`. |
| **Normalización local de datos** | `src/services/storage.ts` y `normalizeProfile` validan y normalizan los datos recuperados de `localStorage` o importados desde un archivo JSON antes de aplicarlos en la interfaz. |

---

## 🧪 Pruebas automáticas y verificación continua

Las pruebas automáticas se ejecutan en cada `push` o *pull request* hacia `main` (`.github/workflows/ci.yml`), y las pruebas unitarias son requisito previo a cada despliegue en GitHub Pages (`.github/workflows/deploy.yml`):

- **Pruebas unitarias (`tests/unit/recommender.test.ts` con [Vitest](https://github.com/vitest-dev/vitest), `npm test`)**: verifican el motor local determinista, la exclusión de descartes, el modo «Retomar a medias», la ausencia total de peticiones externas cuando no hay token de TMDB y la limpieza automática de campos obsoletos en `cartelera.settings.v1`.
- **Pruebas E2E y accesibilidad (`tests/e2e/accesibilidad.spec.ts` con [Playwright](https://github.com/microsoft/playwright), [@axe-core/playwright](https://github.com/dequelabs/axe-core-npm) y [axe-core](https://github.com/dequelabs/axe-core), `npm run test:e2e`)**: comprueban el flujo completo en escritorio y móvil, el manejo seguro de errores de autenticación de TMDB (HTTP 401) y el cumplimiento de WCAG 2.2 AA.

---

## 📬 Cómo notificar una vulnerabilidad

Si encuentras un fallo de seguridad en **Cartelera**, notifícalo de forma privada y responsable:

1. **No abras un *issue* público** si el problema puede ser explotado por terceros.
2. Usa el canal privado de **GitHub Security Advisories** en el repositorio de `dmgtools` (**Security → Advisories → Report a vulnerability**).
3. Incluye, en la medida de lo posible:
   - Descripción clara del problema y su impacto potencial.
   - Pasos mínimos para reproducirlo (o un caso de prueba de [Vitest](https://github.com/vitest-dev/vitest) / [Playwright](https://github.com/microsoft/playwright)).
   - Rama, etiqueta o *commit* afectado y navegador utilizado.

> ❗ **Importante**
>
> Al enviar un informe, no incluyas claves reales de TMDB; utiliza siempre valores ficticios o de prueba.
