import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { BufferAttribute, BufferGeometry, Color, ConeGeometry, Float32BufferAttribute, LatheGeometry, Matrix4, Object3D, Quaternion, Vector2, Vector3, Euler } from 'three'
import { BANK_ROAD, BRIDGE_Z, CHANNEL, CROSS_ROAD, WATER_LEVEL, channelX, groundHeight, noise, palette, random } from './street.config'
import { FACADE_BAY, FLOOR } from './facades'
import type { FacadeKind, StreetKind } from './facades'

// Geometry of the street scene, built once. Buildings are merged into one
// buffer per facade texture, so the whole town draws in a dozen calls.

type Bucket = { positions: number[]; normals: number[]; uvs: number[]; indices: number[] }
export type BucketKey = `upper:${FacadeKind}` | `street:${StreetKind}` | 'side' | 'roof' | 'slab'

const v = new Vector3()

class Buckets {
  map = new Map<BucketKey, Bucket>()

  /** A rectangle from `origin`, spanned by `u` (rightwards) and `w` (upwards), seen from outside. */
  quad(key: BucketKey, origin: Vector3, u: Vector3, w: Vector3, uMax: number, vMax: number) {
    let bucket = this.map.get(key)
    if (!bucket) this.map.set(key, bucket = { positions: [], normals: [], uvs: [], indices: [] })
    const base = bucket.positions.length / 3
    v.crossVectors(u, w).normalize()
    for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 1]] as const) {
      bucket.positions.push(origin.x + u.x * a + w.x * b, origin.y + u.y * a + w.y * b, origin.z + u.z * a + w.z * b)
      bucket.normals.push(v.x, v.y, v.z)
      bucket.uvs.push(a * uMax, b * vMax)
    }
    bucket.indices.push(base, base + 1, base + 2, base, base + 2, base + 3)
  }

  /**
   * Axis-aligned box from y0 to y1. `faces` picks the bucket of each side
   * (+x, −x, +z, −z, top) and its tile size in metres.
   */
  box(cx: number, cz: number, hw: number, hd: number, y0: number, y1: number, faces: { x: BucketKey; z: BucketKey; front?: BucketKey; frontSide?: 1 | -1; top?: BucketKey; tileU: number; tileV: number }) {
    const h = y1 - y0
    const vMax = h / faces.tileV
    const side = (sign: 1 | -1) => faces.front && faces.frontSide === sign ? faces.front : faces.x
    this.quad(side(1), new Vector3(cx + hw, y0, cz + hd), new Vector3(0, 0, -2 * hd), new Vector3(0, h, 0), (2 * hd) / faces.tileU, vMax)
    this.quad(side(-1), new Vector3(cx - hw, y0, cz - hd), new Vector3(0, 0, 2 * hd), new Vector3(0, h, 0), (2 * hd) / faces.tileU, vMax)
    this.quad(faces.z, new Vector3(cx - hw, y0, cz + hd), new Vector3(2 * hw, 0, 0), new Vector3(0, h, 0), (2 * hw) / faces.tileU, vMax)
    this.quad(faces.z, new Vector3(cx + hw, y0, cz - hd), new Vector3(-2 * hw, 0, 0), new Vector3(0, h, 0), (2 * hw) / faces.tileU, vMax)
    if (faces.top) this.quad(faces.top, new Vector3(cx - hw, y1, cz + hd), new Vector3(2 * hw, 0, 0), new Vector3(0, 0, -2 * hd), hw / 2, hd / 2)
  }

  geometries() {
    return new Map([...this.map].map(([key, bucket]) => {
      const geometry = new BufferGeometry()
      geometry.setAttribute('position', new Float32BufferAttribute(bucket.positions, 3))
      geometry.setAttribute('normal', new Float32BufferAttribute(bucket.normals, 3))
      geometry.setAttribute('uv', new Float32BufferAttribute(bucket.uvs, 2))
      geometry.setIndex(bucket.indices)
      geometry.computeBoundingSphere()
      return [key, geometry] as const
    }))
  }
}

export interface Instances { matrices: Matrix4[]; colors: Color[] }
const dummy = new Object3D()
const place = (x: number, y: number, z: number, sx = 1, sy = 1, sz = sx, ry = 0, rx = 0, rz = 0) => {
  dummy.position.set(x, y, z)
  dummy.rotation.set(rx, ry, rz)
  dummy.scale.set(sx, sy, sz)
  dummy.updateMatrix()
  return dummy.matrix.clone()
}

// Mostly white blocks with teal windows, as in the clips, with Juliaca's brick among them.
const UPPER_KINDS: FacadeKind[] = ['teal', 'teal', 'teal', 'glass', 'glass', 'brickFrame', 'brickFrame', 'plaster', 'rawBrick']

