import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap } from '../../core/scroll/gsap'
import { useStoryScroll } from '../../core/scroll/scroll-context'
import { completeTask, useLoadingProgress } from '../../core/loading/loading-progress'
import { coverContent } from '../portada/portada.content'

// Past this, the story opens with whatever has arrived.
const MAX_WAIT = 20000
// Pause on 100% before the curtain lifts, and how long it takes to lift.
const HOLD = 450
const FADE = 1200

/**
 * Opening curtain, after National Geographic's: the title, a thin line and
 * its percentage, while the cover, the fonts and the 3D world arrive.
 */
export function LoadingScreen() {
  const { goTo } = useStoryScroll()
  const target = useLoadingProgress()
  const targetRef = useRef(target)
  const [phase, setPhase] = useState<'loading' | 'leaving' | 'gone'>('loading')
  const root = useRef<HTMLDivElement>(null)
  const fill = useRef<HTMLSpanElement>(null)
  const value = useRef<HTMLSpanElement>(null)

  useEffect(() => { targetRef.current = target }, [target])

  // index.html already shows the curtain; take its place without replaying it.
  const [booted] = useState(() => document.getElementById('boot-loader') !== null)
  useLayoutEffect(() => { document.getElementById('boot-loader')?.remove() }, [])

  // Fonts and the cover image are the page's own part of the wait.
  useEffect(() => {
    void document.fonts.ready.then(() => completeTask('fonts'))
    const image = document.querySelector<HTMLImageElement>('.cover-landscape')
    if (!image) completeTask('cover')
    else void image.decode().catch(() => undefined).then(() => completeTask('cover'))
    const timeout = window.setTimeout(() => completeTask('fonts', 'cover', 'world', 'terrain', 'imagery', 'firstFrame', 'street'), MAX_WAIT)
    return () => window.clearTimeout(timeout)
  }, [])

  // The reader cannot scroll behind the curtain; programmatic scrolls (an
  // anchor in the address) still land, so the story opens where it should.
  useEffect(() => {
    if (phase === 'gone') return
    const keys = new Set([' ', 'PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'Home', 'End'])
    const block = (event: Event) => {
      if (event instanceof KeyboardEvent && !keys.has(event.key)) return
      event.preventDefault()
      event.stopPropagation()
    }
    const options = { capture: true, passive: false }
    for (const type of ['wheel', 'touchmove', 'keydown']) window.addEventListener(type, block, options)
    return () => {
      for (const type of ['wheel', 'touchmove', 'keydown']) window.removeEventListener(type, block, options)
    }
  }, [phase])

  // The number eases towards what has loaded and creeps on while a long
  // download runs, so the line never looks stalled.
  useEffect(() => {
    if (phase !== 'loading') return
    let shown = 0
    let finishedAt = 0
    const tick = (_time: number, delta: number) => {
      const goal = targetRef.current
      const ceiling = goal >= 1 ? 1 : Math.min(0.97, goal + 0.08)
      shown += (goal - shown) * Math.min(1, delta / 260)
      if (shown < ceiling) shown += (ceiling - shown) * Math.min(1, delta / 9000)
      if (goal >= 1 && shown > 0.995) shown = 1
      const percent = Math.floor(shown * 100)
      if (fill.current) fill.current.style.transform = `scaleX(${shown.toFixed(4)})`
      if (value.current && value.current.textContent !== `${percent}%`) {
        value.current.textContent = `${percent}%`
        root.current?.setAttribute('aria-valuenow', String(percent))
      }
      if (shown === 1) {
        finishedAt ||= performance.now()
        if (performance.now() - finishedAt > HOLD) setPhase('leaving')
      }
    }
    gsap.ticker.add(tick)
    return () => gsap.ticker.remove(tick)
  }, [phase])

  useEffect(() => {
    if (phase !== 'leaving') return
    // The layout is final now: land again on the address's anchor, in case
    // the first restore ran while chapters were still settling.
    if (window.location.hash) goTo(decodeURIComponent(window.location.hash.slice(1)), { immediate: true, history: false })
    const timeout = window.setTimeout(() => setPhase('gone'), FADE)
    return () => window.clearTimeout(timeout)
  }, [phase, goTo])

  if (phase === 'gone') return null
  return <div ref={root} className={`loader${booted ? ' is-booted' : ''}${phase === 'leaving' ? ' is-leaving' : ''}`} role="progressbar" aria-label={coverContent.title} aria-valuemin={0} aria-valuemax={100} aria-valuenow={0}>
    <p className="loader-mark" aria-hidden="true">{coverContent.title}</p>
    <p className="loader-lede" aria-hidden="true">{coverContent.subtitle}</p>
    <div className="loader-meter" aria-hidden="true">
      <span className="loader-value" ref={value}>0%</span>
      <span className="loader-track"><span className="loader-fill" ref={fill} /></span>
    </div>
  </div>
}
