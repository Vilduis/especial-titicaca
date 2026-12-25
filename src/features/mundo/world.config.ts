// World units are kilometres. Heights are exaggerated so the altiplano relief
// reads at the scale of a 250 km flight.
export const LAKE_LEVEL = 3815 // metres, flat water surface in the source DEM
export const EXAGGERATION = 2.5

export interface DemMeta {
  width: number
  height: number
  kmX: number
  kmZ: number
  min: number
  max: number
  bbox: { west: number; east: number; north: number; south: number }
}

export type LonLat = readonly [lon: number, lat: number]

/** One camera stop per narrative step: where the camera is and what it looks at. */
interface CameraStop {
  eye: LonLat
  eyeAltitude: number // metres above the lake
  look: LonLat
  lookAltitude?: number
}

// Index i is reached when step i of the cover is centred on screen.
export const cameraStops: CameraStop[] = [
  // Title: low over the Cordillera Real, looking north-west across the lake.
  { eye: [-68.56, -16.1], eyeAltitude: 3600, look: [-69.4, -15.6], lookAltitude: 300 },
  // The lake: high overview of its whole shape.
  { eye: [-69.2, -16.62], eyeAltitude: 24000, look: [-69.45, -15.75] },
  // Pollution: over Puno bay, towards Juliaca and the Coata.
  { eye: [-69.84, -15.74], eyeAltitude: 9000, look: [-70.0, -15.52] },
  // Health: lower, over the river and the towns along it.
  { eye: [-69.98, -15.66], eyeAltitude: 5200, look: [-70.06, -15.52] },
  // Documentary: the route from Juliaca to the lake, seen from the west.
  { eye: [-70.26, -15.62], eyeAltitude: 7500, look: [-69.95, -15.55] },
  // Question: back over the lake, ready for the river chapter.
  { eye: [-69.66, -15.64], eyeAltitude: 11000, look: [-69.95, -15.54] },
]

/** Chapters where the camera focuses one basin at a time. */
type FocusChapter = 'metals' | 'discharges'
/** Chapters where the camera follows a path with the chapter's scroll. */
export type FlightChapter = 'river' | 'archive' | 'chemicals' | 'bay' | 'ecosystem' | 'capachica'
/** Chapters that take the camera away from the cover. */
export type WorldChapter = FocusChapter | FlightChapter

export const flights: Record<FlightChapter, CameraStop[]> = {
  // From over the lake at the Coata mouth, up the river to Juliaca, looking north-west.
  river: [
    { eye: [-69.74, -15.66], eyeAltitude: 7000, look: [-69.96, -15.56] },
    { eye: [-69.88, -15.64], eyeAltitude: 4500, look: [-70.05, -15.51] },
    { eye: [-70.0, -15.58], eyeAltitude: 2400, look: [-70.12, -15.47] },
  ],
  // The archive photographs are of Puno: a slow pass along its shore from the lake.
  archive: [
    { eye: [-69.86, -15.9], eyeAltitude: 6500, look: [-70.02, -15.83] },
    { eye: [-69.9, -15.83], eyeAltitude: 5000, look: [-70.03, -15.84] },
    { eye: [-69.87, -15.76], eyeAltitude: 6000, look: [-70.02, -15.85] },
  ],
  // Coata mouth, then north along the shore towards the Ramis.
  chemicals: [
    { eye: [-69.75, -15.74], eyeAltitude: 9000, look: [-69.92, -15.58] },
    { eye: [-69.68, -15.5], eyeAltitude: 11000, look: [-69.88, -15.32] },
  ],
  // Down into Puno's inner bay, the city on its shore.
  bay: [
    { eye: [-69.75, -15.95], eyeAltitude: 12000, look: [-69.98, -15.82] },
    { eye: [-69.87, -15.9], eyeAltitude: 5500, look: [-70.0, -15.835] },
    { eye: [-69.93, -15.87], eyeAltitude: 2600, look: [-70.02, -15.835] },
  ],
  // From the bay down to the water, where the reader dives with the fish, then
  // up over open water, looking across the Uros totora beds to Puno, for the birds.
  ecosystem: [
    { eye: [-69.93, -15.87], eyeAltitude: 2600, look: [-70.02, -15.835] },
    { eye: [-69.94, -15.86], eyeAltitude: 320, look: [-69.99, -15.84] },
    { eye: [-69.9, -15.835], eyeAltitude: 1100, look: [-70.0, -15.835] },
  ],
  // From where the ecosystem chapter rests, north to the Capachica peninsula.
  capachica: [
    { eye: [-69.9, -15.835], eyeAltitude: 1100, look: [-70.0, -15.835] },
    { eye: [-69.88, -15.84], eyeAltitude: 7000, look: [-69.85, -15.7] },
    { eye: [-69.84, -15.82], eyeAltitude: 11000, look: [-69.82, -15.65] },
  ],
}

// Where each chapter's clip opens and closes on screen.
export const portalPoints = {
  juliaca: [-70.133, -15.499],
  coataMouth: [-69.905, -15.605],
  punoBay: [-70.005, -15.835],
  capachica: [-69.83, -15.64],
} satisfies Record<string, LonLat>
export type PortalPoint = keyof typeof portalPoints

type LabelKind = 'city' | 'river' | 'basin'

export interface WorldLabel {
  id: string
  name: string
  at: LonLat
  kind: LabelKind
  color?: string
  /** Visible on the cover while the camera is between these stops (fractional). */
  from?: number
  to?: number
  /** Chapters where the label shows; for basins, `basin` is the id the chapter focuses. */
  chapters?: readonly WorldChapter[]
  basin?: string
}

// Reference positions (town centres, lower river courses), not survey points.
export const basinPoints = {
  azangaro: [-70.19, -14.91],
  pucara: [-70.37, -15.04],
  ramis: [-69.9, -15.25],
  huancane: [-69.76, -15.2],
  suches: [-69.36, -15.02],
  illpa: [-70.08, -15.68],
  lagunillas: [-70.66, -15.77],
  ilave: [-69.64, -16.09],
  coata: [-70.05, -15.53],
} satisfies Record<string, LonLat>
export type BasinId = keyof typeof basinPoints

/** A basin label of a focus chapter; chapters supply them through `app`. */
export interface BasinMarker {
  id: string
  name: string
  basin: BasinId
  chapter: FocusChapter
  color?: string
}

export const worldLabels: WorldLabel[] = [
  { id: 'juliaca', name: 'Juliaca', at: portalPoints.juliaca, kind: 'city', from: 1.5, to: 4.6, chapters: ['river'] },
  { id: 'puno', name: 'Puno', at: [-70.022, -15.84], kind: 'city', from: 1.5, to: 2.6, chapters: ['archive', 'bay'] },
  { id: 'coata', name: 'Río Coata', at: [-69.957, -15.556], kind: 'river', from: 1.6, to: 4.6, chapters: ['river', 'chemicals'] },
  { id: 'ramis', name: 'Ramis', at: basinPoints.ramis, kind: 'river', chapters: ['chemicals'] },
]

export function basinLabels(markers: readonly BasinMarker[]): WorldLabel[] {
  return markers.map(({ id, name, basin, chapter, color }) => ({
    id, name, at: basinPoints[basin], kind: 'basin', color, chapters: [chapter], basin,
  }))
}

/** Focus chapters: a shot of one basin, seen from the south with the lake as context. */
export function basinShot([lon, lat]: LonLat): CameraStop {
  return { eye: [lon + 0.04, lat - 0.52], eyeAltitude: 30000, look: [lon, lat - 0.06] }
}
