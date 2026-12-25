import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Play, X } from 'lucide-react'
import { useStoryScroll } from '../../core/scroll/scroll-context'
import { asset } from '../../core/media/asset'
import { coverContent as copy } from './portada.content'

function DocumentaryDialog({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const { lock } = useStoryScroll()
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    const previous = document.activeElement as HTMLElement | null
    dialog.showModal()
    const release = lock()
    return () => {
      dialog.close()
      release()
      if (previous?.isConnected) previous.focus({ preventScroll: true })
    }
  }, [lock])
  return createPortal(<dialog ref={ref} className="documentary-dialog" aria-labelledby="documentary-title" onCancel={(event) => { event.preventDefault(); onClose() }} onClick={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <div className="dialog-content">
      <div className="dialog-heading"><h2 id="documentary-title">{copy.title}</h2><button className="icon-button" aria-label="Cerrar documental" onClick={onClose}><X aria-hidden="true" /></button></div>
      <iframe title="Documental Lago Titicaca" src={`https://www.youtube-nocookie.com/embed/${copy.youtubeId}?autoplay=1`} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
    </div>
  </dialog>, document.body)
}

/** The documentary as a card at the end of the cover's descent, as in the original. */
export function DocumentaryCard() {
  const [open, setOpen] = useState(false)
  return <>
    <button className="documentary-preview" onClick={() => setOpen(true)} aria-label="Ver documental Bajo la superficie">
      <img src={asset('media/juliaca/galeria-3-1440.webp')} srcSet={`${asset('media/juliaca/galeria-3-720.webp')} 720w, ${asset('media/juliaca/galeria-3-1440.webp')} 1440w`} sizes="(max-width: 767px) 100vw, 42rem" alt="Embarcaciones en el puerto de Puno" width="1440" height="810" loading="lazy" />
      <span className="documentary-play"><Play size={22} aria-hidden="true" /></span>
      <span className="documentary-photo-credit">Reynaldo Yucra / 2026</span>
    </button>
    {open && <DocumentaryDialog onClose={() => setOpen(false)} />}
  </>
}
