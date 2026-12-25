import { useEffect, useState } from 'react'
import type { RefObject } from 'react'

interface Options {
  /** Turn `near` off again once the element is far away, to free what it mounted. */
  release?: boolean
}

export function useMediaProximity(ref: RefObject<HTMLElement | null>, { release = false }: Options = {}) {
  const [near, setNear] = useState(false)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const element = ref.current
    if (!element) return
    // One delivery can batch several entries for the same element: only the last one is current.
    const preload = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return
      setNear(true)
      if (!release) preload.disconnect()
    }, { rootMargin: '100% 0px' })
    const visibility = new IntersectionObserver((entries) => setVisible(entries.at(-1)?.isIntersecting ?? false))
    // Wider than the preload margin, so nothing mounts and unmounts at a single edge.
    // Created after `preload`: observers notify in creation order, so a release has the last word.
    const unload = release ? new IntersectionObserver((entries) => {
      if (entries.at(-1)?.isIntersecting === false) setNear(false)
    }, { rootMargin: '200% 0px' }) : null
    preload.observe(element)
    unload?.observe(element)
    visibility.observe(element)
    return () => { preload.disconnect(); unload?.disconnect(); visibility.disconnect() }
  }, [ref, release])
  return { near, visible }
}
