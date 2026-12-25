import { useEffect, useMemo, useRef } from 'react'
import type { RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { CatmullRomCurve3, Color, Fog, MathUtils, PerspectiveCamera, Vector3 } from 'three'
import { FOG_FAR, FOG_NEAR, skyPalette } from './atmosphere.config'
import { smooth } from './random'

export type V3 = readonly [x: number, y: number, z: number]
export interface CameraKey { eye: V3; look: V3 }

const eye = new Vector3()
const look = new Vector3()
const fogAir = new Color(skyPalette.fog)

interface Props {
  keys: CameraKey[]
  /** Scroll progress through the shot, 0 → 1. */
  progress: RefObject<number>
  compact: boolean
  waterLevel: number
  underwaterColor: string
  /** How far one sees under water, in metres. */
  underwaterFar?: number
  /** Moves the subject off centre, as fractions of the screen: left and up are positive. */
  viewShift?: readonly [x: number, y: number]
}

/** The camera follows the reader's scroll along the keys of a shot. */
export function ShotCamera({ keys, progress, compact, waterLevel, underwaterColor, underwaterFar = 7, viewShift }: Props) {
  const { camera, pointer, scene, size } = useThree()
  const curves = useMemo(() => ({
    eye: new CatmullRomCurve3(keys.map((key) => new Vector3(...key.eye)), false, 'centripetal'),
    look: new CatmullRomCurve3(keys.map((key) => new Vector3(...key.look)), false, 'centripetal'),
  }), [keys])
  const fogWater = useMemo(() => new Color(underwaterColor), [underwaterColor])
  const shown = useRef(progress.current ?? 0)
  const pan = useRef({ x: 0, y: 0 })
  useEffect(() => {
    if (!(scene.fog instanceof Fog)) return
    const fog = scene.fog
    return () => { fog.color.copy(fogAir); fog.near = FOG_NEAR; fog.far = FOG_FAR }
  }, [scene])

  const [shiftX, shiftY] = viewShift ?? [0, 0]
  useEffect(() => {
    if (!(camera instanceof PerspectiveCamera) || (!shiftX && !shiftY)) return
    camera.setViewOffset(size.width, size.height, shiftX * size.width, shiftY * size.height, size.width, size.height)
    return () => camera.clearViewOffset()
  }, [camera, size, shiftX, shiftY])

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
      const under = smooth(0, 1, (waterLevel + 0.02 - eye.y) / 0.12)
      fog.color.copy(fogAir).lerp(fogWater, under)
      fog.near = MathUtils.lerp(FOG_NEAR, 0, under)
      fog.far = MathUtils.lerp(FOG_FAR, underwaterFar, under)
    }
  })
  return null
}
