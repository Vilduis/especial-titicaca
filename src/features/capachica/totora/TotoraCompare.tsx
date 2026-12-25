import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent, PointerEvent } from 'react'
import { ChevronsLeft, ChevronsRight, ChevronsRightLeft } from 'lucide-react'
import { asset } from '../../../core/media/asset'
import { gsap, useGSAP } from '../../../core/scroll/gsap'
import { useStoryScroll } from '../../../core/scroll/scroll-context'
import { healthyTotora, sickTotora, totoraHint, totoraTitle } from './totora.content'

/** Which plant is uncovered: the sick one, neither (half of each) or the healthy one. */
type Side = -1 | 0 | 1

// How far from the middle a drag has to go to uncover a plant.
const THRESHOLD = 0.15
const sideOf = (value: number): Side => value > THRESHOLD ? 1 : value < -THRESHOLD ? -1 : 0

const sides = {
  [-1]: { text: sickTotora.name, Icon: ChevronsLeft },
  0: { text: 'Mitad sana, mitad enferma', Icon: ChevronsRightLeft },
  1: { text: healthyTotora.name, Icon: ChevronsRight },
} as const

// Heights of the flowers, the stems and the roots on the plant.
const NOTE_TOPS = ['md:top-[9%]', 'md:top-[47%]', 'md:top-[80%]'] as const

function Notes({ plant, healthy }: { plant: typeof healthyTotora | typeof sickTotora; healthy?: boolean }) {
  // Phones stack everything under the plant; wide screens flank it.
  return <div className={`${healthy ? 'totora-healthy-side md:col-start-1' : 'totora-sick-side md:col-start-3'} col-start-1 row-start-2 in-data-[motion=reduced]:row-auto md:relative md:row-start-1 md:h-full md:in-data-[motion=reduced]:row-start-1`}>
    <p className={`totora-rest absolute top-[24svh] font-citizen text-lg leading-tight in-data-[motion=reduced]:static in-data-[motion=reduced]:pb-3 in-data-[motion=reduced]:text-center md:top-[47%] md:-translate-y-1/2 md:text-2xl md:in-data-[motion=reduced]:absolute md:in-data-[motion=reduced]:top-[30%] ${healthy ? 'left-0 md:right-0 md:left-auto md:in-data-[motion=reduced]:text-right' : 'right-0 md:right-auto md:left-0 md:in-data-[motion=reduced]:text-left'}`}>{plant.name}</p>
    <ul className="m-0 flex list-none flex-col gap-2 p-0 md:block">
      {plant.notes.map((note, index) => <li key={note} className={`totora-card rounded-lg bg-(--color-ink)/90 px-4 py-2.5 text-sm leading-normal md:absolute md:w-full md:max-w-68 md:-translate-y-1/2 md:py-3 md:text-base ${NOTE_TOPS[index]} ${healthy ? 'border-l-3 border-(--color-totora) [--totora-from:-1.5rem] md:right-0' : 'border-r-3 border-(--color-totora) [--totora-from:1.5rem] md:left-0'}`}>{note}</li>)}
    </ul>
  </div>
}

