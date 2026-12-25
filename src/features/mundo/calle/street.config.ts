// The street scene the original clips show (coata-1/2/3), rebuilt in daylight:
// the Coata running in a dug channel between Juliaca's buildings, an orange
// bridge, and rubbish piling up in the water. Units are metres; the river runs
// along −z, the camera travels downstream.

export type StreetShot = 'river' | 'chemicals' | 'bay'

/** Channel: centre line, half widths at the top and at the bed, and depth. */
export const CHANNEL = { top: 8, bed: 3.6, depth: 3.4 }
export const WATER_LEVEL = -2.4
/** Streets along both banks, and the street the bridge carries. */
export const BANK_ROAD = { inner: 13, outer: 20, sidewalk: 22.5 }
export const BRIDGE_Z = -72
export const CROSS_ROAD = 4.5

/** Gentle meander, faded out away from the river so blocks stay straight. */
export const channelX = (z: number) => 2.6 * Math.sin(z * 0.017) + 1.4 * Math.sin(z * 0.043 + 1)

type V3 = readonly [x: number, y: number, z: number]
export interface StreetKey { eye: V3; look: V3 }

// Positions on the channel are written relative to its centre line.
const onRiver = (dx: number, y: number, z: number): V3 => [channelX(z) + dx, y, z]

/**
 * Camera keys per chapter, in the order of the clips: over the city and down
 * among its buildings (1), along the channel towards the bridge (2), into the
 * rubbish and under the water (3).
 */
export const streetShots: Record<StreetShot, StreetKey[]> = {
  river: [
    { eye: [95, 120, 150], look: [0, 0, -60] },
    { eye: [48, 52, 92], look: [6, 6, -40] },
    // Down over the river street, between the buildings.
    { eye: [16.5, 17, 46], look: [10, 6, -30] },
    { eye: [16.5, 5, 16], look: [8, 3, -50] },
    { eye: onRiver(5, 3.2, 8), look: onRiver(0, 0.5, -70) },
  ],
  chemicals: [
    { eye: onRiver(5, 3.4, 12), look: onRiver(0, 0.5, -70) },
    { eye: onRiver(2.5, 1.2, -10), look: onRiver(0, -1, -72) },
    { eye: onRiver(0.6, -1.4, -36), look: onRiver(0, -1.5, -78) },
  ],
  bay: [
    { eye: onRiver(0.6, -1.3, -38), look: onRiver(0, -1.6, -80) },
    { eye: onRiver(0.2, -1.9, -52), look: onRiver(0, -2.4, -64) },
    { eye: onRiver(0, -2.2, -56), look: onRiver(0, -2.7, -62) },
    { eye: onRiver(0, -2.85, -58), look: onRiver(0.2, -3.1, -64) },
  ],
}

export const palette = {
  skyTop: '#3d7fc4',
  skyHorizon: '#d6e6ef',
  fog: '#c3d6e0',
  grass: '#7c8443',
  grassDry: '#a59a5c',
  mud: '#4d4232',
  bank: '#6b5a40',
  asphalt: '#45474a',
  sidewalk: '#a7a39a',
  water: '#41503c',
  underwater: '#2d4a42',
  hill: '#7d8a4e',
  hillRock: '#8f7f5e',
  bridge: '#e0902a',
}

/** Deterministic random, so the town is the same on every visit. */
export function random(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const hash = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return s - Math.floor(s)
}

/** Smooth value noise, 0–1. */
export function noise(x: number, y: number) {
  const xi = Math.floor(x), yi = Math.floor(y)
  const xf = x - xi, yf = y - yi
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf)
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1)
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v
}

const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

/** Ground height: flat town, a dug channel with uneven banks. */
export function groundHeight(x: number, z: number) {
  const d = Math.abs(x - channelX(z))
  const wobble = (noise(x * 0.35, z * 0.35) - 0.5) * 0.9
  const top = CHANNEL.top + wobble
  const bank = 1 - smooth(CHANNEL.bed, top, d)
  const bed = (noise(x * 0.6 + 7, z * 0.6) - 0.5) * 0.35
  // The grass strip between the channel and the street is uneven; the town is flat.
  const strip = (1 - bank) * (1 - smooth(BANK_ROAD.inner - 2, BANK_ROAD.inner, d))
  return -CHANNEL.depth * bank + bed * bank + strip * (noise(x * 0.3, z * 0.3) - 0.5) * 0.4
}
