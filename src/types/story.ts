import type { ReactNode } from 'react'

interface TextStep {
  id: string
  heading?: string
  content: ReactNode
  screen?: never
}

/** A step that takes the whole screen with its own layout. */
interface ScreenStep {
  id: string
  screen: ReactNode
  /** The camera of a 3D scene rests on the next step's key; by default, on the previous one. */
  camera?: 'next'
  heading?: never
  content?: never
}

export type StoryStep = TextStep | ScreenStep

export interface VideoAsset {
  desktop: string
  mobile: string
  posterDesktop: string
  posterMobile: string
  description: string
}

export interface ImageAsset {
  desktop: string
  mobile: string
  description: string
}

interface SceneBase {
  id: string
  label: string
  steps: StoryStep[]
}

export type VideoSceneConfig = SceneBase & { video: VideoAsset; image?: never }
export type ImageSceneConfig = SceneBase & { image: ImageAsset; video?: never }
/** A scene plays over a scrubbed clip or a still picture. */
export type SceneConfig = VideoSceneConfig | ImageSceneConfig
