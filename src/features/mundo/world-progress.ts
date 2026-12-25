import { useState, useSyncExternalStore } from 'react'
import { ScrollTrigger } from '../../core/scroll/gsap'
import { useStoryScroll } from '../../core/scroll/scroll-context'
import type { FlightChapter, PortalPoint, WorldChapter } from './world.config'

type ScreenPoint = { x: number; y: number; visible: boolean }

// Written by chapter ScrollTriggers and read every frame by the 3D camera.
// Plain mutable fields avoid React renders on scroll.
export const worldFrame = {
  /** Cover progress, 0 → last camera stop. */
  cover: 0,
  /** Smoothed cover progress, as the camera currently shows it. */
  coverShown: 0,
  /** Entry of each chapter, 0 (off screen) → 1 (filling the viewport). */
  entries: { river: 0, archive: 0, metals: 0, chemicals: 0, discharges: 0, bay: 0, ecosystem: 0, capachica: 0 } as Record<WorldChapter, number>,
  /** Progress along each flight chapter's camera path, 0 → 1. */
  flights: { river: 0, archive: 0, chemicals: 0, bay: 0, ecosystem: 0, capachica: 0 } as Record<FlightChapter, number>,
  /** Chapter on screen, and the basin it focuses (focus chapters only). */
  chapter: 'metals' as WorldChapter,
  focus: 'azangaro' as string,
  /** Last projected screen position of each label, for picking. */
  labels: new Map<string, ScreenPoint>(),
  /** Last projected screen position of each portal point, where clips open. */
  points: new Map<PortalPoint, ScreenPoint>(),
}

/**
 * Registers a chapter with the world: its entry (top of the section from the
 * bottom to the top of the viewport) and its claim on the camera. The claim is
 * handed over at the middle of the screen, so exactly one chapter holds it in
 * either scroll direction. Call inside `useGSAP`; ScrollTriggers are reverted there.
 */
export function trackChapter(trigger: Element, chapter: WorldChapter, onClaim?: () => void) {
  ScrollTrigger.create({
    trigger, start: 'top bottom', end: 'top top', invalidateOnRefresh: true,
    onUpdate: (self) => { worldFrame.entries[chapter] = self.progress },
    onRefresh: (self) => { worldFrame.entries[chapter] = self.progress },
  })
  ScrollTrigger.create({
    trigger, start: 'top center', end: 'bottom center',
    onToggle: (self) => {
      if (!self.isActive) return
      worldFrame.chapter = chapter
      onClaim?.()
    },
  })
  return () => { worldFrame.entries[chapter] = 0 }
}

// Only "ready" (the cover illustration fades out), "covered" (the world stops
// drawing) and "paused" (every scene does) re-render React.
let ready = false
const listeners = new Set<() => void>()
export function setWorldReady(value: boolean) {
  if (ready === value) return
  ready = value
  listeners.forEach((listener) => listener())
}
const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}
export const useWorldReady = () => useSyncExternalStore(subscribe, () => ready, () => false)

// Scenes that fill the whole screen over the world; while one does, the world
// stops drawing.
const covers = new Set<string>()
export function setWorldCovered(id: string, value: boolean) {
  if (covers.has(id) === value) return
  if (value) covers.add(id)
  else covers.delete(id)
  listeners.forEach((listener) => listener())
}
export const useWorldCovered = () => useSyncExternalStore(subscribe, () => covers.size > 0, () => false)

// A modal view over the whole page: every 3D scene waits behind it.
let paused = false
export function setScenesPaused(value: boolean) {
  if (paused === value) return
  paused = value
  listeners.forEach((listener) => listener())
}
export const useScenesPaused = () => useSyncExternalStore(subscribe, () => paused, () => false)

/**
 * True when WebGL runs on the CPU (SwiftShader, llvmpipe, Basic Render Driver):
 * no GPU, or one the browser blocks. The world then uses its light resources.
 */
export function isSoftwareRenderer() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    const info = gl?.getExtension('WEBGL_debug_renderer_info')
    const renderer = info ? String(gl!.getParameter(info.UNMASKED_RENDERER_WEBGL)) : ''
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    return /swiftshader|llvmpipe|softpipe|basic render/i.test(renderer)
  } catch {
    return false
  }
}

/** Nearest visible label among `ids` to a viewport point, within `radius` px. */
export function nearestLabel(x: number, y: number, ids: readonly string[], radius = 44) {
  let best: string | null = null
  let bestDistance = radius
  for (const id of ids) {
    const label = worldFrame.labels.get(id)
    if (!label?.visible) continue
    const distance = Math.hypot(label.x - x, label.y - y)
    if (distance < bestDistance) { best = id; bestDistance = distance }
  }
  return best
}

// Every chapter asks; browsers cap live contexts, so probe once and release it.
let webgl2: boolean | undefined
function supportsWebGL() {
  if (webgl2 !== undefined) return webgl2
  try {
    const gl = document.createElement('canvas').getContext('webgl2')
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
    webgl2 = Boolean(gl)
  } catch {
    webgl2 = false
  }
  return webgl2
}

/** The 3D world runs only with WebGL 2 and full motion (not in simple reading). */
export function useWorldEnabled() {
  const { reducedMotion } = useStoryScroll()
  const [webgl] = useState(supportsWebGL)
  return webgl && !reducedMotion
}
