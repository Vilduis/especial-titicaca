import { lazy, Suspense, useState } from 'react'
import type { RefObject } from 'react'
import { useMediaQuery } from '../../../core/accessibility/useMediaQuery'
import { useMediaProximity } from '../../../core/media/useMediaProximity'
import { isSoftwareRenderer } from '../world-progress'
import type { StreetShot } from './street.config'

// Separate chunk: WorldLayer preloads it during the loading screen.
const CoataStreet = lazy(() => import('./CoataStreet'))

interface Props {
  shot: StreetShot
  progress: RefObject<number>
  scene: RefObject<HTMLElement | null>
  description: string
}

/** Where the clips played: their scene, rebuilt in 3D and in daylight. */
export function StreetPortal({ shot, progress, scene, description }: Props) {
  const { near, visible } = useMediaProximity(scene)
  const compact = useMediaQuery('(max-width: 767px)')
  const [software] = useState(isSoftwareRenderer)
  return <div className="street-portal" role="img" aria-label={description}>
    {near && <Suspense fallback={null}>
      <CoataStreet shot={shot} progress={progress} active={visible} compact={compact} lite={compact || software} />
    </Suspense>}
  </div>
}
