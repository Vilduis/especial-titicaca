# Plan de mejora — Especial Titicaca

Estado: plan aprobado. Primera entrega de portada + Juliaca implementada; ver `README.md` y `docs/primera-entrega.md`. Migración de capítulos posteriores pendiente de validar este recorrido.

## 1. Objetivo y alcance confirmado

Construir en `especial-titicacas` una versión más organizada del reportaje **«Bajo la superficie: La crisis que esconde el Lago Titicaca»**, con una experiencia narrativa guiada por scroll inspirada en la referencia de National Geographic:

https://www.nationalgeographic.com/into-the-amazon/

Decisiones confirmadas:

- Conservar el contenido, capítulos, recursos e identidad del especial anterior.
- Mejorar la arquitectura, las transiciones y el comportamiento del scroll.
- Comenzar la implementación con **portada + primer capítulo (Juliaca)**.
- Validar esa primera entrega antes de extender el sistema a todo el especial.

El resultado debe permitir entender la investigación y explorar sus mapas, datos y testimonios. La animación acompaña la lectura: no debe dificultar avanzar, retroceder o saltar a un capítulo.

## 2. Diagnóstico de los proyectos

### Origen: `../especial-titicaca`

La implementación anterior ya cuenta con React 19, TypeScript, Vite 6, Tailwind 4, GSAP, `@gsap/react`, Lenis, Motion y Lucide.

Hallazgos en el código revisado:

- `src/App.tsx` compone portada, Juliaca, flora y fauna, Capachica, denuncias y créditos.
- El mapa del Titicaca y la contaminación de la cuenca se insertan desde `JuliacaSection.tsx`. Hay dependencias editoriales entre carpetas que parecen capítulos independientes.
- `useSmoothScroll.ts` ya sincroniza Lenis con el ticker de GSAP. Conviene recuperar ese principio, revisando su ciclo de vida y sus alternativas accesibles.
- `useScrollOrchestration.ts` contiene coordinación de recálculos para evitar huecos y solapes entre escenas fijadas. Esto señala un punto que debemos resolver desde el diseño de los contenedores y su carga.
- Hay tiempos normalizados de mensajes, distancias de scroll en píxeles y prioridades de refresco repartidos entre componentes.
- La portada usa bandas de imágenes; existen videos específicos para escritorio y móvil, mapas, ilustraciones y fuentes locales Citizen y Elza.
- La organización mezcla datos, recursos, componentes, `pages`, hooks y utilidades con convenciones diferentes.
- El contenedor de portada y su sección interna repiten el identificador `inicio`; la nueva versión debe garantizar IDs únicos para anclas.

La base anterior sirve como fuente de contenido y comportamiento. Los hooks y timelines se revisarán antes de reutilizarlos.

### Destino: `especial-titicacas`

- React 19.2, TypeScript 6, Vite 8 y Tailwind 4 ya están declarados.
- `src/App.tsx` conserva la pantalla de ejemplo de Vite.
- Existen carpetas iniciales `components`, `feature` y `hook`; se unificarán como `components`, `features` y `hooks` donde corresponda.
- Cuenta con `pnpm-lock.yaml`: se propone usar **pnpm** como único gestor.

Estas versiones proceden de los manifiestos. Su compatibilidad se comprobará al preparar la implementación, sin copiar el `package.json` del proyecto anterior.

## 3. Cómo usaremos la referencia

**Límite de la revisión actual:** se consultó el HTML público, que monta una aplicación mediante JavaScript. No se realizó una inspección visual interactiva de la referencia ni se verificó su stack. Las siguientes decisiones son propuestas para Titicaca, no afirmaciones sobre cómo está programado National Geographic.

Antes de calibrar la primera escena, revisar en navegador la referencia y el especial anterior, en escritorio y móvil, anotando:

- Cómo empieza y termina cada escena.
- Cuánto recorrido requiere cada bloque de lectura.
- Cómo se conectan imagen, texto y desplazamiento.
- Cómo se comportan la navegación, el retroceso y la carga de medios.

La propuesta para Titicaca combina escenas visuales amplias, fondos temporalmente fijos, cambios de texto ligados al avance, transiciones suaves y tramos de lectura normal. El ritmo se ajustará con el contenido real.

## 4. Librerías y responsabilidades

