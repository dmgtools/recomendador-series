# 🛡️ Política de seguridad

Este documento describe el modelo de seguridad de **Cartelera** (`dmgtools`), las defensas aplicadas frente a *prompt injection* y alucinaciones cuando se activa Google Gemini, y cómo notificar vulnerabilidades de forma responsable.

---

## 🔒 Arquitectura 100 % estática y privacidad de credenciales

**Cartelera** se ejecuta íntegramente en el navegador del usuario y no utiliza ningún servidor intermedio ni base de datos remota:

- **Almacenamiento local exclusivo**: las claves (`tmdbToken`, `geminiApiKey`, `geminiModel`), el perfil de gustos, la biblioteca local y el tema se guardan solo en `localStorage` del navegador (`cartelera.*.v1`).
- **Comunicación directa con las APIs**:
  - **TMDB** (`https://api.themoviedb.org/3`): los tokens v4 se envían en la cabecera `Authorization: Bearer` y las claves v3 en el parámetro `api_key`.
  - **Google Gemini API** (`https://generativelanguage.googleapis.com/v1beta/models`): la clave se envía exclusivamente en la cabecera HTTP `x-goog-api-key`, nunca en la URL ni dentro del contenido del prompt.
- **Validación estricta de modelos**: `resolveSafeModelName` y `listAvailableGeminiModels` (`src/services/gemini.ts`) restringen los identificadores al patrón seguro `^gemini-[a-z0-9][a-z0-9._-]{1,63}$`, descartan modelos ajenos a generación de texto (`embedding`, `imagen`, `veo`, `tts`, etc.) y revierten a `gemini-flash-latest` ante cualquier valor no válido. La clave viaja siempre en la cabecera `x-goog-api-key`, también al consultar `/v1beta/models`.
- **Sin caché de APIs externas en el Service Worker**: `public/sw.js` ignora explícitamente cualquier petición cuyo origen no coincida con el de la aplicación (`url.origin !== self.location.origin`), evitando cachear respuestas o cabeceras dirigidas a TMDB o Google Gemini.
- **Sin secretos en el repositorio**: el perfil por defecto es genérico y los despliegues de GitHub Pages no contienen claves ni datos personales.

> ⚠️ **Aviso**
>
> Al ser una aplicación web estática, cualquier dato guardado en `localStorage` es accesible desde el propio origen y potencialmente por extensiones del navegador con permisos sobre la página. Usa claves con cuotas restringidas y pulsa **Ajustes → Borrar claves** si utilizas un dispositivo compartido.

---

## 🧠 Defensas frente a *prompt injection* y alucinaciones

Cuando el usuario configura una clave opcional de Google Gemini, la aplicación trata todos los metadatos externos (títulos, sinopsis y géneros procedentes de TMDB) y los textos libres del usuario (perfil y matiz del día) como **datos no confiables**, aplicando varias capas de defensa en `src/services/promptSafety.ts`, `src/services/gemini.ts` y `src/services/recommender.ts`:

| Capa | Medida aplicada |
| --- | --- |
| **1. Catálogo cerrado verificado** | Antes de llamar al LLM, Cartelera consulta TMDB (o el catálogo de demostración), verifica la disponibilidad en España (`watch_region=ES`), descarta títulos ya vistos/ocultos y preselecciona de forma determinista un conjunto cerrado (hasta 15 candidatos; acotado a 18 en `buildSafeRecommendationPrompt`). El modelo nunca busca en abierto ni introduce títulos externos. |
| **2. Separación estricta de roles y delimitadores** | Las reglas inmutables viajan en `system_instruction` (`SYSTEM_INSTRUCTION`), mientras que los datos viajan en el mensaje `user` encapsulados en bloques delimitados explícitos: `<perfil_usuario>`, `<preferencias_hoy>` y `<candidatos_tmdb>`. |
| **3. Saneamiento previo de datos (`sanitizePromptData`)** | Antes de serializar los datos dentro de los bloques delimitadores, se eliminan caracteres de control (`U+0000–U+001F`, `U+007F–U+009F`), se reemplazan `<` y `>` por `‹` y `›` para impedir el cierre o falsificación de etiquetas delimitadoras, se colapsan espacios y se acota la longitud máxima de cada campo. Las claves API nunca se incluyen en el prompt. |
| **4. Esquema JSON y lista blanca (`validateGeminiRecommendations`)** | La petición fija `responseMimeType: 'application/json'` con un `responseSchema` estricto. Al recibir la respuesta, cada elemento se valida contra un mapa de los `candidateId` realmente enviados: se descartan IDs inventados, inyectados o duplicados, se limita el resultado a un máximo de 3 opciones y los `slot` quedan restringidos a la lista blanca `primary`, `alternative` y `wildcard`. |
| **5. Saneamiento de salida (`sanitizeModelReason`)** | Cada campo `reason` se reduce a texto plano (máximo 220 caracteres), eliminando caracteres de control, etiquetas HTML, esquemas de URL (`http://`, `https://`, `javascript:`, `data:`, `vbscript:`) y formato Markdown. Además, [React](https://github.com/facebook/react) renderiza el texto escapado en el DOM sin usar `dangerouslySetInnerHTML`. |
| **6. Respaldo determinista local** | Si la API de Gemini devuelve error, no produce JSON válido o ninguna recomendación supera la validación por lista blanca, `getRecommendations` descarta la salida del modelo, recurre automáticamente al motor local determinista (`rankLocally`) sobre los candidatos verificados y notifica el respaldo al usuario. |

---

## 🧪 Pruebas automáticas de seguridad

Las defensas frente a *prompt injection* están cubiertas en `tests/unit/promptSafety.test.ts` y se ejecutan con [Vitest](https://github.com/vitest-dev/vitest) (`npm test`) tanto en integración continua (`.github/workflows/ci.yml`) como antes de cada despliegue en GitHub Pages (`.github/workflows/deploy.yml`).

Las pruebas verifican:

- Neutralización de caracteres de control y etiquetas delimitadoras falsas (por ejemplo, `</candidatos_tmdb>` o `<system>`) en datos externos y notas de usuario.
- Separación entre `systemInstruction` y los tres bloques de datos delimitados (`<perfil_usuario>`, `<preferencias_hoy>`, `<candidatos_tmdb>`), garantizando que cada etiqueta delimitadora aparezca exactamente una vez.
- Rechazo de `candidateId` inventados o inyectados fuera de la lista blanca enviada.
- Fallo controlado cuando todas las salidas del modelo son falsas o manipuladas (activando el respaldo local).
- Eliminación de etiquetas HTML, atributos de eventos (`onerror`) y URLs peligrosas (`https://`, `javascript:`) en el campo `reason`.
- Rechazo de duplicados, `slot` desconocidos y salidas que no sean JSON válido.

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
> Al enviar un informe, no incluyas claves reales de TMDB ni de Google Gemini; utiliza siempre valores ficticios o de prueba.