/** Every building, street furniture and rooftop prop of the town. */
export function buildTown(lite: boolean) {
  const rand = random(7)
  const buckets = new Buckets()
  const tanks: Matrix4[] = []
  const rebars: Matrix4[] = []
  const pick = <T,>(items: readonly T[]) => items[Math.floor(rand() * items.length)]

  // Rows of buildings back from each bank; the first faces the river.
  const rows = lite ? [BANK_ROAD.sidewalk, 41, 60, 82] : [BANK_ROAD.sidewalk, 41, 60, 82, 104, 126, 150, 176]
  for (const sideSign of [1, -1] as const) rows.forEach((rowX, row) => {
    let z = 140
    while (z > -300) {
      const bays = 2 + Math.floor(rand() * 3)
      const width = bays * FACADE_BAY
      const depthBays = 3 + Math.floor(rand() * 2)
      const depth = depthBays * FACADE_BAY
      const zc = z - width / 2
      z -= width + (rand() < 0.25 ? 2 + rand() * 6 : 0.15)
      if (Math.abs(zc - BRIDGE_Z) < width / 2 + CROSS_ROAD + 3) continue
      if (row > 0 && rand() < 0.2) continue
      // Taller along the river, lower towards the edge of town.
      const floors = row === 0 ? 2 + Math.floor(rand() * 5) : 1 + Math.floor(rand() * Math.max(2, 6 - row * 0.6))
      const xc = sideSign * (rowX + depth / 2 + (row > 0 ? rand() * 3 : 0))
      const kind = pick(UPPER_KINDS)
      const front = (sideSign === 1 ? -1 : 1) as 1 | -1
      const hw = depth / 2, hd = width / 2
      const ground = FLOOR + 0.4
      const sideKey: BucketKey = kind === 'rawBrick' || rand() < 0.4 ? 'side' : `upper:${kind}`
      // Street front: doors and shutters facing the river street.
      buckets.box(xc, zc, hw, hd, 0, ground, { x: 'side', z: 'side', front: `street:${rand() < 0.6 ? 'doors' : 'shop'}`, frontSide: front, tileU: FACADE_BAY * 3, tileV: ground })
      // Slab edge between the shops and the floors above.
      buckets.box(xc, zc, hw + 0.25, hd + 0.25, ground, ground + 0.22, { x: 'slab', z: 'slab', top: 'slab', tileU: 4, tileV: 1 })
      const top = ground + 0.22 + (floors - 1) * FLOOR
      if (floors > 1) buckets.box(xc, zc, hw, hd, ground + 0.22, top, { x: sideKey, z: sideKey, front: `upper:${kind}`, frontSide: front, top: 'roof', tileU: FACADE_BAY, tileV: FLOOR })
      else buckets.quad('roof', new Vector3(xc - hw, ground + 0.23, zc + hd), new Vector3(2 * hw, 0, 0), new Vector3(0, 0, -2 * hd), hw / 2, hd / 2)
      // Rooftops: black water tanks, and rebar left for the next floor.
      const roofY = floors > 1 ? top : ground + 0.22
      if (rand() < 0.7) tanks.push(place(xc + (rand() - 0.5) * hw, roofY + 0.6, zc + (rand() - 0.5) * hd, 1, 1))
      if (rand() < 0.55) {
        const height = 0.8 + rand() * 1.4
        for (let i = 0; i <= 2; i++) for (let j = 0; j <= 2; j++) {
          if (rand() < 0.25) continue
          rebars.push(place(xc - hw + 0.3 + i * (2 * hw - 0.6) / 2, roofY + height / 2, zc - hd + 0.3 + j * (2 * hd - 0.6) / 2, 1, height, 1))
        }
      }
    }
  })
  return { buildings: buckets.geometries(), tanks, rebars }
}

/**
 * Ground grid: fine across the channel, coarse in town. Each row follows the
 * channel's meander near the river and straightens away from it.
 */
