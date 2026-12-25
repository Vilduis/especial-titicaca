import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { Environment } from '@react-three/drei'
import type { DirectionalLight, Vector3 } from 'three'
import { FOG_FAR, FOG_NEAR, SUN, buildHills, cloudTexture, hillGeometry, skyMaterial, skyPalette } from './atmosphere.config'
import { random } from './random'

/** Background, haze, sky dome, the environment it lights and the fill light. */
export function Sky({ lite }: { lite: boolean }) {
  const sky = useMemo(() => skyMaterial(), [])
  return <>
    <color attach="background" args={[skyPalette.skyHorizon]} />
    <fog attach="fog" args={[skyPalette.fog, FOG_NEAR, FOG_FAR]} />
    <mesh material={sky} scale={2000} renderOrder={-1}><sphereGeometry args={[1, 32, 16]} /></mesh>
    <Environment resolution={lite ? 64 : 128} frames={1}>
      <mesh material={sky} scale={50}><sphereGeometry args={[1, 32, 16]} /></mesh>
    </Environment>
    <hemisphereLight args={['#cfe3f2', '#7a6a4c', 1.1]} />
  </>
}

/** `target` is what the light aims at; `shadowExtent`, half the side of the shadowed square around it. */
export function Sun({ lite, target, shadowExtent }: { lite: boolean; target: Vector3; shadowExtent: number }) {
  const light = useRef<DirectionalLight>(null)
  useLayoutEffect(() => {
    const sun = light.current
    if (!sun) return
    sun.target.position.copy(target)
    sun.target.updateMatrixWorld()
    sun.position.copy(target).addScaledVector(SUN, 260)
    const camera = sun.shadow.camera
    camera.left = -shadowExtent; camera.right = shadowExtent; camera.top = shadowExtent; camera.bottom = -shadowExtent
    camera.near = 10; camera.far = 600
    camera.updateProjectionMatrix()
  }, [target, shadowExtent])
  return <directionalLight ref={light} intensity={3.1} color="#fff1dc" castShadow={!lite} shadow-mapSize={[2048, 2048]} shadow-bias={-0.0003} shadow-normalBias={0.04} />
}

export function Clouds() {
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

export function Hills() {
  const hills = useMemo(() => buildHills(), [])
  const geometries = useMemo(() => [0, 1, 2, 3].map(hillGeometry), [])
  useEffect(() => () => geometries.forEach((geometry) => geometry.dispose()), [geometries])
  return <>{hills.map((hill, i) => <mesh key={i} geometry={geometries[hill.seed % geometries.length]} matrixAutoUpdate={false} matrix={hill.matrix}>
    <meshStandardMaterial vertexColors flatShading roughness={1} />
  </mesh>)}</>
}
