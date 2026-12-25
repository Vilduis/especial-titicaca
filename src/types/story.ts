import type { ReactNode } from 'react'

export interface StoryStep {
  id: string
  heading?: string
  content: ReactNode
}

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
