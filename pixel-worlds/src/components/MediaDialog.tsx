import { lazy, Suspense, useEffect, useRef } from 'react'
import type { MediaAsset, ProjectDocument } from '../data/portfolio'

const PdfViewer = lazy(() => import('./PresentationViewer'))
type Props = { onClose: () => void } & (
  { image: MediaAsset; document?: never; onMove?: (direction: number) => void } |
  { document: ProjectDocument; image?: never; onMove?: never }
)

export function MediaDialog({ document: resource, image, onMove, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const title = resource?.title ?? 'Image viewer'
  useEffect(() => {
    const dialog = ref.current!
    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null
    dialog.showModal()
    dialog.querySelector<HTMLButtonElement>('.dialog-close')?.focus({ preventScroll: true })
    return () => { dialog.close(); trigger?.focus({ preventScroll: true }) }
  }, [])
  return <dialog ref={ref} className="media-dialog" aria-label={title}
    onCancel={event => { event.preventDefault(); event.stopPropagation(); onClose() }}
    onKeyDown={event => {
      event.stopPropagation()
      if (onMove && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
        event.preventDefault()
        onMove(event.key === 'ArrowLeft' ? -1 : 1)
      }
    }}
    onClick={event => {
      if (event.target !== event.currentTarget) return
      const rect = event.currentTarget.getBoundingClientRect()
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose()
    }}>
    <div className="dialog-toolbar"><span className="dialog-filename">{title}</span>
      {resource && <a className="resume-download" href={resource.original ?? resource.url} download>{resource.original ? 'Download PPTX' : 'Download PDF'}</a>}
      <button className="dialog-close" onClick={onClose} aria-label={'Close ' + title}><span className="control-close" aria-hidden="true" /></button>
    </div>
    {image && <div className="media-dialog-image">
      <img src={image.src} alt={image.alt} />
      {onMove && <><button className="gallery-arrow gallery-previous" onClick={() => onMove(-1)} aria-label="Previous photo">‹</button>
        <button className="gallery-arrow gallery-next" onClick={() => onMove(1)} aria-label="Next photo">›</button></>}
    </div>}
    {resource && <div className="media-dialog-document"><Suspense fallback={<p role="status">Loading document…</p>}>
      <PdfViewer document={resource} mode={resource.slides ? 'slides' : 'document'} />
    </Suspense></div>}
  </dialog>
}
