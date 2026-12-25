import { PortadaChapter } from '../features/portada/PortadaChapter'
import { JuliacaChapter } from '../features/juliaca/JuliacaChapter'
import { ArchiveGallery } from '../features/juliaca/ArchiveGallery'
import { MetalsMap } from '../features/mapa-titicaca/MetalsMap'
import { DischargesMap } from '../features/mapa-titicaca/DischargesMap'
import { WorldLayer } from '../features/mundo/WorldLayer'
import { EcosystemChapter } from '../features/ecosistema/EcosystemChapter'
import { CapachicaChapter } from '../features/capachica/CapachicaChapter'
import { CreditsFooter } from '../features/creditos/CreditsFooter'
import { LoadingScreen } from '../features/carga/LoadingScreen'
import { basinMarkers } from '../features/mapa-titicaca/basin-markers'
import { coverContent } from '../features/portada/portada.content'

export function StoryPage() {
  return <>
    <LoadingScreen title={coverContent.title} subtitle={coverContent.subtitle} />
    <WorldLayer basinMarkers={basinMarkers} />
    <main id="contenido">
      <PortadaChapter />
      <JuliacaChapter part="river" />
      <ArchiveGallery />
      <MetalsMap />
      <JuliacaChapter part="chemicals" />
      <DischargesMap />
      <JuliacaChapter part="bay" />
      <EcosystemChapter />
      <CapachicaChapter />
    </main>
    <CreditsFooter />
  </>
}
