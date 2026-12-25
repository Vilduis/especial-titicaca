import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, MouseEvent, PointerEvent } from 'react'
import { useGSAP } from '../../core/scroll/gsap'
import { asset } from '../../core/media/asset'
import { nearestLabel, trackChapter, useWorldEnabled, worldFrame } from '../mundo/world-progress'
import { metalMarkerId } from './basin-markers'
import { basins, levels } from './basins.content'

const labelIds = basins.map((basin) => metalMarkerId(basin.id))

// Same fields and wording as the original map popup.
function BasinDetail({ basin }: { basin: (typeof basins)[number] }) {
  const level = levels[basin.level]
  return <div className="basin-detail" id="basin-detail" aria-live="polite" aria-atomic="true" style={{ '--level-color': level.color } as CSSProperties}>
    <p className="basin-level"><span />{level.label}</p>
    <h3>{basin.name}</h3>
    <p className="basin-value">{basin.contaminant}: <strong>{basin.value}</strong></p>
    <p className="basin-excess">Excede límite: <strong>{basin.reference}</strong></p>
  </div>
}

function BasinSelector({ selected, onSelect }: { selected: string; onSelect: (id: string) => void }) {
  return <div className="basin-selector" role="group" aria-label="Seleccionar cuenca">{basins.map((item) =>
    <button key={item.id} aria-pressed={selected === item.id} aria-controls="basin-detail" onClick={() => onSelect(item.id)}>{item.short}</button>)}</div>
}

function Legend() {
  return <div className="map-legend-block">
    <p>Leyenda</p>
    <ul className="map-legend">{Object.values(levels).map((item) => <li key={item.label}><span style={{ background: item.color }} />{item.label}</li>)}</ul>
  </div>
}

const heading = <div className="map-heading"><h2 id="metals-title">Concentración de<br />metales por cuenca</h2></div>

export function MetalsMap() {
  const [selected, setSelected] = useState<string>('azangaro')
  const basin = basins.find((entry) => entry.id === selected) ?? basins[0]
  const world = useWorldEnabled()
  return world
    ? <MetalsWorld basin={basin} selected={selected} onSelect={setSelected} />
    : <section className="metals-section section-shell" id="metales" tabIndex={-1} aria-labelledby="metals-title">
      {heading}
      <BasinSelector selected={selected} onSelect={setSelected} />
      <div className="basin-layout">
        <BasinDetail basin={basin} />
        <div className="basin-map">
          <img src={asset('media/mapas/metales.webp')} alt="Mapa Lago Titicaca" width="1920" height="1080" loading="lazy" />
          <div aria-hidden="true" className="basin-markers">{basins.map((item) => <span key={item.id} className={`basin-marker ${selected === item.id ? 'is-selected' : ''}`} style={{ left: `${item.x / 0.65625}%`, top: `${item.y}%`, '--level-color': levels[item.level].color } as CSSProperties}><i /><span>{item.short}</span></span>)}</div>
          <span className="lake-caption">Lago Titicaca</span>
        </div>
      </div>
      <Legend />
    </section>
}

interface MetalsWorldProps {
  basin: (typeof basins)[number]
  selected: string
  onSelect: (id: string) => void
}

/** Full-bleed chapter over the shared 3D world: the camera flies to each basin. */
function MetalsWorld({ basin, selected, onSelect }: MetalsWorldProps) {
  const stage = useRef<HTMLDivElement>(null)
  const [hovering, setHovering] = useState(false)

  const current = useRef(selected)
  useEffect(() => {
    current.current = selected
    worldFrame.chapter = 'metals'
    worldFrame.focus = selected
  }, [selected])

  useGSAP(() => {
    // As the stage slides in, the camera descends onto the selected basin; it
    // takes the camera back when returning from another chapter.
    if (!stage.current) return
    return trackChapter(stage.current, 'metals', () => { worldFrame.focus = current.current })
  }, { scope: stage })

  // Labels live in the world layer beneath the page; hit-test them by position.
  // The label text sits above its anchor, so aim slightly above it.
  const labelAt = (event: MouseEvent | PointerEvent) => {
    if ((event.target as HTMLElement).closest('.world-panel')) return null
    const label = nearestLabel(event.clientX, event.clientY + 18, labelIds)
    return basins.find((item) => metalMarkerId(item.id) === label)?.id ?? null
  }

  return <section className="metals-section metals-world" id="metales" tabIndex={-1} aria-labelledby="metals-title">
    <div className={`metals-stage${hovering ? ' is-picking' : ''}`} ref={stage} data-world-window
      onClick={(event) => { const id = labelAt(event); if (id) onSelect(id) }}
      onPointerMove={(event) => setHovering(Boolean(labelAt(event)))}>
      <div className="world-panel">
        {heading}
        <BasinSelector selected={selected} onSelect={onSelect} />
        <BasinDetail basin={basin} />
        <Legend />
      </div>
    </div>
  </section>
}
