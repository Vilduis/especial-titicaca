import { useEffect, useRef, useState } from 'react'
import { asset } from '../../../core/media/asset'
import { gsap, ScrollTrigger, useGSAP } from '../../../core/scroll/gsap'
import { useStoryScroll } from '../../../core/scroll/scroll-context'
import { useWorldEnabled } from '../../mundo/world-progress'
import { PersonView } from './PersonView'
import { fallbackBackground, people, testimonialsHint, testimonialsTitle } from './testimonios.content'
import type { Person } from './testimonios.content'
import { useTestimonialAudio } from './useTestimonialAudio'

/** The three voices of Capachica: pick a person to read and hear their testimony. */
export function TestimonialsStep() {
  const world = useWorldEnabled()
  const { reducedMotion } = useStoryScroll()
  const root = useRef<HTMLDivElement>(null)
  const figures = useRef(new Map<Person['id'], HTMLButtonElement>())
  const returnTo = useRef<Person['id'] | null>(null)
  const [open, setOpen] = useState<{ person: Person; index: number } | null>(null)
  const { ref: audio, playing, play, stop } = useTestimonialAudio()

  const show = (person: Person, index: number, sound: boolean) => {
    setOpen({ person, index })
    if (sound) play(person.fragments[index].audio)
  }

  const close = () => {
    returnTo.current = open?.person.id ?? null
    stop()
    setOpen(null)
  }

  const ended = () => {
    if (open && open.index < open.person.fragments.length - 1) show(open.person, open.index + 1, true)
    else stop()
  }

  // The group is no longer inert by the time this runs.
  useEffect(() => {
    if (open || !returnTo.current) return
    figures.current.get(returnTo.current)?.focus({ preventScroll: true })
    returnTo.current = null
  }, [open])

  const isOpen = open !== null
  const escape = useRef(close)
  useEffect(() => { escape.current = close })
  useEffect(() => {
    if (!isOpen) return
    const press = (event: KeyboardEvent) => { if (event.key === 'Escape') escape.current() }
    window.addEventListener('keydown', press)
    return () => window.removeEventListener('keydown', press)
  }, [isOpen])

  // Leaving the step silences and closes: it has faded out by these edges.
  useGSAP(() => {
    const step = root.current?.parentElement
    if (!step) return
    ScrollTrigger.create({
      trigger: step,
      start: reducedMotion ? 'top bottom' : 'top 30%',
      end: reducedMotion ? 'bottom top' : 'bottom 80%',
      onToggle: (self) => {
        if (self.isActive) return
        stop()
        setOpen(null)
      },
    })
  }, { dependencies: [reducedMotion], revertOnUpdate: true })

  // The step fades in as it fills the screen and out as it lets go, so the edges
  // of its own gradients barely show; the shade behind the chapter's text steps aside meanwhile. Positions are in svh
  // of scroll: the 230svh step plus one screen.
  useGSAP(() => {
    const content = root.current
    const step = content?.parentElement
    const shade = step?.closest('section')?.querySelector('.scene-shade')
    if (reducedMotion || !content || !step || !shade) return
    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: step, start: 'top bottom', end: 'bottom top', scrub: true } })
      .fromTo(content, { opacity: 0 }, { opacity: 1, duration: 25 }, 70)
      .fromTo(shade, { filter: 'opacity(1)' }, { filter: 'opacity(0)', duration: 60 }, 40)
      .to(content, { opacity: 0, duration: 30 }, 210)
      .to(shade, { filter: 'opacity(1)', duration: 40 }, 230)
      .set({}, {}, 330)
  }, { dependencies: [reducedMotion, world], revertOnUpdate: true })

  return <div className="testimonios sticky top-0 h-svh overflow-clip select-none in-data-[motion=reduced]:relative" ref={root} data-world={world || undefined} data-open={isOpen || undefined}>
    {!world && <picture>
      <source media="(max-width: 767px)" srcSet={asset(fallbackBackground.mobile)} />
      <img className="testimonios-background absolute inset-0 size-full object-cover" src={asset(fallbackBackground.desktop)} alt="" width="1920" height="1080" loading="lazy" />
    </picture>}
    <div className="absolute inset-x-0 top-0 h-[26svh] bg-linear-to-b from-(--color-map)/80 to-transparent" />
    <div className="absolute inset-x-0 bottom-0 h-[20svh] bg-linear-to-t from-(--color-map)/80 to-transparent" />
    <div className="testimonios-dim absolute inset-0 bg-(--color-map)/45" />

    <div className="testimonios-group absolute inset-0" inert={isOpen}>
      <h2 className="absolute inset-x-4 top-[5svh] text-center text-[1.6rem] uppercase md:text-[clamp(2rem,3.2vw,3rem)]">{testimonialsTitle}</h2>
      <div className="testimonios-cast absolute inset-x-0 bottom-[11svh] flex items-end justify-center max-md:bottom-[14svh] md:gap-[1vw]">
        {people.map((person) => <button
          type="button"
          className={`testimonios-figure testimonios-figure-${person.id} group relative flex flex-col items-center`}
          key={person.id}
          aria-label={`Ver testimonio de ${person.name}`}
          ref={(node) => { if (node) figures.current.set(person.id, node) }}
          onClick={() => show(person, 0, true)}
        >
          <img className="relative w-auto max-w-none drop-shadow-md transition-[scale] duration-200 group-hover:scale-103" src={asset(person.seated.image)} alt="" width={person.seated.width} height={person.seated.height} loading="lazy" draggable={false} />
          <span className={`pointer-events-none absolute bottom-full mb-2 rounded-lg px-4 py-2 text-sm font-bold whitespace-nowrap opacity-0 shadow-lg transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 pointer-coarse:hidden max-md:hidden ${person.labelClass}`} aria-hidden="true">{`Conocer testimonio de ${person.name}`}</span>
        </button>)}
      </div>
      <p className="absolute inset-x-4 bottom-[3svh] text-center text-base text-white md:text-xl">{testimonialsHint}</p>
    </div>

    {open && <PersonView
      key={open.person.id}
      person={open.person}
      index={open.index}
      playing={playing}
      onNext={() => show(open.person, open.index + 1, playing)}
      onClose={close}
      onToggleAudio={() => playing ? stop() : play(open.person.fragments[open.index].audio)}
    />}
    <audio ref={audio} preload="none" onEnded={ended} />
  </div>
}
