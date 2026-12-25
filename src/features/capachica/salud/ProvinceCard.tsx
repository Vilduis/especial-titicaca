import { useLayoutEffect, useRef } from 'react'
import { mineria } from './provincias.content'
import type { Ficha, Mina } from './provincias.data'

type Props = ({ ficha: Ficha; mina?: never } | { mina: Mina; ficha?: never }) & {
  /** The marker, on the province map's 1920×1080. */
  at: readonly [number, number, ...unknown[]]
  /** Small screens: a sheet at the bottom instead of a card by the marker. */
  sheet: boolean
}

const MARGIN = 12
const GAP = 24

/** Puts the card beside its marker, inside the screen and, if there is room, clear of the controls. */
function place(card: HTMLElement, x: number, y: number) {
  const view = card.closest('.province-view')!
  const box = view.getBoundingClientRect()
  const scale = Math.min(box.width / 1920, box.height / 1080)
  const px = box.left + (box.width - 1920 * scale) / 2 + x * scale
  const py = box.top + (box.height - 1080 * scale) / 2 + y * scale
  const { offsetWidth: width, offsetHeight: height } = card
  const avoid = [...card.closest('dialog')!.querySelectorAll('[data-avoid]')].map((node) => node.getBoundingClientRect())
  const clamp = (value: number, max: number) => Math.max(MARGIN, Math.min(value, max))
  const spots = [
    [px + GAP, py - 80], [px - GAP - width, py - 80], [px - width / 2, py + GAP], [px - width / 2, py - GAP - height],
    // Next to each control, for markers hidden in a corner of the screen.
    ...avoid.flatMap((other) => [[other.left - width - MARGIN, py - 80], [px + GAP, other.top - height - MARGIN], [px - GAP - width, other.top - height - MARGIN]]),
  ].map(([left, top]) => [clamp(left, innerWidth - width - MARGIN), clamp(top, innerHeight - height - MARGIN)])
  const overlap = ([left, top]: number[]) => {
    const area = (a: number, b: number, c: number, d: number) => Math.max(0, Math.min(left + width, c) - Math.max(left, a)) * Math.max(0, Math.min(top + height, d) - Math.max(top, b))
    // Covering the marker itself is the last resort.
    return area(px - 12, py - 12, px + 12, py + 12) * 1000 + avoid.reduce((sum, other) => sum + area(other.left, other.top, other.right, other.bottom), 0)
  }
  const distance = ([left, top]: number[]) => Math.hypot(Math.max(left - px, 0, px - left - width), Math.max(top - py, 0, py - top - height))
  const [left, top] = spots.map((spot) => ({ spot, cost: overlap(spot), away: distance(spot) })).sort((a, b) => a.cost - b.cost || a.away - b.away)[0].spot
  card.style.left = `${left - box.left}px`
  card.style.top = `${top - box.top}px`
}

export function ProvinceCard({ ficha, mina, at: [x, y], sheet }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const title = ficha ? ficha.provincia : mina.nombre

  useLayoutEffect(() => {
    const card = ref.current
    if (!card) return
    if (sheet) {
      card.style.left = card.style.top = ''
      return
    }
    const observer = new ResizeObserver(() => place(card, x, y))
    observer.observe(card)
    observer.observe(card.closest('.province-view')!)
    place(card, x, y)
    return () => observer.disconnect()
  }, [x, y, sheet])

  return <div ref={ref} className="province-card absolute z-20" data-tone={ficha ? ficha.zona : mina.tipo} data-sheet={sheet || undefined} role="group" aria-label={title}>
    <p className="province-badge absolute left-1/2 -translate-1/2 rounded-lg px-5 py-1.5 font-citizen text-sm font-bold whitespace-nowrap">{title}</p>
    <div className="province-card-body rounded-2xl px-7 pt-8 pb-6 text-sm">
      {ficha ? <>
        <p className="text-(--color-muted)">Cantidad total: {ficha.cantidadTotal}</p>
        <p>Activo: <strong>{ficha.activo} puestos</strong></p>
        <p>Desactivado: <strong>{ficha.desactivado} puestos</strong></p>
        <div className="mt-4 flex flex-col gap-1 text-xs leading-snug text-(--color-muted)">
          <p>Categoría: {ficha.categoria}</p>
          <p>Clasificación: {ficha.clasificacion}</p>
        </div>
      </> : <>
        <p>Tipo: <strong>{mineria.find((type) => type.id === mina.tipo)?.name}</strong></p>
        <p>EESS más cercano: <strong>{mina.eessMasCercano}</strong></p>
        <p>Distancia: <strong>{mina.distanciaKm} km</strong></p>
        {mina.descripcion && <div className="mt-4 text-xs leading-snug text-(--color-muted)"><p>{mina.descripcion}</p></div>}
      </>}
    </div>
  </div>
}
