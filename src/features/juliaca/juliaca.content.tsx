import type { StoryStep } from '../../types/story'

export const riverSteps: StoryStep[] = [
  { id: 'coata-contexto', heading: 'Siguiendo el curso del Coata', content: <p>Lo que observas aquí es solo una parte de la historia. Para entender lo que ocurre en el <strong>Titicaca</strong>, primero hay que mirar al río <strong>Coata</strong>.</p> },
  { id: 'coata-residuos', content: <p>Es el principal receptor de basura de la región, arrastrando cada año más de <strong>4,000 toneladas</strong> de residuos sólidos y vertiendo un volumen de aguas residuales equivalente a llenar más de <strong>300 piscinas olímpicas</strong> cada año.</p> },
]

export const chemicalSteps: StoryStep[] = [
  { id: 'coata-metales', content: <p>En el <strong>río Coata</strong>, el arsénico llegó a triplicar el límite establecido por los Estándares de Calidad Ambiental (ECA) en 2022. También se detectaron niveles elevados de plomo, cobre y zinc. En la <strong>cuenca del Ramis</strong>, el aluminio alcanzó concentraciones de hasta 478,644 mg/L, más de 95 veces por encima del valor de referencia para la protección del riego y la ganadería.</p> },
]

export const baySteps: StoryStep[] = [
  { id: 'bahia-descargas', content: <p>La <strong>bahía interior</strong> de Puno recibe gran parte de los vertimientos que llegan al Titicaca. Allí se han identificado al menos <strong>15 descargas de aguas servidas</strong> y los monitoreos registran altas concentraciones de coliformes fecales, incluidas bacterias como E. coli.</p> },
  { id: 'bahia-impacto', content: <p>El impacto ya <strong>no se limita al agua</strong>. La alteración de sus condiciones naturales reduce el oxígeno disponible y favorece la proliferación de plantas flotantes, <strong>afectando el equilibrio biológico del lago</strong> y las especies que dependen de este ecosistema.</p> },
]

export const gallery = [
  { id: 1, description: 'Orillas del Lago Titicaca, ciudad de Puno', credit: 'El comercio / 1980', year: '1980' },
  { id: 2, description: 'Desborde del lago Titicaca', credit: 'El comercio / 1986', year: '1986' },
  { id: 3, description: 'Embarcaciones en el puerto de Puno', credit: 'Reynaldo Yucra / 2026', year: '2026' },
  { id: 4, description: 'Embarcaciones en el muelle de Puno', credit: 'Reynaldo Yucra / 2026', year: '2026' },
] as const
