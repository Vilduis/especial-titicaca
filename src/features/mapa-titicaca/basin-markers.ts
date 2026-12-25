import type { BasinMarker } from '../mundo/world.config'
import { basins, levels } from './basins.content'
import { discharges } from './discharges.content'

export const metalMarkerId = (basinId: string) => `metales-${basinId}`

export const basinMarkers: readonly BasinMarker[] = [
  // Metals: coloured by contamination level, as in the original map.
  ...basins.map((basin) => ({
    id: metalMarkerId(basin.id), name: basin.short, basin: basin.id,
    color: levels[basin.level].color, chapter: 'metals' as const,
  })),
  // Discharges: the original graphics have no level colour per basin.
  ...discharges.map((basin) => ({
    id: `vertimientos-${basin.id}`, name: basin.name, basin: basin.id, chapter: 'discharges' as const,
  })),
]
