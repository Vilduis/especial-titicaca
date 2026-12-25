import { useRef } from 'react'
import type { SceneConfig } from '../../types/story'
import { useScrollScene } from '../../core/scroll/useScrollScene'
import { ResponsiveVideo } from '../../core/media/ResponsiveVideo'

export function ScrollScene({ scene }: { scene: SceneConfig }) {
  const ref = useRef<HTMLElement>(null)
  const progress = useScrollScene(ref)
  return <section ref={ref} id={scene.id} className="scroll-scene" aria-label={scene.label} tabIndex={-1}>
    <div className="scene-stage"><ResponsiveVideo media={scene.video} progress={progress} scene={ref} /><div className="scene-shade" /></div>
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
