import { copyFile, mkdir, stat, writeFile } from 'node:fs/promises'
import { resolve, dirname, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import sharp from 'sharp'
import { cutouts } from './capachica-cutouts.mjs'

// Deterministic, one-way migration. Only writes generated assets in this app.
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const source = resolve(root, '../especial-titicaca')
const records = []
const output = async (name) => {
  const path = resolve(root, 'public', name)
  await mkdir(dirname(path), { recursive: true })
  return path
}
const record = async (path, origin, treatment) => {
  records.push({ file: relative(root, path).replaceAll('\\', '/'), origin, treatment, bytes: (await stat(path)).size })
}
const image = async (origin, name, width, { trim = false } = {}) => {
  const path = await output(name)
  const input = sharp(resolve(source, origin))
  if (trim) input.trim()
  await input.resize({ width, withoutEnlargement: true }).webp({ quality: 86 })
    .withXmp(`<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description xmlns:dc="http://purl.org/dc/elements/1.1/" dc:source="especial-titicaca/${origin}"/></rdf:RDF></x:xmpmeta>`)
    .toFile(path)
  await record(path, origin, `WebP, ancho máximo ${width}px${trim ? ', sin márgenes transparentes' : ''}`)
}

for (const font of ['Citizen.ttf', 'elza-regular.otf']) {
  const path = await output(`fonts/${font}`)
  await copyFile(resolve(source, 'public/fonts', font), path)
  await record(path, `public/fonts/${font}`, 'Copia sin cambios')
}

const bands = [2, 3, 4].map((n) => `src/features/01-Header/assets/cover/band-0${n}.webp`)
const composed = await sharp({ create: { width: 2048, height: 2592, channels: 3, background: '#344a55' } })
  .composite(bands.map((band, i) => ({ input: resolve(source, band), top: i * 864, left: 0 })))
  .png().toBuffer()
for (const width of [960, 1920]) {
  const path = await output(`media/portada/descenso-${width}.webp`)
  await sharp(composed).resize({ width }).webp({ quality: 88 }).toFile(path)
  await record(path, bands, 'Unión vertical de bandas originales 02–04, sin alterar la ilustración')
}

for (let n = 1; n <= 4; n++) {
  const origin = `src/features/02-Juliaca/assets/galeria_0${n}.webp`
  for (const width of [720, 1440]) await image(origin, `media/juliaca/galeria-${n}-${width}.webp`, width)
}
await image('public/mapa_titicaca.png', 'media/mapas/metales.webp', 1920)
await image('public/mapa_titicaca_mobile.png', 'media/mapas/metales-mobile.webp', 824)
for (let n = 2; n <= 8; n++) {
  await image(`public/images/cuencas${n}.png`, `media/mapas/vertimientos-${n}.webp`, 1920)
  await image(`public/images/cuencasmobil${n}.png`, `media/mapas/vertimientos-${n}-mobile.webp`, 824)
}

for (const [file, name] of [['SUCHE', 'suche'], ['BOGA', 'boga'], ['Orestia-cuvieri', 'umanto']]) {
  for (const width of [480, 960]) await image(`src/features/04-FloraFauna/assets/${file}.webp`, `media/ecosistema/${name}-${width}.webp`, width, { trim: true })
}
for (const n of [1, 2, 3]) {
  const origin = `src/features/04-FloraFauna/assets/Muestra${n}.webp`
  const path = await output(`media/ecosistema/redes-${n}.webp`)
  await copyFile(resolve(source, origin), path)
  await record(path, origin, 'Copia sin cambios')
}
for (const icon of ['pescado', 'pato']) {
  const origin = `src/features/04-FloraFauna/assets/${icon}.png`
  const path = await output(`media/ecosistema/${icon}.png`)
  await copyFile(resolve(source, origin), path)
  await record(path, origin, 'Copia sin cambios')
}

for (let n = 1; n <= 3; n++) {
  for (const [variant, device, width] of [['com', 'desktop', 1280], ['mob', 'mobile', 720]]) {
    const origin = `src/features/02-Juliaca/assets/videos/juliaca_bg_${variant}_0${n}.mp4`
    const input = resolve(source, origin)
    const path = await output(`media/juliaca/coata-${n}-${device}.mp4`)
    const metadata = JSON.parse(execFileSync('ffprobe', ['-v', 'quiet', '-show_format', '-show_streams', '-of', 'json', input], { encoding: 'utf8' }))
    console.log(`${origin}: ${(Number(metadata.format.size) / 1048576).toFixed(1)} MB, ${Number(metadata.format.duration).toFixed(1)} s`)
    execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', input, '-an', '-vf', `scale=${width}:-2`, '-c:v', 'libx264', '-preset', 'fast', '-crf', '25', '-g', '12', '-keyint_min', '12', '-sc_threshold', '0', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', path], { timeout: 240000 })
    await record(path, origin, 'H.264 sin audio, CRF 25, GOP 12, faststart; conserva duración')
    const poster = await output(`media/juliaca/coata-${n}-${device}.webp`)
    const buffer = execFileSync('ffmpeg', ['-v', 'error', '-ss', '0.5', '-i', input, '-frames:v', '1', '-f', 'image2pipe', '-vcodec', 'png', '-'], { maxBuffer: 20 * 1024 * 1024 })
    await sharp(buffer).resize({ width }).webp({ quality: 84 }).toFile(poster)
    await record(poster, origin, 'Póster extraído en 0,5 s')
  }
}
// Capachica: figures cut out of the original clip and stills from it. The clips
// are very dark, so frames are brightened.
const capachica = (clip) => `src/features/05-Capachica/Capachica/capachica_pc_0${clip}.mp4`
// `number` counts from 1.
const frame = (clip, number) => execFileSync('ffmpeg', ['-v', 'error', '-i', resolve(source, capachica(clip)), '-vf', `select=eq(n\\,${number - 1})`, '-frames:v', '1', '-f', 'image2pipe', '-vcodec', 'png', '-'], { maxBuffer: 20 * 1024 * 1024 })
for (const [name, cut] of Object.entries(cutouts)) {
  const points = (list) => list.split(' ').map((pair) => pair.split(',').map((value, axis) => cut.origin[axis] + Number(value) / 2).join(' '))
  const paths = cut.shapes.map((shape) => `<path fill="#fff" fill-rule="evenodd" d="${shape.map((list) => `M${points(list).join('L')}Z`).join('')}"/>`).join('')
  const mask = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080">${paths}</svg>`)).extractChannel('alpha').raw().toBuffer()
  const raw = { width: 1920, height: 1080 }
  const lit = await sharp(frame(2, cut.frame)).removeAlpha().linear(1.75, 0).raw().toBuffer()
  const masked = await sharp(lit, { raw: { ...raw, channels: 3 } }).joinChannel(mask, { raw: { ...raw, channels: 1 } }).png().toBuffer()
  const path = await output(`media/capachica/${name}.webp`)
  await sharp(masked).trim().webp({ quality: 88, alphaQuality: 90 }).toFile(path)
  await record(path, capachica(2), `Fotograma ${cut.frame} recortado por silueta, luz ×1,75, sin márgenes`)
}
for (const [name, clip, number] of [['totora', 1, 12], ['orilla', 2, 6], ['campesino', 2, 17], ['pueblo', 2, 32], ['cerros', 2, 44]]) {
  const still = await sharp(frame(clip, number)).linear(1.6, 0).png().toBuffer()
  for (const width of [1280, 720]) {
    const path = await output(`media/capachica/${name}-${width}.webp`)
    await sharp(still).resize({ width }).webp({ quality: 80 }).toFile(path)
    await record(path, capachica(clip), `Fotograma ${number}, luz ×1,6, ancho ${width}px`)
  }
}
// The healthy and the sick totora of the comparison, on one canvas size with the
// bulb (x = 234 and 192 in the originals, both at the same height) on its centre,
// so their stems meet at the seam.
for (const [name, plant, left] of [['totora-sana', 'sana', 0], ['totora-enferma', 'podrida', 42]]) {
  const origin = `src/features/05-Capachica/assets/totora-${plant}.png`
  const path = await output(`media/capachica/${name}.webp`)
  await sharp({ create: { width: 468, height: 1239, channels: 4, background: '#0000' } })
    .composite([{ input: resolve(source, origin), left, top: 0 }])
    .webp({ quality: 90, alphaQuality: 100 }).toFile(path)
  await record(path, origin, 'WebP en lienzo común de 468×1239 px, centrado por el bulbo')
}

