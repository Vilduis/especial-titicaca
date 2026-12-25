import { lazy } from 'react'
import { ScenePortal } from '../escena/ScenePortal'
import type { PortalProps } from '../escena/ScenePortal'

// Separate chunk, fetched only when the chapter comes close.
const ShoreScene = lazy(() => import('./ShoreScene'))

/** The shore of the Capachica peninsula, in daylight. */
export function ShorePortal({ progress, scene, description }: PortalProps) {
  return <ScenePortal scene={scene} description={description}>
    {(view) => <ShoreScene progress={progress} {...view} />}
  </ScenePortal>
}
