import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { RefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment } from '@react-three/drei'
import { BackSide, BoxGeometry, BufferAttribute, CatmullRomCurve3, Color, ConeGeometry, CylinderGeometry, DoubleSide, Fog, IcosahedronGeometry, MathUtils, MeshStandardMaterial, ShaderMaterial, Vector3 } from 'three'
import type { BufferGeometry, DirectionalLight, InstancedMesh, Material, Matrix4 } from 'three'
import { buildFacades, cloudTexture } from './facades'
import { bottleGeometry, buildBridge, buildGround, buildHills, buildRubbish, buildStreets, buildTown, buildTufts, tuftGeometry } from './town'
import type { BucketKey } from './town'
import { WATER_LEVEL, noise, palette, random, streetShots } from './street.config'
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

const SUN = new Vector3(-0.5, 0.72, 0.48).normalize()
const FOG_NEAR = 180
const FOG_FAR = 1700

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
  const sky = useMemo(() => skyMaterial(), [])
  return <>
    <color attach="background" args={[palette.skyHorizon]} />
    <fog attach="fog" args={[palette.fog, FOG_NEAR, FOG_FAR]} />
    <mesh material={sky} scale={2000} renderOrder={-1}><sphereGeometry args={[1, 32, 16]} /></mesh>
    <Environment resolution={lite ? 64 : 128} frames={1}>
      <mesh material={sky} scale={50}><sphereGeometry args={[1, 32, 16]} /></mesh>
    </Environment>
    <hemisphereLight args={['#cfe3f2', '#7a6a4c', 1.1]} />
    <Sun lite={lite} />
    <Clouds />
    <Hills />
    <Ground lite={lite} />
    <Water />
    <Streets />
    <Town lite={lite} />
    <Bridge />
    <Tufts lite={lite} />
    <Rubbish lite={lite} />
    <CameraRig shot={shot} progress={progress} compact={compact} />
  </>
}

