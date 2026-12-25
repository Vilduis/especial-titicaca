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

export interface SceneConfig {
  id: string
  label: string
  steps: StoryStep[]
  video: VideoAsset
}
