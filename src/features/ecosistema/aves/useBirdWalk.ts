import { useEffect, useRef } from 'react'
import { gsap } from '../../../core/scroll/gsap'

interface Parts {
  legA: string
  legB: string
  body: string
}

interface Gait {
  pivotA: string
  pivotB: string
  rotation: number
  stepDuration: number
  bobDuration: number
  delay?: number
}

/** Walk cycle of the original side-view birds: legs swing on their pivots, the body bobs. */
export function useBirdWalk({ legA: legASelector, legB: legBSelector, body: bodySelector }: Parts, gait: Gait) {
  const svgRef = useRef<SVGSVGElement>(null)
  const { pivotA, pivotB, rotation, stepDuration, bobDuration, delay = 0 } = gait

  useEffect(() => {
    const svg = svgRef.current
    const legA = svg?.querySelector(legASelector)
    const legB = svg?.querySelector(legBSelector)
    const body = svg?.querySelector(bodySelector)
    if (!legA || !legB || !body) return
    gsap.set(legA, { svgOrigin: pivotA })
    gsap.set(legB, { svgOrigin: pivotB })
    const bob = gsap.to(body, { y: 2, duration: bobDuration, repeat: -1, yoyo: true, ease: 'sine.inOut' })
    const step = { duration: stepDuration, ease: 'sine.inOut' }
    const walk = gsap.timeline({ repeat: -1, delay })
      .to(legA, { rotation, ...step })
      .to(legB, { rotation: -rotation, ...step }, '<')
      .to(legA, { rotation: -rotation, ...step })
      .to(legB, { rotation, ...step }, '<')
    return () => { bob.kill(); walk.kill() }
  }, [legASelector, legBSelector, bodySelector, pivotA, pivotB, rotation, stepDuration, bobDuration, delay])

  return svgRef
}
