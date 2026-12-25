import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three'
import { random } from './street.config'

// Facade tiles drawn once on canvases, after the buildings in the clips: white
// blocks with teal windows, concrete frames filled with brick, wide glazing,
// red metal doors and roll-up garage doors at street level. Each tile is one
// bay (FACADE_BAY metres) by one floor (FLOOR metres); geometry UVs repeat it.

export const FLOOR = 3
export const FACADE_BAY = 3.6
const PX = 128

export type FacadeKind = 'teal' | 'brickFrame' | 'glass' | 'plaster' | 'rawBrick'
export type StreetKind = 'doors' | 'shop'

function canvas(width: number, height: number) {
  const element = document.createElement('canvas')
  element.width = width
  element.height = height
  return [element, element.getContext('2d')!] as const
}

function texture(element: HTMLCanvasElement, anisotropy: number) {
  const result = new CanvasTexture(element)
  result.colorSpace = SRGBColorSpace
  result.wrapS = result.wrapT = RepeatWrapping
  result.anisotropy = anisotropy
  return result
}

function bricks(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, seed: number) {
  const rand = random(seed)
  g.fillStyle = '#8f4f3e'
  g.fillRect(x, y, w, h)
  const rowH = 6
  for (let row = 0; row * rowH < h; row++) {
    const offset = row % 2 ? 7 : 0
    for (let col = -1; col * 14 < w; col++) {
      const shade = 0.82 + rand() * 0.3
      g.fillStyle = `rgb(${Math.round(168 * shade)} ${Math.round(92 * shade)} ${Math.round(70 * shade)})`
      g.fillRect(x + col * 14 + offset + 1, y + row * rowH + 1, 12, rowH - 2)
    }
  }
  // Damp stains, as on the clips' brick panels.
  for (let i = 0; i < 3; i++) {
    const cx = x + rand() * w, cy = y + rand() * h, r = 8 + rand() * 16
    const stain = g.createRadialGradient(cx, cy, 0, cx, cy, r)
    stain.addColorStop(0, 'rgb(60 30 30 / 28%)')
    stain.addColorStop(1, 'rgb(60 30 30 / 0%)')
    g.fillStyle = stain
    g.fillRect(cx - r, cy - r, r * 2, r * 2)
  }
}

function glazing(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, glass: string, frame: string, mullions = 2) {
  g.fillStyle = frame
  g.fillRect(x - 2, y - 2, w + 4, h + 4)
  const sky = g.createLinearGradient(x, y, x + w, y + h)
  sky.addColorStop(0, glass)
  sky.addColorStop(0.55, shade(glass, 0.72))
  sky.addColorStop(1, shade(glass, 0.9))
  g.fillStyle = sky
  g.fillRect(x, y, w, h)
  // A pale reflection band sells the glass in daylight.
  g.fillStyle = 'rgb(255 255 255 / 18%)'
  g.beginPath()
  g.moveTo(x + w * 0.15, y); g.lineTo(x + w * 0.45, y); g.lineTo(x + w * 0.2, y + h); g.lineTo(x - w * 0.1, y + h)
  g.fill()
  g.fillStyle = frame
  for (let i = 1; i < mullions; i++) g.fillRect(x + (w * i) / mullions - 1.5, y, 3, h)
  g.fillRect(x, y + h * 0.3, w, 2)
}

function shade(hex: string, factor: number) {
  const value = parseInt(hex.slice(1), 16)
  const channel = (shift: number) => Math.round(((value >> shift) & 255) * factor)
  return `rgb(${channel(16)} ${channel(8)} ${channel(0)})`
}

function grime(g: CanvasRenderingContext2D, w: number, h: number, seed: number) {
  const rand = random(seed)
  for (let i = 0; i < 40; i++) {
    g.fillStyle = `rgb(70 60 50 / ${(rand() * 0.06).toFixed(3)})`
    g.fillRect(rand() * w, rand() * h, 2 + rand() * 10, 2 + rand() * 24)
  }
  // Rain streaks under the sills.
  const streak = g.createLinearGradient(0, h * 0.75, 0, h)
  streak.addColorStop(0, 'rgb(60 55 50 / 0%)')
  streak.addColorStop(1, 'rgb(60 55 50 / 10%)')
  g.fillStyle = streak
  g.fillRect(0, h * 0.75, w, h * 0.25)
}

