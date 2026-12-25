import { useEffect, useMemo, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { CanvasTexture, DoubleSide, MeshStandardMaterial, SRGBColorSpace, TextureLoader, Vector3 } from 'three'
import type { Group, Mesh, Texture } from 'three'
import { asset } from '../../../core/media/asset'
import { Clouds, Sky, Sun } from '../escena/Atmosphere'
import { canvas } from '../escena/atmosphere.config'
import { Instanced } from '../escena/Instanced'
import { tuftGeometry } from '../escena/instances'
import type { SceneViewProps } from '../escena/ScenePortal'
import { ShotCamera } from '../escena/ShotCamera'
import { useMaterial } from '../escena/useMaterial'
import { agaveGeometry, plantAgaves, plantTotora, plantTufts, totoraGeometry } from './flora'
import { buildGround, rippleTexture, strawTexture } from './ground'
import { buildShoreHills, hillTexture } from './hills'
import { WATER_LEVEL, figures, groundHeight, palette, shoreShot, shoreZ } from './shore.config'
import type { Figure } from './shore.config'
import { buildVillage } from './village'

interface Props extends SceneViewProps {
  /** Scroll progress through the shot, 0 → 1. */
  progress: RefObject<number>
}

// From higher up the camera sees the whole shore, and the figures leave it.
const FIGURES_CEILING = 5
const SUN_TARGET = new Vector3(35, 0, -10)
// The subject sits left of the chapter's text, or above it on portrait screens.
const WIDE_SHIFT = [0.22, 0] as const
const TALL_SHIFT = [0, 0.14] as const

/** The Capachica shore in daylight: the camera follows the reader's scroll from the lake to the village. */
export default function ShoreScene({ progress, active, compact, lite }: Props) {
  return <Canvas
    frameloop={active ? 'always' : 'never'}
    shadows={lite ? false : 'percentage'}
    dpr={lite ? [1, 1.25] : [1, 1.75]}
    gl={{ antialias: !lite, powerPreference: 'high-performance' }}
    camera={{ fov: compact ? 62 : 46, near: 0.05, far: 2600, position: [...shoreShot[0].eye] }}
  >
    <Sky lite={lite} />
    <Sun lite={lite} target={SUN_TARGET} shadowExtent={70} />
    <Clouds />
    <Ranges lite={lite} />
    <Ground lite={lite} />
    <Lake lite={lite} />
    <Plants lite={lite} />
    <Village lite={lite} />
    {figures.map((figure) => <Cutout key={figure.x} figure={figure} />)}
    <ShotCamera keys={shoreShot} progress={progress} compact={compact} waterLevel={WATER_LEVEL} underwaterColor={palette.underwater} underwaterFar={19} viewShift={compact ? TALL_SHIFT : WIDE_SHIFT} />
  </Canvas>
}

function useAnisotropy(lite: boolean) {
  const { gl } = useThree()
  return lite ? 2 : Math.min(8, gl.capabilities.getMaxAnisotropy())
}

/** Dry hills behind the village and all around the lake. */
function Ranges({ lite }: { lite: boolean }) {
  const anisotropy = useAnisotropy(lite)
  const hills = useMemo(() => buildShoreHills(lite), [lite])
  const grass = useMemo(() => hillTexture(anisotropy), [anisotropy])
  useEffect(() => () => hills.dispose(), [hills])
  useEffect(() => () => grass.dispose(), [grass])
  return <mesh geometry={hills}>
    {/* A little of their own light: slopes turned from the sun stay grass, not black. */}
    <meshStandardMaterial map={grass} vertexColors flatShading roughness={1} emissiveMap={grass} emissive="#24230f" />
  </mesh>
}

function Ground({ lite }: { lite: boolean }) {
  const anisotropy = useAnisotropy(lite)
  const geometry = useMemo(() => buildGround(lite), [lite])
  const straw = useMemo(() => strawTexture(anisotropy), [anisotropy])
  useEffect(() => () => geometry.dispose(), [geometry])
  useEffect(() => () => straw.dispose(), [straw])
  return <mesh geometry={geometry} receiveShadow>
    <meshStandardMaterial map={straw} vertexColors roughness={0.97} />
  </mesh>
}

function Lake({ lite }: { lite: boolean }) {
  const anisotropy = useAnisotropy(lite)
  const ripples = useMemo(() => rippleTexture(anisotropy), [anisotropy])
  const mesh = useRef<Mesh>(null)
  useEffect(() => () => ripples.dispose(), [ripples])
  const surface = useRef<MeshStandardMaterial>(null)
  useFrame(({ camera, clock }) => {
    // The flecks drift slowly, as light on moving water.
    if (mesh.current) mesh.current.position.x = Math.sin(clock.elapsedTime * 0.12) * 0.8
    // Seen from below, the surface closes the view like a ceiling.
    if (surface.current) surface.current.opacity = camera.position.y < WATER_LEVEL ? 0.94 : 0.76
  })
  return <mesh ref={mesh} rotation-x={-Math.PI / 2} position-y={WATER_LEVEL} receiveShadow>
    <planeGeometry args={[1400, 1400]} />
    <meshStandardMaterial ref={surface} map={ripples} color={palette.water} roughness={0.16} metalness={0.25} side={DoubleSide} transparent />
  </mesh>
}

function Plants({ lite }: { lite: boolean }) {
  const totora = useMemo(() => plantTotora(lite), [lite])
  const agaves = useMemo(() => plantAgaves(lite), [lite])
  const tufts = useMemo(() => plantTufts(lite), [lite])
  const sickGeometry = useMemo(() => totoraGeometry(false), [])
  const healthyGeometry = useMemo(() => totoraGeometry(true), [])
  const agave = useMemo(() => agaveGeometry(), [])
  const tuft = useMemo(() => tuftGeometry(), [])
  // A touch of their own colour keeps the leaves readable against the light.
  const leaf = useMaterial(() => {
    const material = new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, roughness: 0.85 })
    material.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * 0.08;')
    }
    return material
  })
  const straw = useMaterial(() => new MeshStandardMaterial({ color: '#d0bb6e', roughness: 1 }))
  useEffect(() => () => { sickGeometry.dispose(); healthyGeometry.dispose(); agave.dispose(); tuft.dispose() }, [sickGeometry, healthyGeometry, agave, tuft])
  return <>
    <Instanced geometry={sickGeometry} material={leaf} matrices={totora.sick} castShadow />
    <Instanced geometry={healthyGeometry} material={leaf} matrices={totora.healthy} castShadow />
    <Instanced geometry={agave} material={leaf} matrices={agaves} castShadow receiveShadow />
    <Instanced geometry={tuft} material={straw} matrices={tufts} />
  </>
}

