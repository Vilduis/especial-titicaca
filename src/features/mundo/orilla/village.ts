import { BoxGeometry, BufferGeometry, CanvasTexture, Float32BufferAttribute, Group, Mesh, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace } from 'three'
import type { Material } from 'three'
import { canvas } from '../escena/atmosphere.config'
import { random } from '../escena/random'
import { groundHeight, shoreZ } from './shore.config'

// The houses of the clips: ochre stone under red roofs, grey stone under
// blue-grey ones, a plastered front with barred sky-blue doors and a white house.

type Kind = 'ochre' | 'grey' | 'beige' | 'white'

const styles: Record<Kind, { wall: string; joint: string | null; roof: string; door: string; frame: string }> = {
  ochre: { wall: '#cdb98e', joint: '#9c8a66', roof: '#c4534a', door: '#8e2a2c', frame: '#93897a' },
  grey: { wall: '#b9bfc4', joint: '#868e96', roof: '#8fb0c2', door: '#1f6470', frame: '#737b84' },
  beige: { wall: '#e0cda2', joint: null, roof: '#8fb0c2', door: '#b4d8ea', frame: '#8b8577' },
  white: { wall: '#e8eaec', joint: null, roof: '#c4534a', door: '#1f6470', frame: '#9aa0a6' },
}

interface House { kind: Kind; x: number; d: number; width: number; depth: number; height: number }

const houses: House[] = [
  { kind: 'ochre', x: 42, d: -18, width: 7, depth: 5, height: 3 },
  { kind: 'grey', x: 52.5, d: -19.5, width: 7.5, depth: 5, height: 3.1 },
  { kind: 'beige', x: 62.5, d: -18.5, width: 8.5, depth: 5, height: 3.3 },
  { kind: 'white', x: 76, d: -19.5, width: 6.5, depth: 5, height: 3 },
  { kind: 'ochre', x: 70, d: -31, width: 6, depth: 4.5, height: 2.8 },
  { kind: 'grey', x: 47, d: -32, width: 6, depth: 4.5, height: 2.8 },
]

/** Pixels per metre of the painted walls. */
const PX = 96

function stone(g: CanvasRenderingContext2D, w: number, h: number, wall: string, joint: string | null) {
  const rand = random(w + h)
  g.fillStyle = wall
  g.fillRect(0, 0, w, h)
  if (joint) {
    const row = 0.42 * PX
    for (let j = 0; j * row < h; j++) for (let x = (j % 2) * -0.4 * PX; x < w; x += 0.8 * PX) {
      g.fillStyle = rand() < 0.5 ? `rgb(255 255 255 / ${(rand() * 0.14).toFixed(3)})` : `rgb(60 45 30 / ${(rand() * 0.1).toFixed(3)})`
      g.fillRect(x, j * row, 0.8 * PX, row)
      g.strokeStyle = joint
      g.lineWidth = 3
      g.strokeRect(x, j * row, 0.8 * PX, row)
    }
  }
  for (let i = 0; i < 260; i++) {
    g.fillStyle = `rgb(80 65 45 / ${(rand() * 0.07).toFixed(3)})`
    g.fillRect(rand() * w, rand() * h, 3 + rand() * 14, 2 + rand() * 8)
  }
  const damp = g.createLinearGradient(0, h - 0.6 * PX, 0, h)
  damp.addColorStop(0, 'rgb(90 70 45 / 0%)')
  damp.addColorStop(1, 'rgb(90 70 45 / 30%)')
  g.fillStyle = damp
  g.fillRect(0, h - 0.6 * PX, w, 0.6 * PX)
}

/** The wall facing the lake, with its doors and windows. */
function front({ kind, width, height }: House) {
  const style = styles[kind]
  const [element, g] = canvas(Math.round(width * PX), Math.round(height * PX))
  stone(g, element.width, element.height, style.wall, style.joint)
  const rect = (x: number, y: number, w: number, h: number, color: string) => {
    g.fillStyle = color
    g.fillRect(x * PX, element.height - (y + h) * PX, w * PX, h * PX)
  }
  const door = (x: number, w: number, h: number) => {
    rect(x - 0.12, 0, w + 0.24, h + 0.12, style.frame)
    rect(x, 0, w, h, style.door)
    for (let i = 1; i < 4; i++) rect(x + (w * i) / 4 - 0.015, 0.1, 0.03, h - 0.2, kind === 'beige' ? '#5f8aa0' : 'rgb(0 0 0 / 28%)')
    if (kind === 'beige') for (const y of [0.75, h - 0.5]) rect(x, y, w, 0.04, '#5f8aa0')
  }
  const window = (x: number, y: number, w: number, h: number) => {
    rect(x - 0.12, y - 0.12, w + 0.24, h + 0.24, style.frame)
    rect(x, y, w, h, kind === 'beige' ? '#23303c' : '#2f6675')
    const bars = kind === 'beige' ? 6 : 3
    for (let i = 1; i < bars; i++) rect(x + (w * i) / bars - 0.02, y, 0.04, h, kind === 'beige' ? '#0f1216' : '#dfe6e8')
    rect(x, y + h * 0.55, w, 0.04, kind === 'beige' ? '#0f1216' : '#dfe6e8')
  }
  if (kind === 'beige') {
    door(0.6, 1.2, 2.45)
    door(3.1, 1.35, 2.6)
    window(5.1, 1.15, 1.25, 1.25)
    door(6.95, 1.15, 2.45)
    rect(4.65, 1.4, 0.25, 0.45, '#3b3a38')
  } else {
    door(width / 2 - 0.5, 1, 2.15)
    window(width * 0.14, 1.05, 0.95, 0.95)
    if (kind !== 'white') window(width * 0.86 - 0.95, 1.05, 0.95, 0.95)
  }
  return element
}

