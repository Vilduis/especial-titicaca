import { useState } from 'react'
import { useStoryScroll } from '../../../core/scroll/scroll-context'
import { ProvinceMap } from './ProvinceMap'
import { ProvinceView } from './ProvinceView'
import type { ProvinceId } from './provincias.paths'

interface Props {
  province: ProvinceId | null
  onOpen: (id: ProvinceId) => void
  compact: boolean
  /** Fingers select a province first and then enter it. */
  touch: boolean
}

/** The two screens after the route: the map of the provinces and each province. */
export default function ProvinceScreens({ province, onOpen, compact, touch }: Props) {
  const { reducedMotion } = useStoryScroll()
  const [last, setLast] = useState<ProvinceId | null>(null)

  return <div className={`absolute inset-0 ${reducedMotion ? '' : 'province-enter'}`} key={province ?? 'map'}>
    {province
      ? <ProvinceView id={province} compact={compact} />
      : <ProvinceMap compact={compact} touch={touch} returnTo={last} onOpen={(id) => { setLast(id); onOpen(id) }} />}
  </div>
}
