import type { StoryStep } from '../../types/story'

export function StoryArticle({ step }: { step: StoryStep }) {
  if (step.screen) return <article className="scene-step scene-step-screen" id={step.id} tabIndex={-1} data-camera={step.camera}>{step.screen}</article>
  return <article className="scene-step" id={step.id} tabIndex={-1}>
    <div className="scene-copy">
      {step.heading && <h2>{step.heading}</h2>}
      <div className="reading-copy">{step.content}</div>
    </div>
  </article>
}