function sideWall({ kind, depth, height }: House) {
  const [element, g] = canvas(Math.round(depth * PX), Math.round(height * PX))
  stone(g, element.width, element.height, styles[kind].wall, styles[kind].joint)
  return element
}

/** Corrugated sheets running down the slope. */
function corrugated(color: string) {
  const [element, g] = canvas(128, 128)
  g.fillStyle = color
  g.fillRect(0, 0, 128, 128)
  for (let x = 0; x < 128; x += 16) {
    g.fillStyle = 'rgb(255 255 255 / 18%)'
    g.fillRect(x, 0, 5, 128)
    g.fillStyle = 'rgb(0 0 0 / 16%)'
    g.fillRect(x + 9, 0, 4, 128)
  }
  return element
}

function gable(depth: number, rise: number) {
  const geometry = new BufferGeometry()
  const half = depth / 2
  geometry.setAttribute('position', new Float32BufferAttribute([0, 0, half, 0, 0, -half, 0, rise, 0], 3))
  geometry.setAttribute('uv', new Float32BufferAttribute([0, 0, 1, 0, 0.5, 0.35], 2))
  geometry.computeVertexNormals()
  return geometry
}

/** The whole village as one group, and the way to free it. */
export function buildVillage(anisotropy: number) {
  const group = new Group()
  const made: { dispose: () => void }[] = []
  const keep = <T extends { dispose: () => void }>(item: T) => {
    made.push(item)
    return item
  }
  const painted = (element: HTMLCanvasElement, repeat = 1) => {
    const texture = keep(new CanvasTexture(element))
    texture.colorSpace = SRGBColorSpace
    texture.anisotropy = anisotropy
    texture.wrapS = RepeatWrapping
    texture.repeat.x = repeat
    return keep(new MeshStandardMaterial({ map: texture, roughness: 0.92 }))
  }
  const box = keep(new BoxGeometry(1, 1, 1))
  const add = (geometry: BufferGeometry, material: Material | Material[], x: number, y: number, z: number, sx = 1, sy = 1, sz = 1, rx = 0) => {
    const mesh = new Mesh(geometry, material)
    mesh.position.set(x, y, z)
    mesh.scale.set(sx, sy, sz)
    mesh.rotation.x = rx
    mesh.castShadow = mesh.receiveShadow = true
    group.add(mesh)
  }
  const timber = keep(new MeshStandardMaterial({ color: '#5a2e2a', roughness: 0.9 }))
  const step = keep(new MeshStandardMaterial({ color: '#b8aa8e', roughness: 0.95 }))

  for (const house of houses) {
    const { kind, x, width, depth, height } = house
    const z = shoreZ(x) + house.d
    const ground = groundHeight(x, z) - 0.05
    const face = painted(front(house))
    const side = painted(sideWall(house))
    add(box, [side, side, side, side, face, side], x, ground + height / 2, z, width, height, depth)

    const rise = 1.15, eave = 0.45
    const half = depth / 2 + eave
    const slope = Math.atan(rise / (depth / 2))
    const length = half / Math.cos(slope)
    const sheets = painted(corrugated(styles[kind].roof), width / 2)
    for (const s of [1, -1]) add(box, sheets, x, ground + height + rise - (half / 2) * Math.tan(slope) + 0.06, z + (s * half) / 2, width + 0.7, 0.1, length, s * slope)
    const triangle = keep(gable(depth, rise))
    for (const s of [1, -1]) {
      const end = painted(sideWall(house))
      end.side = 2
      add(triangle, end, x + (s * width) / 2, ground + height, z)
    }
    // Rafter ends under the front eave.
    for (let i = 0; i < 6; i++) add(box, timber, x - width / 2 + 0.4 + (i * (width - 0.8)) / 5, ground + height - 0.08, z + depth / 2 + 0.16, 0.12, 0.14, 0.34)
    if (kind === 'beige') for (const offset of [-width / 2 + 1.2, -width / 2 + 3.77, -width / 2 + 7.52]) {
      add(box, step, x + offset, ground + 0.09, z + depth / 2 + 0.4, 1.9, 0.18, 0.8)
      add(box, step, x + offset, ground + 0.24, z + depth / 2 + 0.22, 1.6, 0.14, 0.44)
    }
  }
  return { group, dispose: () => made.forEach((item) => item.dispose()) }
}
