import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { ConeGeometry, Object3D } from 'three'
import type { Color, Matrix4 } from 'three'
import { random } from './random'

export interface Instances { matrices: Matrix4[]; colors: Color[] }

const dummy = new Object3D()

/** Matrix of one instance: position, scale and turn around the vertical. */
export const place = (x: number, y: number, z: number, sx = 1, sy = 1, sz = sx, ry = 0) => {
  dummy.position.set(x, y, z)
  dummy.rotation.set(0, ry, 0)
  dummy.scale.set(sx, sy, sz)
  dummy.updateMatrix()
  return dummy.matrix.clone()
}

/** Ichu grass: a clump of thin leaning blades. */
export function tuftGeometry() {
  const rand = random(3)
  const blades = Array.from({ length: 7 }, () => {
    const blade = new ConeGeometry(0.035, 0.55 + rand() * 0.3, 3)
    blade.translate(0, 0.3, 0)
    blade.rotateZ((rand() - 0.5) * 0.9)
    blade.rotateY(rand() * 6.28)
    blade.translate((rand() - 0.5) * 0.18, 0, (rand() - 0.5) * 0.18)
    return blade
  })
  return mergeGeometries(blades)
}
