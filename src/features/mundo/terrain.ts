import { BufferAttribute, DataTexture, LinearFilter, PlaneGeometry, RGBAFormat, SRGBColorSpace, TextureLoader, Vector3 } from 'three'
import type { Texture } from 'three'
import { asset } from '../../core/media/asset'
import { trackTask } from '../../core/loading/loading-progress'
import { EXAGGERATION, LAKE_LEVEL } from './world.config'
import type { DemMeta, LonLat } from './world.config'

interface Grid {
  meta: DemMeta
  heights: Uint16Array
  lake: Uint8Array
  /** Lake mask softened across the shoreline, 0–1. */
  water: Float32Array
}

/**
 * The whole basin (≈ 400 m cells) plus a detail patch (≈ 90 m) over Juliaca,
 * the Coata and Puno bay, where the camera flies low. World coordinates always
 * follow the base grid's bbox; the detail patch is placed inside it.
 */
export interface Terrain extends Grid {
  detail: Grid
  imagery: { base: Texture; detail: Texture }
}

interface ImageryVariant { file: string; width: number; height: number }
type ImageryMeta = Record<'titicaca-dem' | 'titicaca-detail', Record<'desktop' | 'mobile', ImageryVariant>>

const json = <T,>(path: string) => fetch(asset(path)).then((r) => r.json() as Promise<T>)
const binary = (path: string) => fetch(asset(path)).then((r) => r.arrayBuffer())

// The lake is the flat water surface connected to a point on it; low valleys
// elsewhere (Yungas, Pacific slope) and dry altiplano must stay dry.
const LAKE_SEED: LonLat = [-69.4, -15.8]

/** `lite`: phone-sized textures without anisotropic filtering (phones, software WebGL). */
export async function loadTerrain(lite: boolean): Promise<Terrain> {
  const variant = lite ? 'mobile' : 'desktop'
  const [meta, buffer, detailMeta, detailBuffer, imagery] = await trackTask('terrain', Promise.all([
    json<DemMeta>('media/mundo/titicaca-dem.json'),
    binary('media/mundo/titicaca-dem.bin'),
    json<DemMeta>('media/mundo/titicaca-detail.json'),
    binary('media/mundo/titicaca-detail.bin'),
    json<ImageryMeta>('media/mundo/titicaca-imagery.json'),
  ]))
  const loader = new TextureLoader()
  const [baseImage, detailImage] = await trackTask('imagery', Promise.all([
    loader.loadAsync(asset(`media/mundo/${imagery['titicaca-dem'][variant].file}`)),
    loader.loadAsync(asset(`media/mundo/${imagery['titicaca-detail'][variant].file}`)),
  ]))
  for (const texture of [baseImage, detailImage]) {
    texture.colorSpace = SRGBColorSpace
    // Oblique views of the ground; three clamps it to what the GPU supports.
    texture.anisotropy = lite ? 1 : 8
  }

  const heights = levelSpikes(meta, new Uint16Array(buffer))
  const lake = floodLake(meta, heights, [cellIndex(meta, LAKE_SEED)], LAKE_LEVEL + 1)
  // The finer source carries a few stray cells below the water surface.
  const detailHeights = levelSpikes(detailMeta, new Uint16Array(detailBuffer).map((h) => Math.max(h, LAKE_LEVEL)))
  // Its lake grows from every cell the base grid already knows as lake, so bays
  // behind narrow straits are reached too.
  const seeds: number[] = []
  for (let y = 0; y < detailMeta.height; y++) for (let x = 0; x < detailMeta.width; x++) {
    const at: LonLat = [detailMeta.bbox.west + (detailMeta.bbox.east - detailMeta.bbox.west) * x / (detailMeta.width - 1), detailMeta.bbox.north - (detailMeta.bbox.north - detailMeta.bbox.south) * y / (detailMeta.height - 1)]
    if (lake[cellIndex(meta, at)]) seeds.push(y * detailMeta.width + x)
  }
  const detailLake = floodLake(detailMeta, detailHeights, seeds, LAKE_LEVEL + 4)
  return {
    meta, heights, lake, water: soften(meta, lake),
    detail: { meta: detailMeta, heights: detailHeights, lake: detailLake, water: soften(detailMeta, detailLake) },
    imagery: { base: baseImage, detail: detailImage },
  }
}

// Both sources carry isolated cells far above everything around them, which
// stand as black needles by the shore: they come down to their highest neighbour.
const SPIKE = 150 // metres
function levelSpikes({ width, height }: DemMeta, heights: Uint16Array) {
  const levelled = heights.slice()
  for (let y = 1; y < height - 1; y++) for (let x = 1; x < width - 1; x++) {
    const i = y * width + x
    const around = Math.max(heights[i - 1], heights[i + 1], ...heights.subarray(i - width - 1, i - width + 2), ...heights.subarray(i + width - 1, i + width + 2))
    if (heights[i] - around > SPIKE) levelled[i] = around
  }
  return levelled
}

