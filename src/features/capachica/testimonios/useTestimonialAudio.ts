import { useCallback, useEffect, useRef, useState } from 'react'
import { asset } from '../../../core/media/asset'

/** One audio element for every testimony, with no source until something is played. */
export function useTestimonialAudio() {
  const ref = useRef<HTMLAudioElement>(null)
  // A play() that fails late must not silence a newer one.
  const turn = useRef(0)
  const [playing, setPlaying] = useState(false)

  const stop = useCallback(() => {
    turn.current++
    ref.current?.pause()
    setPlaying(false)
  }, [])

  const play = useCallback((source: string) => {
    const element = ref.current
    if (!element) return
    const current = ++turn.current
    element.src = asset(source)
    setPlaying(true)
    element.play().catch(() => {
      if (current === turn.current) setPlaying(false)
    })
  }, [])

  useEffect(() => {
    const element = ref.current
    return () => element?.pause()
  }, [])

  return { ref, playing, play, stop }
}
