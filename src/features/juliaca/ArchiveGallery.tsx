import { useRef } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '../../core/scroll/gsap'
import { useStoryScroll } from '../../core/scroll/scroll-context'
import { asset } from '../../core/media/asset'
import { trackChapter, useWorldEnabled, worldFrame } from '../mundo/world-progress'
import { gallery } from './juliaca.content'

/**
 * The archive as a sequence read with the scroll: each photograph has its own
 * place in the page and settles into it as it arrives. Over the 3D world the
 * camera passes slowly along Puno's shore, where the photographs were taken.
 */
export function ArchiveGallery() {
  const ref = useRef<HTMLElement>(null)
  const world = useWorldEnabled()
  const { reducedMotion } = useStoryScroll()

  useGSAP(() => {
    const section = ref.current
    if (!section || reducedMotion) return
    gsap.utils.toArray<HTMLElement>('.archive-photo figure', section).forEach((figure) => gsap.from(figure, {
      autoAlpha: 0, y: 90, scale: 0.94, ease: 'power2.out',
      scrollTrigger: { trigger: figure, start: 'top 95%', end: 'top 45%', scrub: 0.6 },
    }))
    if (!world) return
    const release = trackChapter(section, 'archive')
    ScrollTrigger.create({
      trigger: section, start: 'top top', end: 'bottom bottom', invalidateOnRefresh: true,
      onUpdate: (self) => { worldFrame.flights.archive = self.progress },
    })
    return () => {
      release()
      worldFrame.flights.archive = 0
    }
  }, { scope: ref, dependencies: [world, reducedMotion], revertOnUpdate: true })

  return <section className={`archive-section section-shell${world ? ' archive-world' : ''}`} id="archivo" ref={ref} aria-labelledby="archive-title" tabIndex={-1} data-world-window={world || undefined}>
    <div className="archive-heading"><h2 id="archive-title">¿Qué revela<br />el paso del tiempo?</h2></div>
    <ol className="archive-photos" aria-label="Archivo del Titicaca">
      {gallery.map((photo) => <li className="archive-photo" key={photo.id}>
        <figure>
          <div className="archive-image">
            <img src={asset(`media/juliaca/galeria-${photo.id}-1440.webp`)} srcSet={`${asset(`media/juliaca/galeria-${photo.id}-720.webp`)} 720w, ${asset(`media/juliaca/galeria-${photo.id}-1440.webp`)} 1080w`} sizes="(max-width: 767px) 100vw, 58vw" alt={photo.description} width="1080" height="720" loading="lazy" />
            <span className="archive-year" aria-hidden="true">{photo.year}</span>
          </div>
          <figcaption>{photo.description}<small>{photo.credit}</small></figcaption>
        </figure>
      </li>)}
    </ol>
    <p className="archive-monitoring">Los registros de la <strong>Autoridad Nacional del Agua</strong> (ANA) muestran un deterioro sostenido en la cuenca. En 2015 se identificaron <strong>8 puntos críticos</strong> por vertimientos; para 2025 la cifra aumentó a <strong>11 zonas</strong> en estado de alerta máxima.</p>
  </section>
}
