import { useRef } from 'react'
import type { ReactNode } from 'react'
import { StoryLink } from '../../components/ui/StoryLink'
import { asset } from '../../core/media/asset'
import { gsap, ScrollTrigger, useGSAP } from '../../core/scroll/gsap'
import { useStoryScroll } from '../../core/scroll/scroll-context'
import { trackChapter, useWorldEnabled, worldFrame } from '../mundo/world-progress'
import { birds, ecosystemCopy, fishes } from './ecosistema.content'
import type { Bird, Fish } from './ecosistema.content'
import { SocialCarousel } from './SocialCarousel'

/**
 * Altered ecosystem: the camera comes down to Puno bay and the reader dives with
 * it. Under water each native fish has its own stretch of scroll; back at the
 * surface, by the totora beds, each bird walks in. `--depth` (0 → 1) is how far
 * the water has risen over the screen.
 */
export function EcosystemChapter() {
  const ref = useRef<HTMLElement>(null)
  const world = useWorldEnabled()
  const { reducedMotion } = useStoryScroll()

  useGSAP(() => {
    const section = ref.current
    if (!section) return
    // Reverting the scroll timelines leaves the counters at zero: show the real figures again.
    section.querySelectorAll<HTMLElement>('.species-count').forEach((count) => { count.textContent = count.dataset.count ?? '' })
    if (reducedMotion) return
    const phase = { descent: 0, dive: 0, surface: 0 }
    const apply = () => {
      section.style.setProperty('--depth', (phase.dive * (1 - phase.surface)).toFixed(4))
      worldFrame.flights.ecosystem = 0.6 * phase.descent + 0.4 * phase.surface
    }
    const follow = (key: keyof typeof phase, vars: ScrollTrigger.Vars) => ScrollTrigger.create({
      ...vars, invalidateOnRefresh: true,
      onUpdate: (self) => { phase[key] = self.progress; apply() },
      onRefresh: (self) => { phase[key] = self.progress; apply() },
    })
    // The camera reaches the water as it closes over the screen, and moves to
    // the totora beds while the reader surfaces.
    follow('descent', { trigger: section, start: 'top bottom', endTrigger: '#peces', end: 'top 25%' })
    follow('dive', { trigger: '#peces', start: 'top bottom', end: 'top 25%' })
    follow('surface', { trigger: '#aves', start: 'top bottom', end: 'top 35%' })

    gsap.utils.toArray<HTMLElement>('.species', section).forEach((item) => {
      const bird = item.dataset.kind === 'bird'
      const art = item.querySelector('.species-art')
      const caption = item.querySelectorAll('.species-name, .species-status')
      const count = item.querySelector<HTMLElement>('.species-count')!
      const target = Number(count.dataset.count)
      const counter = { value: 0 }
      const timeline = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: item, start: 'top 70%', end: 'bottom bottom', scrub: 0.5 } })
      // Fish swim in from the right and birds walk in from the left, as in the original.
      timeline.fromTo(art, { x: bird ? '-55vw' : '55vw', autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.4, ease: 'power2.out' }, 0)
        .fromTo(caption, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.15 }, 0.25)
        .fromTo(count, { autoAlpha: 0 }, { autoAlpha: 0.35, duration: 0.15 }, 0.2)
        .to(counter, { value: target, duration: 0.3, onUpdate: () => { count.textContent = String(Math.round(counter.value)) } }, 0.2)
        // Then, as when hovering in the original, the animal steps back and its number comes forward.
        .to(art, { opacity: 0.5, filter: 'brightness(0.5)', duration: 0.1 }, 0.47)
        .to(count, { autoAlpha: 1, duration: 0.1 }, 0.47)
        .to([art, count, ...caption], { autoAlpha: 0, x: bird ? '35vw' : '-35vw', duration: 0.2, ease: 'power2.in' }, 0.8)
      // Birds arrive side-on, then turn to face the reader.
      if (bird) timeline.to(item.querySelector('.bird-walk'), { autoAlpha: 0, duration: 0.06 }, 0.4)
        .fromTo(item.querySelector('.bird-front'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.06 }, 0.4)
    })

    if (!world) return
    const release = trackChapter(section, 'ecosystem')
    return () => {
      release()
      worldFrame.flights.ecosystem = 0
    }
  }, { scope: ref, dependencies: [world, reducedMotion], revertOnUpdate: true })

  return <section ref={ref} id="ecosistema" className={`ecosystem${world ? ' ecosystem-world' : ''}`} aria-labelledby="ecosystem-title" tabIndex={-1} data-world-window={world || undefined}>
    <div className="ecosystem-stage" aria-hidden="true">
      <div className="ecosystem-water"><div className="ecosystem-rays" /><div className="ecosystem-motes" /></div>
      <div className="ecosystem-surface" />
    </div>
    <div className="ecosystem-intro">
      <div>
        <h2 id="ecosystem-title">{ecosystemCopy.title}</h2>
        <p>{ecosystemCopy.fish}</p>
      </div>
    </div>
    <div className="ecosystem-question">
      <h3>{ecosystemCopy.question}</h3>
      <nav className="ecosystem-tabs" aria-label={ecosystemCopy.question}>
        <StoryLink href="#peces"><img src={asset('media/ecosistema/pescado.png')} alt="Peces" width="43" height="43" /></StoryLink>
        <StoryLink href="#aves"><img src={asset('media/ecosistema/pato.png')} alt="Aves" width="43" height="43" /></StoryLink>
      </nav>
    </div>
    <ol className="species-list" id="peces" aria-label="Peces" tabIndex={-1}>
      {fishes.map((fish) => <FishItem key={fish.id} fish={fish} />)}
    </ol>
    <div className="ecosystem-birds" id="aves" tabIndex={-1}>
      <p>{ecosystemCopy.birds}</p>
    </div>
    <ol className="species-list" aria-label="Aves">
      {birds.map((bird) => <BirdItem key={bird.id} bird={bird} animated={!reducedMotion} />)}
    </ol>
    <SocialCarousel />
  </section>
}

function SpeciesText({ species, children }: { species: Fish | Bird; children: ReactNode }) {
  return <div className="species-stage">
    <div className="species-name">
      <h4>{species.name}</h4>
      <p><i>{species.scientific}</i></p>
    </div>
    <div className="species-figure">
      <span className="species-count" data-count={species.count}>{species.count}</span>
      {children}
    </div>
    <p className="species-status">{species.status}</p>
  </div>
}

function FishItem({ fish }: { fish: Fish }) {
  const extinct = fish.count === 0
  return <li className={`species species-fish${extinct ? ' is-extinct' : ''}`} data-kind="fish">
    <SpeciesText species={fish}>
      <div className="species-art">
        <img src={asset(`media/ecosistema/${fish.image}-960.webp`)} srcSet={`${asset(`media/ecosistema/${fish.image}-480.webp`)} 480w, ${asset(`media/ecosistema/${fish.image}-960.webp`)} 960w`} sizes="(max-width: 767px) 86vw, 44rem" alt={fish.name} loading="lazy" />
      </div>
    </SpeciesText>
  </li>
}

function BirdItem({ bird, animated }: { bird: Bird; animated: boolean }) {
  const { Walk, Frontal } = bird
  const art = { height: '100%', width: 'auto', maxWidth: '100%', display: 'block' }
  return <li className="species species-bird" data-kind="bird">
    <SpeciesText species={bird}>
      <div className="species-art" role="img" aria-label={bird.name}>
        {animated && <div className="bird-walk"><Walk style={art} /></div>}
        <div className="bird-front"><Frontal style={art} /></div>
      </div>
    </SpeciesText>
  </li>
}
