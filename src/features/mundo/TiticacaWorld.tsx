import { useEffect, useMemo, useRef, useState } from 'react'
import type { ComponentRef, RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Line } from '@react-three/drei'
import { CatmullRomCurve3, MathUtils, PerspectiveCamera, Vector3 } from 'three'
import { buildDetailGeometry, buildLakeMask, buildTerrainGeometry, elevationAt, isLake, loadTerrain, lonLatToWorld, toWorldY, worldToLonLat } from './terrain'
import type { Terrain } from './terrain'
import { coataTrace } from './coata-trace'
import { basinLabels, basinPoints, basinShot, cameraStops, flights, LAKE_LEVEL, portalPoints, worldLabels } from './world.config'
import type { BasinMarker, FlightChapter, LonLat, PortalPoint, WorldLabel } from './world.config'
import { worldFrame } from './world-progress'

const FOG = '#6d878e'

interface WorldProps {
  active: boolean
  compact: boolean
  /** Lighter resources: phones and software WebGL. */
  lite: boolean
  basinMarkers: readonly BasinMarker[]
  onReady: () => void
}

type LabelRefs = RefObject<(HTMLDivElement | null)[]>

export default function TiticacaWorld({ active, compact, lite, basinMarkers, onReady }: WorldProps) {
  const [terrain, setTerrain] = useState<Terrain | null>(null)
  useEffect(() => {
    let alive = true
    void loadTerrain(lite).then((result) => { if (alive) setTerrain(result) })
    return () => { alive = false }
  }, [lite])
  const labels = useMemo(() => [...worldLabels, ...basinLabels(basinMarkers)].filter((label) => !compact || label.kind !== 'river'), [compact, basinMarkers])
  const labelRefs = useRef<(HTMLDivElement | null)[]>([])

  return <>
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={lite ? [1, 1.25] : [1, 1.75]}
      gl={{ antialias: !lite, powerPreference: 'high-performance' }}
      camera={{ fov: compact ? 52 : 38, near: 0.5, far: 700 }}
    >
      <fog attach="fog" args={[FOG, 60, 360]} />
      <hemisphereLight args={['#d4e6ea', '#4a3f2e', 1.45]} />
      <directionalLight position={[140, 70, -60]} intensity={2.6} color="#ffe8cc" />
      {terrain && <World terrain={terrain} compact={compact} lite={lite} labels={labels} labelRefs={labelRefs} onReady={onReady} />}
    </Canvas>
    <div className="world-labels">
      {labels.map((label, index) => <div key={label.id} className="world-label-anchor" data-label={label.id} ref={(element) => { labelRefs.current[index] = element }}>
        <div className={`world-label world-label-${label.kind}`} style={{ ['--label-color' as string]: label.color }}><span>{label.name}</span></div>
      </div>)}
    </div>
  </>
}

interface WorldSceneProps {
  terrain: Terrain
  compact: boolean
  lite: boolean
  labels: WorldLabel[]
  labelRefs: LabelRefs
  onReady: () => void
}

function World({ terrain, compact, lite, labels, labelRefs, onReady }: WorldSceneProps) {
  const geometry = useMemo(() => buildTerrainGeometry(terrain, lite ? 2 : 1), [terrain, lite])
  const detail = useMemo(() => buildDetailGeometry(terrain, lite ? 2 : 1), [terrain, lite])
  const mask = useMemo(() => buildLakeMask(terrain), [terrain])
  useEffect(() => () => { geometry.dispose(); detail.dispose(); mask.dispose() }, [geometry, detail, mask])
  useEffect(() => () => { terrain.imagery.base.dispose(); terrain.imagery.detail.dispose() }, [terrain])

  const readyOnce = useRef(false)
  useFrame(() => {
    if (readyOnce.current) return
    readyOnce.current = true
    requestAnimationFrame(onReady)
  })

  return <>
    <mesh geometry={geometry}>
      <meshStandardMaterial map={terrain.imagery.base} vertexColors transparent roughness={0.95} metalness={0} />
    </mesh>
    {/* Where they overlap, the base mesh is sunk below this patch. */}
    <mesh geometry={detail}>
      <meshStandardMaterial map={terrain.imagery.detail} roughness={0.95} metalness={0} />
    </mesh>
    <mesh rotation-x={-Math.PI / 2} renderOrder={1}>
      <planeGeometry args={[terrain.meta.kmX, terrain.meta.kmZ]} />
      <meshStandardMaterial color="#2f6475" emissive="#0b2630" roughness={0.32} metalness={0.1} alphaMap={mask} transparent depthWrite={false} />
    </mesh>
    <CoataRiver terrain={terrain} />
    <LabelProjector terrain={terrain} labels={labels} labelRefs={labelRefs} />
    <CameraRig terrain={terrain} compact={compact} />
  </>
}

const smoothstep = (t: number) => {
  const x = MathUtils.clamp(t, 0, 1)
  return x * x * (3 - 2 * x)
}