| Herramienta | Decisión | Uso concreto |
| --- | --- | --- |
| React + TypeScript | Mantener | Componentes, contratos de contenido y estados de interacción. |
| Vite | Mantener | Desarrollo y compilación del sitio estático. |
| Tailwind CSS 4 | Mantener | Layout responsive y utilidades; variables compartidas para tipografía, color y capas. |
| `gsap` + ScrollTrigger | Incorporar | Timelines, fijación temporal de escenas (`pin`) y animación vinculada al recorrido (`scrub`). ScrollTrigger viene dentro de GSAP. |
| `@gsap/react` | Incorporar | Integración mediante `useGSAP`, alcance de selectores y limpieza de animaciones al desmontar. |
| `lenis` | Incorporar | Suavizado moderado de rueda/trackpad en escritorio, sincronizado con GSAP. Táctil nativo como base. |
| `lucide-react` | Incorporar según los controles | Iconos de menú, audio, cierre y navegación mediante imports individuales. |
| `@playwright/test` | Incorporar en verificación | Pruebas de navegación, variantes responsive, movimiento reducido y capturas de escenas. |
| `sharp` | Incorporar como herramienta de desarrollo | Generar tamaños y formatos de imágenes; no forma parte del bundle del navegador. |

Herramientas nativas: `IntersectionObserver` para proximidad y visibilidad de medios, `matchMedia` para preferencias, `<video>` para reproducción y SVG para mapas e ilustraciones existentes. FFmpeg se usará como herramienta externa si hace falta recodificar videos.

**Un solo motor de animación narrativa: GSAP.** Motion no se incorporará de inicio; CSS cubrirá estados sencillos de botones y controles. Three.js, mapas con teselas, gestores globales de estado y un router se evaluarán únicamente si aparece una necesidad concreta. Los mapas existentes se pueden plantear inicialmente con SVG o imagen y marcadores.

Las versiones exactas de las dependencias nuevas se resolverán y fijarán mediante el lockfile durante la fase de preparación.

## 5. Organización propuesta

```text
especial-titicacas/
├── plan.md
├── public/
│   ├── fonts/
│   └── media/
│       ├── portada/
│       ├── juliaca/
│       ├── mapas/
│       ├── flora-fauna/
│       ├── capachica/
│       └── denuncias/
├── scripts/
│   └── optimize-images.mjs
├── src/
│   ├── app/
│   │   ├── App.tsx
│   │   ├── StoryPage.tsx
│   │   └── story.config.ts
│   ├── core/
│   │   ├── scroll/
│   │   │   ├── ScrollProvider.tsx
│   │   │   ├── useScrollScene.ts
│   │   │   └── scroll-refresh.ts
│   │   ├── media/
│   │   │   ├── ResponsiveVideo.tsx
│   │   │   └── useMediaProximity.ts
│   │   └── accessibility/
│   │       └── useReducedMotion.ts
│   ├── components/
│   │   ├── layout/              # Cabecera, índice y progreso
│   │   ├── narrative/           # Marco de escena y mensajes
│   │   └── ui/                  # Botones y controles compartidos
│   ├── features/
│   │   ├── portada/
│   │   ├── juliaca/
│   │   ├── mapa-titicaca/
│   │   ├── flora-fauna/
│   │   ├── capachica/
│   │   ├── denuncias/
│   │   └── creditos/
│   ├── styles/
│   │   ├── tokens.css
│   │   └── globals.css
│   ├── types/
│   │   └── story.ts
│   └── main.tsx
└── tests/
    └── e2e/
```

Dentro de cada feature, separar según necesidad:

```text
juliaca/
├── JuliacaChapter.tsx          # Composición del capítulo
├── juliaca.content.ts          # Textos, créditos y referencias de medios
├── juliaca.scene.ts            # Etapas y rangos de avance
├── juliaca.animation.ts        # Timeline específico, si la escena lo necesita
├── components/                # Piezas exclusivas del capítulo
└── juliaca.module.css         # Estilos específicos cuando hagan falta
```

Reglas de organización:

1. `StoryPage` define el orden editorial; las features no importan otras features para decidir el recorrido completo.
2. `story.config.ts` centraliza identificadores, títulos y anclas. Los nombres de carpetas no llevan numeración: cambiar el orden no exige renombrarlas.
3. `core` contiene infraestructura sin textos ni reglas de un capítulo concreto.
4. `components` contiene piezas realmente compartidas. Las piezas usadas una sola vez permanecen en su feature.
5. Contenido, configuración de escena y animación tienen responsabilidades separadas. Se permiten bloques React tipados cuando el texto requiere énfasis o enlaces.
6. Cada escena conserva su timeline; no habrá un timeline gigante para todo el especial.
7. Los medios editoriales pesados se organizan por capítulo. Sus URLs respetan la ruta base de despliegue de Vite.
8. Crear abstracciones a partir del prototipo real, sin construir un motor genérico antes de validar portada y Juliaca.

## 6. Arquitectura del scroll

### Una coordinación global pequeña

`ScrollProvider` administra una única instancia de Lenis y su conexión con GSAP. El ticker de GSAP llama a Lenis y los eventos de Lenis actualizan ScrollTrigger. Evitar un segundo bucle de animación y el suavizado CSS simultáneo.

