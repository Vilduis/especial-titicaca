import { useEffect, useId, useRef } from 'react'
import { ArrowRight, Volume2, VolumeX, X } from 'lucide-react'
import { asset } from '../../../core/media/asset'
import type { Person } from './testimonios.content'

interface Props {
  person: Person
  index: number
  playing: boolean
  onNext: () => void
  onClose: () => void
  onToggleAudio: () => void
}

const roundButton = 'testimonios-control flex size-12 items-center justify-center rounded-full text-white shadow-lg'

export function PersonView({ person, index, playing, onNext, onClose, onToggleAudio }: Props) {
  const card = useRef<HTMLDivElement>(null)
  const textId = useId()
  const last = index === person.fragments.length - 1
  const AudioIcon = playing ? Volume2 : VolumeX

  useEffect(() => { card.current?.focus({ preventScroll: true }) }, [])

  return <div className="testimonios-person absolute inset-0">
    <img className="absolute inset-x-0 bottom-0 h-[90svh] w-full object-contain object-bottom max-md:bottom-[20svh] max-md:h-[66svh]" src={asset(person.character.image)} alt="" width={person.character.width} height={person.character.height} />
    <div
      className="absolute bottom-[5svh] left-1/2 w-[min(94vw,46rem)] -translate-x-1/2 rounded-2xl border-2 border-white/20 bg-(--color-map)/75 px-5 pt-9 pb-10 backdrop-blur-xl md:px-8"
      ref={card}
      role="group"
      aria-label={person.name}
      aria-describedby={textId}
      tabIndex={-1}
    >
      <p className="absolute top-0 left-1/2 w-max max-w-[90%] -translate-1/2 rounded-md bg-(--color-voice-name) px-6 py-2 text-center font-citizen text-lg leading-tight text-(--color-map) md:text-xl">{person.name}</p>
      <div id={textId} aria-live="polite">
        <p className="testimonios-fragment text-center text-base leading-relaxed text-white md:text-[clamp(1.1rem,2.6svh,1.5rem)]" key={index}>{person.fragments[index].text}</p>
      </div>
      <button type="button" className={`${roundButton} absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2`} aria-label={last ? 'Cerrar testimonio' : 'Continuar testimonio'} onClick={last ? onClose : onNext}>
        {last ? <X size={22} aria-hidden="true" /> : <ArrowRight size={22} aria-hidden="true" />}
      </button>
    </div>
    <button type="button" className={`${roundButton} absolute top-[4svh] right-[max(1rem,4vw)]`} aria-label={playing ? 'Pausar audio' : 'Reproducir audio'} onClick={onToggleAudio}>
      <AudioIcon size={22} aria-hidden="true" />
    </button>
  </div>
}
