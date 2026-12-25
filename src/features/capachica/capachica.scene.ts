import type { ImageSceneConfig } from '../../types/story'
import { capachicaSteps } from './capachica.content'

export const capachicaDescription = 'Ilustración de la orilla de Capachica: totorales, ovejas, un campesino y las casas del pueblo'

// Without the 3D shore, the chapter reads over stills of the original clips,
// each holding its own consecutive steps.
const still = (id: string, name: string, description: string, from: number, to?: number): ImageSceneConfig => ({
  id,
  label: 'Capachica',
  steps: capachicaSteps.slice(from, to),
  image: {
    desktop: `media/capachica/${name}-1280.webp`,
    mobile: `media/capachica/${name}-720.webp`,
    description,
  },
})

export const capachicaStills = [
  still('capachica', 'totora', 'Totoras a la orilla del lago', 0, 4),
  still('capachica-oveja', 'orilla', 'Una oveja junto a las totoras', 4, 6),
  still('capachica-campesino', 'campesino', 'Un campesino revisa a una oveja', 6, 8),
  still('capachica-pueblo', 'pueblo', 'Una casa de piedra gris del pueblo, frente a los cerros', 8, 12),
  still('capachica-cerros', 'cerros', 'Una casa frente a los cerros', 12),
]
