import { useEffect, useRef } from 'react'
import type { ComponentType } from 'react'
import { StoryArticle } from '../../components/narrative/StoryArticle'
import { gsap, useGSAP } from '../../core/scroll/gsap'
import { setWorldCovered, trackChapter, useWorldReady, worldFrame } from './world-progress'
import type { FlightChapter, PortalPoint } from './world.config'
import type { PortalProps } from './escena/ScenePortal'
import type { SceneConfig } from '../../types/story'

type Range = readonly [from: number, to: number]

/** Ranges of the chapter's scroll progress (0 → 1) for each part of the scene. */
export interface WorldVideoTimeline {
  flight: Range
  open: Range
  /** `'steps'` reads the shot from the steps themselves; see `stepKnots`. */
  video: Range | 'steps'
  close?: Range
}

const clamp = (value: number) => Math.min(1, Math.max(0, value))
const within = (value: number, [from, to]: Range) => clamp((value - from) / (to - from))
const smoothstep = (value: number) => value * value * (3 - 2 * value)

type Knot = readonly [scroll: number, shot: number]

/**
 * Scroll → shot, measured on the laid out steps: the camera's k-th key meets the
 * centre of the k-th text step, and a full-screen step holds the shot on the key
 * before it until the step lets go of the screen. One marked `data-camera="next"`
 * instead brings the camera to the following key as soon as it fills the screen.
 */
function stepKnots(section: HTMLElement): Knot[] {
  const top = section.getBoundingClientRect().top
  const travel = section.clientHeight - innerHeight
  const steps = [...section.querySelectorAll('.scene-step')]
  const last = steps.filter((step) => !step.classList.contains('scene-step-screen')).length - 1
  let key = 0
  let next = 0
  return steps.map((step) => {
    const box = step.getBoundingClientRect()
    const screen = step.classList.contains('scene-step-screen')
    const ahead = step.getAttribute('data-camera') === 'next'
    if (!screen) key = next++
    else if (ahead) key = next
    const spare = box.height - innerHeight
    const rest = screen ? (ahead ? 0 : spare) : spare / 2
    return [(box.top - top + rest) / travel, key / last]
  })
}

function alongKnots(knots: Knot[], scroll: number) {
  const after = knots.findIndex(([at]) => at >= scroll)
  if (after <= 0) return knots.at(after)?.[1] ?? 0
  const [from, start] = knots[after - 1]
  const [to, end] = knots[after]
  return start + (end - start) * within(scroll, [from, to])
}

interface Props {
  scene: Pick<SceneConfig, 'id' | 'label' | 'steps'>
  chapter: FlightChapter
  /** The window onto the chapter's 3D scene. */
  portal: ComponentType<PortalProps>
  description: string
  /** Starts with a stretch without text, for the flight and the opening. */
  lead?: boolean
  /** Where on the map the clip opens and closes. */
  origin: PortalPoint
  timeline: WorldVideoTimeline
}

/**
 * A clip scene over the shared 3D world: the camera flies the chapter's path,
 * then the clip's scene, rebuilt in 3D, opens as a circle from a place on the
 * map, takes the screen while scroll moves its camera, and can close back
 * into that place.
 * Markup and ids match `ScrollScene`, so anchors and the flat fallback agree.
 */
export function WorldVideoScene({ scene, chapter, portal: Portal, description, lead, origin, timeline }: Props) {
  const ref = useRef<HTMLElement>(null)
  const windowRef = useRef<HTMLDivElement>(null)
  const shade = useRef<HTMLDivElement>(null)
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
    const { video } = timeline
    let knots: Knot[] = []
    const update = (p: number) => {
      worldFrame.flights[chapter] = within(p, timeline.flight)
      reveal.current = smoothstep(within(p, timeline.open)) * (timeline.close ? 1 - smoothstep(within(p, timeline.close)) : 1)
      sceneProgress.current = video === 'steps' ? alongKnots(knots, p) : within(p, video)
    }
    gsap.to(cursor, {
      value: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: section, start: 'top top', end: 'bottom bottom', scrub: 0.35, invalidateOnRefresh: true,
        // A refresh moves the tween without calling its onUpdate: a page opened on a
        // step's link would otherwise keep the window closed until the next scroll.
        onRefresh: (self) => {
          if (video === 'steps') knots = stepKnots(section)
          update(self.progress)
        },
      },
      onUpdate: () => update(cursor.value),
    })

    let drawn = ''
    const draw = () => {
      const element = windowRef.current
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
      // During a lead there is no text to back: the shade arrives with the window.
      if (lead && shade.current) shade.current.style.opacity = String(readyRef.current ? reveal.current : 1)
      // Once the scene fills the screen, the world behind it can rest.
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
      <div className="world-portal" ref={windowRef}><Portal progress={sceneProgress} scene={ref} description={description} /></div>
      <div className="scene-shade" ref={shade} />
    </div>
    <div className="scene-steps">
      {lead && <div className="scene-lead" />}
      {scene.steps.map((step) => <StoryArticle key={step.id} step={step} />)}
    </div>
  </section>
}