/** Plateau easing: the camera rests while text is read, then travels. */
const travel = (s: number) => smoothstep((s - 0.08) / 0.8)

// Opacity of an element tied to a range of cover stops.
const presence = (at: number, from: number, to: number) =>
  MathUtils.clamp((at - from) / 0.25, 0, 1) * MathUtils.clamp((to - at) / 0.25, 0, 1)

// Chapter entry and flight progress as the camera shows them (smoothed), shared
// with labels and the river line.
const shown = { entry: 0, flights: { river: 0, archive: 0, chemicals: 0, bay: 0, ecosystem: 0, capachica: 0 } as Record<FlightChapter, number> }

// Scratch vectors reused every frame.
const coverEye = new Vector3()
const coverLook = new Vector3()
const shotEye = new Vector3()
const shotLook = new Vector3()
const eye = new Vector3()
const look = new Vector3()
const projected = new Vector3()

function CameraRig({ terrain, compact }: { terrain: Terrain; compact: boolean }) {
  const { camera, pointer, size } = useThree()
  const toPoint = useMemo(() => (lonLat: LonLat, altitude: number) => lonLatToWorld(terrain, lonLat, toWorldY(LAKE_LEVEL + altitude)), [terrain])
  const curves = useMemo(() => ({
    eye: new CatmullRomCurve3(cameraStops.map((stop) => toPoint(stop.eye, stop.eyeAltitude)), false, 'centripetal'),
    look: new CatmullRomCurve3(cameraStops.map((stop) => toPoint(stop.look, stop.lookAltitude ?? 0)), false, 'centripetal'),
  }), [toPoint])
  const shots = useMemo(() => new Map(Object.entries(basinPoints).map(([id, point]) => {
    const shot = basinShot(point)
    return [id, { eye: toPoint(shot.eye, shot.eyeAltitude), look: toPoint(shot.look, 0) }]
  })), [toPoint])
  const paths = useMemo(() => new Map(Object.entries(flights).map(([chapter, stops]) => [chapter, {
    eye: new CatmullRomCurve3(stops.map((stop) => toPoint(stop.eye, stop.eyeAltitude)), false, 'centripetal'),
    look: new CatmullRomCurve3(stops.map((stop) => toPoint(stop.look, stop.lookAltitude ?? 0)), false, 'centripetal'),
  }])), [toPoint])
  // The chapter's shot is damped, so changing basin reads as a flight.
  const focus = useRef<{ eye: Vector3; look: Vector3 } | null>(null)
  const cover = useRef(worldFrame.cover)

  useEffect(() => () => { if (camera instanceof PerspectiveCamera) camera.clearViewOffset() }, [camera])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1)
    cover.current = MathUtils.damp(cover.current, worldFrame.cover, 2.4, dt)
    worldFrame.coverShown = cover.current
    // One entry blend serves every chapter: only one holds the camera at a time.
    shown.entry = MathUtils.damp(shown.entry, Math.max(...Object.values(worldFrame.entries)), 3, dt)
    for (const chapter of Object.keys(shown.flights) as FlightChapter[]) {
      shown.flights[chapter] = MathUtils.damp(shown.flights[chapter], worldFrame.flights[chapter], 3, dt)
    }

    const last = cameraStops.length - 1
    const segment = Math.min(last - 1, Math.floor(cover.current))
    const t = (segment + travel(cover.current - segment)) / last
    curves.eye.getPoint(t, coverEye)
    curves.look.getPoint(t, coverLook)

    const path = paths.get(worldFrame.chapter)
    if (path) {
      const progress = shown.flights[worldFrame.chapter as FlightChapter]
      path.eye.getPoint(progress, shotEye)
      path.look.getPoint(progress, shotLook)
    } else {
      const shot = shots.get(worldFrame.focus) ?? shots.values().next().value!
      shotEye.copy(shot.eye)
      shotLook.copy(shot.look)
    }
    // Off chapter, the shot waits in place so the next chapter starts from its own view.
    if (!focus.current) focus.current = { eye: shotEye.clone(), look: shotLook.clone() }
    if (shown.entry < 0.002) {
      focus.current.eye.copy(shotEye)
      focus.current.look.copy(shotLook)
    }
    const flight = focus.current.eye.distanceTo(shotEye)
    for (const axis of ['x', 'y', 'z'] as const) {
      focus.current.eye[axis] = MathUtils.damp(focus.current.eye[axis], shotEye[axis], 2, dt)
      focus.current.look[axis] = MathUtils.damp(focus.current.look[axis], shotLook[axis], 2, dt)
    }

    const blend = smoothstep(shown.entry)
    eye.lerpVectors(coverEye, focus.current.eye, blend)
    look.lerpVectors(coverLook, focus.current.look, blend)
    // Rise a little while flying between distant basins.
    eye.y += flight * 0.12 * blend
    // Portrait screens see less width: pull the camera back along its view line.
    if (compact) eye.sub(look).multiplyScalar(1.6).add(look)
    // A slow drift keeps the landscape alive while the reader pauses.
    const time = state.clock.elapsedTime
    eye.x += Math.sin(time * 0.11) * 0.8 + (compact ? 0 : pointer.x * 1.6)
    eye.y += Math.sin(time * 0.07) * 0.3 + (compact ? 0 : pointer.y * 0.8)
    // Low shots stay above the water whatever the drift and pointer add.
    eye.y = Math.max(eye.y, 0.4)
    camera.position.copy(eye)
    camera.lookAt(look)

    // Cover text sits left (desktop) or bottom (phone); focus-chapter panels sit
    // right or bottom. Shift the frustum so the subject lands in the free area.
    if (camera instanceof PerspectiveCamera) {
      const x = compact ? 0 : MathUtils.lerp(-0.17, 0.2, blend) * size.width
      const y = compact ? MathUtils.lerp(0.14, 0.24, blend) * size.height : 0
      camera.setViewOffset(size.width, size.height, x, y, size.width, size.height)
    }
  })
  return null
}

