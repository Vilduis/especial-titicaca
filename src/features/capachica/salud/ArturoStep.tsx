import { useRef, useState } from 'react'
import { asset } from '../../../core/media/asset'
import { gsap, useGSAP } from '../../../core/scroll/gsap'
import { useStoryScroll } from '../../../core/scroll/scroll-context'
import { RouteDialog } from './RouteDialog'
import { arturo } from './salud.content'

/** Arturo's story over the map of Puno, with the way into his route. */
export function ArturoStep() {
  const { reducedMotion } = useStoryScroll()
  const root = useRef<HTMLDivElement>(null)
  const [route, setRoute] = useState(false)

  // Same timing as the testimonies. The picture covers the whole scene, so the
  // shade behind it can stay.
  useGSAP(() => {
    const content = root.current
    const step = content?.parentElement
    if (reducedMotion || !content || !step) return
    gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: step, start: 'top bottom', end: 'bottom top', scrub: true } })
      .fromTo(content, { opacity: 0 }, { opacity: 1, duration: 25 }, 70)
      .to(content, { opacity: 0, duration: 30 }, 210)
      .set({}, {}, 330)
  }, { dependencies: [reducedMotion], revertOnUpdate: true })

  return <div className="arturo sticky top-0 flex min-h-svh flex-col items-center justify-center overflow-clip bg-(--color-map) px-4 py-6 text-center text-white in-data-[motion=reduced]:relative md:px-10" ref={root}>
    <img className="absolute -inset-2 h-[calc(100%+1rem)] w-[calc(100%+1rem)] max-w-none object-cover blur-[3px]" src={asset(arturo.map)} alt="" width="1919" height="1081" loading="lazy" />
    <div className="absolute inset-0 bg-black/25" />
    <h2 className="relative whitespace-pre-line">{arturo.heading}</h2>
    <div className="arturo-card relative flex w-full max-w-5xl flex-col items-center rounded-lg border-2 border-(--color-cycle) bg-(--color-map)/70 md:border-4">
      <img className="arturo-portrait absolute top-0 left-1/2 -translate-1/2 rounded-full border-2 border-(--color-cycle) bg-(--color-map) object-cover md:border-4" src={asset(arturo.portrait)} alt={arturo.name} width="202" height="202" loading="lazy" />
      <h3 className="arturo-title">{arturo.title}</h3>
      <div className="arturo-text flex flex-col">
        {arturo.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      </div>
      <button type="button" className="arturo-button absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 rounded-sm whitespace-nowrap" onClick={() => setRoute(true)}>{arturo.button}</button>
    </div>
    {route && <RouteDialog onClose={() => setRoute(false)} />}
  </div>
}
