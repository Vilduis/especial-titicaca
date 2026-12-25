import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { ArrowLeft, ChevronLast, X } from 'lucide-react'
import { useMediaQuery } from '../../../core/accessibility/useMediaQuery'
import { gsap } from '../../../core/scroll/gsap'
import { useStoryScroll } from '../../../core/scroll/scroll-context'
import { setScenesPaused } from '../../mundo/world-progress'
import type { ProvinceId } from './provincias.paths'
import { RouteMap } from './RouteMap'
import { arturo, routeSteps } from './salud.content'

const SECONDS_PER_LEG = 3.5
const TO_MAP = 'Ver el mapa de provincias'

// The provinces and their data are fetched with the route, ahead of its last card.
const loadProvinces = () => import('./ProvinceScreens')
const ProvinceScreens = lazy(loadProvinces)

/** Arturo's route: the three legs draw one after another; small screens go card by card. Then, the provinces. */
export function RouteDialog({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const close = useRef<HTMLButtonElement>(null)
  const back = useRef<HTMLButtonElement>(null)
  const { lock, reducedMotion } = useStoryScroll()
  const compact = useMediaQuery('(max-width: 767px), (max-height: 520px)')
  const [step, setStep] = useState(1)
  const touch = useMediaQuery('(max-width: 767px), (max-height: 520px), (hover: none)')
  const shown = reducedMotion && !compact ? routeSteps.length : step
  const [onMap, setOnMap] = useState(false)
  const [province, setProvince] = useState<ProvinceId | null>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    const previous = document.activeElement as HTMLElement | null
    dialog.showModal()
    const release = lock()
    // The dialog is opaque: the 3D scenes behind it have nothing to show.
    setScenesPaused(true)
    void loadProvinces()
    return () => {
      setScenesPaused(false)
      dialog.close()
      release()
      if (previous?.isConnected) previous.focus({ preventScroll: true })
    }
  }, [lock])

  useEffect(() => {
    if (onMap || compact || reducedMotion || step >= routeSteps.length) return
    const call = gsap.delayedCall(SECONDS_PER_LEG, () => setStep(step + 1))
    return () => { call.kill() }
  }, [onMap, compact, reducedMotion, step])

  // Escape is read here: left to the browser, a second one in a row closes the dialog on its own.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return
      event.preventDefault()
      onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  // The control that led to each screen is gone: keep the focus in the dialog.
  useEffect(() => {
    if (province) back.current?.focus()
  }, [province])
  useEffect(() => {
    if (onMap) close.current?.focus()
  }, [onMap])

  return createPortal(<dialog ref={ref} className="route-dialog m-0 h-dvh max-h-none w-full max-w-none overflow-hidden border-0 bg-(--color-map) p-0 text-white" aria-label={arturo.title} onCancel={(event) => { event.preventDefault(); onClose() }}>
    <div className="absolute top-4 left-4 z-10 flex gap-3 md:top-6 md:left-6" data-avoid>
      {province && <button ref={back} type="button" className="icon-button route-close" aria-label="Volver" onClick={() => setProvince(null)}><ArrowLeft aria-hidden="true" /></button>}
      <button ref={close} type="button" className="icon-button route-close" aria-label="Cerrar" onClick={onClose}><X aria-hidden="true" /></button>
    </div>
    {onMap ? <Suspense fallback={null}>
      <ProvinceScreens province={province} onOpen={setProvince} compact={compact} touch={touch} />
    </Suspense> : <div className="route-frame relative size-full" data-compact={compact || undefined}>
      <RouteMap step={shown} compact={compact} />
      <ol className="m-0 list-none p-0" aria-live={compact ? 'polite' : undefined}>
        {routeSteps.map((card) => {
          const visible = compact ? card.number === shown : card.number <= shown
          const delay = compact ? '' : 'delay-[1400ms]'
          return <li
            className={`route-card route-card-${card.number} pt-5 ${reducedMotion ? '' : `transition-[opacity,translate,visibility] duration-700 starting:translate-y-5 starting:opacity-0 ${delay}`} ${visible ? '' : 'invisible translate-y-5 opacity-0'}`}
            key={card.number}
            hidden={compact && !visible}
          >
            {compact && <p className="absolute inset-x-0 -top-5 text-center text-sm text-(--color-muted)">{`Paso ${card.number} de ${routeSteps.length}`}</p>}
            <span className={`absolute top-0 left-1/2 flex h-10 w-13 -translate-x-1/2 items-center justify-center text-xl font-bold ${card.tab}`} aria-hidden="true">{card.number}</span>
            <p className={`border-3 bg-(--color-map)/85 px-4 pt-7 pb-5 text-center leading-snug ${card.frame}`}>{card.text}</p>
            {!compact && card.number === routeSteps.length && <button type="button" className="route-next route-onward absolute bottom-0 left-1/2 flex size-11 items-center justify-center rounded-full" aria-label={TO_MAP} onClick={() => setOnMap(true)}><ChevronLast aria-hidden="true" /></button>}
          </li>
        })}
      </ol>
      {compact && <button type="button" className="route-next absolute left-1/2 flex size-12 -translate-x-1/2 items-center justify-center rounded-full" aria-label={step < routeSteps.length ? 'Siguiente paso' : TO_MAP} onClick={() => step < routeSteps.length ? setStep(step + 1) : setOnMap(true)}><ChevronLast aria-hidden="true" /></button>}
    </div>}
  </dialog>, document.body)
}