El proveedor también ofrece navegación a anclas y bloqueo reversible al abrir un diálogo. Debe restaurar el scroll y el foco al cerrarlo, incluso cuando Lenis esté deshabilitado.

### Escenas autónomas

Cada escena define su contenedor, duración relativa y etapas: entrada, lectura, transición y salida. `useScrollScene` crea su timeline dentro de un contexto con limpieza local.

- Guardar referencias y avance continuo fuera del estado de React; no renderizar el árbol en cada frame.
- Usar estado React para cambios discretos: capítulo activo, menú abierto o medio listo.
- Evitar pins anidados. Usar scroll normal o `position: sticky` cuando sean suficientes.
- Reservar alturas y proporciones antes de cargar medios.
- Crear triggers en orden documental con sus contenedores presentes; refrescar de forma agrupada cuando cambien medidas reales.
- Esperar metadatos solo para vincular la duración de un video, sin dejar indefinido el espacio de la escena.
- Limpiar triggers, observers, listeners y conexiones al ticker en desmontaje y cambios de variante. Verificar React StrictMode.

### Ritmo y transiciones

- Configurar duraciones en función del viewport y la cantidad de lectura, con límites, en lugar de copiar distancias fijas de 3.000 píxeles.
- Vincular el avance de las escenas al desplazamiento real, con suavizado contenido.
- Mantener legible cada mensaje durante un tramo suficiente; comprobar avance rápido y desplazamiento hacia atrás.
- Usar principalmente opacidad y transformaciones. Reservar cambios de escala o paralaje para momentos con intención editorial.
- Garantizar continuidad entre el final de una escena y el inicio de la siguiente, sin espacios accidentales ni superposición de textos.
- Ofrecer índice por capítulos y progreso discreto. Conservar anclas únicas y probar entrada directa y recarga en ellas.
- Mantener libertad de avance: evitar saltos obligatorios, captura global de la rueda o bloqueo de lectura por una animación.

### Video: reproducción frente a control por scroll

Separar dos casos:

1. **Video ambiental:** reproducción silenciada en bucle con `playsInline`, pausada fuera de pantalla; los textos se animan por scroll.
2. **Video ligado al avance:** modificar el tiempo del video según el progreso solo cuando la escena lo requiera y el archivo permita búsqueda fluida.

El segundo caso requiere revisar duración, codificación e intervalo de fotogramas clave. GSAP no corrige por sí solo un video costoso de decodificar. Probar primero un clip real y conservar un póster como alternativa si falla la carga o la reproducción. Una secuencia de imágenes solo se considerará si la prueba justifica su coste de transferencia y memoria.

## 7. Móvil, accesibilidad y medios

- Diseñar una variante móvil: encuadres propios, menor cantidad de capas y duraciones ajustadas a lectura táctil.
- Usar viewport estable para escenas fijadas y probar barras del navegador y cambios de orientación; no aplicar alturas rígidas globales.
- Respetar `prefers-reduced-motion`, incluido un cambio de preferencia durante la sesión: desactivar Lenis y ofrecer contenido lineal, sin recorridos largos vacíos ni video controlado por scroll.
- Mantener orden semántico, títulos jerárquicos, contraste, foco visible y acceso por teclado.
- Los mensajes invisibles no deben conservar controles enfocables. El contenido esencial seguirá disponible en la variante lineal.
- Audio activado por el usuario. Incluir controles y revisar subtítulos o transcripciones disponibles para testimonios.
- Priorizar portada y su primer recurso visible; cargar capítulos próximos de forma progresiva, sin bloquear el sitio esperando todos los videos.
- Seleccionar una variante de video para el dispositivo, evitando descargar innecesariamente escritorio y móvil.
- Generar imágenes responsive, declarar dimensiones y limitar los pesos de las fuentes al inventario realmente utilizado.
- Estados explícitos para carga, medio listo, error, reproducción bloqueada y movimiento reducido. Un error de medios nunca debe bloquear el texto ni la navegación.

## 8. Migración del contenido

| Origen | Destino propuesto | Criterio |
| --- | --- | --- |
| `01-Header` | `features/portada` | Preservar título, introducción y documental; revisar bandas y ritmo. |
| `02-Juliaca` | `features/juliaca` | Extraer mensajes, galería y clips a configuración tipada. |
| `03-MapaTiticaca` | `features/mapa-titicaca` | Mantener mapas y datos; insertar sus escenas desde la composición editorial. |
| `04-FloraFauna` | `features/flora-fauna` | Conservar especies e ilustraciones, con movimiento adaptado al dispositivo. |
| `05-Capachica` | `features/capachica` | Separar testimonios, recorrido y mapa interactivo. |
| `06-Denuncias` | `features/denuncias` | Mantener jerarquía de proyectos, evidencias y cierre. |
| `07-Footer` | `features/creditos` | Preservar créditos y logos. |

