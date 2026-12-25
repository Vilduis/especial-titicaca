import { useRef } from 'react'
import type { SceneConfig } from '../../types/story'
import { useScrollScene } from '../../core/scroll/useScrollScene'
import { ResponsiveVideo } from '../../core/media/ResponsiveVideo'
import { asset } from '../../core/media/asset'

export function ScrollScene({ scene }: { scene: SceneConfig }) {
  const ref = useRef<HTMLElement>(null)
  const progress = useScrollScene(ref)
  return <section ref={ref} id={scene.id} className="scroll-scene" aria-label={scene.label} tabIndex={-1}>
    <div className="scene-stage">
      {scene.video ? <ResponsiveVideo media={scene.video} progress={progress} scene={ref} /> : <div className="scene-media">
        <picture>
          <source media="(max-width: 767px)" srcSet={asset(scene.image.mobile)} />
          <img src={asset(scene.image.desktop)} alt={scene.image.description} width="1280" height="720" loading="lazy" className="scene-poster" />
        </picture>
      </div>}
      <div className="scene-shade" />
    </div>
    <div className="scene-steps">
      {scene.steps.map((step) => <article className="scene-step" id={step.id} key={step.id} tabIndex={-1}>
        <div className="scene-copy">
          {step.heading && <h2>{step.heading}</h2>}
          <div className="reading-copy">{step.content}</div>
        </div>
      </article>)}
    </div>
  </section>
}
