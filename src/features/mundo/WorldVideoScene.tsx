import { useEffect, useRef } from 'react'
import { gsap, useGSAP } from '../../core/scroll/gsap'
import { StreetPortal } from './calle/StreetPortal'
import { setWorldCovered, trackChapter, useWorldReady, worldFrame } from './world-progress'
import type { PortalPoint } from './world.config'
import type { StreetShot } from './calle/street.config'
import type { SceneConfig } from '../../types/story'

type Range = readonly [from: number, to: number]

/** Ranges of the chapter's scroll progress (0 → 1) for each part of the scene. */
export interface WorldVideoTimeline {
  flight: Range
  open: Range
  video: Range
  close?: Range
}

const clamp = (value: number) => Math.min(1, Math.max(0, value))
const within = (value: number, [from, to]: Range) => clamp((value - from) / (to - from))
const smoothstep = (value: number) => value * value * (3 - 2 * value)

interface Props {
  scene: SceneConfig
  chapter: StreetShot
  /** Where on the map the clip opens and closes. */
  origin: PortalPoint
  timeline: WorldVideoTimeline
}

/**
 * A clip scene over the shared 3D world: the camera flies the chapter's path,
 * then the clip's street, rebuilt in 3D, opens as a circle from a place on the
 * map, takes the screen while scroll moves its camera, and can close back
 * into that place.
 * Markup and ids match `ScrollScene`, so anchors and the flat fallback agree.
 */
export function WorldVideoScene({ scene, chapter, origin, timeline }: Props) {
  const ref = useRef<HTMLElement>(null)
  const portal = useRef<HTMLDivElement>(null)
  const sceneProgress = useRef(0)
  const reveal = useRef(0)
  // Until the world has drawn, the clip shows in full, as in the flat scene.
  const ready = useWorldReady()
  const readyRef = useRef(ready)
  useEffect(() => { readyRef.current = ready }, [ready])

  useGSAP(() => {
    const section = ref.current
    if (!section) return
    const release = trackChapter(section, chapter)
    const cursor = { value: 0 }
    gsap.to(cursor, {
      value: 1,
      ease: 'none',
      scrollTrigger: { trigger: section, start: 'top top', end: 'bottom bottom', scrub: 0.35, invalidateOnRefresh: true },
      onUpdate: () => {
        const p = cursor.value
        worldFrame.flights[chapter] = within(p, timeline.flight)
        reveal.current = smoothstep(within(p, timeline.open)) * (timeline.close ? 1 - smoothstep(within(p, timeline.close)) : 1)
        sceneProgress.current = within(p, timeline.video)
      },
    })

    let drawn = ''
    const draw = () => {
      const element = portal.current
      if (!element) return
      let clip = ''
      if (readyRef.current && reveal.current < 0.999) {
        const width = innerWidth
        const height = innerHeight
        const point = worldFrame.points.get(origin)
        const x = point?.visible ? point.x : width * 0.5
        const y = point?.visible ? point.y : height * 0.5
        const radius = Math.hypot(Math.max(x, width - x), Math.max(y, height - y)) * reveal.current
        clip = `circle(${radius.toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(1)}px)`
      }
      if (clip !== drawn) element.style.clipPath = drawn = clip
      // Once the street fills the screen, the world behind it can rest.
      const box = section.getBoundingClientRect()
      setWorldCovered(scene.id, readyRef.current && reveal.current >= 0.999 && box.top <= 0 && box.bottom >= innerHeight)
    }
    gsap.ticker.add(draw)
    return () => {
      gsap.ticker.remove(draw)
      setWorldCovered(scene.id, false)
      release()
      worldFrame.flights[chapter] = 0
    }
  }, { scope: ref })

  return <section ref={ref} id={scene.id} className="scroll-scene scroll-scene-world" aria-label={scene.label} tabIndex={-1} data-world-window>
    <div className="scene-stage">
      <div className="world-portal" ref={portal}><StreetPortal shot={chapter} progress={sceneProgress} scene={ref} description={scene.video.description} /></div>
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