const pointIds = Object.keys(portalPoints) as PortalPoint[]

function LabelProjector({ terrain, labels, labelRefs }: { terrain: Terrain; labels: WorldLabel[]; labelRefs: LabelRefs }) {
  const anchors = useMemo(() => labels.map((label) =>
    lonLatToWorld(terrain, label.at, Math.max(0, toWorldY(elevationAt(terrain, label.at))) + 0.1)), [terrain, labels])
  const points = useMemo(() => pointIds.map((id) => {
    const at = portalPoints[id]
    return lonLatToWorld(terrain, at, Math.max(0, toWorldY(elevationAt(terrain, at))))
  }), [terrain])
  useFrame(({ camera, size }) => {
    const focusBlend = smoothstep(shown.entry)
    labels.forEach((label, index) => {
      const element = labelRefs.current[index]
      if (!element) return
      projected.copy(anchors[index]).project(camera)
      const inChapter = label.chapters?.includes(worldFrame.chapter) ?? false
      const focused = inChapter && label.basin === worldFrame.focus
      const inCover = label.from === undefined || label.to === undefined ? 0 : presence(worldFrame.coverShown, label.from, label.to) * (1 - focusBlend)
      const inFocus = inChapter ? focusBlend * (focused || label.basin === undefined ? 1 : 0.75) : 0
      const opacity = projected.z < 1 ? Math.min(1, inCover + inFocus) : 0
      const x = (projected.x + 1) / 2 * size.width
      const y = (1 - projected.y) / 2 * size.height
      element.style.opacity = String(opacity)
      element.style.visibility = opacity < 0.01 ? 'hidden' : 'visible'
      element.classList.toggle('is-focus', focused && focusBlend > 0.5)
      if (opacity >= 0.01) element.style.transform = `translate3d(${x}px, ${y}px, 0)`
      worldFrame.labels.set(label.id, { x, y, visible: opacity > 0.3 })
    })
    points.forEach((point, index) => {
      projected.copy(point).project(camera)
      worldFrame.points.set(pointIds[index], { x: (projected.x + 1) / 2 * size.width, y: (1 - projected.y) / 2 * size.height, visible: projected.z < 1 })
    })
  })
  return null
}

const RIVER_SEGMENTS = 400

function CoataRiver({ terrain }: { terrain: Terrain }) {
  const points = useMemo(() => {
    const dry = []
    for (const point of coataTrace) {
      dry.push(point)
      if (isLake(terrain, point)) break
    }
    // Drawn from the mouth upstream, so the river chapter can trace it as the camera climbs.
    const curve = new CatmullRomCurve3(dry.reverse().map((point) => lonLatToWorld(terrain, point)))
    return curve.getSpacedPoints(RIVER_SEGMENTS).map((point) =>
      point.setY(Math.max(0, toWorldY(elevationAt(terrain, worldToLonLat(terrain, point)))) + 0.12))
  }, [terrain])
  const line = useRef<ComponentRef<typeof Line>>(null)
  useFrame(() => {
    if (!line.current) return
    // On the cover's Juliaca stops, along the river and chemicals chapters, and
    // when the discharges chapter reaches the Coata.
    const focusBlend = smoothstep(shown.entry)
    const inRiver = worldFrame.chapter === 'river'
    const onCoata = inRiver || worldFrame.chapter === 'chemicals' || (worldFrame.chapter === 'discharges' && worldFrame.focus === 'coata') ? focusBlend : 0
    line.current.material.opacity = Math.max(presence(worldFrame.coverShown, 1.55, 4.7) * (1 - focusBlend), onCoata)
    const drawn = inRiver ? MathUtils.lerp(1, MathUtils.clamp(0.1 + shown.flights.river * 1.1, 0, 1), focusBlend) : 1
    line.current.geometry.instanceCount = Math.max(1, Math.round(drawn * RIVER_SEGMENTS))
  })
  return <Line ref={line} points={points} color="#e0b35a" lineWidth={2.5} transparent opacity={0} depthTest={false} renderOrder={2} />
}