const cellOf = ({ width, height, bbox }: DemMeta, [lon, lat]: LonLat) => [
  (lon - bbox.west) / (bbox.east - bbox.west) * (width - 1),
  (bbox.north - lat) / (bbox.north - bbox.south) * (height - 1),
] as const

const cellIndex = (meta: DemMeta, at: LonLat) => {
  const [x, y] = cellOf(meta, at).map(Math.round)
  return y * meta.width + x
}

function floodLake(meta: DemMeta, heights: Uint16Array, seeds: number[], level: number) {
  const { width, height } = meta
  const lake = new Uint8Array(width * height)
  const stack = [...seeds]
  while (stack.length) {
    const i = stack.pop()!
    if (lake[i] || heights[i] > level) continue
    lake[i] = 1
    const x = i % width, y = (i - x) / width
    if (x > 0) stack.push(i - 1)
    if (x < width - 1) stack.push(i + 1)
    if (y > 0) stack.push(i - width)
    if (y < height - 1) stack.push(i + width)
  }
  return lake
}

// Two 3×3 box blurs: removes the staircase along the shore.
function soften({ width, height }: DemMeta, lake: Uint8Array) {
  let current = Float32Array.from(lake)
  for (let pass = 0; pass < 2; pass++) {
    const next = new Float32Array(current.length)
    for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
      let sum = 0
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        sum += current[Math.min(height - 1, Math.max(0, y + dy)) * width + Math.min(width - 1, Math.max(0, x + dx))]
      }
      next[y * width + x] = sum / 9
    }
    current = next
  }
  return current
}

export const toWorldY = (metres: number) => (metres - LAKE_LEVEL) / 1000 * EXAGGERATION

export function lonLatToWorld({ meta }: Terrain, [lon, lat]: LonLat, y = 0) {
  const { bbox, kmX, kmZ } = meta
  return new Vector3(
    (lon - bbox.west) / (bbox.east - bbox.west) * kmX - kmX / 2,
    y,
    (bbox.north - lat) / (bbox.north - bbox.south) * kmZ - kmZ / 2,
  )
}

export function worldToLonLat({ meta }: Terrain, point: Vector3): LonLat {
  const { bbox, kmX, kmZ } = meta
  return [
    bbox.west + (point.x + kmX / 2) / kmX * (bbox.east - bbox.west),
    bbox.north - (point.z + kmZ / 2) / kmZ * (bbox.north - bbox.south),
  ]
}

const inside = ({ bbox }: DemMeta, [lon, lat]: LonLat) => lon >= bbox.west && lon <= bbox.east && lat <= bbox.north && lat >= bbox.south

function sampleGrid(meta: DemMeta, values: ArrayLike<number>, at: LonLat) {
  const { width, height } = meta
  const [cx, cy] = cellOf(meta, at)
  const fx = Math.min(width - 1.001, Math.max(0, cx))
  const fy = Math.min(height - 1.001, Math.max(0, cy))
  const x = Math.floor(fx), y = Math.floor(fy), dx = fx - x, dy = fy - y
  const value = (i: number, j: number) => values[j * width + i]
  return value(x, y) * (1 - dx) * (1 - dy) + value(x + 1, y) * dx * (1 - dy) + value(x, y + 1) * (1 - dx) * dy + value(x + 1, y + 1) * dx * dy
}

/** Ground elevation in metres at a geographic point (bilinear), from the finest grid there. */
export function elevationAt(terrain: Terrain, at: LonLat) {
  const { detail } = terrain
  return inside(detail.meta, at) ? sampleGrid(detail.meta, detail.heights, at) : sampleGrid(terrain.meta, terrain.heights, at)
}

export const isLake = ({ meta, lake }: Terrain, at: LonLat) => lake[cellIndex(meta, at)] === 1

const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

// Lake beds sink below the water plane so the two never z-fight.
const LAKE_BED = 40
// World units the base mesh drops under the detail patch.
const SINK = 0.3

/**
 * Mesh of one grid in world coordinates, textured by its satellite image.
 * `hole` leaves out the cells under the detail patch; `fadeEdges` fades the
 * last kilometres of the map so it never reads as a cut slab.
 */
