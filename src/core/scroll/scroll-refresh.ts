import { ScrollTrigger } from './gsap'

// Each mounted provider owns its scheduler, so StrictMode leaves no stale timers.
export function createRefreshScheduler() {
  let timeout: ReturnType<typeof setTimeout> | undefined
  let disposed = false
  return {
    schedule() {
      if (disposed) return
      clearTimeout(timeout)
      timeout = setTimeout(() => ScrollTrigger.refresh(), 100)
    },
    dispose() {
      disposed = true
      clearTimeout(timeout)
    },
  }
}
