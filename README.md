# Bajo la superficie — Lago Titicaca

Primera entrega del nuevo especial: **portada + Juliaca**, con documental, archivo fotográfico, metales por cuenca, vertimientos y bahía interior de Puno, en un solo recorrido sobre el relieve 3D del Titicaca.

## Desarrollo

Entorno utilizado: Node.js 24 y pnpm 12.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Vite muestra la URL local disponible. Para revisar el resultado compilado:

```sh
pnpm build
pnpm preview
```

## Qué incluye

- Sin barra de navegación: la página empieza directamente en la portada, como el especial de National Geographic.
- Los textos visibles son los de `../especial-titicaca`, sin agregados. Los únicos textos propios son `aria-label` para lectores de pantalla.
- Portada sobre el mundo 3D (ver abajo); sin WebGL, descenso por la ilustración original.
- Una instancia de Lenis para rueda/trackpad; desplazamiento táctil nativo.
- Tres clips controlados por scroll, con recursos propios para móvil. Sobre el mundo 3D, cada uno se abre desde su lugar en el mapa.
- Archivo de cuatro fotografías con atribuciones, cada una en su lugar del scroll (sin carrusel).
- Selector de ocho cuencas con el formato del mapa original («Mercurio: 2.15 mg/L», «Excede límite: …») y leyenda.
- Mapa de vertimientos que sigue la lectura en escritorio. En móvil, los gráficos y sus datos se presentan en orden de lectura.
- El descenso de la portada termina, como en el original, con la pregunta y la tarjeta del documental. YouTube se carga solo al abrir su diálogo, con Escape y restauración de foco.
- Respeta `prefers-reduced-motion`: sin 3D, escenas largas ni animaciones.

## Organización

```text
src/app/                         Composición y destinos de navegación
src/core/scroll/                 Lenis, GSAP, navegación y ciclo de vida
src/core/media/                  Selección de medios y carga por proximidad
src/core/accessibility/          Preferencias del dispositivo
src/components/                 Controles y estructuras compartidas
src/features/portada/            Portada e introducción documental
src/features/juliaca/            Contenido, escenas y archivo
src/features/mapa-titicaca/      Cartografía y datos
src/styles/                     Tokens y estilos responsive
public/media/                   Medios optimizados por capítulo
docs/media-manifest.json         Procedencia, tratamiento y peso de cada recurso
tests/e2e/                      Pruebas de recorrido y estados críticos
```

`StoryPage.tsx` mantiene el orden editorial, incluidos los mapas entre escenas de Juliaca. Las features no componen capítulos ajenos. `juliaca.content.tsx` contiene textos y `juliaca.scene.ts` asocia los textos con sus medios.

## Agregar un capítulo

1. Crear su carpeta en `src/features/` y separar contenido de configuración de escena.
2. Usar `ScrollScene` para texto sobre video, o una composición propia si el capítulo lo exige.
3. Insertarlo desde `src/app/StoryPage.tsx`. Si va sobre el mundo 3D, marcarlo con `data-world-window` y registrarlo con `trackChapter()`.
4. Asignar IDs únicos y usar `StoryLink` para anclas internas. La navegación administra el foco.
5. Usar `asset()` para respetar `BASE_URL` en recursos públicos.
6. Reservar las proporciones de medios y proporcionar una lectura lineal cuando `useStoryScroll().reducedMotion` sea verdadero.
7. Mantener limpieza local de animaciones con `useGSAP`. Evitar listeners de scroll y bucles RAF adicionales.

Las escenas usan `position: sticky`; su altura viene del documento, no de pins anidados. GSAP actualiza una referencia de progreso y el video solo busca un fotograma cuando la escena está visible y no hay una búsqueda pendiente. No se actualiza estado React en cada frame.

## Preparar medios

Los archivos preparados están incluidos: **no necesitas el proyecto anterior ni FFmpeg para ejecutar el sitio**.

Para regenerarlos desde `../especial-titicaca`, con FFmpeg y FFprobe en PATH:

```sh
pnpm media:prepare
```

El script genera WebP con Sharp, pósteres y H.264 con GOP corto y `faststart`. Conserva las duraciones de los clips y escribe el inventario en `docs/media-manifest.json`. Solo escribe en el proyecto nuevo.

## Mundo 3D (prototipo)

Un solo mundo 3D con el relieve real del Titicaca (Three.js + React Three Fiber, `src/features/mundo/`) vive fijo detrás de toda la página (`WorldLayer`). Los capítulos con fondo transparente y `data-world-window` son ventanas hacia él; los opacos lo tapan. Solo se dibuja mientras una ventana está en pantalla, y la cámara conserva su posición entre capítulos.

- **Portada:** el `ScrollTrigger` entrega el avance de 0 a 5 y la cámara recorre las seis paradas de `cameraStops` (título, lago, Juliaca, salud, documental y pregunta).
- **Capítulos de vuelo** (`flights` en `world.config.ts`): la cámara sigue un recorrido con el scroll del capítulo.
  - **Río Coata:** sale del lago por la desembocadura y sube por el río hasta Juliaca mientras el trazo se dibuja. Luego el clip se abre en un círculo desde Juliaca y, al final, se cierra otra vez sobre la ciudad.
  - **Archivo:** pasada lenta frente a la orilla de Puno, donde se tomaron las fotografías.
  - **Químicos:** el clip se abre desde la desembocadura del Coata y se cierra sobre el mapa, camino al Ramis y a los vertimientos.
  - **Bahía:** descenso a la bahía interior de Puno, donde se abre el último clip.
  - **Alteración del ecosistema** (`src/features/ecosistema/`): la cámara baja al agua de la bahía y una capa de agua sube por la pantalla (`--depth`). Bajo el agua, cada pez tiene su tramo de scroll: llega nadando, se cuenta su número y luego se atenúa para que la cifra pase al frente, como el *hover* del original; el umanto, extinto, queda como silueta. Al salir a la superficie, la cámara mira desde el agua hacia los totorales de los Uros y Puno, y cada ave entra caminando de perfil y se gira de frente. Los íconos de pez y pato saltan a `#peces` y `#aves`. Las aves son los SVG animados del original, sin cambios; las imágenes de los peces se preparan con `pnpm media:prepare`.
  - `WorldVideoScene.tsx` hace el vuelo y el círculo; `JuliacaChapter.tsx` define, por capítulo, el punto de apertura (`portalPoints`) y los tramos de vuelo, apertura, video y cierre.
