import { PortadaChapter } from '../features/portada/PortadaChapter'
import { JuliacaChapter } from '../features/juliaca/JuliacaChapter'
import { ArchiveGallery } from '../features/juliaca/ArchiveGallery'
import { MetalsMap } from '../features/mapa-titicaca/MetalsMap'
import { DischargesMap } from '../features/mapa-titicaca/DischargesMap'
import { WorldLayer } from '../features/mundo/WorldLayer'
import { EcosystemChapter } from '../features/ecosistema/EcosystemChapter'
import { LoadingScreen } from '../features/carga/LoadingScreen'

export function StoryPage() {
  return <>
    <LoadingScreen />
    <WorldLayer />
    <main id="contenido">
      <PortadaChapter />
      <JuliacaChapter part="river" />
      <ArchiveGallery />
      <MetalsMap />
      <JuliacaChapter part="chemicals" />
      <DischargesMap />
      <JuliacaChapter part="bay" />
      <EcosystemChapter />
    </main>
  </>
}
