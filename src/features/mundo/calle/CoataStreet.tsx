import { useEffect, useMemo, useRef } from 'react'
import type { RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { BoxGeometry, CylinderGeometry, DoubleSide, IcosahedronGeometry, MeshStandardMaterial, Vector3 } from 'three'
import type { Material } from 'three'
import { Clouds, Hills, Sky, Sun } from '../escena/Atmosphere'
import { Instanced } from '../escena/Instanced'
import { tuftGeometry } from '../escena/instances'
import { ShotCamera } from '../escena/ShotCamera'
import { useMaterial } from '../escena/useMaterial'
import { buildFacades } from './facades'
import { bottleGeometry, buildBridge, buildGround, buildRubbish, buildStreets, buildTown, buildTufts } from './town'
import type { BucketKey } from './town'
import { WATER_LEVEL, palette, streetShots } from './street.config'
import type { StreetShot } from './street.config'

interface Props {
  shot: StreetShot
  /** Scroll progress through the shot, 0 → 1. */
  progress: RefObject<number>
  active: boolean
  compact: boolean
  /** Phones and software WebGL: no shadows, fewer props. */
  lite: boolean
}

const SUN_TARGET = new Vector3(0, 0, -40)

/**
 * The scene of the original clips, in daylight and in real time: the camera
 * follows the reader's scroll through Juliaca's streets and down the Coata.
 */
export default function CoataStreet({ shot, progress, active, compact, lite }: Props) {
  return <Canvas
    frameloop={active ? 'always' : 'never'}
    shadows={lite ? false : 'percentage'}
    dpr={lite ? [1, 1.25] : [1, 1.75]}
    gl={{ antialias: !lite, powerPreference: 'high-performance' }}
    camera={{ fov: compact ? 62 : 48, near: 0.05, far: 2600, position: [95, 120, 150] }}
  >
    <Street shot={shot} progress={progress} compact={compact} lite={lite} />
  </Canvas>
}

function Street({ shot, progress, compact, lite }: Omit<Props, 'active'>) {
  return <>
    <Sky lite={lite} />
    <Sun lite={lite} target={SUN_TARGET} shadowExtent={150} />
    <Clouds />
    <Hills />
    <Ground lite={lite} />
    <Water />
    <Streets />
    <Town lite={lite} />
    <Bridge />
    <Tufts lite={lite} />
    <Rubbish lite={lite} />
    <ShotCamera keys={streetShots[shot]} progress={progress} compact={compact} waterLevel={WATER_LEVEL} underwaterColor={palette.underwater} />
  </>
}

function Ground({ lite }: { lite: boolean }) {
  const geometry = useMemo(() => buildGround(lite), [lite])
  useEffect(() => () => geometry.dispose(), [geometry])
  return <mesh geometry={geometry} receiveShadow>
    <meshStandardMaterial vertexColors roughness={0.97} />
  </mesh>
}

function Water() {
  const material = useRef<MeshStandardMaterial>(null)
  useFrame(({ clock }) => {
    // A slow shimmer: the murky surface catches the sky as it moves.
    if (material.current) material.current.envMapIntensity = 0.85 + Math.sin(clock.elapsedTime * 0.8) * 0.08
  })
  return <mesh rotation-x={-Math.PI / 2} position-y={WATER_LEVEL} receiveShadow>
    <planeGeometry args={[1400, 1400]} />
    <meshStandardMaterial ref={material} color={palette.water} roughness={0.08} metalness={0.35} side={DoubleSide} transparent opacity={0.9} />
  </mesh>
}

function Streets() {
  const streets = useMemo(() => buildStreets(), [])
  const asphalt = useMaterial(() => new MeshStandardMaterial({ color: palette.asphalt, roughness: 0.92 }))
  const sidewalk = useMaterial(() => new MeshStandardMaterial({ color: palette.sidewalk, roughness: 0.9 }))
  const mark = useMaterial(() => new MeshStandardMaterial({ color: '#e9e6dc', roughness: 0.8 }))
  const post = useMaterial(() => new MeshStandardMaterial({ color: '#3a3d40', roughness: 0.6, metalness: 0.4 }))
  const postGeometry = useMemo(() => new CylinderGeometry(0.09, 0.13, 8, 6), [])
  const strip = useMemo(() => new BoxGeometry(1, 0.1, 1), [])
  return <>
    <Instanced geometry={strip} material={asphalt} matrices={streets.asphalt} receiveShadow />
    <Instanced geometry={strip} material={sidewalk} matrices={streets.sidewalks} receiveShadow />
    <Instanced geometry={strip} material={mark} matrices={streets.marks} />
    <Instanced geometry={postGeometry} material={post} matrices={streets.posts} castShadow />
  </>
}

function Town({ lite }: { lite: boolean }) {
  const { gl } = useThree()
  const town = useMemo(() => buildTown(lite), [lite])
  const facades = useMemo(() => buildFacades(lite ? 2 : Math.min(8, gl.capabilities.getMaxAnisotropy())), [lite, gl])
  const materials = useMemo(() => {
    const map = new Map<BucketKey, Material>()
    for (const [kind, texture] of Object.entries(facades.upper)) map.set(`upper:${kind}` as BucketKey, new MeshStandardMaterial({ map: texture, roughness: 0.85 }))
    for (const [kind, texture] of Object.entries(facades.street)) map.set(`street:${kind}` as BucketKey, new MeshStandardMaterial({ map: texture, roughness: 0.8 }))
    map.set('side', new MeshStandardMaterial({ map: facades.side, roughness: 0.95 }))
    map.set('roof', new MeshStandardMaterial({ map: facades.roof, roughness: 0.95 }))
    map.set('slab', new MeshStandardMaterial({ color: '#d2d0c9', roughness: 0.9 }))
    return map
  }, [facades])
  const tank = useMaterial(() => new MeshStandardMaterial({ color: '#1d1f20', roughness: 0.45 }))
  const rebar = useMaterial(() => new MeshStandardMaterial({ color: '#5b4636', roughness: 0.7, metalness: 0.5 }))
  const tankGeometry = useMemo(() => new CylinderGeometry(0.62, 0.55, 1.25, 12), [])
  const rebarGeometry = useMemo(() => new CylinderGeometry(0.025, 0.025, 1, 4), [])
  useEffect(() => () => {
    town.buildings.forEach((geometry) => geometry.dispose())
    materials.forEach((material) => material.dispose())
    Object.values(facades.upper).forEach((texture) => texture.dispose())
    Object.values(facades.street).forEach((texture) => texture.dispose())
    facades.side.dispose(); facades.roof.dispose()
  }, [town, materials, facades])
  return <>
    {[...town.buildings].map(([key, geometry]) => <mesh key={key} geometry={geometry} material={materials.get(key)} castShadow receiveShadow />)}
    <Instanced geometry={tankGeometry} material={tank} matrices={town.tanks} castShadow />
    {!lite && <Instanced geometry={rebarGeometry} material={rebar} matrices={town.rebars} />}
  </>
}

function Bridge() {
  const bridge = useMemo(() => buildBridge(), [])
  const box = useMemo(() => new BoxGeometry(1, 1, 1), [])
  const concrete = useMaterial(() => new MeshStandardMaterial({ color: '#8e8b84', roughness: 0.9 }))
  const rail = useMaterial(() => new MeshStandardMaterial({ color: palette.bridge, roughness: 0.5, metalness: 0.2 }))
  useEffect(() => () => box.dispose(), [box])
  return <>
    <Instanced geometry={box} material={concrete} matrices={bridge.concrete} castShadow receiveShadow />
    <Instanced geometry={box} material={rail} matrices={bridge.rails} castShadow />
  </>
}

function Tufts({ lite }: { lite: boolean }) {
  const tufts = useMemo(() => buildTufts(lite), [lite])
  const geometry = useMemo(() => tuftGeometry(), [])
  const material = useMaterial(() => new MeshStandardMaterial({ color: '#a8a058', roughness: 1 }))
  return <Instanced geometry={geometry} material={material} matrices={tufts} />
}

function Rubbish({ lite }: { lite: boolean }) {
  const rubbish = useMemo(() => buildRubbish(lite), [lite])
  const bottle = useMemo(() => bottleGeometry(), [])
  const bag = useMemo(() => {
    const geometry = new IcosahedronGeometry(0.2, 1)
    geometry.scale(1.3, 0.55, 1)
    return geometry
  }, [])
  const plastic = useMaterial(() => new MeshStandardMaterial({ roughness: 0.18, metalness: 0.05, transparent: true, opacity: 0.88 }))
  const film = useMaterial(() => new MeshStandardMaterial({ roughness: 0.6, flatShading: true }))
  return <>
    <Instanced geometry={bottle} material={plastic} matrices={rubbish.bottles.matrices} colors={rubbish.bottles.colors} castShadow={!lite} />
    <Instanced geometry={bag} material={film} matrices={rubbish.bags.matrices} colors={rubbish.bags.colors} castShadow={!lite} />
  </>
}
