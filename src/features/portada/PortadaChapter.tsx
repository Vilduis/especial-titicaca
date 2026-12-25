import { useRef } from 'react'
import { ArrowDown } from 'lucide-react'
import { gsap, ScrollTrigger, useGSAP } from '../../core/scroll/gsap'
import { useStoryScroll } from '../../core/scroll/scroll-context'
import { asset } from '../../core/media/asset'
import { StoryLink } from '../../components/ui/StoryLink'
import { useWorldEnabled, useWorldReady, worldFrame } from '../mundo/world-progress'
import { coverContent as copy } from './portada.content'
import { DocumentaryCard } from './DocumentaryCard'

export function PortadaChapter() {
  const ref = useRef<HTMLElement>(null)
  const { reducedMotion } = useStoryScroll()
  const world = useWorldEnabled()
  const worldReady = useWorldReady()

  useGSAP(() => {
    if (reducedMotion || !ref.current) return
    if (world) {
      // Stop k is reached when step k's top meets the top of the viewport,
      // i.e. when its text sits in the middle of the screen.
      const steps = gsap.utils.toArray<HTMLElement>('[data-world-step]', ref.current).slice(1)
      const reached = steps.map(() => 0)
      steps.forEach((step, index) => ScrollTrigger.create({
        trigger: step, start: 'top bottom', end: 'top top', invalidateOnRefresh: true,
        onUpdate: (self) => {
          reached[index] = self.progress
          worldFrame.cover = reached.reduce((sum, value) => sum + value, 0)
        },
      }))
      return
    }
    const image = ref.current.querySelector<HTMLElement>('.cover-landscape')
    const stage = ref.current.querySelector<HTMLElement>('.cover-stage')
    if (!image || !stage) return
    gsap.fromTo(image, { y: 0 }, {
      y: () => -(image.offsetHeight - stage.offsetHeight), ease: 'none',
      scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom bottom', scrub: 0.5, invalidateOnRefresh: true },
    })
  }, { scope: ref, dependencies: [reducedMotion, world], revertOnUpdate: true })

  return <section className={`cover${world ? ' cover-world' : ''}`} id="inicio" ref={ref} aria-labelledby="story-title" tabIndex={-1} data-world-window={world || undefined}>
    <div className={`cover-stage${world && worldReady ? ' is-world-ready' : ''}`} aria-hidden="true">
      <picture>
        <source media="(max-width: 767px)" srcSet={asset('media/portada/descenso-960.webp')} />
        <img className="cover-landscape" src={asset('media/portada/descenso-1920.webp')} width="1920" height="2430" alt="" fetchPriority="high" />
      </picture>
      <div className="cover-shade" />
    </div>
    <div className="cover-content">
      <div className="cover-opening" data-world-step>
        <div className="cover-title-block">
          <h1 id="story-title">Bajo la<br /><span>superficie</span></h1>
          <p className="cover-subtitle">{copy.subtitle}</p>
        </div>
        <StoryLink className="cover-begin" href="#el-lago"><span>Desliza para interactuar</span><ArrowDown size={22} aria-hidden="true" /></StoryLink>
        <span className="cover-location">Perú · Bolivia</span>
      </div>
      <div id="el-lago" tabIndex={-1} className="cover-passage" data-world-step>
        <div><p>{copy.introduction}</p><p className="cover-warning">{copy.warning}</p></div>
      </div>
      <div className="cover-passage" data-world-step><p>{copy.pollution}</p></div>
      <div className="cover-passage" data-world-step><p>{copy.health}</p></div>
      <div className="cover-passage" data-world-step><p>{copy.documentary}</p></div>
      <div className="cover-passage cover-passage-last cover-question" id="documental" tabIndex={-1} data-world-step>
        <div>
          <h2 id="documentary-question">{copy.question}</h2>
          <DocumentaryCard />
        </div>
      </div>
    </div>
  </section>
}
