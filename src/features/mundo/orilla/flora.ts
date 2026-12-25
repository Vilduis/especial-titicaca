import { BufferGeometry, CatmullRomCurve3, Color, Float32BufferAttribute, Vector3 } from 'three'
import type { Matrix4 } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { place } from '../escena/instances'
import { noise, random } from '../escena/random'
import { figures, groundHeight, shoreShot, shoreZ } from './shore.config'

// Low-poly totora, broad-leaved clumps and where each one grows.

type Point = readonly [x: number, y: number, z: number]

/** A flat leaf through `points`, `widths` wide at each, coloured along its length. */
function ribbon(points: Point[], widths: number[], colors: Color[], across: number) {
  const positions: number[] = []
  const shades: number[] = []
  const ux = Math.cos(across), uz = Math.sin(across)
  const corner = (i: number, side: number) => {
    const [x, y, z] = points[i]
    positions.push(x + ux * widths[i] * side, y, z + uz * widths[i] * side)
    shades.push(colors[i].r, colors[i].g, colors[i].b)
  }
  for (let i = 0; i < points.length - 1; i++) {
    corner(i, -0.5); corner(i, 0.5); corner(i + 1, 0.5)
    corner(i, -0.5); corner(i + 1, 0.5); corner(i + 1, -0.5)
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new Float32BufferAttribute(shades, 3))
  geometry.computeVertexNormals()
  return geometry
}

function merge(parts: BufferGeometry[]) {
  const merged = mergeGeometries(parts)
  parts.forEach((part) => part.dispose())
  return merged
}

const paint = (...hex: string[]) => hex.map((value) => new Color(value))

/** A totora clump, waterline at y = 0: bent leaves, an ochre neck and hanging zigzag roots. */
export function totoraGeometry(healthy: boolean) {
  const rand = random(healthy ? 11 : 5)
  const [base, middle, tip] = healthy ? paint('#24583c', '#4f8f5e', '#8cc28a') : paint('#14301f', '#33532f', '#b08d55')
  const [neck, neckShade] = paint('#bd9a5e', '#77603f')
  const [root, rootEnd] = healthy ? paint('#f1dfbc', '#fff6e4') : paint('#8a3140', '#a8485a')
  const parts: BufferGeometry[] = []
  for (let i = 0; i < 12; i++) {
    const turn = rand() * Math.PI * 2
    const dx = Math.cos(turn), dz = Math.sin(turn)
    const height = 1 + rand() * 0.9
    const lean = 0.12 + rand() * 0.38
    const points: Point[] = [[0, 0.1, 0], [dx * lean * 0.4, height * 0.55, dz * lean * 0.4], [dx * lean, height, dz * lean]]
    // Some leaves break and hang.
    if (i % 3 === 0) points.push([dx * (lean + 0.4), height * (0.72 + rand() * 0.1), dz * (lean + 0.4)])
    else points.push([dx * lean * 1.5, height * 1.28, dz * lean * 1.5])
    parts.push(ribbon(points, [0.13, 0.16, 0.1, 0], [base, middle, middle.clone().lerp(tip, 0.4), tip], rand() * 1.2 - 0.6))
  }
  for (const across of [0, Math.PI / 2]) parts.push(ribbon([[0, -0.14, 0], [0, -0.03, 0], [0, 0.18, 0]], [0.14, 0.22, 0.11], [neckShade, neck, neck], across))
  for (let i = 0; i < 6; i++) {
    const x = (i - 2.5) * 0.045, z = (rand() - 0.5) * 0.12
    const points: Point[] = [[x * 0.6, -0.12, z]]
    const length = 0.55 + rand() * 0.45
    for (let k = 1; k <= 4; k++) points.push([x * (1 + k * 0.45) + (k % 2 ? 1 : -1) * (0.025 + rand() * 0.04), -0.12 - length * k / 4, z])
    parts.push(ribbon(points, [0.032, 0.028, 0.022, 0.015, 0.002], [root, root, root, rootEnd, rootEnd], (rand() - 0.5) * 0.8))
  }
  return merge(parts)
}

/** Broad curved leaves fanning from the ground, olive turning to ochre. */
export function agaveGeometry() {
  const rand = random(17)
  const [base, middle, tip] = paint('#34492a', '#757c3a', '#d9ae55')
  return merge(Array.from({ length: 13 }, (_, i) => {
    const turn = (i / 13) * Math.PI * 2 + rand() * 0.4
    const dx = Math.cos(turn), dz = Math.sin(turn)
    const height = 0.45 + rand() * 0.45
    const reach = 0.25 + rand() * 0.4
    return ribbon([[0, 0, 0], [dx * reach * 0.35, height * 0.6, dz * reach * 0.35], [dx * reach * 0.75, height * 0.92, dz * reach * 0.75], [dx * reach * 1.2, height, dz * reach * 1.2]],
      [0.09, 0.13, 0.08, 0], [base, middle, middle, tip], turn + Math.PI / 2)
  }))
}