// The testimonies of Capachica. Their pictures were lit for dusk: a gamma curve
// opens the shadows for the daylight shore without burning the white blouses.
const testimonials = 'src/features/05-Capachica/assets/testimonials/images'
const daylight = async (input, gamma) => {
  const { data, info } = await input.raw().toBuffer({ resolveWithObject: true })
  for (let i = 0; i < data.length; i++) if (info.channels !== 4 || i % 4 !== 3) data[i] = Math.round(255 * (data[i] / 255) ** gamma)
  return sharp(data, { raw: info })
}
for (const [file, name, height] of [
  ['juliana-seated', 'juliana-sentada', 900], ['victor-stand', 'victor-de-pie', 900], ['feliciana-seated', 'feliciana-sentada', 900],
  ['juliana-character', 'juliana', 1200], ['victor-character', 'victor', 1200], ['feliciana-character', 'feliciana', 1200],
]) {
  const origin = `${testimonials}/${file}.webp`
  const path = await output(`media/capachica/testimonios/${name}.webp`)
  const figure = sharp(resolve(source, origin)).trim().resize({ height, withoutEnlargement: true }).ensureAlpha()
  await (await daylight(figure, 0.72)).webp({ quality: 86, alphaQuality: 90 }).toFile(path)
  await record(path, origin, `WebP con alfa, ${height}px de alto, sin márgenes transparentes, gamma 0,72`)
}
for (const [file, name, width] of [['testimonials-background', 'fondo', 1920], ['testimonials-background-mobile', 'fondo-mobile', 412]]) {
  const origin = `${testimonials}/${file}.webp`
  const path = await output(`media/capachica/testimonios/${name}.webp`)
  await (await daylight(sharp(resolve(source, origin)).resize({ width }).removeAlpha(), 0.65)).webp({ quality: 82 }).toFile(path)
  await record(path, origin, `WebP, ancho ${width}px, gamma 0,65`)
}
for (const file of ['juliana_1', 'juliana_2', 'victor_1', 'feliciana_1', 'feliciana_2', 'feliciana_3']) {
  const origin = `src/features/05-Capachica/assets/audios/${file}.mp3`
  const path = await output(`media/capachica/audio/${file}.mp3`)
  await copyFile(resolve(source, origin), path)
  await record(path, origin, 'Copia sin cambios')
}

