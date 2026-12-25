import { useLayoutEffect, useRef } from 'react'
import type { BufferGeometry, Color, InstancedMesh, Material, Matrix4 } from 'three'

export function Instanced({ geometry, matrices, colors, material, castShadow, receiveShadow }: { geometry: BufferGeometry; matrices: Matrix4[]; colors?: Color[]; material: Material; castShadow?: boolean; receiveShadow?: boolean }) {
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
