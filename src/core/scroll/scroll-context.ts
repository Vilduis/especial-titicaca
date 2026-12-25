import { createContext, useContext } from 'react'

export interface ScrollContextValue {
  reducedMotion: boolean
  goTo: (id: string, options?: { immediate?: boolean; history?: boolean }) => void
  lock: () => () => void
}

export const ScrollContext = createContext<ScrollContextValue | null>(null)

export function useStoryScroll() {
  const context = useContext(ScrollContext)
  if (!context) throw new Error('useStoryScroll requiere ScrollProvider')
  return context
}
