import { readFile, writeFile } from 'node:fs/promises'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

// Satellite textures for the 3D world, cut to the same bboxes as the elevation
// grids (run `pnpm terrain:prepare` first). Source: Sentinel-2 cloudless 2016 by
// EOX IT Services GmbH (CC BY 4.0; contains modified Copernicus Sentinel data
// 2016). Its EPSG:4326 tiles are linear in longitude and latitude, like the grids,
// so the mosaic is only cropped and resized, never reprojected.
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const out = resolve(root, 'public/media/mundo')
const layers = {
  'titicaca-dem': { level: 10, desktop: 3072, mobile: 1536 },
  'titicaca-detail': { level: 12, desktop: 2560, mobile: 1280 },
}
const tileUrl = (level, row, col) => `https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless/default/WGS84/${level}/${row}/${col}.jpg`

async function fetchTile(url) {
  for (let attempt = 1; ; attempt++) {
    const response = await fetch(url, { headers: { 'User-Agent': 'especial-titicacas terrain preparation' } })
    if (response.ok) return Buffer.from(await response.arrayBuffer())
    if (attempt === 3) throw new Error(`${url}: HTTP ${response.status}`)
    await new Promise((done) => setTimeout(done, 1000 * attempt))
  }
}

async function buildImagery(name, { level, desktop, mobile }) {
  const { bbox } = JSON.parse(await readFile(resolve(out, `${name}.json`), 'utf8'))
  // WGS84 matrix: level L has 2^(L+1) × 2^L tiles of 180 / 2^L degrees, from (−180, 90).
  const degrees = 180 / 2 ** level
  const col0 = Math.floor((bbox.west + 180) / degrees), col1 = Math.floor((bbox.east + 180) / degrees)
  const row0 = Math.floor((90 - bbox.north) / degrees), row1 = Math.floor((90 - bbox.south) / degrees)
  const jobs = []
  for (let row = row0; row <= row1; row++) for (let col = col0; col <= col1; col++) jobs.push({ row, col })

  const tiles = []
  for (let i = 0; i < jobs.length; i += 6) {
    tiles.push(...await Promise.all(jobs.slice(i, i + 6).map(async ({ row, col }) => ({
      input: await fetchTile(tileUrl(level, row, col)), left: (col - col0) * 256, top: (row - row0) * 256,
    }))))
    process.stdout.write('.')
  }
  const mosaic = await sharp({ create: { width: (col1 - col0 + 1) * 256, height: (row1 - row0 + 1) * 256, channels: 3, background: '#000' } })
    .composite(tiles).png().toBuffer()

  const px = 256 / degrees
  const left = Math.round((bbox.west + 180 - col0 * degrees) * px)
  const top = Math.round((90 - bbox.north - row0 * degrees) * px)
  const width = Math.round((bbox.east - bbox.west) * px)
  const height = Math.round((bbox.north - bbox.south) * px)
  const crop = await sharp(mosaic).extract({ left, top, width, height }).toBuffer()

  const files = {}
  for (const [variant, target] of Object.entries({ desktop, mobile })) {
    const size = { width: target, height: Math.round(target * height / width) }
    const file = `${name}-satelite-${target}.webp`
    await sharp(crop).resize(size.width, size.height, { kernel: 'lanczos3' }).webp({ quality: 82 }).toFile(resolve(out, file))
    files[variant] = { file, ...size }
  }
  console.log(`\n${name}: ${jobs.length} tiles, level ${level}, ${width}×${height} px source`)
  return files
}

const imagery = {
  source: 'Sentinel-2 cloudless 2016 by EOX IT Services GmbH (https://s2maps.eu), CC BY 4.0. Contains modified Copernicus Sentinel data 2016.',
}
for (const [name, layer] of Object.entries(layers)) imagery[name] = await buildImagery(name, layer)
await writeFile(resolve(out, 'titicaca-imagery.json'), JSON.stringify(imagery, null, 2))