export function buildGround(lite: boolean) {
  const xs: number[] = []
  const fine = lite ? 0.8 : 0.45
  for (let x = -14; x <= 14; x += fine) xs.push(x)
  for (let x = 16; x <= 1500; x *= 1.12) { xs.push(x); xs.unshift(-x) }
  const zs: number[] = []
  for (let z = 160; z >= -320; z -= lite ? 1.6 : 1) zs.push(z)
  for (let z = 170; z <= 1500; z *= 1.15) zs.unshift(z)
  for (let z = -330; z >= -1500; z *= 1.15) zs.push(z)

  const positions = new Float32Array(xs.length * zs.length * 3)
  const colors = new Float32Array(xs.length * zs.length * 3)
  const color = new Color()
  const grass = new Color(palette.grass), dry = new Color(palette.grassDry), mud = new Color(palette.mud), bank = new Color(palette.bank), dust = new Color('#9b8f73')
  zs.forEach((z, j) => xs.forEach((offset, i) => {
    const centre = channelX(z)
    const fade = Math.max(0, 1 - Math.abs(offset) / 30)
    const x = offset + centre * fade
    const y = groundHeight(x, z)
    const k = (j * xs.length + i) * 3
    positions.set([x, y, z], k)
    const d = Math.abs(x - centre)
    if (d < CHANNEL.top + 1.5) {
      // Bed and banks: wet mud low down, dry earth up the slope, grass at the lip.
      const t = Math.min(1, Math.max(0, (y + CHANNEL.depth) / CHANNEL.depth))
      color.copy(mud).lerp(bank, Math.min(1, t * 1.6)).lerp(grass, Math.max(0, t - 0.7) / 0.3)
    } else if (d < BANK_ROAD.inner + 1) {
      color.copy(grass).lerp(dry, noise(x * 0.25, z * 0.25))
    } else {
      color.copy(dust).lerp(dry, noise(x * 0.05, z * 0.05) * 0.5)
    }
    color.multiplyScalar(0.88 + noise(x * 1.7, z * 1.7) * 0.2)
    colors.set([color.r, color.g, color.b], k)
  }))
  const indices: number[] = []
  for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < xs.length - 1; i++) {
    const a = j * xs.length + i, b = a + 1, c = a + xs.length, d = c + 1
    indices.push(a, b, c, b, d, c)
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(positions, 3))
  geometry.setAttribute('color', new BufferAttribute(colors, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

/** Streets, sidewalks and lane marks as flat strips just over the ground. */
export function buildStreets() {
  const asphalt: Matrix4[] = []
  const sidewalks: Matrix4[] = []
  const marks: Matrix4[] = []
  const strip = (list: Matrix4[], x0: number, x1: number, z0: number, z1: number, y: number) =>
    list.push(place((x0 + x1) / 2, y, (z0 + z1) / 2, x1 - x0, 1, z1 - z0))
  for (const s of [1, -1]) {
    const [a, b] = [s * BANK_ROAD.inner, s * BANK_ROAD.outer].sort((p, q) => p - q)
    const [c, d] = [s * BANK_ROAD.outer, s * BANK_ROAD.sidewalk].sort((p, q) => p - q)
    strip(asphalt, a, b, -420, 300, 0.05)
    strip(sidewalks, c, d, -420, 300, 0.16)
    for (let z = 300; z > -420; z -= 9) strip(marks, s * 16.4, s * 16.6, z - 3, z, 0.07)
  }
  strip(asphalt, -520, -BANK_ROAD.inner, BRIDGE_Z - CROSS_ROAD, BRIDGE_Z + CROSS_ROAD, 0.06)
  strip(asphalt, BANK_ROAD.inner, 520, BRIDGE_Z - CROSS_ROAD, BRIDGE_Z + CROSS_ROAD, 0.06)
  for (let x = 24; x < 520; x += 9) for (const s of [1, -1]) strip(marks, s * x, s * (x + 3), BRIDGE_Z - 0.1, BRIDGE_Z + 0.1, 0.075)
  // Lamp posts along both river streets.
  const posts: Matrix4[] = []
  for (let z = 120; z > -300; z -= 28) for (const s of [1, -1]) posts.push(place(s * (BANK_ROAD.inner - 0.6), 4, z + s * 7, 1, 1))
  return { asphalt, sidewalks, marks, posts }
}

/** The orange-railed bridge the clips cross under. */
export function buildBridge() {
  const concrete: Matrix4[] = []
  const rails: Matrix4[] = []
  const span = BANK_ROAD.inner + 0.5
  concrete.push(place(0, -0.35, BRIDGE_Z, span * 2, 0.8, CROSS_ROAD * 2 + 1.2))
  for (const s of [1, -1]) {
    // Abutments where the deck rests on each bank.
    concrete.push(place(s * (CHANNEL.top - 0.6), -1.9, BRIDGE_Z, 1.4, 3.2, CROSS_ROAD * 2 + 1.2))
    const z = BRIDGE_Z + s * (CROSS_ROAD + 0.35)
    for (let x = -span + 0.5; x <= span - 0.5; x += 1.6) rails.push(place(x, 0.6, z, 0.12, 1.1, 0.12))
    rails.push(place(0, 1.12, z, span * 2 - 0.8, 0.12, 0.16))
    rails.push(place(0, 0.62, z, span * 2 - 0.8, 0.08, 0.1))
  }
  return { concrete, rails }
}

/** Grass tufts along the strips between channel and street. */
export function buildTufts(lite: boolean) {
  const rand = random(19)
  const tufts: Matrix4[] = []
  const count = lite ? 1400 : 4200
  while (tufts.length < count) {
    const z = 140 - rand() * 440
    const side = rand() < 0.5 ? 1 : -1
    const d = CHANNEL.top - 2 + rand() * (BANK_ROAD.inner - CHANNEL.top + 1.6)
    const x = channelX(z) + side * d
    const y = groundHeight(x, z)
    if (y < WATER_LEVEL + 0.2) continue
    const s = 0.45 + rand() * 0.6
    tufts.push(place(x, y, z, s, s * (0.7 + rand() * 0.7), s, rand() * 6.28))
  }
  return tufts
}

/** Ichu grass: a clump of thin leaning blades. */
export function tuftGeometry() {
  const rand = random(3)
  const blades = Array.from({ length: 7 }, () => {
    const blade = new ConeGeometry(0.035, 0.55 + rand() * 0.3, 3)
    blade.translate(0, 0.3, 0)
    blade.rotateZ((rand() - 0.5) * 0.9)
    blade.rotateY(rand() * 6.28)
    blade.translate((rand() - 0.5) * 0.18, 0, (rand() - 0.5) * 0.18)
    return blade
  })
  return mergeGeometries(blades)
}

/** A PET bottle, 30 cm, as a lathe profile. */
export function bottleGeometry() {
  const profile = [[0, 0], [0.042, 0], [0.047, 0.012], [0.047, 0.18], [0.04, 0.215], [0.018, 0.255], [0.015, 0.275], [0.017, 0.28], [0.017, 0.3], [0, 0.3]]
  const geometry = new LatheGeometry(profile.map(([r, y]) => new Vector2(r, y)), 10)
  geometry.translate(0, -0.15, 0)
  return geometry
}

const BOTTLE_COLORS = ['#d7e8ee', '#c4dde8', '#a8cfe0', '#e8eef0', '#86b79a', '#9fc4d6', '#b98c5a']
const BAG_COLORS = ['#f0f0ec', '#dcdcd6', '#2a2a2c', '#b8302a', '#3e6fa8', '#e7d9b8']
const quaternion = new Quaternion()
const euler = new Euler()

/**
 * Rubbish in the channel: thin along the river, piling up towards the bridge,
 * and a mass under the water where the last clip dives.
 */
export function buildRubbish(lite: boolean) {
  const rand = random(29)
  const bottles: Instances = { matrices: [], colors: [] }
  const bags: Instances = { matrices: [], colors: [] }
  const scale = new Vector3()
  const position = new Vector3()
  const add = (target: Instances, palette: string[], x: number, y: number, z: number, size: number) => {
    euler.set(rand() * 6.28, rand() * 6.28, rand() * 6.28)
    quaternion.setFromEuler(euler)
    target.matrices.push(new Matrix4().compose(position.set(x, y, z), quaternion, scale.setScalar(size)))
    target.colors.push(new Color(pick(palette)))
  }
  const pick = <T,>(items: readonly T[]) => items[Math.floor(rand() * items.length)]
  const total = lite ? 1400 : 3600
  for (let i = 0; i < total; i++) {
    // Denser downstream, towards the bridge and the dive.
    const z = 60 - Math.pow(rand(), 0.7) * 150
    const near = Math.max(0, 1 - Math.abs(z + 58) / 30)
    if (rand() > 0.35 + near * 0.65) continue
    const x = channelX(z) + (rand() - 0.5) * 2 * (CHANNEL.bed + 1.2)
    const floor = groundHeight(x, z)
    const underwater = rand() < 0.45 * (0.3 + near)
    // Floating at the surface, lying on the banks, or sunk in the pile.
    const y = floor > WATER_LEVEL ? floor + 0.05 : underwater ? floor + rand() * (WATER_LEVEL - floor) : WATER_LEVEL + 0.01
    if (rand() < 0.78) add(bottles, BOTTLE_COLORS, x, y, z, 1 + rand() * 0.5)
    else add(bags, BAG_COLORS, x, y, z, 0.6 + rand() * 0.9)
  }
  return { bottles, bags }
}

export function buildHills() {
  const rand = random(41)
  const hills: { matrix: Matrix4; seed: number }[] = []
  for (let i = 0; i < 26; i++) {
    const angle = (i / 26) * Math.PI * 2 + rand() * 0.2
    const distance = 700 + rand() * 500
    const height = 50 + rand() * 120
    const radius = 160 + rand() * 200
    hills.push({ matrix: place(Math.cos(angle) * distance, -4, Math.sin(angle) * distance - 80, radius, height, radius * (0.7 + rand() * 0.6), rand() * 6.28), seed: i })
  }
  return hills
}