- **Metales:** al entrar, la cámara baja desde la vista de cuencas hasta la cuenca elegida (`basinShot`). Al cambiar de cuenca, con los botones o con un clic en su etiqueta del mapa, vuela hacia ella.
- **Vertimientos:** cada cuenca es un paso con su panel (total, «In situ» y las cuatro categorías del gráfico original); la cámara vuela a la cuenca del paso activo y, en Coata, vuelve a trazar el río.
- Todos los capítulos se registran con `trackChapter()` (`world-progress.ts`): la entrada mezcla la cámara desde la portada y el capítulo que cruza la mitad de la pantalla toma la cámara, en ambos sentidos del scroll. Desde la portada hasta el ecosistema no hay capítulos opacos: es un solo recorrido.
- El estado compartido (avance, cuenca enfocada, posiciones de etiquetas) está en `world-progress.ts`, en campos mutables que se leen en cada fotograma, sin renderizar React durante el scroll.

- `TiticacaWorld.tsx` se carga con `lazy()`: three.js no entra en el paquete principal y la ilustración original se ve hasta que el 3D está listo.
- Sin WebGL 2 o con movimiento reducido, la portada vuelve a la ilustración con paralaje, los tres clips a sus escenas de video, el archivo a fondo claro y metales y vertimientos a los mapas originales.
- En móvil, y con WebGL por software (SwiftShader, llvmpipe), el mundo usa su modo ligero: texturas de 1536/1280 px, malla a la mitad de resolución, sin anisotropía ni antialias y `dpr` máximo de 1,25. En móvil la cámara además se aleja para el formato vertical.
- Las etiquetas son HTML proyectado en cada fotograma, fuera del lienzo. Las posiciones de las cuencas son **referenciales**: no son estaciones de monitoreo. El trazo del Coata (`coata-trace.ts`) viene de OpenStreetMap (relación 14382428, simplificado a ≈ 50 m).

El relieve y la imagen satelital se generan con:

```sh
pnpm terrain:prepare   # primero: define las cajas de ambas cuadrículas
pnpm imagery:prepare
```

- `terrain:prepare` descarga AWS Terrain Tiles (codificación Terrarium) y elimina picos aislados. Escribe dos cuadrículas en `public/media/mundo/`: `titicaca-dem` (cuenca completa, 640 × 550, ≈ 400 m por celda, zoom 10) y `titicaca-detail` (Juliaca, Coata y bahía de Puno, 525 × 677, ≈ 90 m por celda, zoom 12), donde la cámara vuela bajo. La malla base tiene un hueco donde va el detalle y su borde se funde con ella.
- `imagery:prepare` descarga Sentinel-2 cloudless 2016 de EOX (teselas EPSG:4326, lineales en longitud y latitud como las cuadrículas, sin reproyección) y recorta cada caja: WebP de 3072 y 2560 px en escritorio (≈ 2,8 MB) y de 1536 y 1280 px en el modo ligero (≈ 0,9 MB).

**Créditos que deben figurar en la página antes de publicar:**

- Relieve: AWS Terrain Tiles / Mapzen, derivado de SRTM (NASA), GMTED2010 (USGS) y ETOPO1 (NOAA).
- Imagen satelital: «Sentinel-2 cloudless 2016 by EOX IT Services GmbH (https://s2maps.eu)», CC BY 4.0. Contiene datos modificados de Copernicus Sentinel 2016.
- Cauce del Coata: © colaboradores de OpenStreetMap, ODbL.

## Verificación

```sh
pnpm lint
pnpm build
pnpm test:e2e
```

La configuración E2E usa Microsoft Edge instalado en esta máquina. En otra máquina puedes instalar Chromium de Playwright y seleccionar su canal:

```sh
pnpm exec playwright install chromium
# PowerShell
$env:PW_CHANNEL = "chromium"
pnpm test:e2e
```

Las pruebas cubren anclas/historial, archivo, datos, video hacia adelante y atrás, selección de variante móvil, fallo de medios, diálogo, movimiento reducido y desbordamiento en 360/390/768/1440 px. El reproductor externo se simula en la prueba del diálogo: no verifica disponibilidad o reproducción de YouTube.

Para capturas de escritorio/móvil del build actual:

```sh
pnpm build
node scripts/capture-review.mjs
```

Se guardan en `.impeccable/review/`, excluido del control de versiones.

## Estado y siguientes etapas

El alcance de esta versión corresponde a las fases iniciales de `plan.md`. Flora y fauna, Capachica, denuncias y créditos completos siguen pendientes de migración.
Pendiente antes de publicación: revisión editorial de cifras y subtítulos disponibles, prueba en Safari/iOS y Chrome/Android reales, medición de rendimiento bajo red/dispositivo definidos y confirmación de ruta de despliegue. Configurar `base` en Vite si se publica bajo una subruta.
