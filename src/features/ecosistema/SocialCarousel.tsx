import { useRef } from 'react'
import type { CSSProperties } from 'react'
import { asset } from '../../core/media/asset'
import { gsap, useGSAP } from '../../core/scroll/gsap'
import { useStoryScroll } from '../../core/scroll/scroll-context'
import { socialPhotos, socialTitle } from './ecosistema.content'

// Share of the scroll each photograph rests for, and each change takes.
const HOLD = 42
const CHANGE = 20

/**
 * Photographs that slide past one by one with the scroll. `--pos` is the one at
 * the centre (0, 1, 2…); the CSS places each photograph by its distance to it.
 */
export function SocialCarousel() {
  const ref = useRef<HTMLDivElement>(null)
  const { reducedMotion } = useStoryScroll()

  useGSAP(() => {
    if (reducedMotion) return
    const timeline = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom bottom', scrub: 0.45 } })
    socialPhotos.slice(1).forEach((_, index) => timeline.to(ref.current, { '--pos': index + 1, duration: CHANGE }, `+=${HOLD}`))
    timeline.to({}, { duration: HOLD })
  }, { scope: ref, dependencies: [reducedMotion], revertOnUpdate: true })

  return <div ref={ref} className="social">
    <div className="social-frame">
      <h3>{socialTitle}</h3>
      <ol className="social-photos m-0 list-none p-0" aria-label={socialTitle}>
        {socialPhotos.map((photo, index) => <li className="social-photo" key={photo.id} style={{ '--index': index } as CSSProperties}>
          <figure className="m-0">
            <img src={asset(`media/ecosistema/${photo.id}.webp`)} alt={photo.alt} width="790" height="527" loading="lazy" />
            <figcaption className="pt-4 text-left">{photo.description}<small>{photo.credit}</small></figcaption>
          </figure>
        </li>)}
      </ol>
    </div>
  </div>
}