function buildGridGeometry(terrain: Terrain, grid: Grid, step: number, options: { hole?: DemMeta; fadeEdges?: boolean; blendBorder?: boolean }) {
  const { meta, heights, water } = grid
  const cols = Math.floor((meta.width - 1) / step) + 1
  const rows = Math.floor((meta.height - 1) / step) + 1
  const northWest = lonLatToWorld(terrain, [meta.bbox.west, meta.bbox.north])
  const southEast = lonLatToWorld(terrain, [meta.bbox.east, meta.bbox.south])
  const geometry = new PlaneGeometry(southEast.x - northWest.x, southEast.z - northWest.z, cols - 1, rows - 1)
  geometry.rotateX(-Math.PI / 2)
  geometry.translate((northWest.x + southEast.x) / 2, 0, (northWest.z + southEast.z) / 2)
  const position = geometry.getAttribute('position')
  const colors = new Float32Array(cols * rows * 4)
  // Detail borders meet the base mesh at the base's heights (≈ 1 km blend).
  const blendCells = options.blendBorder ? Math.round(12 / step) : 0

  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const i = Math.min(meta.width - 1, c * step), j = Math.min(meta.height - 1, r * step)
    const k = r * cols + c
    let metres = heights[j * meta.width + i] - water[j * meta.width + i] * LAKE_BED
    if (blendCells) {
      const border = Math.min(c, r, cols - 1 - c, rows - 1 - r) / blendCells
      if (border < 1) {
        const at: LonLat = [meta.bbox.west + (meta.bbox.east - meta.bbox.west) * i / (meta.width - 1), meta.bbox.north - (meta.bbox.north - meta.bbox.south) * j / (meta.height - 1)]
        const base = sampleGrid(terrain.meta, terrain.heights, at) - sampleGrid(terrain.meta, terrain.water, at) * LAKE_BED
        metres = base + (metres - base) * smooth(0, 1, border)
      }
    }
    let y = toWorldY(metres)
    // Under the detail patch the base mesh sinks, so the patch always lies on top.
    if (options.hole && c > 0 && r > 0 && c < cols - 1 && r < rows - 1) {
      const lon = meta.bbox.west + (meta.bbox.east - meta.bbox.west) * i / (meta.width - 1)
      const lat = meta.bbox.north - (meta.bbox.north - meta.bbox.south) * j / (meta.height - 1)
      if (inside(options.hole, [lon, lat])) y -= SINK
    }
    position.setY(k, y)
    const edge = options.fadeEdges ? smooth(0, 0.12, Math.min(c, r, cols - 1 - c, rows - 1 - r) / Math.min(cols, rows)) : 1
    colors.set([1, 1, 1, edge], k * 4)
  }
  geometry.setAttribute('color', new BufferAttribute(colors, 4))

  if (options.hole) {
    // Keep the cells whose centre lies outside the detail patch, shrunk by a
    // cell and a half so the two meshes overlap (the base sunk below) instead
    // of leaving a gap.
    const margin = 1.5 * step * (meta.bbox.east - meta.bbox.west) / (meta.width - 1)
    const { west, east, north, south } = options.hole.bbox
    const index = geometry.getIndex()!
    const kept: number[] = []
    for (let r = 0; r < rows - 1; r++) for (let c = 0; c < cols - 1; c++) {
      const lon = meta.bbox.west + (meta.bbox.east - meta.bbox.west) * (c + 0.5) / (cols - 1)
      const lat = meta.bbox.north - (meta.bbox.north - meta.bbox.south) * (r + 0.5) / (rows - 1)
      if (lon > west + margin && lon < east - margin && lat < north - margin && lat > south + margin) continue
      const first = (r * (cols - 1) + c) * 6
      for (let t = 0; t < 6; t++) kept.push(index.getX(first + t))
    }
    geometry.setIndex(kept)
  }
  geometry.computeVertexNormals()
  return geometry
}

export const buildTerrainGeometry = (terrain: Terrain, step: number) =>
  buildGridGeometry(terrain, terrain, step, { hole: terrain.detail.meta, fadeEdges: true })

export const buildDetailGeometry = (terrain: Terrain, step: number) =>
  buildGridGeometry(terrain, terrain.detail, step, { blendBorder: true })

/** Alpha mask for the water plane: 1 over the lake, 0 elsewhere. */
export function buildLakeMask({ meta, water }: Terrain) {
  // MeshStandardMaterial.alphaMap samples the green channel; fill all four.
  const data = new Uint8Array(meta.width * meta.height * 4)
  // DataTexture rows start at the bottom (south); the grid starts north.
  for (let y = 0; y < meta.height; y++) for (let x = 0; x < meta.width; x++) {
    const i = ((meta.height - 1 - y) * meta.width + x) * 4
    data.fill(Math.round(smooth(0.35, 0.75, water[y * meta.width + x]) * 255), i, i + 4)
  }
  const texture = new DataTexture(data, meta.width, meta.height, RGBAFormat)
  texture.magFilter = LinearFilter
  texture.minFilter = LinearFilter
  texture.needsUpdate = true
  return texture
}