function upper(kind: FacadeKind) {
  const [element, g] = canvas(PX, PX)
  switch (kind) {
    case 'teal':
      g.fillStyle = '#eceeed'; g.fillRect(0, 0, PX, PX)
      grime(g, PX, PX, 11)
      glazing(g, 14, 34, 100, 56, '#3f9aa0', '#1f5d61', 3)
      g.fillStyle = '#d7dad9'; g.fillRect(8, 92, 112, 6)
      break
    case 'brickFrame':
      g.fillStyle = '#d9d8d3'; g.fillRect(0, 0, PX, PX)
      bricks(g, 12, 12, 104, 104, 23)
      g.fillStyle = '#c9c7c0'; g.fillRect(0, 0, PX, 12); g.fillRect(0, 0, 12, PX)
      break
    case 'glass':
      g.fillStyle = '#e8e8e4'; g.fillRect(0, 0, PX, PX)
      grime(g, PX, PX, 31)
      glazing(g, 10, 18, 108, 84, '#a9c3cc', '#f4f4f2', 2)
      break
    case 'plaster':
      g.fillStyle = '#e5ddca'; g.fillRect(0, 0, PX, PX)
      grime(g, PX, PX, 41)
      glazing(g, 30, 30, 68, 58, '#7fa4b4', '#5c4a3a', 2)
      g.fillStyle = '#cfc6b0'; g.fillRect(24, 88, 80, 5)
      break
    case 'rawBrick':
      bricks(g, 0, 0, PX, PX, 53)
      g.fillStyle = '#b7b3aa'; g.fillRect(0, 0, PX, 9)
      glazing(g, 34, 34, 60, 52, '#6d8b96', '#3b3732', 2)
      break
  }
  return element
}

/** Party walls left in bare brick, as most of Juliaca's sides are. */
function side() {
  const [element, g] = canvas(PX, PX)
  bricks(g, 0, 0, PX, PX, 67)
  g.fillStyle = '#b5b1a8'; g.fillRect(0, 0, PX, 9)
  return element
}

/** Three bays of street front: red doors, a roll-up door, glass. */
function street(kind: StreetKind) {
  const [element, g] = canvas(PX * 3, PX)
  g.fillStyle = '#dedcd6'; g.fillRect(0, 0, PX * 3, PX)
  grime(g, PX * 3, PX, 71)
  const redDoor = (x: number) => {
    g.fillStyle = '#7d2418'; g.fillRect(x + 30, 38, 68, 90)
    g.fillStyle = '#c0412b'; g.fillRect(x + 33, 41, 62, 87)
    g.fillStyle = 'rgb(0 0 0 / 22%)'
    for (let i = 0; i < 6; i++) g.fillRect(x + 37 + i * 10, 44, 3, 80)
  }
  const shutter = (x: number) => {
    g.fillStyle = '#4b3f33'; g.fillRect(x + 12, 34, 104, 94)
    for (let i = 0; i < 18; i++) {
      g.fillStyle = i % 2 ? '#7b6a55' : '#6c5c49'
      g.fillRect(x + 14, 36 + i * 5, 100, 5)
    }
  }
  const shop = (x: number) => glazing(g, x + 10, 36, 108, 92, '#8fb2ba', '#e9e9e6', 3)
  const bays = kind === 'doors' ? [redDoor, shutter, redDoor] : [shop, redDoor, shop]
  bays.forEach((draw, i) => draw(i * PX))
  // Slab edge and signage band over the street front.
  g.fillStyle = '#c8c6bf'; g.fillRect(0, 0, PX * 3, 14)
  return element
}

function roof() {
  const [element, g] = canvas(PX, PX)
  g.fillStyle = '#9c9890'; g.fillRect(0, 0, PX, PX)
  grime(g, PX, PX, 83)
  return element
}

export type FacadeSet = ReturnType<typeof buildFacades>

export function buildFacades(anisotropy: number) {
  const kinds: FacadeKind[] = ['teal', 'brickFrame', 'glass', 'plaster', 'rawBrick']
  const streetKinds: StreetKind[] = ['doors', 'shop']
  return {
    upper: Object.fromEntries(kinds.map((kind) => [kind, texture(upper(kind), anisotropy)])) as Record<FacadeKind, CanvasTexture>,
    street: Object.fromEntries(streetKinds.map((kind) => [kind, texture(street(kind), anisotropy)])) as Record<StreetKind, CanvasTexture>,
    side: texture(side(), anisotropy),
    roof: texture(roof(), anisotropy),
  }
}

/** Soft white blob for cloud sprites. */
export function cloudTexture() {
  const size = 256
  const [element, g] = canvas(size, size)
  const rand = random(97)
  for (let i = 0; i < 22; i++) {
    const x = size * (0.2 + rand() * 0.6), y = size * (0.35 + rand() * 0.35), r = size * (0.08 + rand() * 0.16)
    const puff = g.createRadialGradient(x, y, 0, x, y, r)
    puff.addColorStop(0, 'rgb(255 255 255 / 55%)')
    puff.addColorStop(1, 'rgb(255 255 255 / 0%)')
    g.fillStyle = puff
    g.fillRect(x - r, y - r, r * 2, r * 2)
  }
  const result = new CanvasTexture(element)
  result.colorSpace = SRGBColorSpace
  return result
}
