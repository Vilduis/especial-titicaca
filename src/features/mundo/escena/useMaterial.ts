import { useEffect, useState } from 'react'
import type { Material } from 'three'

/** A material made once and disposed with the component. */
export function useMaterial<T extends Material>(create: () => T) {
  const [material] = useState(create)
  useEffect(() => () => material.dispose(), [material])
  return material
}
