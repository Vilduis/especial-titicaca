import type { StoryStep } from '../../types/story'
import { ArturoStep } from './salud/ArturoStep'
import { TestimonialsStep } from './testimonios/TestimonialsStep'
import { TotoraCompare } from './totora/TotoraCompare'

const cycleStep = (letter: string, text: string) => <p className="flex items-start gap-4">
  <span className="mt-1 flex size-11 shrink-0 items-center justify-center rounded-full bg-(--color-cycle) font-citizen text-2xl leading-none">{letter}</span>
  <span>{text}</span>
</p>

export const capachicaSteps: StoryStep[] = [
  { id: 'capachica-totorales', content: <p>Los <strong>totorales</strong> del lago se están reduciendo drásticamente. <strong>Esta planta es vital</strong> porque purifica el agua de forma natural y sostiene la economía de la zona (pesca, artesanía y forraje). Pobladores de <strong>Capachica</strong> reportan que las <strong>deformaciones</strong> en la planta han suspendido su uso tradicional para consumo alimenticio.</p> },
  { id: 'capachica-totora', screen: <TotoraCompare /> },
  { id: 'capachica-poblacion', content: <p>La <strong>contaminación</strong> del lago Titicaca está afectando directamente la calidad de vida de aproximadamente <strong>42 mil habitantes</strong>, especialmente de quienes viven en las <strong>islas flotantes</strong> y en sus <strong>orillas</strong>. Estas comunidades dependen del lago para actividades esenciales <strong>como la pesca, el acceso al agua y el turismo.</strong></p> },
  { id: 'capachica-riesgos', heading: 'Riesgos de salud en\nlas zonas ribereñas', content: <p>La calidad del agua también tiene consecuencias sobre la salud de las comunidades. En las zonas cercanas a los ríos Coata, Ramis, Llallimayo y Suches se registra una alta incidencia de infecciones respiratorias, enfermedades digestivas asociadas a bacterias y parásitos, así como problemas de salud bucal</p> },
  { id: 'capachica-ciclo-a', heading: 'Ciclo de contagio', content: cycleStep('A', 'La oveja come las plantas de totora expuestas a aguas residuales de zonas afectadas') },
  { id: 'capachica-ciclo-b', content: cycleStep('B', 'Con el tiempo, desarrolla síntomas como ceguera, lagrimeo, legañas y dificultades para caminar') },
  { id: 'capachica-ciclo-c', content: cycleStep('C', 'Ante la necesidad, los pobladores sacrifican al animal para aprovechar su carne') },
  { id: 'capachica-ciclo-d', content: cycleStep('D', 'El consumo de carne proveniente de animales enfermos puede provocar problemas gastrointestinales agudos') },
  { id: 'capachica-entrevistados', content: <p>Los entrevistados reportan frecuentes <strong>problemas gastrointestinales afecciones en la piel y dolores de cabeza</strong> asociados al contacto con ríos y canales. Mientras que, los <strong>productores de Capachica</strong> describen casos de infecciones oculares, pérdida de peso y deterioro físico en <strong>alpacas y vacunos,</strong> situaciones que terminan con el sacrificio de los animales.</p> },
  { id: 'capachica-testimonios', screen: <TestimonialsStep />, camera: 'next' },
  { id: 'capachica-renales', content: <p>También se reportan casos de <strong>enfermedades renales</strong> que atribuyen a años de exposición a metales pesados. Los monitoreos han identificado arsénico, plomo y mercurio en distintos ríos de la cuenca, sustancias asociadas a <strong>daños crónicos</strong> en los riñones y el sistema nervioso.</p> },
  { id: 'capachica-arturo', screen: <ArturoStep /> },
  { id: 'capachica-reclamos', content: <p>Los <strong>reclamos de las comunidades</strong> no son recientes. Desde hace más de una década, pobladores de distintas provincias de Puno <strong>alertan sobre descargas</strong> que llegan a ríos y afluentes vinculados al Titicaca.</p> },
  { id: 'capachica-autoridades', content: <p>Aunque los riesgos han sido reconocidos por las autoridades, muchas <strong>comunidades</strong> siguen enfrentando <strong>dificultades para acceder a atención especializada</strong>. A ello se suman retrasos en proyectos de infraestructura sanitaria que permanecen pendientes en la región.</p> },
  { id: 'capachica-promesas', heading: 'Promesas sin respuestas', content: <p>Durante la última década, el Estado peruano diseñó e implementó mecanismos de inversión pública orientados a la mitigación ambiental y optimización del tratamiento de aguas residuales en la región Puno.</p> },
]
