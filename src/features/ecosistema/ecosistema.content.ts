import type { CSSProperties, ReactElement } from 'react'
import { FlamencoFrontal } from './aves/FlamencoFrontal'
import { FlamencoWalk } from './aves/FlamencoWalk'
import { ParihuanaFrontal } from './aves/ParihuanaFrontal'
import { ParihuanaWalk } from './aves/ParihuanaWalk'
import { ZampullinFrontal } from './aves/ZampullinFrontal'
import { ZampullinWalk } from './aves/ZampullinWalk'

// Texts and figures from especial-titicaca, 04-FloraFauna.
export const ecosystemCopy = {
  title: 'Alteración del ecosistema',
  fish: 'Los peces nativos del Titicaca se han reducido en las últimas décadas debido a la sobrepesca y a la preocupante calidad del agua que amenaza su supervivencia. Este colapso ha transformado la actividad pesquera tradicional, obligando a las comunidades a migrar hacia la acuicultura mediante la crianza de trucha, una especie introducida que hoy domina el mercado local.',
  question: '¿CUÁNTAS ESPECIES QUEDAN?',
  birds: 'El deterioro de los ecosistemas del lago también afecta a las aves. La pérdida de áreas de anidación, la quema de totorales y la perturbación constante de sus hábitats han comprometido la reproducción y conservación de varias especies del Titicaca.',
}

interface Species {
  id: string
  name: string
  scientific: string
  count: number
  status: string
}

export interface Fish extends Species {
  image: string
}

type BirdArt = (props: { style?: CSSProperties }) => ReactElement

export interface Bird extends Species {
  Walk: BirdArt
  Frontal: BirdArt
}

export const fishes: Fish[] = [
  { id: 'suche', name: 'SUCHE', scientific: 'Trichomycterus rivulatus', count: 3000, status: 'PELIGRO MEDIO', image: 'suche' },
  { id: 'boga', name: 'BOGA', scientific: 'Orestias pentlandii', count: 1200, status: 'PELIGRO ALTO', image: 'boga' },
  { id: 'umanto', name: 'UMANTO', scientific: 'Orestias cuvieri', count: 0, status: 'EXTINTO', image: 'umanto' },
]

export const birds: Bird[] = [
  { id: 'puna-ibis', name: 'PUNA IBIS', scientific: 'Plegadis ridgwayi', count: 259, status: 'PELIGRO MENOR', Walk: ParihuanaWalk, Frontal: ParihuanaFrontal },
  { id: 'flamenco-chileno', name: 'FLAMENCO CHILENO', scientific: 'Phoenicopterus chilensis', count: 581, status: 'PELIGRO MEDIO', Walk: FlamencoWalk, Frontal: FlamencoFrontal },
  { id: 'zampullin', name: 'ZAMPULLIN DEL TITICACA', scientific: 'Rollandia microptera', count: 1766, status: 'PELIGRO ALTO', Walk: ZampullinWalk, Frontal: ZampullinFrontal },
]

export const socialTitle = 'Lo que no muestra las redes sociales'

export const socialPhotos = [
  { id: 'redes-1', alt: 'Desechos', description: 'Desechos en las orillas del Titicaca', credit: '2026 / Andre Poma' },
  { id: 'redes-2', alt: 'Desechos', description: 'Desechos en las orillas del Titicaca', credit: '2026 / Andre Poma' },
  { id: 'redes-3', alt: 'Botaderos', description: 'Botaderos en islas de los uros', credit: '2026 / Andre Poma' },
] as const