function Village({ lite }: { lite: boolean }) {
  const anisotropy = useAnisotropy(lite)
  const village = useMemo(() => buildVillage(anisotropy), [anisotropy])
  useEffect(() => () => village.dispose(), [village])
  return <primitive object={village.group} />
}

/** A soft dark patch that seats a figure on the ground, also without shadows. */
function contactTexture() {
  const [element, g] = canvas(64, 64)
  const shade = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  shade.addColorStop(0, 'rgb(40 30 15 / 55%)')
  shade.addColorStop(1, 'rgb(40 30 15 / 0%)')
  g.fillStyle = shade
  g.fillRect(0, 0, 64, 64)
  const texture = new CanvasTexture(element)
  texture.colorSpace = SRGBColorSpace
  return texture
}

/** A figure cut out of the original clips, standing and always turned to the camera. */
function Cutout({ figure }: { figure: Figure }) {
  const [picture, setPicture] = useState<{ map: Texture; aspect: number } | null>(null)
  const group = useRef<Group>(null)
  const mesh = useRef<Mesh>(null)
  const contact = useMemo(() => contactTexture(), [])
  useEffect(() => () => contact.dispose(), [contact])
  useEffect(() => {
    let alive = true
    const map = new TextureLoader().load(asset(`media/capachica/${figure.image}.webp`), (loaded) => {
      if (alive) setPicture({ map: loaded, aspect: loaded.image.width / loaded.image.height })
    })
    map.colorSpace = SRGBColorSpace
    map.anisotropy = 4
    return () => { alive = false; map.dispose() }
  }, [figure.image])
  const z = shoreZ(figure.x) + figure.d
  const y = groundHeight(figure.x, z)
  useFrame(({ camera }) => {
    if (group.current) group.current.visible = camera.position.x > figure.from && camera.position.y < FIGURES_CEILING
    if (mesh.current) mesh.current.rotation.y = Math.atan2(camera.position.x - figure.x, camera.position.z - z)
  })
  if (!picture) return null
  const width = figure.height * picture.aspect
  return <group ref={group}>
    <mesh ref={mesh} position={[figure.x, y + figure.height / 2 - 0.03, z]} castShadow>
      <planeGeometry args={[width, figure.height]} />
      {/* Unlit and not tone mapped: the clip's colours are already lit. */}
      <meshBasicMaterial map={picture.map} alphaTest={0.5} side={DoubleSide} toneMapped={false} />
    </mesh>
    <mesh position={[figure.x, y + 0.03, z]} rotation-x={-Math.PI / 2} scale={[width * 1.15, width * 0.5, 1]}>
      <planeGeometry />
      <meshBasicMaterial map={contact} transparent depthWrite={false} />
    </mesh>
  </group>
}
