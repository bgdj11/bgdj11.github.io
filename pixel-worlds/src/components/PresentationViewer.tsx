import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, RefObject } from 'react'
import { getDocument, GlobalWorkerOptions, TextLayer } from 'pdfjs-dist'
import type { PDFDocumentProxy } from 'pdfjs-dist'
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url'
import type { ProjectDocument } from '../data/portfolio'
import { profile, projects } from '../data/portfolio'
import '../styles/documents.css'

GlobalWorkerOptions.workerSrc = workerUrl

export default function PresentationViewer({ document: resource, mode = 'slides' }: {
  document: ProjectDocument; mode?: 'slides' | 'document' | 'preview'
}) {
  const container = useRef<HTMLDivElement>(null)
  const scroll = useRef<HTMLDivElement>(null)
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null)
  const [page, setPage] = useState(1)
  const [zoom, setZoom] = useState(1)
  const [width, setWidth] = useState(600)
  const [ratio, setRatio] = useState(1.414)
  const [error, setError] = useState('')
  useEffect(() => {
    let disposed = false
    setPdf(null); setPage(1); setZoom(1); setError('')
    const task = getDocument({ url: resource.url })
    void task.promise.then(async result => {
      const first = await result.getPage(1)
      const view = first.getViewport({ scale: 1 })
      if (!disposed) { setRatio(view.height / view.width); setPdf(result) }
    }).catch(() => { if (!disposed) setError('The PDF could not load. Please try opening it again.') })
    return () => { disposed = true; void task.destroy() }
  }, [resource.url])
  useEffect(() => {
    const node = container.current!
    const observer = new ResizeObserver(() => setWidth(node.clientWidth))
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  const setScale = (next: number) => {
    const position = scroll.current ? { x: scroll.current.scrollLeft / zoom, y: scroll.current.scrollTop / zoom } : null
    setZoom(next)
    requestAnimationFrame(() => { if (position) scroll.current?.scrollTo(position.x * next, position.y * next) })
  }
  const pageWidth = Math.max(100, width - (mode === 'preview' ? 0 : 32)) * zoom
  const pages = mode === 'document' && pdf ? Array.from({ length: pdf.numPages }, (_, index) => index + 1) : [page]
  return <div ref={container} className={`pdf-reader pdf-reader-${mode}`} role="region" aria-label={resource.title}
    onKeyDown={event => {
      if (mode !== 'slides' || !pdf) return
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        event.preventDefault(); event.stopPropagation()
        setPage(value => Math.max(1, Math.min(pdf.numPages, value + (event.key === 'ArrowLeft' ? -1 : 1))))
      }
    }}>
    {mode !== 'preview' && <div className="pdf-reader-toolbar">
      {mode === 'slides' ? <div className="pdf-slide-navigation">
        <button disabled={!pdf || page === 1} onClick={() => setPage(page - 1)} aria-label="Previous slide">←</button>
        <span role="status">{page} / {pdf?.numPages ?? '…'}</span>
        <button disabled={!pdf || page === pdf.numPages} onClick={() => setPage(page + 1)} aria-label="Next slide">→</button>
      </div> : <span className="pdf-page-total">{pdf ? pdf.numPages + (pdf.numPages === 1 ? ' page' : ' pages') : 'Loading…'}</span>}
      <div className="pdf-zoom-controls">
        <button disabled={zoom <= .5} onClick={() => setScale(Math.max(.5, zoom - .25))} aria-label="Zoom out">−</button>
        <output aria-live="polite">{Math.round(zoom * 100)}%</output>
        <button disabled={zoom >= 3} onClick={() => setScale(Math.min(3, zoom + .25))} aria-label="Zoom in">+</button>
        <button onClick={() => setScale(1)}>Fit width</button>
      </div>
    </div>}
    <div className="pdf-scroll" ref={scroll} tabIndex={mode === 'preview' ? undefined : 0} aria-label={mode === 'document' ? 'Scroll document pages' : 'Presentation page'}>
      {error ? <p role="alert">{error}</p> : pdf ? pages.map(number =>
        <PdfPage key={number} pdf={pdf} number={number} width={pageWidth} ratio={ratio} scroll={scroll} preview={mode === 'preview'} cv={resource.url === profile.resume.url} />
      ) : <p role="status">Loading PDF…</p>}
    </div>
  </div>
}

