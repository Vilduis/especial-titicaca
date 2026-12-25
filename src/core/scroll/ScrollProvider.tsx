import { useCallback, useEffect, useEffectEvent, useMemo, useRef } from 'react'
import type { ReactNode } from 'react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { useReducedMotion } from '../accessibility/useReducedMotion'
import { useMediaQuery } from '../accessibility/useMediaQuery'
import { gsap, ScrollTrigger } from './gsap'
import { createRefreshScheduler } from './scroll-refresh'
import { ScrollContext } from './scroll-context'

export function ScrollProvider({ children }: { children: ReactNode }) {
  const reducedMotion = useReducedMotion()
  const finePointer = useMediaQuery('(hover: hover) and (pointer: fine)')
  const lenisRef = useRef<Lenis | null>(null)
  const lockCount = useRef(0)
  const restoreLock = useRef<(() => void) | null>(null)

  useEffect(() => {
    if (reducedMotion || !finePointer) return
    const lenis = new Lenis({ lerp: 0.085, smoothWheel: true, syncTouch: false, autoRaf: false })
    lenisRef.current = lenis
    if (lockCount.current) lenis.stop()
    const tick = (seconds: number) => lenis.raf(seconds * 1000)
    lenis.on('scroll', ScrollTrigger.update)
    gsap.ticker.add(tick)
    return () => {
      gsap.ticker.remove(tick)
      lenis.off('scroll', ScrollTrigger.update)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [reducedMotion, finePointer])

  useEffect(() => {
    const refresh = createRefreshScheduler()
    void document.fonts.ready.then(refresh.schedule)
    window.addEventListener('resize', refresh.schedule)
    refresh.schedule()
    return () => {
      window.removeEventListener('resize', refresh.schedule)
      refresh.dispose()
    }
  }, [reducedMotion])

  const goTo = useCallback((id: string, options: { immediate?: boolean; history?: boolean } = {}) => {
    const element = document.getElementById(id.replace(/^#/, ''))
    if (!element) return
    const immediate = reducedMotion || options.immediate
    if (options.history !== false && window.location.hash !== `#${element.id}`) {
      window.history.pushState(null, '', `#${element.id}`)
    }
    const top = Math.max(0, element.getBoundingClientRect().top + window.scrollY)
    // Numeric destinations avoid applying CSS scroll-margin twice: Lenis also
    // subtracts it automatically when its target is an HTMLElement.
    if (lenisRef.current) {
      lenisRef.current.resize()
      lenisRef.current.scrollTo(top, { immediate })
    } else window.scrollTo({ top, behavior: immediate ? 'instant' : 'smooth' })
    element.focus({ preventScroll: true })
  }, [reducedMotion])

  const restoreCurrentHash = useEffectEvent(() => {
    if (window.location.hash) goTo(decodeURIComponent(window.location.hash.slice(1)), { immediate: true, history: false })
  })
  useEffect(() => {
    let active = true
    // The initial restore waits for fonts and load; if the reader has already
    // clicked or pressed a key by then, moving focus would take it from them.
    let interacted = false
    const interact = () => { interacted = true }
    const restoreInitial = () => { if (active && !interacted) restoreCurrentHash() }
    const restoreHash = () => restoreCurrentHash()
    void document.fonts.ready.then(restoreInitial)
    window.addEventListener('pointerdown', interact, { once: true, capture: true })
    window.addEventListener('keydown', interact, { once: true, capture: true })
    window.addEventListener('popstate', restoreHash)
    window.addEventListener('load', restoreInitial, { once: true })
    return () => {
      active = false
      window.removeEventListener('pointerdown', interact, { capture: true })
      window.removeEventListener('keydown', interact, { capture: true })
      window.removeEventListener('popstate', restoreHash)
      window.removeEventListener('load', restoreInitial)
    }
  }, [])

  const lock = useCallback(() => {
    lockCount.current++
    if (lockCount.current === 1) {
      const y = window.scrollY
      const previous = { position: document.body.style.position, top: document.body.style.top, width: document.body.style.width, overflow: document.documentElement.style.overflow }
      lenisRef.current?.stop()
      document.body.style.position = 'fixed'
      document.body.style.top = `-${y}px`
      document.body.style.width = '100%'
      document.documentElement.style.overflow = 'hidden'
      restoreLock.current = () => {
        Object.assign(document.body.style, { position: previous.position, top: previous.top, width: previous.width })
        document.documentElement.style.overflow = previous.overflow
        window.scrollTo({ top: y, behavior: 'instant' })
        lenisRef.current?.start()
      }
    }
    let released = false
    return () => {
      if (released) return
      released = true
      lockCount.current = Math.max(0, lockCount.current - 1)
      if (lockCount.current === 0) {
        restoreLock.current?.()
        restoreLock.current = null
      }
    }
  }, [])

  useEffect(() => () => { restoreLock.current?.(); restoreLock.current = null }, [])
  const value = useMemo(() => ({ reducedMotion, goTo, lock }), [reducedMotion, goTo, lock])

  return <ScrollContext.Provider value={value}>
    <div className="story-root" data-motion={reducedMotion ? 'reduced' : 'full'}>{children}</div>
  </ScrollContext.Provider>
}
