import { useState } from 'react'
import type { KeyboardEvent } from 'react'
import { ChevronDown } from 'lucide-react'
import { mineria, sectores, vistaProvincia, zonas } from './provincias.content'
import type { Sector } from './provincias.content'
import type { Zona } from './provincias.data'

interface Props {
  sector: Sector
  onSector: (sector: Sector) => void
  /** Zones this province has posts of: their rows open the card. */
  zones: readonly Zona[]
  openZone: Zona | undefined
  onZone: (zone: Zona, row: HTMLElement) => void
  /** Small screens: the meanings stay folded so the map can be seen. */
  compact: boolean
  /** A bottom sheet is in its place. */
  covered: boolean
}

export function ProvinceLegend({ sector, onSector, zones, openZone, onZone, compact, covered }: Props) {
  const [expanded, setExpanded] = useState(false)
  const shown = !compact || expanded

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    const next = sectores.find((item) => item.id !== sector)!.id
    onSector(next)
    event.currentTarget.querySelector<HTMLElement>(`#province-tab-${next}`)?.focus()
  }

  return <div className={`province-legend absolute z-10 rounded-xl p-4 backdrop-blur-sm ${covered ? 'invisible' : ''}`} data-avoid>
    <div className="flex gap-2" role="tablist" aria-label="Leyenda" onKeyDown={onKeyDown}>
      {sectores.map((item) => <button key={item.id} id={`province-tab-${item.id}`} type="button" role="tab" className="province-tab flex-1 rounded-lg px-2 py-2" aria-selected={sector === item.id} aria-controls="province-legend-panel" tabIndex={sector === item.id ? 0 : -1} onClick={() => onSector(item.id)}>{item.label}</button>)}
    </div>
    {compact && <button type="button" className="province-fold mt-2 flex w-full items-center justify-center gap-1 py-1" aria-expanded={expanded} aria-controls="province-legend-panel" onClick={() => setExpanded(!expanded)}>
      {expanded ? vistaProvincia.hideLegend : vistaProvincia.showLegend}
      <ChevronDown aria-hidden="true" size={14} className={expanded ? 'rotate-180' : ''} />
    </button>}
    <div id="province-legend-panel" role="tabpanel" aria-labelledby={`province-tab-${sector}`} className="mt-3" hidden={!shown}>
      <ul className="m-0 flex list-none flex-col gap-1 p-0">
        {sector === 'salud' ? zonas.map((zone) => {
          const row = <>
            <span className="province-dot size-7 shrink-0 rounded-full" aria-hidden="true" />
            <span><span className="province-label block">{zone.label}</span><span className="block text-xs text-(--color-muted)">{zone.subtitle}</span></span>
          </>
          return <li key={zone.id} data-tone={zone.id}>
            {zones.includes(zone.id)
              ? <button type="button" className="province-row flex w-full items-center gap-4 rounded-lg p-1.5" aria-expanded={openZone === zone.id} onClick={(event) => onZone(zone.id, event.currentTarget)}>{row}</button>
              : <span className="flex items-center gap-4 p-1.5">{row}</span>}
          </li>
        }) : mineria.map((type) => <li key={type.id} data-tone={type.id} className="flex items-center gap-4 p-1.5">
          <svg width="28" height="24" viewBox="0 0 28 24" aria-hidden="true"><path className="province-triangle" d="M14 0L28 24H0Z" /></svg>
          <span className="province-label">{type.label}</span>
        </li>)}
      </ul>
    </div>
  </div>
}
