import { ScrollScene } from '../../components/narrative/ScrollScene'
import { ShorePortal } from '../mundo/orilla/ShorePortal'
import { useWorldEnabled } from '../mundo/world-progress'
import { WorldVideoScene } from '../mundo/WorldVideoScene'
import type { WorldVideoTimeline } from '../mundo/WorldVideoScene'
import { capachicaSteps } from './capachica.content'
import { capachicaDescription, capachicaStills } from './capachica.scene'

const scene = { id: 'capachica', label: 'Capachica', steps: capachicaSteps }

// The chapter scrolls 2330svh (120 of lead, twelve text steps of 130, three
// full-screen steps of 230 and a tail of 60, less one screen): the flight and the
// opening take its first 135svh, and the window is fully open as the first step is
// centred.
const timeline: WorldVideoTimeline = { flight: [0, 95 / 2330], open: [63 / 2330, 135 / 2330], video: 'steps' }

export function CapachicaChapter() {
  const world = useWorldEnabled()
  if (!world) return <>{capachicaStills.map((still) => <ScrollScene key={still.id} scene={still} />)}</>
  return <WorldVideoScene scene={scene} chapter="capachica" origin="capachica" portal={ShorePortal} description={capachicaDescription} timeline={timeline} lead />
}