/** The healthy and the sick totora, one over the other, parted by a line the reader drags. */
export function TotoraCompare() {
  const { reducedMotion } = useStoryScroll()
  const root = useRef<HTMLDivElement>(null)
  const veil = useRef<HTMLDivElement>(null)
  const figure = useRef<HTMLDivElement>(null)
  const cursor = useRef({ value: 0 })
  const drag = useRef<{ pointer: number; x: number; from: number; rest: Side } | null>(null)
  const [side, setSide] = useState<Side>(0)
  const { text, Icon } = sides[side]

  // The veil comes and goes with the step, each fade on its own element.
  useGSAP(() => {
    const step = root.current?.parentElement
    const outer = veil.current
    if (reducedMotion || !step || !outer) return
    gsap.fromTo(outer, { autoAlpha: 0 }, { autoAlpha: 1, ease: 'none', scrollTrigger: { trigger: step, start: 'top 80%', end: 'top top', scrub: true } })
    gsap.fromTo(outer.firstElementChild, { opacity: 1 }, { opacity: 0, ease: 'none', scrollTrigger: { trigger: step, start: 'bottom bottom', end: 'bottom 10%', scrub: true } })
  }, { dependencies: [reducedMotion], revertOnUpdate: true })

  useEffect(() => {
    const target = cursor.current
    return () => { gsap.killTweensOf(target) }
  }, [])

  const show = (value: number) => {
    cursor.current.value = value
    root.current?.style.setProperty('--totora-v', value.toFixed(4))
    root.current?.style.setProperty('--totora-reach', Math.abs(value).toFixed(4))
  }

  const settle = (target: Side) => {
    setSide(target)
    gsap.killTweensOf(cursor.current)
    if (reducedMotion) show(target)
    else gsap.to(cursor.current, { value: target, duration: 0.5, ease: 'power2.out', onUpdate: () => show(cursor.current.value) })
  }

  const grab = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || drag.current) return
    gsap.killTweensOf(cursor.current)
    drag.current = { pointer: event.pointerId, x: event.clientX, from: cursor.current.value, rest: side }
    event.currentTarget.setPointerCapture(event.pointerId)
    root.current?.setAttribute('data-dragging', '')
  }

  const move = (event: PointerEvent) => {
    const start = drag.current
    const width = figure.current?.offsetWidth
    if (start?.pointer !== event.pointerId || !width) return
    // The line stays under the pointer: half the plant's width is one whole step.
    const value = gsap.utils.clamp(-1, 1, start.from + (event.clientX - start.x) / (width / 2))
    show(value)
    setSide(sideOf(value))
  }

  // A cancelled pointer (the page took the gesture to scroll) returns to where it was.
  const release = (event: PointerEvent, cancelled = false) => {
    const start = drag.current
    if (start?.pointer !== event.pointerId) return
    drag.current = null
    root.current?.removeAttribute('data-dragging')
    settle(cancelled ? start.rest : sideOf(cursor.current.value))
  }

  const press = (event: KeyboardEvent) => {
    const targets: Record<string, Side> = { ArrowLeft: side === 1 ? 0 : -1, ArrowRight: side === -1 ? 0 : 1, Home: -1, End: 1 }
    if (!(event.key in targets) || event.altKey || event.ctrlKey || event.metaKey) return
    event.preventDefault()
    settle(targets[event.key])
  }

  return <>
    <div className="totora-veil" ref={veil}><div /></div>
    <div className="totora sticky top-0 flex h-svh flex-col items-center justify-center gap-[2svh] px-4 select-none in-data-[motion=reduced]:static in-data-[motion=reduced]:h-auto in-data-[motion=reduced]:gap-6 in-data-[motion=reduced]:py-16 md:px-(--page-gutter)" ref={root} data-side={side}>
      <h2 className="text-center text-[1.6rem] uppercase md:text-[clamp(2rem,3.2vw,3rem)]">{totoraTitle}</h2>
      <div
        className="totora-surface relative grid h-[76svh] w-full max-w-5xl [--totora-plant:min(52svh,100svh-21rem)] grid-rows-[var(--totora-plant)_1fr] gap-y-3 in-data-[motion=reduced]:h-auto in-data-[motion=reduced]:grid-rows-none md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:grid-rows-[76svh] md:gap-x-[clamp(2rem,4vw,4rem)] md:in-data-[motion=reduced]:grid-rows-[76svh]"
        onPointerDown={grab}
        onPointerMove={move}
        onPointerUp={release}
        onPointerCancel={(event) => release(event, true)}
        onLostPointerCapture={release}
      >
        <Notes plant={healthyTotora} healthy />
        <div className="relative col-start-1 row-start-1 aspect-[468/1239] h-(--totora-plant) justify-self-center md:col-start-2 md:h-full" ref={figure}>
          <div className="totora-sway absolute inset-0">
            {[healthyTotora, sickTotora].map((plant) => <img key={plant.image} className={`${plant === healthyTotora ? 'totora-healthy' : 'totora-sick'} absolute inset-0 size-full`} src={asset(plant.image)} alt={plant.alt} width="468" height="1239" draggable={false} />)}
            <div className="totora-seam pointer-events-none absolute inset-y-0 w-[3px] -translate-x-1/2 bg-white/90" />
            <div
              className="totora-seam absolute top-[58%] flex size-12 -translate-1/2 items-center justify-center rounded-full border-2 border-white/60 bg-(--color-totora) text-white shadow-lg"
              role="slider"
              tabIndex={0}
              aria-label="Comparar la totora sana y la totora enferma"
              aria-valuemin={-1}
              aria-valuemax={1}
              aria-valuenow={side}
              aria-valuetext={text}
              onKeyDown={press}
            >
              <Icon size={20} strokeWidth={2.5} aria-hidden="true" />
            </div>
          </div>
        </div>
        <Notes plant={sickTotora} />
      </div>
      <p className="totora-rest pointer-events-none absolute inset-x-4 bottom-[3svh] text-center text-sm text-(--color-muted) in-data-[motion=reduced]:static md:static md:text-lg">{totoraHint}</p>
    </div>
  </>
}
