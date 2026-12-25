import { ScrollScene } from '../../components/narrative/ScrollScene'
import { ShorePortal } from '../mundo/orilla/ShorePortal'
import { useWorldEnabled } from '../mundo/world-progress'
import { WorldVideoScene } from '../mundo/WorldVideoScene'
import type { WorldVideoTimeline } from '../mundo/WorldVideoScene'
import { capachicaSteps } from './capachica.content'
import { capachicaDescription, capachicaStills } from './capachica.scene'

const scene = { id: 'capachica', label: 'Capachica', steps: capachicaSteps }

// Step i is centred on screen at (135 + 130 i) / 1580 of the scroll (120svh of
// lead, 130svh steps): the shot runs from the first centre to the last, so each
// camera key meets its step.
const timeline: WorldVideoTimeline = { flight: [0, 0.06], open: [0.04, 0.085], video: [135 / 1580, 1565 / 1580] }

export function CapachicaChapter() {
  const world = useWorldEnabled()
  if (!world) return <>{capachicaStills.map((still) => <ScrollScene key={still.id} scene={still} />)}</>
  return <WorldVideoScene scene={scene} chapter="capachica" origin="capachica" portal={ShorePortal} description={capachicaDescription} timeline={timeline} lead />
}
