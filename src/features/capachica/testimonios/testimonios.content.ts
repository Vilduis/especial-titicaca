export const testimonialsTitle = 'LAS VOCES QUE NADIE ESCUCHA'
export const testimonialsHint = 'Haz click en los pobladores para conocer su historia'

const picture = (name: string) => `media/capachica/testimonios/${name}.webp`
const audio = (name: string) => `media/capachica/audio/${name}.mp3`

// In the order they stand: Victor in the middle.
export const people = [
  {
    id: 'juliana',
    name: 'Juliana Churata',
    seated: { image: picture('juliana-sentada'), width: 717, height: 900 },
    character: { image: picture('juliana'), width: 948, height: 1200 },
    labelClass: 'bg-(--color-voice-juliana) text-(--color-map)',
    fragments: [
      { text: '"La contaminación viene de ese río. Nosotros no tomamos, solo a nuestros animales les hacemos tomar. No estoy bien; me duele todo mi cuerpo, todo, todito. Mi oído ya no escucha."', audio: audio('juliana_1') },
      { text: '"Mis pies me duelen demasiado. Ahora tengo que cubrirlos con trapos. Ya no puedo caminar como antes; se me hace imposible ir lejos, solo logro avanzar distancias muy cortas."', audio: audio('juliana_2') },
    ],
  },
  {
    id: 'victor',
    name: 'Victor Chata Grande',
    seated: { image: picture('victor-de-pie'), width: 429, height: 900 },
    character: { image: picture('victor'), width: 905, height: 1200 },
    labelClass: 'bg-(--color-voice-victor) text-white',
    fragments: [
      { text: '"Para el ganado estamos consumiendo agua del subsuelo; por eso les da diarrea y no pueden engordar. Nosotros vivimos de esto, y si vas al borde del río Coata, por los desbordes, la agricultura tampoco produce ya."', audio: audio('victor_1') },
    ],
  },
  {
    id: 'feliciana',
    name: 'Feliciana Suaña',
    seated: { image: picture('feliciana-sentada'), width: 669, height: 900 },
    character: { image: picture('feliciana'), width: 934, height: 1200 },
    labelClass: 'bg-(--color-voice-feliciana) text-(--color-map)',
    fragments: [
      { text: '"Yo estoy enferma por metales pesados desde hace cuatro años. Me dolía toda la parte interna de mi cuerpo y no me permitía comer. Desde pequeña, criábamos animales y consumíamos el agua de esa laguna."', audio: audio('feliciana_1') },
      { text: '"Desde ahora ya no lo consumimos. Ya no han venido de nuevo a hacerme el análisis. Me dijeron que dentro de cuatro años debía hacerme analizar, pero no me han hecho los análisis. Ahora no se sabe si hay o no."', audio: audio('feliciana_2') },
      { text: '"Mi hija también tiene metal pesado y no ha recibido\ntratamiento en su colegio. Esto es grave, aquí en Puno ya falleció la señora Rufina y también el señor Alberto Paucar. Según los análisis, a causa del metal pesado."', audio: audio('feliciana_3') },
    ],
  },
] as const

export type Person = (typeof people)[number]

export const fallbackBackground = { desktop: picture('fondo'), mobile: picture('fondo-mobile') }
