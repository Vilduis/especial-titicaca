import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ChevronLast, X } from 'lucide-react'
import { useMediaQuery } from '../../../core/accessibility/useMediaQuery'
import { gsap } from '../../../core/scroll/gsap'
import { useStoryScroll } from '../../../core/scroll/scroll-context'
import { RouteMap } from './RouteMap'
import { arturo, routeSteps } from './salud.content'

const SECONDS_PER_LEG = 3.5

/** Arturo's route: the three legs draw one after another; small screens go card by card. */
export function RouteDialog({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const current = useRef<HTMLLIElement>(null)
  const { lock, reducedMotion } = useStoryScroll()
  const compact = useMediaQuery('(max-width: 767px), (max-height: 520px)')
  const [step, setStep] = useState(1)
  const shown = reducedMotion && !compact ? routeSteps.length : step

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    const previous = document.activeElement as HTMLElement | null
    dialog.showModal()
    const release = lock()
    return () => {
      dialog.close()
      release()
      if (previous?.isConnected) previous.focus({ preventScroll: true })
    }
  }, [lock])

  useEffect(() => {
    if (compact || reducedMotion || step >= routeSteps.length) return
    const call = gsap.delayedCall(SECONDS_PER_LEG, () => setStep(step + 1))
    return () => { call.kill() }
  }, [compact, reducedMotion, step])

  // The arrow leaves with the last card: keep the focus in the story.
  useEffect(() => {
    if (compact && step === routeSteps.length) current.current?.focus({ preventScroll: true })
  }, [compact, step])

  return createPortal(<dialog ref={ref} className="route-dialog m-0 h-dvh max-h-none w-full max-w-none overflow-hidden border-0 bg-(--color-map) p-0 text-white" aria-label={arturo.title} onCancel={(event) => { event.preventDefault(); onClose() }}>
    <button type="button" className="icon-button route-close absolute top-4 left-4 z-10 md:top-6 md:left-6" aria-label="Cerrar" onClick={onClose}><X aria-hidden="true" /></button>
    <div className="route-frame relative size-full" data-compact={compact || undefined}>
      <RouteMap step={shown} compact={compact} />
      <ol className="m-0 list-none p-0" aria-live={compact ? 'polite' : undefined}>
        {routeSteps.map((card) => {
          const visible = compact ? card.number === shown : card.number <= shown
          const delay = compact ? '' : 'delay-[1400ms]'
          return <li
            className={`route-card route-card-${card.number} pt-5 ${reducedMotion ? '' : `transition-[opacity,translate,visibility] duration-700 starting:translate-y-5 starting:opacity-0 ${delay}`} ${visible ? '' : 'invisible translate-y-5 opacity-0'}`}
            key={card.number}
            ref={card.number === shown ? current : undefined}
            tabIndex={-1}
            hidden={compact && !visible}
          >
            {compact && <p className="absolute inset-x-0 -top-5 text-center text-sm text-(--color-muted)">{`Paso ${card.number} de ${routeSteps.length}`}</p>}
            <span className={`absolute top-0 left-1/2 flex h-10 w-13 -translate-x-1/2 items-center justify-center text-xl font-bold ${card.tab}`} aria-hidden="true">{card.number}</span>
            <p className={`border-3 bg-(--color-map)/85 px-4 pt-7 pb-5 text-center leading-snug ${card.frame}`}>{card.text}</p>
          </li>
        })}
      </ol>
      {compact && step < routeSteps.length && <button type="button" className="route-next absolute left-1/2 flex size-12 -translate-x-1/2 items-center justify-center rounded-full" aria-label="Siguiente paso" onClick={() => setStep(step + 1)}><ChevronLast aria-hidden="true" /></button>}
    </div>
  </dialog>, document.body)
}
