import { mkdir, writeFile } from 'node:fs/promises'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

// Builds the elevation grids for the 3D world from AWS Terrain Tiles (Terrarium
// encoding, open data derived from SRTM and other public DEMs). Deterministic:
// same bbox and zoom always produce the same files.
//   titicaca-dem   the whole basin, ≈ 400 m per cell
//   titicaca-detail Juliaca, the Coata and Puno bay, ≈ 90 m per cell, where the camera flies low
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const out = resolve(root, 'public/media/mundo')

const grids = {
  'titicaca-dem': { bbox: { west: -70.75, east: -68.35, north: -14.75, south: -16.75 }, zoom: 10, width: 640 },
  'titicaca-detail': { bbox: { west: -70.24, east: -69.8, north: -15.4, south: -15.95 }, zoom: 12, width: 525 },
}

const tileUrl = (zoom, x, y) => `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${zoom}/${x}/${y}.png`

async function buildGrid(name, { bbox, zoom, width }) {
  const n = 2 ** zoom
  const lonToX = (lon) => (lon + 180) / 360 * n
  const latToY = (lat) => {
    const r = lat * Math.PI / 180
    return (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * n
  }

  // Keep cells square on the ground: km per degree of longitude shrinks with latitude.
  const midLat = (bbox.north + bbox.south) / 2
  const kmX = (bbox.east - bbox.west) * 111.32 * Math.cos(midLat * Math.PI / 180)
  const kmZ = (bbox.north - bbox.south) * 110.57
  const height = Math.round(width * kmZ / kmX)

  const x0 = Math.floor(lonToX(bbox.west)), x1 = Math.floor(lonToX(bbox.east))
  const y0 = Math.floor(latToY(bbox.north)), y1 = Math.floor(latToY(bbox.south))
  const cols = x1 - x0 + 1, rows = y1 - y0 + 1
  const mosaic = new Float32Array(cols * 256 * rows * 256)

  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
    const response = await fetch(tileUrl(zoom, tx, ty))
    if (!response.ok) throw new Error(`Tile ${zoom}/${tx}/${ty}: HTTP ${response.status}`)
    const { data } = await sharp(Buffer.from(await response.arrayBuffer())).removeAlpha().raw().toBuffer({ resolveWithObject: true })
    for (let py = 0; py < 256; py++) for (let px = 0; px < 256; px++) {
      const i = (py * 256 + px) * 3
      const meters = data[i] * 256 + data[i + 1] + data[i + 2] / 256 - 32768
      mosaic[((ty - y0) * 256 + py) * cols * 256 + (tx - x0) * 256 + px] = meters
    }
    process.stdout.write('.')
  }

  const mw = cols * 256
  const sample = (fx, fy) => {
    const ix = Math.floor(fx), iy = Math.floor(fy), dx = fx - ix, dy = fy - iy
    const at = (x, y) => mosaic[y * mw + x]
    return at(ix, iy) * (1 - dx) * (1 - dy) + at(ix + 1, iy) * dx * (1 - dy) + at(ix, iy + 1) * (1 - dx) * dy + at(ix + 1, iy + 1) * dx * dy
  }

  const raw = new Float32Array(width * height)
  for (let j = 0; j < height; j++) for (let i = 0; i < width; i++) {
    const lon = bbox.west + (bbox.east - bbox.west) * i / (width - 1)
    const lat = bbox.north - (bbox.north - bbox.south) * j / (height - 1)
    raw[j * width + i] = Math.max(0, sample((lonToX(lon) - x0) * 256, (latToY(lat) - y0) * 256))
  }

  // Source tiles carry isolated spikes (e.g. a single 8,000 m cell); replace any
  // cell that departs sharply from its 3×3 median.
  const grid = new Uint16Array(width * height)
  let min = Infinity, max = -Infinity
  for (let j = 0; j < height; j++) for (let i = 0; i < width; i++) {
    const around = []
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      const x = Math.min(width - 1, Math.max(0, i + di)), y = Math.min(height - 1, Math.max(0, j + dj))
      around.push(raw[y * width + x])
    }
    const median = around.sort((a, b) => a - b)[4]
    const value = raw[j * width + i]
    const meters = Math.abs(value - median) > 600 ? median : value
    grid[j * width + i] = Math.round(meters)
    min = Math.min(min, meters); max = Math.max(max, meters)
  }

  await writeFile(resolve(out, `${name}.bin`), Buffer.from(grid.buffer))
  const meta = { width, height, bbox, kmX, kmZ, min: Math.round(min), max: Math.round(max), source: 'AWS Terrain Tiles (Terrarium), zoom ' + zoom }
  await writeFile(resolve(out, `${name}.json`), JSON.stringify(meta, null, 2))
  console.log(`\n${name}: ${width}×${height} · ${kmX.toFixed(1)}×${kmZ.toFixed(1)} km · ${meta.min}–${meta.max} m`)
}

await mkdir(out, { recursive: true })
for (const [name, grid] of Object.entries(grids)) await buildGrid(name, grid)
