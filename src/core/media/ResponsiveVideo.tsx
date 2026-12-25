import { useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import type { VideoAsset } from '../../types/story'
import { useMediaQuery } from '../accessibility/useMediaQuery'
import { useStoryScroll } from '../scroll/scroll-context'
import { gsap } from '../scroll/gsap'
import { useMediaProximity } from './useMediaProximity'
import { asset } from './asset'

interface Props { media: VideoAsset; progress: RefObject<number>; scene: RefObject<HTMLElement | null> }

function VideoLayer({ src, poster, progress, visible }: { src: string; poster: string; progress: RefObject<number>; visible: boolean }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')
  useEffect(() => {
    const video = ref.current
    if (!video || !visible || status !== 'ready') return
    const seek = () => {
      if (document.hidden || video.seeking || !Number.isFinite(video.duration)) return
      const target = Math.max(0, Math.min(1, progress.current)) * Math.max(0, video.duration - 0.04)
      if (Math.abs(video.currentTime - target) > 0.025) video.currentTime = target
    }
    gsap.ticker.add(seek)
    return () => { gsap.ticker.remove(seek); video.pause() }
  }, [progress, visible, status])
  // On error the video is dropped and the poster underneath stays.
  if (status === 'error') return null
  return <video ref={ref} className={`scene-video ${status === 'ready' ? 'is-ready' : ''}`} src={src} poster={poster} muted playsInline preload="auto" aria-hidden="true" disablePictureInPicture onLoadedData={() => setStatus('ready')} onError={() => setStatus('error')} />
}

export function ResponsiveVideo({ media, progress, scene }: Props) {
  const mobile = useMediaQuery('(max-width: 767px)')
  const { reducedMotion } = useStoryScroll()
  const { near, visible } = useMediaProximity(scene)
  const src = asset(mobile ? media.mobile : media.desktop)
  const poster = asset(mobile ? media.posterMobile : media.posterDesktop)
  return <div className="scene-media">
    <picture>
      <source media="(max-width: 767px)" srcSet={asset(media.posterMobile)} />
      <img src={asset(media.posterDesktop)} alt={media.description} width="1280" height="720" loading="lazy" className="scene-poster" />
    </picture>
    {near && !reducedMotion && <VideoLayer key={src} src={src} poster={poster} progress={progress} visible={visible} />}
  </div>
}
