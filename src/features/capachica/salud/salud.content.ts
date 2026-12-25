export const arturo = {
  heading: 'MINERÍA Y COBERTURA\nDE SALUD EN PUNO',
  name: 'Arturo Ticona',
  title: 'Arturo Ticona: A 13 Kilómetros del olvido',
  paragraphs: [
    'Para Arturo Ticona, el agua del río Coata dejó de ser fuente de vida para convertirse en el origen de una enfermedad renal irreversible. "Los doctores me dijeron que no tiene cura", lamenta. Sin recursos para un trasplante, sobrevive con tratamientos para controlar síntomas que antes lo paralizaban por completo. La enfermedad lo llevó a gastar más de mil soles semanales, una crisis que solo se alivió al acceder al SIS. Aunque hoy su medicación es gratuita, acudir a atenderse le sigue exigiendo un enorme desgaste físico.',
    'Sin transporte en su comunidad, Arturo debe caminar casi tres horas para recorrer 13 kilómetros a más de 3,800 metros de altitud. No está solo: en la posta se cruza con otros enfermos en su misma situación. "Los veo... como yo, así están", relata. Su drama refleja a las 347 localidades de Puno que enfrentan un aislamiento similar, donde la salud se sigue midiendo en horas de camino.',
  ],
  button: 'Ver su ruta',
  portrait: 'media/capachica/salud/arturo.webp',
  map: 'media/capachica/salud/mapa-inicio.webp',
} as const

export const routeMap = {
  image: 'media/capachica/salud/mapa-ruta.webp',
  // Drawn as outlines in the original; these are the words they spell.
  labels: { city: 'Arequipa (Perú)', outbound: 'Primer viaje para tratarse de manera general', back: 'Retorno a su pueblo a Coata' },
} as const

export const routeSteps = [
  {
    number: 1,
    tab: 'bg-(--color-jade) text-white',
    frame: 'border-(--color-jade)',
    text: 'Arturo salió de su pueblo natal en busca de un lugar con mayor acceso a la salud para tratarse. Viajó durante siete horas rumbo a Arequipa y así atenderse en un establecimiento de salud más especializado.',
  },
  {
    number: 2,
    tab: 'bg-(--color-cycle) text-white',
    frame: 'border-(--color-cycle)',
    text: 'Regresó a Coata con un diagnóstico claro y recién pudo iniciar su tratamiento en San Román.',
  },
  {
    number: 3,
    tab: 'bg-white text-(--color-map)',
    frame: 'border-white',
    text: 'Ya de regreso en Coata, debía recorrer 13 kilómetros diarios para recibir tratamiento en una clínica privada.',
  },
] as const
