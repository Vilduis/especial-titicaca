# Diseño — primera entrega Titicaca

Sistema registrado a partir de la implementación de portada y Juliaca. La autoridad visual es el especial anterior y la conservación de identidad aprobada por el usuario.

## Tipografía e identidad

- **Citizen**, local, para título, encabezados y marca del especial.
- **Elza**, local, para lectura, navegación, pies de foto y controles.
- Título principal en mayúsculas, dos líneas. Encabezados secundarios en caja normal; no añadir etiquetas decorativas sobre ellos.
- Las ilustraciones, animaciones, cartografía, fotografías y atribuciones provienen de `especial-titicaca`. `docs/media-manifest.json` registra la procedencia y el procesamiento.

## Color

Definiciones en `src/styles/tokens.css`:

| Rol | Valor |
| --- | --- |
| Fondo principal | `#172a32` |
| Agua / superficie secundaria | `#263e49` |
| Fondo de cartografía | `#151b1b` |
| Texto sobre oscuro | `#f1f4f2` |
| Texto secundario | `#b7c9cd` |
| Fondo del archivo fotográfico | `#e7eeed` |
| Texto sobre claro | `#122832` |
| Acento y foco | `#b8d6dc` |

Los colores de niveles y fuentes contaminantes son categorías informativas, no acentos decorativos. Se acompañan de etiquetas escritas. Los degradados solo dan contraste al texto sobre imágenes o continuidad al salir de la portada.

## Composición

- Cabecera fija de 72 px en escritorio, 64 px en móvil. Marca a la izquierda; lectura e índice a la derecha; progreso en su borde inferior.
- Portada de pantalla completa: paisaje original, título alineado a la izquierda, subtítulo y enlace de entrada cerca del borde inferior.
- Texto en flujo sobre escenarios sticky, con alturas mínimas, no cajas de lectura de altura fija.
- La introducción documental y el archivo fotográfico introducen pausas. Galería clara con fotografía sin recortar, fecha, crédito y controles manuales.
- Metales: selección por botones, datos semánticos y geometría cartográfica original. En móvil, el detalle precede al mapa para mantener próxima la respuesta al selector.
- Vertimientos: mapa sticky junto a bloques de datos en escritorio; datos y gráfico original en una secuencia lineal en móvil.
- Cierre explícito de primera entrega; únicamente destinos implementados en la navegación.

## Movimiento

- GSAP controla el descenso del paisaje y el progreso de las escenas. Lenis suaviza rueda/trackpad, con ticker compartido; tacto nativo.
- Los videos son ilustraciones controladas por avance, sin audio ni autoplay ambiental. Solo se actualizan cuando la escena está visible.
- Movimiento continuo fuera del estado React. Cambios discretos de galería, selección o cuenca activa sí usan estado.
- Sin pins anidados ni bloqueo global de rueda. El texto sigue siendo seleccionable y accesible.

## Controles y accesibilidad

- Controles táctiles de al menos 44 px, con foco visible y estados de selección.
- Lectura simple: etiqueta visible también en móvil; marca de selección al activarse. `aria-pressed` refleja el estado y se respeta la preferencia del sistema.
- Índice desplegable no modal; Escape lo cierra. Documental en diálogo nativo con cierre, foco protegido y devolución de foco.
- Datos cartográficos disponibles en HTML, incluidos los valores que aparecen en imágenes originales.
- Cuando se reduce movimiento, se eliminan sticky narrativos y recorridos vacíos. Se conservan pósteres y contenido lineal.

## Reglas para continuar

Mantener estos roles y convenciones al migrar los capítulos restantes. No convertir el reportaje en una sucesión de tarjetas. Cada nueva escena debe aportar una función editorial y una variante de lectura simple. Las cifras y fuentes se revisan editorialmente, no se ajustan para acomodar un diseño.