Antes de migrar cada capítulo, inventariar recursos, dimensiones, peso, duración, variantes, pies de foto y créditos. Conservar cifras y fuentes sin reinterpretarlas. Las dudas editoriales se registrarán para revisión.

Los mapas intercalados en Juliaca mantendrán su posición narrativa aunque su implementación deje de depender del componente de Juliaca. Las herramientas de edición de coordenadas, si siguen siendo necesarias, quedarán aisladas del recorrido público y cargadas solo en desarrollo.

## 9. Etapas y entregables

### Fase 1 — Base e inventario

- Verificar entorno y dependencias del destino; ejecutar build y lint de partida.
- Revisar visualmente origen y referencia.
- Inventariar los recursos de portada y Juliaca.
- Establecer estructura mínima, convenciones, tokens de la identidad existente y contratos de escena.
- Preparar proveedor de scroll, navegación y manejo de movimiento reducido.

**Entrega:** base que compila y permite componer escenas independientes.

### Fase 2 — Prototipo real: portada + Juliaca

- Implementar portada con los recursos y textos existentes.
- Implementar el primer capítulo con sus mensajes y medios; integrar los bloques de mapas intercalados necesarios para conservar su lectura.
- Resolver la transición entre portada y capítulo, lectura hacia atrás y salto por anclas.
- Probar el control por scroll de un video real antes de extenderlo.
- Preparar variantes escritorio, móvil y movimiento reducido.

**Entrega:** recorrido parcial navegable para aprobar ritmo, legibilidad y sensación del scroll.

### Fase 3 — Consolidación y migración

- Ajustar las abstracciones según lo aprendido en el prototipo.
- Migrar flora y fauna, Capachica, denuncias y créditos, revisando cada capítulo con su contenido original.
- Completar índice, progreso, mapas, galerías y diálogos.

**Entrega:** especial completo con organización uniforme.

### Fase 4 — Optimización y verificación

- Optimizar medios y comprobar carga progresiva y pausa de videos fuera de pantalla.
- Ejecutar `pnpm lint` y `pnpm build`.
- Ejecutar pruebas E2E de los recorridos e interacciones relevantes.
- Revisar en una tanda escritorio y móvil; corregir los hallazgos y realizar una confirmación final.
- Documentar cómo agregar capítulos y configurar escenas.

**Entrega:** versión lista para comprobar en el entorno de publicación.

## 10. Criterios de aceptación

- Scroll hacia adelante y atrás sin huecos accidentales, escenas atrapadas o textos superpuestos.
- Índice, anclas y recarga en un capítulo funcionan con y sin Lenis.
- Portada y Juliaca pueden ajustarse sin editar un timeline global ni otros capítulos.
- No hay duplicación de listeners, instancias o triggers tras remontaje y cambios responsive.
- Mapas, galerías y diálogos funcionan con teclado y tacto; el cierre devuelve el foco y restaura el desplazamiento.
- Un video fallido deja un póster y el texto accesible.
- La variante de movimiento reducido conserva la investigación y no impone scroll cinematográfico.
- Probar como mínimo anchos de 360, 390, 768 y 1440 píxeles; incluir Safari/iOS y Chrome/Android reales para reproducción y scroll táctil cuando estén disponibles. La emulación no sustituye esas comprobaciones.
- Registrar rendimiento en un perfil reproducible de dispositivo y red. Objetivos iniciales: LCP ≤ 2,5 s, CLS ≤ 0,1 e INP ≤ 200 ms cuando exista medición de campo; en laboratorio revisar interacciones y tareas largas como aproximación, no como equivalente de INP real.
- Perfilar escenas buscando fluidez próxima a 60 fps en el dispositivo de referencia; reducir efectos si la decodificación o composición supera su presupuesto.
- Build y lint sin errores; contenido, fuentes editoriales y créditos cotejados con el origen.

Estos valores son metas de trabajo, no resultados medidos en esta fase.

## 11. Decisiones pendientes antes de publicar

- Ruta y plataforma de despliegue, para configurar `base`, rutas de medios y caché.
- Disponibilidad de versiones comprimidas y pósteres de los videos.
- Subtítulos o transcripciones existentes para testimonios y documental.
- Requisitos de analítica e integración con la cabecera editorial, si corresponden.

## Recomendación final

Mantener el stack actual del destino, sumar **GSAP + ScrollTrigger + @gsap/react + Lenis** y trabajar por capítulos autónomos sobre una infraestructura de scroll pequeña. La calidad vendrá de la sincronización, el ritmo de lectura, los medios optimizados y las transiciones, además de las librerías.

**Siguiente paso tras aprobar este plan:** implementar la base y el recorrido de portada + Juliaca, validarlo en escritorio y móvil y después extenderlo al resto del especial.
