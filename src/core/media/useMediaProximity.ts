import { useEffect, useState } from 'react'
import type { RefObject } from 'react'

export function useMediaProximity(ref: RefObject<HTMLElement | null>) {
  const [near, setNear] = useState(false)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const element = ref.current
    if (!element) return
    // One delivery can batch several entries for the same element: only the last one is current.
    const preload = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) { setNear(true); preload.disconnect() }
    }, { rootMargin: '100% 0px' })
    const visibility = new IntersectionObserver((entries) => setVisible(entries.at(-1)?.isIntersecting ?? false))
    preload.observe(element)
    visibility.observe(element)
    return () => { preload.disconnect(); visibility.disconnect() }
  }, [ref])
  return { near, visible }
}
