import type { VideoAsset, VideoSceneConfig } from '../../types/story'
import { baySteps, chemicalSteps, riverSteps } from './juliaca.content'

const media = (clip: number, description: string): VideoAsset => ({
  desktop: `media/juliaca/coata-${clip}-desktop.mp4`,
  mobile: `media/juliaca/coata-${clip}-mobile.mp4`,
  posterDesktop: `media/juliaca/coata-${clip}-desktop.webp`,
  posterMobile: `media/juliaca/coata-${clip}-mobile.webp`,
  description,
})

export const juliacaScenes: Record<'river' | 'chemicals' | 'bay', VideoSceneConfig> = {
  river: { id: 'juliaca', label: 'Siguiendo el curso del Coata', steps: riverSteps, video: media(1, 'Ilustración animada de las edificaciones junto al curso del río') },
  chemicals: { id: 'contaminacion', label: 'Contaminación química del agua', steps: chemicalSteps, video: media(2, 'Ilustración del recorrido de la contaminación hacia el lago') },
  bay: { id: 'bahia', label: 'La bahía interior de Puno', steps: baySteps, video: media(3, 'Ilustración de residuos y vertimientos en el agua') },
}
