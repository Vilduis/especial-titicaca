import { ScrollScene } from '../../components/narrative/ScrollScene'
import { useWorldEnabled } from '../mundo/world-progress'
import { StreetPortal } from '../mundo/calle/StreetPortal'
import type { StreetShot } from '../mundo/calle/street.config'
import type { PortalProps } from '../mundo/escena/ScenePortal'
import { WorldVideoScene } from '../mundo/WorldVideoScene'
import type { WorldVideoTimeline } from '../mundo/WorldVideoScene'
import type { PortalPoint } from '../mundo/world.config'
import { juliacaScenes } from './juliaca.scene'

type Part = keyof typeof juliacaScenes

const street = (shot: StreetShot) => function Street(props: PortalProps) {
  return <StreetPortal shot={shot} {...props} />
}
const streets = { river: street('river'), chemicals: street('chemicals'), bay: street('bay') }

// Over the 3D world, each clip opens from its place on the map.
const worldScenes: Record<Part, { origin: PortalPoint; timeline: WorldVideoTimeline }> = {
  // Up the Coata to Juliaca; the clip opens in the city and closes back into it.
  river: { origin: 'juliaca', timeline: { flight: [0, 0.28], open: [0.24, 0.36], video: [0.28, 0.92], close: [0.92, 1] } },
  // From the Coata mouth, then back to the map for the discharges.
  chemicals: { origin: 'coataMouth', timeline: { flight: [0, 1], open: [0.06, 0.16], video: [0.08, 0.92], close: [0.92, 1] } },
  // Down into the inner bay, where the last clip opens and stays.
  bay: { origin: 'punoBay', timeline: { flight: [0, 0.28], open: [0.24, 0.36], video: [0.28, 1] } },
}

export function JuliacaChapter({ part }: { part: Part }) {
  const world = useWorldEnabled()
  if (!world) return <ScrollScene scene={juliacaScenes[part]} />
  return <WorldVideoScene key={part} scene={juliacaScenes[part]} chapter={part} portal={streets[part]} description={juliacaScenes[part].video.description} {...worldScenes[part]} />
}
