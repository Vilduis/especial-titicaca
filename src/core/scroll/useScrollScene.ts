import { useRef } from 'react'
import type { RefObject } from 'react'
import { gsap, useGSAP } from './gsap'
import { useStoryScroll } from './scroll-context'

export function useScrollScene(scope: RefObject<HTMLElement | null>) {
  const progress = useRef(0)
  const { reducedMotion } = useStoryScroll()

  useGSAP(() => {
    const element = scope.current
    if (!element || reducedMotion) return
    const cursor = { value: 0 }
    gsap.to(cursor, {
      value: 1,
      ease: 'none',
      scrollTrigger: { trigger: element, start: 'top top', end: 'bottom bottom', scrub: 0.35, invalidateOnRefresh: true },
      onUpdate: () => { progress.current = cursor.value },
    })
  }, { scope, dependencies: [reducedMotion], revertOnUpdate: true })

  return progress
}
