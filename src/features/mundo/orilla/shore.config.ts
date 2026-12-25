// The Capachica shore the original clips show, rebuilt in daylight. Units are
// metres; the lake lies towards +z and the land towards −z, so the camera,
// looking inland, travels along +x: totora beds, the sheep, the farmer, the
// village.

import type { CameraKey, V3 } from '../escena/ShotCamera'
import { noise, smooth } from '../escena/random'

export const WATER_LEVEL = 0

/** The waterline: a gently irregular shore. */
export const shoreZ = (x: number) => 0.7 * Math.sin(x * 0.13) + 0.35 * Math.sin(x * 0.37 + 2)

/** A point `d` metres from the waterline, towards the lake (negative: inland). */
export const at = (x: number, y: number, d: number): V3 => [x, y, shoreZ(x) + d]

/**
 * Height of the ground: the lake bed, a steep bank under the water where the
 * totora roots hang, and land rising softly to the village.
 */
export function groundHeight(x: number, z: number) {
  const d = z - shoreZ(x)
  if (d > -0.3) return 0.1 - 1.8 * smooth(-0.3, 1.3, d) - smooth(4, 30, d) * 1.5
  const rise = smooth(0.3, 12, -d)
  return 0.1 + rise * 0.45 + (noise(x * 0.3, z * 0.3) - 0.5) * 0.2 * (1 - rise * 0.6)
}

export interface Figure {
  image: 'oveja-comiendo' | 'oveja' | 'campesino-oveja'
  x: number
  /** Distance inland from the waterline, negative. */
  d: number
  height: number
  /** Shows once the camera has passed this x, so no frame holds two sheep. */
  from: number
}

// The grazing picture has the standing sheep's pixel scale: its height follows.
const GRAZING_HEIGHT = 0.95 * 555 / 684

export const figures: Figure[] = [
  { image: 'oveja-comiendo', x: 8, d: -0.55, height: GRAZING_HEIGHT, from: -Infinity },
  { image: 'oveja', x: 19.5, d: -5, height: 0.95, from: 9 },
  { image: 'campesino-oveja', x: 28, d: -7, height: 1.7, from: 9 },
]

/** One camera key per step of the chapter, in order. */
export const shoreShot: CameraKey[] = [
  // Under water: the roots and stems of the totora.
  { eye: at(-10, -0.55, 7.6), look: at(-10, -0.4, 5) },
  // Surfacing among the reeds.
  { eye: at(-7, 0.8, 9.4), look: at(-6, 0.85, 3) },
  // Over the water, the shore and the hills.
  { eye: at(0, 2.3, 10.5), look: at(6.5, 0.8, -3) },
  // The sheep by the totora, then another one close, on the way inland.
  { eye: at(7.7, 1.05, 2.7), look: at(8.15, 0.55, -0.6) },
  { eye: at(19, 0.9, -2.6), look: at(19.55, 0.62, -5) },
  // The farmer checking a sheep, and away towards the first houses.
  { eye: at(27.4, 1.5, -2.8), look: at(28, 1.15, -7) },
  { eye: at(32.5, 2.1, -6), look: at(42, 1.5, -17) },
  // Along the village street.
  { eye: at(42, 1.9, -8.5), look: at(42, 1.8, -18) },
  { eye: at(63.4, 1.8, -9), look: at(63.4, 1.8, -18) },
  { eye: at(72, 2.4, -7.5), look: at(76, 2, -19) },
  // Rising: the village and the lake.
  { eye: at(84, 9, -2), look: at(64, 1.2, -15) },
  { eye: at(100, 21, 6), look: at(58, 0, -17) },
]

export const palette = {
  mud: '#6f6450',
  wet: '#8c7656',
  dry: '#cdb97c',
  green: '#98a15a',
  dust: '#c2ae86',
  water: '#8fabb6',
  underwater: '#3f6b78',
}