// Arturo's portrait and maps. Lossless keeps the maps' thin borders and names sharp.
for (const [file, name] of [['campesino-new', 'arturo'], ['maps/mapa-inicio', 'mapa-inicio'], ['maps/mapa-ruta', 'mapa-ruta']]) {
  const origin = `src/assets/images/Capachica/TriangulacionSection/${file}.png`
  const path = await output(`media/capachica/salud/${name}.webp`)
  await sharp(resolve(source, origin)).webp({ lossless: true }).toFile(path)
  await record(path, origin, 'WebP sin pérdida, tamaño original')
}

// The map of the provinces and each one's own map, on one 1920×1080 canvas so
// that the markers line up (the narrower originals are centred, as with "contain").
const maps = 'src/assets/images/Capachica/TriangulacionSection/maps'
{
  const origin = `${maps}/mapa-seleccion-puno.png`
  const path = await output('media/capachica/salud/mapa-seleccion.webp')
  await sharp(resolve(source, origin)).webp({ lossless: true }).toFile(path)
  await record(path, origin, 'WebP sin pérdida, tamaño original')
}
// Each map has a faint sentence drawn at its foot, now set as real text. `left`
// is where it starts on the canvas; `width`, how far it runs.
const canvas = { width: 1920, height: 1080 }
// Where the sentence sits at the same spot, its pixels are read off Huancané's
// (flat water behind it), so that fine borders under the other ones survive.
let sentence
for (const [file, id, left, width = 520] of [
  ['huancane', 'huancane', 700], ['azarango', 'azangaro', 623], ['carabaya', 'carabaya', 634], ['chucuito', 'chucuito', 799, 322],
  ['collao', 'el-collao', 700], ['lampa', 'lampa', 495], ['melgar', 'melgar', 413], ['moho', 'moho', 700], ['puno', 'puno', 700],
  ['sanantonio', 'san-antonio-de-putina', 750], ['sandia', 'sandia', 997], ['sanroman', 'san-roman', 700], ['yunguyo', 'yunguyo', 700],
]) {
  const origin = `${maps}/maps-zoom/mapa-${file}.png`
  const background = '#151b1b'
  const flat = await sharp(resolve(source, origin)).resize({ ...canvas, fit: 'contain', background }).flatten({ background }).raw().toBuffer()
  // A greyscale opening takes away the thin pale strokes and leaves the fills and dark borders.
  const patch = Buffer.from(flat)
  const spread = (from, pick) => {
    const to = Buffer.from(from)
    for (let y = 1026; y < 1074; y++) for (let x = left - 8; x < left + width + 8; x++) for (let c = 0; c < 3; c++) {
      let value = from[(y * canvas.width + x) * 3 + c]
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) value = pick(value, from[((y + dy) * canvas.width + x + dx) * 3 + c])
      to[(y * canvas.width + x) * 3 + c] = value
    }
    return to
  }
  const opened = spread(spread(flat, Math.min), Math.max)
  for (let y = 1034; y < 1066; y++) opened.copy(patch, (y * canvas.width + left) * 3, (y * canvas.width + left) * 3, (y * canvas.width + left + width) * 3)
  if (id === 'huancane') sentence = flat.map((value, i) => Math.abs(value - opened[i]) > 2 ? 1 : 0)
  else if (id === 'el-collao') for (let i = 0; i < patch.length; i++) if (!sentence[i]) patch[i] = flat[i]
  const path = await output(`media/capachica/salud/provincia-${id}.webp`)
  await sharp(patch, { raw: { ...canvas, channels: 3 } }).webp({ lossless: true }).toFile(path)
  await record(path, origin, 'WebP sin pérdida en lienzo de 1920×1080 sobre el fondo del mapa, sin la frase dibujada al pie')
}

await image('src/features/07-Footer/assets/logo-mesa.png', 'media/creditos/logo-mesa.webp', 640)

await mkdir(resolve(root, 'docs'), { recursive: true })
await writeFile(resolve(root, 'docs/media-manifest.json'), JSON.stringify(records, null, 2) + '\n')
console.log(`Preparados ${records.length} recursos: ${(records.reduce((sum, asset) => sum + asset.bytes, 0) / 1048576).toFixed(1)} MB. Procedencia: docs/media-manifest.json`)
