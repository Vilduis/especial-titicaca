import { Suspense, useState } from 'react'
import type { ReactNode, RefObject } from 'react'
import { useMediaQuery } from '../../../core/accessibility/useMediaQuery'
import { useMediaProximity } from '../../../core/media/useMediaProximity'
import { isSoftwareRenderer, useScenesPaused } from '../world-progress'

/** What a chapter hands to the window its 3D scene shows through. */
export interface PortalProps {
  /** Scroll progress through the shot, 0 → 1. */
  progress: RefObject<number>
  scene: RefObject<HTMLElement | null>
  description: string
}

export interface SceneViewProps {
  active: boolean
  compact: boolean
  /** Phones and software WebGL: no shadows, fewer props. */
  lite: boolean
}

interface Props extends Pick<PortalProps, 'scene' | 'description'> {
  children: (view: SceneViewProps) => ReactNode
}

/** Mounts a lazy 3D scene only while its chapter is close. */
export function ScenePortal({ scene, description, children }: Props) {
  // Each scene holds a WebGL context, and browsers cap how many can be alive.
  const { near, visible } = useMediaProximity(scene, { release: true })
  const compact = useMediaQuery('(max-width: 767px)')
  const [software] = useState(isSoftwareRenderer)
  const paused = useScenesPaused()
  return <div className="street-portal" role="img" aria-label={description}>
    {near && <Suspense fallback={null}>{children({ active: visible && !paused, compact, lite: compact || software })}</Suspense>}
  </div>
}
