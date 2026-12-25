import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { ArrowRight } from 'lucide-react'
import { asset } from '../../../core/media/asset'
import { mapaProvincias } from './provincias.content'
import { lago, provincias } from './provincias.paths'
import type { ProvinceId } from './provincias.paths'

// On the map's 1920×1080: the provinces and the air around them. Whatever the
// screen, this box is always whole; the picture behind reaches past it.
const WIDE_BOX = '625 -10 600 1120'
const TOUCH_BOX = '620 0 610 1040'

interface Props {
  compact: boolean
  touch: boolean
  /** The province just left, which takes the focus back. */
  returnTo: ProvinceId | null
  onOpen: (id: ProvinceId) => void
}

export function ProvinceMap({ compact, touch, returnTo, onOpen }: Props) {
  const root = useRef<SVGSVGElement>(null)
  const [active, setActive] = useState<ProvinceId | null>(null)
  const [selected, setSelected] = useState<ProvinceId | null>(null)
  const find = (id: ProvinceId | null) => provincias.find((province) => province.id === id)
  const lit = find(active)
  const chosen = find(selected)

  useEffect(() => {
    if (returnTo) root.current?.querySelector<SVGPathElement>(`[data-province="${returnTo}"]`)?.focus()
  }, [returnTo])

  const pick = (id: ProvinceId) => {
    if (touch && selected !== id) setSelected(id)
    else onOpen(id)
  }
  const onKeyDown = (event: KeyboardEvent, id: ProvinceId) => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    event.preventDefault()
    pick(id)
  }

  return <>
    <svg ref={root} className={`province-map absolute inset-x-0 w-full ${touch ? 'top-20 h-[calc(100%-11rem)]' : 'top-0 h-full'}`} viewBox={compact ? TOUCH_BOX : WIDE_BOX} data-touch={touch || undefined} role="group" aria-label={mapaProvincias.label}>
      {!compact && <image href={asset(mapaProvincias.image)} width="1920" height="1080" aria-hidden="true" />}
      <g transform="translate(636 12)">
        <path className="province-lake" d={lago} aria-hidden="true" />
        {provincias.map(({ id, name, d }) => <path
          key={id}
          className="province-shape"
          data-province={id}
          data-selected={selected === id || undefined}
          d={d}
          role="button"
          tabIndex={0}
          aria-label={name}
          aria-pressed={touch ? selected === id : undefined}
          onPointerEnter={() => setActive(id)}
          onPointerLeave={() => setActive(null)}
          onFocus={() => setActive(id)}
          onBlur={() => setActive(null)}
          onClick={() => pick(id)}
          onKeyDown={(event) => onKeyDown(event, id)}
        />)}
        {/* Drawn last, so that no neighbour covers the outline. */}
        {lit && <path className="province-ring" d={lit.d} aria-hidden="true" />}
      </g>
    </svg>
    {touch ? <>
      <p className="province-title absolute inset-x-20 top-4 text-center font-citizen font-bold md:top-6">{mapaProvincias.touchTitle}</p>
      <div className="province-bar absolute inset-x-0 bottom-0 mx-auto max-w-md px-4 pt-3" aria-live="polite">
        {chosen
          ? <button type="button" className="province-go flex w-full items-center justify-between gap-3 rounded-xl px-5 py-4" onClick={() => onOpen(chosen.id)}>
            <span className="font-citizen font-bold">{chosen.name}</span>
            <span className="flex items-center gap-2 text-sm">{mapaProvincias.enter}<ArrowRight aria-hidden="true" size={22} /></span>
          </button>
          : <p className="rounded-xl border border-white/10 bg-black/30 px-5 py-4 text-center text-sm text-(--color-muted)">{mapaProvincias.touchHint}</p>}
      </div>
    </> : <p className="province-caption pointer-events-none absolute inset-x-4 bottom-6 text-center text-sm" aria-live="polite">{lit?.name ?? mapaProvincias.hint}</p>}
  </>
}
