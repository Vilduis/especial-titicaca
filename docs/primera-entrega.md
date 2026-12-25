# Portada + Juliaca

## Direction contract

**THESIS:** Descender desde el paisaje del Titicaca hasta el origen de la contaminación; las escenas sirven al reportaje.

**OWN-WORLD:** Identidad heredada: Citizen, Elza, ilustración original, azul pizarra y fondos de cartografía oscuros. Controles discretos, sin tarjetas decorativas.

**STORY:** Leer la introducción, seguir el Coata, contrastar fotografías y explorar cuencas y vertimientos.

**FIRST VIEWPORT:** Paisaje original a toda pantalla, título en dos líneas sobre la ladera, subtítulo y acceso al inicio de lectura; índice y modo de lectura en la cabecera.

**FORM:** Recorrido vertical aprobado en `plan.md`; ampliación del lenguaje existente, sin selección de nueva identidad. Texto en flujo sobre escenas sticky, intercalado con lectura y cartografía.

**FINISH:** unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.

## Evidencia y límites

- Build y lint iniciales correctos.
- Referencia externa: error de carga en escritorio; móvil quedó en precarga. No se verificó su experiencia completa.
- Recursos originales procesados por `scripts/prepare-media.mjs`, con procedencia y transformaciones en `media-manifest.json`.
- Las cifras se conservan tal como aparecen en el origen. Coata declara 23 fuentes, con 4 «in situ» además de los 19 registros desglosados; no se redistribuyen esos cuatro entre categorías.

## Entrega implementada

- Portada con descenso de la ilustración original, introducción completa y diálogo del documental.
- Juliaca en tres escenas de video, controladas por el avance real del lector.
- Archivo fotográfico con las cuatro imágenes y atribuciones originales.
- Metales de ocho cuencas con selector, mapa, detalle y tabla HTML.
- Siete bloques de vertimientos con transcripción de los gráficos originales y recorrido cartográfico de escritorio.
- Índice, anclas con historial, progreso y modo de lectura lineal.
- Recursos: 42 archivos preparados, aproximadamente 4,2 MiB. La procedencia y los pesos individuales están en `media-manifest.json`.

## Verificación ejecutada

| Comprobación | Resultado |
| --- | --- |
| `pnpm build` | Correcto. Bundle JS aproximado: 387 kB, 129 kB gzip; CSS: 26 kB, 6,6 kB gzip. |
| `pnpm lint` | Sin errores. |
| `pnpm test:e2e` | 14/14 correctas: siete escenarios en escritorio y móvil emulado. |
| Detector de diseño sobre `src` | Sin hallazgos (`[]`), ejecutado una vez. |
| Confirmación visual | Capturas 1440 × 900 y 390 × 844; consola sin errores de ejecución ni advertencias en la captura. |
| Verificación de anchos | Sin desbordamiento horizontal a 360, 390, 768 y 1440 px. |

Se corrigió un doble descuento de `scroll-margin` al navegar mediante Lenis, comprobado con recarga de anclas e historial. La revisión visual independiente pidió acercar los datos del mapa al selector móvil y mostrar una etiqueta y señal no cromática para lectura simple. Ambas correcciones fueron confirmadas como **resueltas**; el dictamen `ship` está limitado a esos dos hallazgos.

Capturas de confirmación: `.impeccable/review/`, con portada, Juliaca, archivo, metales, Coata, índice y lectura simple para ambos tamaños. Sistema registrado en `DESIGN.md`.

## Límites de esta comprobación

- La emulación móvil se ejecutó sobre Chromium mediante Edge, no en un iPhone o Android físico.
- El E2E del diálogo usa un reproductor externo simulado; no acredita disponibilidad o reproducción real del documental en YouTube.
- No se midieron Core Web Vitals de campo ni se afirma haber alcanzado los objetivos de rendimiento de `plan.md`.
- El plan conserva como siguientes etapas flora y fauna, Capachica, denuncias y créditos completos, después de validar el ritmo de este recorrido.
