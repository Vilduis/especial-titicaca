import { useRef, useState } from 'react'
import { gsap, ScrollTrigger, useGSAP } from '../../core/scroll/gsap'
import { useStoryScroll } from '../../core/scroll/scroll-context'
import { asset } from '../../core/media/asset'
import { StoryLink } from '../../components/ui/StoryLink'
import { trackChapter, useWorldEnabled, worldFrame } from '../mundo/world-progress'
import { discharges, dischargeCategories } from './discharges.content'

const heading = <div className="map-heading"><h2 id="discharges-title">El rastro de<br />los vertimientos</h2></div>

// Transcribes the original chart: title, total (and in-situ count), legend rows.
function DischargeDetail({ item }: { item: (typeof discharges)[number] }) {
  return <>
    <h3>Cuenca {item.name}</h3>
    <p className="discharge-total">Total de fuentes contaminantes: <strong>{item.total}</strong>{'inSitu' in item && <small> (In situ: {item.inSitu})</small>}</p>
    <dl className="discharge-breakdown">{dischargeCategories.map((category) => <div key={category.key}><dt><span style={{ background: category.color }} />{category.label}</dt><dd>{item[category.key]}</dd></div>)}</dl>
  </>
}

export function DischargesMap() {
  return useWorldEnabled() ? <DischargesWorld /> : <DischargesFlat />
}

/** Over the shared 3D world: each basin is a step and the camera flies to it. */
function DischargesWorld() {
  const ref = useRef<HTMLElement>(null)

  useGSAP(() => {
    if (!ref.current) return
    const focus = { current: discharges[0].id as string }
    const claim = () => {
      worldFrame.chapter = 'discharges'
      worldFrame.focus = focus.current
    }
    const release = trackChapter(ref.current, 'discharges', claim)
    gsap.utils.toArray<HTMLElement>('.discharge-world-step', ref.current).forEach((step, index) => ScrollTrigger.create({
      trigger: step, start: 'top center', end: 'bottom center',
      onToggle: (self) => {
        if (!self.isActive) return
        focus.current = discharges[index].id
        claim()
      },
    }))
    return release
  }, { scope: ref })

  return <section className="discharges-section discharges-world" id="vertimientos" ref={ref} tabIndex={-1} aria-labelledby="discharges-title" data-world-window>
    {discharges.map((item, index) => <article className="discharge-world-step" id={`vertimiento-${item.id}`} key={item.id} tabIndex={-1}>
      <div className="world-panel">
        {index === 0 && heading}
        <DischargeDetail item={item} />
      </div>
    </article>)}
  </section>
}

function DischargesFlat() {
  const ref = useRef<HTMLElement>(null)
  const [active, setActive] = useState(0)
  const { reducedMotion } = useStoryScroll()
  useGSAP(() => {
    if (reducedMotion || !ref.current) return
    const steps = ref.current.querySelectorAll<HTMLElement>('.discharge-step')
    steps.forEach((step, index) => ScrollTrigger.create({ trigger: step, start: 'top 55%', end: 'bottom 55%', onEnter: () => setActive(index), onEnterBack: () => setActive(index) }))
  }, { scope: ref, dependencies: [reducedMotion], revertOnUpdate: true })

  return <section className="discharges-section section-shell" id="vertimientos" ref={ref} tabIndex={-1} aria-labelledby="discharges-title">
    {heading}
    <nav className="discharge-navigation" aria-label="Explorar vertimientos por cuenca">{discharges.map((item) => <StoryLink key={item.id} href={`#vertimiento-${item.id}`}>{item.name}</StoryLink>)}</nav>
    <div className="discharge-layout">
      <div className="discharge-art" aria-hidden="true"><div className="discharge-crop">{discharges.map((item, index) => <img key={item.id} src={asset(`media/mapas/vertimientos-${item.frame}.webp`)} alt="" className={active === index ? 'is-active' : ''} width="1920" height="1080" loading="lazy" />)}</div></div>
      <div className="discharge-steps">{discharges.map((item) => <article className="discharge-step" id={`vertimiento-${item.id}`} key={item.id} tabIndex={-1}>
        <div className="discharge-step-content">
          <DischargeDetail item={item} />
          <picture className="discharge-mobile-image"><source media="(max-width: 767px)" srcSet={asset(`media/mapas/vertimientos-${item.frame}-mobile.webp`)} /><img src={asset(`media/mapas/vertimientos-${item.frame}.webp`)} alt={`Gráfico original de fuentes contaminantes en la cuenca ${item.name}; los datos están transcritos arriba.`} width="1920" height="1080" loading="lazy" /></picture>
        </div>
      </article>)}</div>
    </div>
  </section>
}
