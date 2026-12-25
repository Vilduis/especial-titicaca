import type { AnchorHTMLAttributes } from 'react'
import { useStoryScroll } from '../../core/scroll/scroll-context'

export function StoryLink({ href, onClick, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  const { goTo } = useStoryScroll()
  return <a {...props} href={href} onClick={(event) => {
    onClick?.(event)
    if (!event.defaultPrevented && href.startsWith('#') && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
      event.preventDefault()
      goTo(href.slice(1))
    }
  }} />
}