function skyMaterial() {
  return new ShaderMaterial({
    side: BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      top: { value: new Color(palette.skyTop) },
      horizon: { value: new Color(palette.skyHorizon) },
      sun: { value: SUN },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDirection;
      void main() {
        vDirection = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 top;
      uniform vec3 horizon;
      uniform vec3 sun;
      varying vec3 vDirection;
      void main() {
        float h = max(vDirection.y, 0.0);
        vec3 color = mix(horizon, top, pow(h, 0.45));
        float glow = max(dot(vDirection, sun), 0.0);
        color += vec3(1.0, 0.95, 0.85) * (pow(glow, 900.0) * 6.0 + pow(glow, 12.0) * 0.18);
        gl_FragColor = vec4(color, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
}

function Sun({ lite }: { lite: boolean }) {
  const target = useMemo(() => new Vector3(0, 0, -40), [])
  const light = useRef<DirectionalLight>(null)
  useLayoutEffect(() => {
    const sun = light.current
    if (!sun) return
    sun.target.position.copy(target)
    sun.target.updateMatrixWorld()
    sun.position.copy(target).addScaledVector(SUN, 260)
    const camera = sun.shadow.camera
    camera.left = -150; camera.right = 150; camera.top = 150; camera.bottom = -150
    camera.near = 10; camera.far = 600
    camera.updateProjectionMatrix()
  }, [target])
  return <directionalLight ref={light} intensity={3.1} color="#fff1dc" castShadow={!lite} shadow-mapSize={[2048, 2048]} shadow-bias={-0.0003} shadow-normalBias={0.04} />
}

function Clouds() {
  const texture = useMemo(() => cloudTexture(), [])
  const clouds = useMemo(() => {
    const rand = random(5)
    return Array.from({ length: 22 }, () => {
      const angle = rand() * Math.PI * 2
      const distance = 500 + rand() * 900
      const size = 220 + rand() * 360
      return { position: [Math.cos(angle) * distance, 170 + rand() * 260, Math.sin(angle) * distance - 100] as const, scale: [size, size * 0.45, 1] as const, opacity: 0.6 + rand() * 0.4 }
    })
  }, [])
  useEffect(() => () => texture.dispose(), [texture])
  return <>{clouds.map((cloud, i) => <sprite key={i} position={cloud.position} scale={cloud.scale}>
    <spriteMaterial map={texture} transparent opacity={cloud.opacity} depthWrite={false} fog={false} />
  </sprite>)}</>
}

function hillGeometry(seed: number) {
  const geometry = new ConeGeometry(1, 1, 11, 6)
  geometry.translate(0, 0.5, 0)
  const position = geometry.getAttribute('position')
  const colors = new Float32Array(position.count * 3)
  const green = new Color(palette.hill), rock = new Color(palette.hillRock), color = new Color()
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), y = position.getY(i), z = position.getZ(i)
    if (y > 0.01 && y < 0.99) {
      const n = noise(x * 2.3 + seed * 3.1, z * 2.3 + y * 4 + seed)
      const push = 0.75 + n * 0.55
      position.setXYZ(i, x * push, y * (0.9 + n * 0.25), z * push)
    }
    color.copy(green).lerp(rock, Math.min(1, Math.max(0, (y - 0.45) * 1.6)) * 0.8).multiplyScalar(0.85 + noise(x * 5 + seed, z * 5) * 0.3)
    colors.set([color.r, color.g, color.b], i * 3)
  }
  geometry.setAttribute('color', new BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  return geometry
}

function Hills() {
  const hills = useMemo(() => buildHills(), [])
  const geometries = useMemo(() => [0, 1, 2, 3].map(hillGeometry), [])
  useEffect(() => () => geometries.forEach((geometry) => geometry.dispose()), [geometries])
  return <>{hills.map((hill, i) => <mesh key={i} geometry={geometries[hill.seed % geometries.length]} matrixAutoUpdate={false} matrix={hill.matrix}>
    <meshStandardMaterial vertexColors flatShading roughness={1} />
  </mesh>)}</>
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

const unitBox = new BoxGeometry(1, 1, 1)

function Instanced({ geometry, matrices, colors, material, castShadow, receiveShadow }: { geometry: BufferGeometry; matrices: Matrix4[]; colors?: Color[]; material: Material; castShadow?: boolean; receiveShadow?: boolean }) {
  const mesh = useRef<InstancedMesh>(null)
  useLayoutEffect(() => {
    const instances = mesh.current
    if (!instances) return
    matrices.forEach((matrix, i) => instances.setMatrixAt(i, matrix))
    colors?.forEach((color, i) => instances.setColorAt(i, color))
    instances.instanceMatrix.needsUpdate = true
    if (instances.instanceColor) instances.instanceColor.needsUpdate = true
    instances.computeBoundingSphere()
  }, [matrices, colors])
  return <instancedMesh ref={mesh} args={[geometry, material, matrices.length]} castShadow={castShadow} receiveShadow={receiveShadow} frustumCulled={false} />
}

function useMaterial<T extends Material>(create: () => T) {
  const [material] = useState(create)
  useEffect(() => () => material.dispose(), [material])
  return material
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
  const concrete = useMaterial(() => new MeshStandardMaterial({ color: '#8e8b84', roughness: 0.9 }))
  const rail = useMaterial(() => new MeshStandardMaterial({ color: palette.bridge, roughness: 0.5, metalness: 0.2 }))
  return <>
    <Instanced geometry={unitBox} material={concrete} matrices={bridge.concrete} castShadow receiveShadow />
    <Instanced geometry={unitBox} material={rail} matrices={bridge.rails} castShadow />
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

const smoothstep = (t: number) => {
  const x = MathUtils.clamp(t, 0, 1)
  return x * x * (3 - 2 * x)
}

const eye = new Vector3()
const look = new Vector3()
const fogAir = new Color(palette.fog)
const fogWater = new Color(palette.underwater)

function CameraRig({ shot, progress, compact }: { shot: StreetShot; progress: RefObject<number>; compact: boolean }) {
  const { camera, pointer, scene } = useThree()
  const curves = useMemo(() => {
    const keys = streetShots[shot]
    return {
      eye: new CatmullRomCurve3(keys.map((key) => new Vector3(...key.eye)), false, 'centripetal'),
      look: new CatmullRomCurve3(keys.map((key) => new Vector3(...key.look)), false, 'centripetal'),
    }
  }, [shot])
  const shown = useRef(progress.current ?? 0)
  const pan = useRef({ x: 0, y: 0 })
  useEffect(() => {
    if (!(scene.fog instanceof Fog)) return
    const fog = scene.fog
    return () => { fog.color.copy(fogAir); fog.near = FOG_NEAR; fog.far = FOG_FAR }
  }, [scene])

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.1)
    shown.current = MathUtils.damp(shown.current, progress.current ?? 0, 3, dt)
    curves.eye.getPoint(shown.current, eye)
    curves.look.getPoint(shown.current, look)
    // Portrait screens are narrow: keep the camera closer to the river line.
    if (compact) eye.x = MathUtils.lerp(eye.x, look.x, 0.45)
    // Pointer and a slow sway keep the frame alive while the reader pauses.
    pan.current.x = MathUtils.damp(pan.current.x, compact ? 0 : pointer.x, 2, dt)
    pan.current.y = MathUtils.damp(pan.current.y, compact ? 0 : pointer.y, 2, dt)
    const reach = MathUtils.clamp(eye.y / 30, 0.08, 1)
    const time = state.clock.elapsedTime
    eye.x += (pan.current.x * 2.2 + Math.sin(time * 0.23) * 0.4) * reach
    eye.y += (pan.current.y * 1.1 + Math.sin(time * 0.17) * 0.2) * reach
    camera.position.copy(eye)
    camera.lookAt(look)

    // Under the surface: the murky water closes the view.
    const fog = state.scene.fog
    if (fog instanceof Fog) {
      const under = smoothstep((WATER_LEVEL + 0.02 - eye.y) / 0.12)
      fog.color.copy(fogAir).lerp(fogWater, under)
      fog.near = MathUtils.lerp(FOG_NEAR, 0, under)
      fog.far = MathUtils.lerp(FOG_FAR, 7, under)
    }
  })
  return null
}