const path = new CatmullRomCurve3(shoreShot.map((key) => new Vector3(...key.eye)), false, 'centripetal').getSpacedPoints(400)

/** Whether a plant `height` tall at (x, z) stays clear of the camera and of the view of each figure. */
function clear(x: number, z: number, radius: number, height: number) {
  if (path.some((eye) => eye.y < height + 0.35 && Math.hypot(eye.x - x, eye.z - z) < radius)) return false
  return figures.every((figure, i) => {
    const fz = shoreZ(figure.x) + figure.d
    if (Math.hypot(figure.x - x, fz - z) < radius) return false
    // Keys 3, 4 and 5 are the close shots of the three figures.
    const eye = shoreShot[3 + i].eye
    const vx = figure.x - eye[0], vz = fz - eye[2]
    const t = ((x - eye[0]) * vx + (z - eye[2]) * vz) / (vx * vx + vz * vz)
    return t <= 0 || t >= 1 || height < 0.45 || Math.hypot(eye[0] + vx * t - x, eye[2] + vz * t - z) > radius
  })
}

/** Totora clumps standing in the water: the dense bed of the first steps and patches along the shore. */
export function plantTotora(lite: boolean) {
  const rand = random(23)
  const sick: Matrix4[] = []
  const healthy: Matrix4[] = []
  const add = (x: number, d: number, size: number, room = 1.15) => {
    const z = shoreZ(x) + d
    if (!clear(x, z, room, 2.4 * size)) return
    const list = rand() < 0.09 ? healthy : sick
    list.push(place(x, 0, z, size, size * (0.85 + rand() * 0.35), size, rand() * 6.28))
  }
  // Three rows; the front one reads as a line of roots from under water.
  for (const [d, step] of [[5, 0.7], [3.2, 0.6], [1.5, 0.55]]) {
    for (let x = -24; x < 2.5; x += step) add(x + (rand() - 0.5) * 0.25, d + (rand() - 0.5) * 0.4, 0.85 + rand() * 0.25)
  }
  // Close to the reader as the reeds part.
  for (const [x, d] of [[-12.6, 6.6], [-4.4, 6.9], [-3.6, 6.2]]) add(x, d, 1)
  // At the water's edge beside the first sheep, which feeds among them.
  for (const [x, d] of [[8.82, -0.55], [9.05, 0.15], [9.3, -0.95], [9.65, -0.1], [7.2, -1.6]]) add(x, d, 0.62, 0.5)
  for (let i = 0; i < 60; i++) add(9 + rand() * 3.5, -0.5 + rand() * 1.9, 0.55 + rand() * 0.3, 0.6)
  for (let i = 0; i < 20; i++) add(4 + rand() * 2.4, 0.2 + rand() * 1.4, 0.55 + rand() * 0.3, 0.7)
  const scattered = lite ? 260 : 620
  for (let i = 0; i < scattered; i++) {
    const x = -70 + rand() * 210
    const d = 1 + rand() * 7
    // Keep the water open in front of the camera from the third step on.
    if ((x > -26 && x < 16) || noise(x * 0.16, d * 0.3) < 0.5) continue
    add(x, d, 0.7 + rand() * 0.4)
  }
  return { sick, healthy }
}

/** Broad-leaved clumps along the way inland and around the village. */
export function plantAgaves(lite: boolean) {
  const rand = random(31)
  const agaves: Matrix4[] = []
  const add = (x: number, d: number, size: number) => {
    const z = shoreZ(x) + d
    if (clear(x, z, 0.9 * size, size)) agaves.push(place(x, groundHeight(x, z) - 0.03, z, size, size, size, rand() * 6.28))
  }
  // Framing the close shots.
  for (const [x, d, size] of [[6, -1.5, 0.9], [9.9, -1.3, 0.8], [17, -4.4, 1], [17.4, -6.2, 1.2], [21.6, -4, 0.9], [21.2, -6.5, 1.3], [25.3, -4.6, 0.9], [24.6, -8, 1.3], [30.6, -5.2, 0.8], [30.8, -8.8, 1.2]]) add(x, d, size)
  const count = lite ? 110 : 240
  for (let i = 0; i < count; i++) {
    const x = 4 + rand() * 90
    const d = -1.2 - rand() * 14
    add(x, d, 0.45 + rand() * 0.7)
  }
  return agaves
}

/** Ichu over the land. */
export function plantTufts(lite: boolean) {
  const rand = random(37)
  const tufts: Matrix4[] = []
  const count = lite ? 1300 : 4200
  for (let i = 0; i < count; i++) {
    const x = -40 + rand() * 150
    const d = -0.4 - rand() * rand() * 36
    const z = shoreZ(x) + d
    const size = 0.25 + rand() * 0.4
    if (noise(x * 0.22, z * 0.22) < 0.35 || !clear(x, z, 0.5, size)) continue
    tufts.push(place(x, groundHeight(x, z) - 0.02, z, size, size * (0.6 + rand() * 0.6), size, rand() * 6.28))
  }
  return tufts
}
