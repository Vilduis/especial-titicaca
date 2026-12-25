import { BufferAttribute, BufferGeometry, CanvasTexture, Color, RepeatWrapping, SRGBColorSpace } from 'three'
import { canvas } from '../escena/atmosphere.config'
import { noise, random, smooth } from '../escena/random'
import { groundHeight, palette, shoreZ } from './shore.config'

/** Metres one tile of the straw texture covers. */
const TILE = 1.8

/** Ground grid, fine along the shore the camera walks and coarse far away. */
export function buildGround(lite: boolean) {
  const step = lite ? 1.4 : 0.7
  const xs: number[] = []
  for (let x = -40; x <= 110; x += step) xs.push(x)
  for (let gap = step * 1.3; xs[xs.length - 1] < 1500; gap *= 1.25) xs.push(xs[xs.length - 1] + gap)
  for (let gap = step * 1.3; xs[0] > -1500; gap *= 1.25) xs.unshift(xs[0] - gap)
  // Rows are written as distances from the waterline, so they follow it.
  const ds: number[] = []
  for (let d = -24; d <= 4; d += lite ? 0.5 : 0.3) ds.push(d)
  for (let gap = 0.8; ds[0] > -1500; gap *= 1.2) ds.unshift(ds[0] - gap)
  for (let gap = 0.8; ds[ds.length - 1] < 60; gap *= 1.3) ds.push(ds[ds.length - 1] + gap)

  const positions = new Float32Array(xs.length * ds.length * 3)
  const colors = new Float32Array(xs.length * ds.length * 3)
  const uvs = new Float32Array(xs.length * ds.length * 2)
  const color = new Color()
  const mud = new Color(palette.mud), wet = new Color(palette.wet), dry = new Color(palette.dry), green = new Color(palette.green), dust = new Color(palette.dust)
  ds.forEach((d, j) => xs.forEach((x, i) => {
    const z = shoreZ(x) + d
    const k = j * xs.length + i
    positions.set([x, groundHeight(x, z), z], k * 3)
    uvs.set([x / TILE, -z / TILE], k * 2)
    color.copy(dry).lerp(green, smooth(0.45, 0.7, noise(x * 0.18, z * 0.18)))
    // Bare earth where the village stands.
    color.lerp(dust, smooth(9, 15, -d) * smooth(32, 40, x) * (1 - smooth(84, 95, x)) * 0.85)
    color.lerp(wet, 1 - smooth(0.2, 1.4, -d)).lerp(mud, smooth(0, 1, d))
    color.multiplyScalar(0.9 + noise(x * 1.3, z * 1.3) * 0.2)
    colors.set([color.r, color.g, color.b], k * 3)
  }))
  const indices: number[] = []
  for (let j = 0; j < ds.length - 1; j++) for (let i = 0; i < xs.length - 1; i++) {
    const a = j * xs.length + i, b = a + 1, c = a + xs.length, e = c + 1
    indices.push(a, c, b, b, c, e)
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(positions, 3))
  geometry.setAttribute('color', new BufferAttribute(colors, 3))
  geometry.setAttribute('uv', new BufferAttribute(uvs, 2))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

function repeating(element: HTMLCanvasElement, anisotropy: number) {
  const texture = new CanvasTexture(element)
  texture.colorSpace = SRGBColorSpace
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.anisotropy = anisotropy
  return texture
}

/** Straw and blades of grass over a pale base, tinted by the ground's vertex colours. */
export function strawTexture(anisotropy: number) {
  const size = 512
  const [element, g] = canvas(size, size)
  g.fillStyle = '#e4ded0'
  g.fillRect(0, 0, size, size)
  const rand = random(43)
  const strokes = ['#fffaea', '#fff0c4', '#b5a687', '#8f8a62', '#c9c49a']
  g.lineCap = 'round'
  for (let i = 0; i < 4200; i++) {
    const x = rand() * size, y = rand() * size, angle = rand() * Math.PI, length = 6 + rand() * 18
    g.strokeStyle = strokes[Math.floor(rand() * strokes.length)]
    g.lineWidth = 1 + rand() * 1.8
    // Drawn again across the edges, so the tile has no seams.
    for (const ox of [-size, 0, size]) for (const oy of [-size, 0, size]) {
      if (x + ox < -24 || x + ox > size + 24 || y + oy < -24 || y + oy > size + 24) continue
      g.beginPath()
      g.moveTo(x + ox, y + oy)
      g.lineTo(x + ox + Math.cos(angle) * length, y + oy + Math.sin(angle) * length)
      g.stroke()
    }
  }
  return repeating(element, anisotropy)
}

/** Light flecks on the lake, stretched across the view. */
export function rippleTexture(anisotropy: number) {
  const size = 256
  const [element, g] = canvas(size, size)
  g.fillStyle = '#c9d6da'
  g.fillRect(0, 0, size, size)
  const rand = random(47)
  for (let i = 0; i < 260; i++) {
    g.fillStyle = rand() < 0.55 ? 'rgb(255 255 255 / 65%)' : 'rgb(120 150 162 / 35%)'
    g.beginPath()
    g.ellipse(rand() * (size - 40) + 20, rand() * (size - 8) + 4, 4 + rand() * 16, 0.8 + rand() * 1.6, 0, 0, Math.PI * 2)
    g.fill()
  }
  const texture = repeating(element, anisotropy)
  texture.repeat.set(260, 260)
  return texture
}
