import { BufferGeometry, CanvasTexture, Color, Float32BufferAttribute, RepeatWrapping, SRGBColorSpace, Vector3 } from 'three'
import type { Matrix4 } from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { buildHills, canvas } from '../escena/atmosphere.config'
import { place } from '../escena/instances'
import { noise, random } from '../escena/random'

// The dry, gullied hills of the clips. The street's hills stay as they are.

const fbm = (x: number, y: number) => noise(x, y) * 0.6 + noise(x * 2.7 + 9, y * 2.7) * 0.28 + noise(x * 7 + 3, y * 7) * 0.12

/**
 * One hill in world space: a rounded summit cut by gullies. Texture coordinates
 * are projected per face, in `tile` metres, so no slope stretches the grass.
 */
function hill(matrix: Matrix4, seed: number, around: number, up: number, tile: number) {
  const point = (i: number, j: number) => {
    const out = i / up
    const turn = ((j % around) / around) * Math.PI * 2
    const x = Math.cos(turn), z = Math.sin(turn)
    const spur = fbm(x * 2.4 + seed * 5.3, z * 2.4 + seed)
    const reach = out * (0.72 + spur * 0.62)
    const relief = (fbm(x * out * 5 + seed, z * out * 5 - seed) - 0.5) * 0.36 * Math.min(1, out * 4)
    // Every sector meets at one summit height; spurs only tell further down.
    const height = Math.pow(Math.cos((out * Math.PI) / 2), 1.3) * (1 + (spur - 0.5) * 0.35 * Math.min(1, out * 3))
    return new Vector3(x * reach, height + relief * (1 - out * 0.7), z * reach).applyMatrix4(matrix)
  }
  const positions: number[] = []
  const uvs: number[] = []
  const colors: number[] = []
  const olive = new Color('#585a34'), brown = new Color('#6e5a39'), straw = new Color('#8a7845')
  const color = new Color(), normal = new Vector3(), edge = new Vector3()
  const face = (a: Vector3, b: Vector3, c: Vector3) => {
    normal.subVectors(b, a).cross(edge.subVectors(c, a))
    const ax = Math.abs(normal.x), ay = Math.abs(normal.y), az = Math.abs(normal.z)
    for (const p of [a, b, c]) {
      positions.push(p.x, p.y, p.z)
      if (ay >= ax && ay >= az) uvs.push(p.x / tile, p.z / tile)
      else if (ax >= az) uvs.push(p.z / tile, p.y / tile)
      else uvs.push(p.x / tile, p.y / tile)
      // Patches far wider than the texture hide its repetition.
      color.copy(olive).lerp(brown, noise(p.x / (tile * 2.6), p.z / (tile * 2.6))).lerp(straw, Math.max(0, noise(p.x / (tile * 0.9) + 7, p.y / (tile * 0.6)) - 0.55) * 1.8)
      color.multiplyScalar(0.8 + noise(p.x / (tile * 0.45), p.z / (tile * 0.45) + p.y / (tile * 0.3)) * 0.4)
      colors.push(color.r, color.g, color.b)
    }
  }
  for (let i = 0; i < up; i++) for (let j = 0; j < around; j++) {
    const a = point(i, j), b = point(i + 1, j), c = point(i + 1, j + 1), d = point(i, j + 1)
    if (i > 0) face(a, d, b)
    face(d, c, b)
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new Float32BufferAttribute(uvs, 2))
  geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  return geometry
}

/** The close range behind the village and the far ring, merged into one mesh. */
export function buildShoreHills(lite: boolean) {
  const rand = random(59)
  const detail = lite ? 0.6 : 1
  const parts = Array.from({ length: 15 }, (_, i) => {
    const matrix = place(-170 + i * 29 + rand() * 18, -3, -118 - rand() * 62, 48 + rand() * 36, 20 + rand() * 22, 40 + rand() * 20, rand() * 6.28)
    return hill(matrix, i + 1, Math.round(44 * detail), Math.round(16 * detail), 17)
  })
  for (const far of buildHills()) parts.push(hill(far.matrix, far.seed + 31, Math.round(36 * detail), Math.round(11 * detail), 90))
  const merged = mergeGeometries(parts)
  parts.forEach((part) => part.dispose())
  return merged
}

/** Tussocks of dry grass and bare soil, pale enough for the vertex colours to tint. */
export function hillTexture(anisotropy: number) {
  const size = 512
  const [element, g] = canvas(size, size)
  g.fillStyle = '#c4bfae'
  g.fillRect(0, 0, size, size)
  const rand = random(71)
  // Drawn again across the edges, so the tile has no seams.
  const wrapped = (x: number, y: number, draw: (x: number, y: number) => void) => {
    for (const ox of [-size, 0, size]) for (const oy of [-size, 0, size]) {
      if (x + ox > -40 && x + ox < size + 40 && y + oy > -40 && y + oy < size + 40) draw(x + ox, y + oy)
    }
  }
  for (let i = 0; i < 1100; i++) {
    const radius = 4 + rand() * 13
    g.fillStyle = rand() < 0.6 ? 'rgb(55 50 30 / 30%)' : 'rgb(255 248 215 / 26%)'
    wrapped(rand() * size, rand() * size, (x, y) => {
      g.beginPath()
      g.ellipse(x, y, radius, radius * 0.6, 0, 0, Math.PI * 2)
      g.fill()
    })
  }
  const strokes = ['#fff6d2', '#e8d9a4', '#6d6845', '#4d4a30', '#a39a72']
  g.lineWidth = 2
  for (let i = 0; i < 5200; i++) {
    const lean = (rand() - 0.5) * 9, length = 4 + rand() * 9
    g.strokeStyle = strokes[Math.floor(rand() * strokes.length)]
    wrapped(rand() * size, rand() * size, (x, y) => {
      g.beginPath()
      g.moveTo(x, y)
      g.lineTo(x + lean, y - length)
      g.stroke()
    })
  }
  const texture = new CanvasTexture(element)
  texture.colorSpace = SRGBColorSpace
  texture.wrapS = texture.wrapT = RepeatWrapping
  texture.anisotropy = anisotropy
  return texture
}