function PdfPage({ pdf, number, width, ratio, scroll, preview, cv }: {
  pdf: PDFDocumentProxy; number: number; width: number; ratio: number
  scroll: RefObject<HTMLDivElement | null>; preview: boolean; cv: boolean
}) {
  const root = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const text = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(preview)
  const [pageRatio, setPageRatio] = useState(ratio)
  const [links, setLinks] = useState<{ href: string; title: string; style: CSSProperties }[]>([])
  const [error, setError] = useState('')
  useEffect(() => {
    if (preview) return
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { root: scroll.current, rootMargin: '500px 0px' })
    observer.observe(root.current!)
    return () => observer.disconnect()
  }, [scroll, preview])
  useEffect(() => {
    if (!visible) return
    let disposed = false
    let rendering: ReturnType<Awaited<ReturnType<PDFDocumentProxy['getPage']>>['render']> | undefined
    let layer: TextLayer | undefined
    setError('')
    void pdf.getPage(number).then(async page => {
      if (disposed || !canvas.current || !text.current) return
      const original = page.getViewport({ scale: 1 })
      const scale = width / original.width
      const viewport = page.getViewport({ scale })
      setPageRatio(original.height / original.width)
      const density = Math.min(devicePixelRatio || 1, 2, 4096 / Math.max(viewport.width, viewport.height))
      const node = canvas.current
      node.width = Math.ceil(viewport.width * density)
      node.height = Math.ceil(viewport.height * density)
      rendering = page.render({ canvas: node, viewport, transform: [density, 0, 0, density, 0, 0] })
      await rendering.promise
      if (disposed || preview) return
      const content = await page.getTextContent()
      if (disposed || !text.current) return
      text.current.replaceChildren()
      text.current.style.setProperty('--total-scale-factor', String(scale))
      layer = new TextLayer({ textContentSource: content, container: text.current, viewport })
      await layer.render()
      if (cv && !disposed) {
        const annotations = await page.getAnnotations()
        if (disposed) return
        setLinks(annotations.flatMap(({ subtype, url, rect }) => {
          if (subtype !== 'Link' || !url || !/^https:|^mailto:/.test(url)) return []
          const id = new URL(url).searchParams.get('project')
          const project = projects.find(item => item.id === id)
          const [x1, y1] = original.convertToViewportPoint(rect[0], rect[1])
          const [x2, y2] = original.convertToViewportPoint(rect[2], rect[3])
          return [{
            href: project ? '?project=' + project.id : url,
            title: project?.title ?? url,
            style: {
              left: Math.min(x1, x2) / original.width * 100 + '%',
              top: Math.min(y1, y2) / original.height * 100 + '%',
              width: Math.abs(x2 - x1) / original.width * 100 + '%',
              height: Math.abs(y2 - y1) / original.height * 100 + '%',
            },
          }]
        }))
      }
    }).catch(reason => {
      if (!disposed && reason.name !== 'RenderingCancelledException') setError('Unable to render page ' + number)
    })
    return () => { disposed = true; rendering?.cancel(); layer?.cancel() }
  }, [pdf, number, width, visible, preview, cv])
  return <div ref={root} className="pdf-page" data-page={number}
    style={{ width, aspectRatio: 1 / pageRatio } as CSSProperties} aria-label={'Page ' + number}>
    {visible && <><canvas ref={canvas} aria-hidden="true" /><div ref={text} className="pdf-text-layer" /></>}
    {visible && links.map(({ href, title, style }, index) =>
      <a key={index} className="pdf-cv-link" href={href} aria-label={title} style={style} />)}
    {error && <p role="alert">{error}</p>}
  </div>
}
