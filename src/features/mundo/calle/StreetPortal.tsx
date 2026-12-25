import { lazy } from 'react'
import { ScenePortal } from '../escena/ScenePortal'
import type { PortalProps } from '../escena/ScenePortal'
import type { StreetShot } from './street.config'

// Separate chunk: WorldLayer preloads it during the loading screen.
const CoataStreet = lazy(() => import('./CoataStreet'))

/** Where the clips played: their scene, rebuilt in 3D and in daylight. */
export function StreetPortal({ shot, progress, scene, description }: PortalProps & { shot: StreetShot }) {
  return <ScenePortal scene={scene} description={description}>
    {(view) => <CoataStreet shot={shot} progress={progress} {...view} />}
  </ScenePortal>
}
