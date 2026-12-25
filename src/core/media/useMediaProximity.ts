import { useEffect, useState } from 'react'
import type { RefObject } from 'react'

export function useMediaProximity(ref: RefObject<HTMLElement | null>) {
  const [near, setNear] = useState(false)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const element = ref.current
    if (!element) return
    const preload = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setNear(true); preload.disconnect() }
    }, { rootMargin: '100% 0px' })
    const visibility = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    preload.observe(element)
    visibility.observe(element)
    return () => { preload.disconnect(); visibility.disconnect() }
  }, [ref])
  return { near, visible }
}
