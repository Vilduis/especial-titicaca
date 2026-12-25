import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, MouseEvent } from 'react'
import { asset } from '../../../core/media/asset'
import { ProvinceCard } from './ProvinceCard'
import { ProvinceLegend } from './ProvinceLegend'
import { mineria, vistaProvincia } from './provincias.content'
import type { Sector } from './provincias.content'
import { datos } from './provincias.data'
import type { Ficha, Mina, Zona } from './provincias.data'
import { provincias } from './provincias.paths'
import type { ProvinceId } from './provincias.paths'

/** The marker whose card is open: its place in the province's list. */
type Mark = { sector: Sector; index: number }

export function ProvinceView({ id, compact }: { id: ProvinceId; compact: boolean }) {
  const [sector, setSector] = useState<Sector>('salud')
  const [mark, setMark] = useState<Mark | null>(null)
  // The legend row that opened the card takes the focus back.
  const opener = useRef<HTMLElement | null>(null)
  const map = useRef<SVGSVGElement>(null)
  const fichas: readonly Ficha[] = datos[id].fichas
  const posts: readonly (readonly [number, number, Zona])[] = datos[id].salud
  const mines: readonly Mina[] = datos[id].minas
  const name = provincias.find((province) => province.id === id)?.name

  const post = mark?.sector === 'salud' ? posts[mark.index] : undefined
  const ficha = post && fichas.find((item) => item.zona === post[2])
  const mine = mark?.sector === 'mineria' ? mines[mark.index] : undefined
  const open = Boolean(ficha || mine)

  const toggle = (index: number) => {
    opener.current = null
    setMark((current) => current?.sector === sector && current.index === index ? null : { sector, index })
  }

  // Escape closes the card first; the dialog skips a key already taken.
  useEffect(() => {
    if (!open) return
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      setMark(null)
    }
    document.addEventListener('keydown', onKey, true)
    return () => document.removeEventListener('keydown', onKey, true)
  }, [open])

  useEffect(() => {
    if (!open) opener.current?.focus({ preventScroll: true })
  }, [open])

  // One handler for all the markers: the nearest one within reach of the pointer.
  const onClick = (event: MouseEvent) => {
    const matrix = map.current?.getScreenCTM()
    if (!matrix) return
    const at = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix.inverse())
    const places = sector === 'salud' ? posts.map(([x, y]) => ({ x, y })) : mines
    let nearest = -1
    let reach = compact ? 56 : 24
    places.forEach(({ x, y }, index) => {
      const distance = Math.hypot(x - at.x, y - at.y)
      if (distance <= reach) { nearest = index; reach = distance }
    })
    if (nearest < 0) setMark(null)
    else toggle(nearest)
  }
  const onKeyDown = (event: KeyboardEvent) => {
    const index = (event.target as Element).getAttribute('data-mine')
    if (index === null || (event.key !== 'Enter' && event.key !== ' ')) return
    event.preventDefault()
    toggle(Number(index))
  }

  /** A legend row stands for its zone: the post closest to the middle of the map. */
  const showZone = (zone: Zona, row: HTMLElement) => {
    if (ficha?.zona === zone) return setMark(null)
    const distance = ([x, y]: readonly [number, number, Zona]) => Math.hypot(x - 960, y - 540)
    const closest = posts.filter((item) => item[2] === zone).sort((a, b) => distance(a) - distance(b))[0]
    opener.current = row
    setMark({ sector: 'salud', index: posts.indexOf(closest) })
  }

  const scale = compact ? 1.6 : 1
  return <div className="province-view relative size-full">
    <svg ref={map} className="absolute inset-0 size-full" viewBox="0 0 1920 1080" role="group" aria-label={`Mapa de la provincia ${name}`} onClick={onClick} onKeyDown={onKeyDown}>
      <image href={asset(vistaProvincia.image(id))} width="1920" height="1080" aria-hidden="true" />
      {sector === 'salud'
        ? <g aria-hidden="true">
          {posts.map(([x, y, zone], index) => <circle key={index} className="province-point" data-tone={zone} data-on={post && mark?.index === index || undefined} cx={x} cy={y} r={(zone === 'segura' ? 22 : 14) * (compact ? 1.4 : 1)} />)}
        </g>
        : mines.map((item, index) => <g key={item.nombre} transform={`translate(${item.x} ${item.y}) scale(${scale})`}>
          <polygon className="province-point" data-tone={item.tipo} data-mine={index} data-on={mine === item || undefined} points="0,-18 16,14 -16,14" role="button" tabIndex={0} aria-label={`${item.nombre}, ${mineria.find((type) => type.id === item.tipo)?.name}`} />
        </g>)}
    </svg>
    <p className="province-hint pointer-events-none absolute text-center text-sm" data-avoid>{vistaProvincia.hint(id)}</p>
    <ProvinceLegend
      sector={sector}
      onSector={(next) => { setSector(next); setMark(null); opener.current = null }}
      zones={fichas.map((item) => item.zona).filter((zone) => posts.some((item) => item[2] === zone))}
      openZone={ficha?.zona}
      onZone={showZone}
      compact={compact}
      covered={compact && open}
    />
    <div aria-live="polite">
      {ficha && post && <ProvinceCard key={`salud-${mark?.index}`} ficha={ficha} at={post} sheet={compact} />}
      {mine && <ProvinceCard key={`mina-${mark?.index}`} mina={mine} at={[mine.x, mine.y]} sheet={compact} />}
    </div>
  </div>
}
