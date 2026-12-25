import { lazy, Suspense, useEffect, useState } from 'react'
import { useMediaQuery } from '../../core/accessibility/useMediaQuery'
import { completeTask, trackTask } from '../../core/loading/loading-progress'
import { isSoftwareRenderer, setWorldReady, useScenesPaused, useWorldCovered, useWorldEnabled, useWorldReady } from './world-progress'
import type { BasinMarker } from './world.config'

// three.js stays out of the main bundle; the cover illustration covers the wait.
const TiticacaWorld = lazy(() => trackTask('world', import('./TiticacaWorld')))

/**
 * One persistent 3D world behind the whole story. Chapters show it by leaving
 * their background transparent and marking the area with `data-world-window`.
 * It only renders while a window is on screen, so the camera keeps its place
 * between chapters instead of cutting.
 */
export function WorldLayer({ basinMarkers }: { basinMarkers: readonly BasinMarker[] }) {
  const enabled = useWorldEnabled()
  const compact = useMediaQuery('(max-width: 767px)')
  const [software] = useState(isSoftwareRenderer)
  const ready = useWorldReady()
  const covered = useWorldCovered()
  const paused = useScenesPaused()
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    if (!enabled) return
    const windows = new Map<Element, boolean>()
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) windows.set(entry.target, entry.isIntersecting)
      setVisible([...windows.values()].some(Boolean))
    })
    document.querySelectorAll('[data-world-window]').forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [enabled])

  // Without the world there is nothing 3D to wait for; with it, the street
  // scene is fetched during the loading screen so the clips open at once.
  useEffect(() => {
    if (!enabled) completeTask('world', 'terrain', 'imagery', 'firstFrame', 'street')
    else void trackTask('street', import('./calle/CoataStreet'))
  }, [enabled])

  useEffect(() => () => setWorldReady(false), [])
  useEffect(() => { if (!enabled) setWorldReady(false) }, [enabled])

  if (!enabled) return null
  return <div className={`world-layer${ready ? ' is-ready' : ''}${visible ? '' : ' is-idle'}`} aria-hidden="true">
    <Suspense fallback={null}>
      <TiticacaWorld active={visible && !covered && !paused} compact={compact} lite={compact || software} basinMarkers={basinMarkers} onReady={() => { setWorldReady(true); completeTask('firstFrame') }} />
    </Suspense>
  </div>
}
