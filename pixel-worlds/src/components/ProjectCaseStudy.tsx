import type { CSSProperties, ReactNode } from 'react'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import type { MediaAsset, Project, ProjectChart, ProjectDocument, ProjectSection } from '../data/portfolio'
import { ContentLinks } from './Contact'
import { FramedImage } from './Media'
import { VideoPlayer } from './VideoPlayer'
import { MediaDialog } from './MediaDialog'
import { SceneGraphExample } from './SceneGraphExample'
import { EuroSatSamples, FederatedPipeline } from './FederatedPipeline'
const Equations = lazy(() => import('./Equations'))
const PresentationViewer = lazy(() => import('./PresentationViewer'))

export function ProjectCaseStudy({ project }: { project: Project }) {
  const root = useRef<HTMLElement>(null)
  const [active, setActive] = useState('project-section-0')
  const [contentsOpen, setContentsOpen] = useState(false)
  const [resource, setResource] = useState<ProjectDocument | null>(null)
  const primaryDocument = project.documents?.find(item => item.actionLabel)
  const papers = project.featured ? project.documents?.filter(item => !item.slides) ?? [] : []
  const decks = project.documents?.filter(item => item.slides) ?? []
  const [deck, setDeck] = useState(0)
  useEffect(() => {
    const dialog = root.current?.closest('dialog')
    const headings = root.current?.querySelectorAll<HTMLElement>('.case-section h3')
    if (!dialog || !headings) return
    const update = () => {
      const atEnd = dialog.scrollTop + dialog.clientHeight >= dialog.scrollHeight - 2
      const top = dialog.getBoundingClientRect().top + 140
      const current = [...headings].filter(heading => atEnd || heading.getBoundingClientRect().top <= top).at(-1)
      setActive(current?.id ?? 'project-section-0')
    }
    dialog.addEventListener('scroll', update, { passive: true })
    return () => dialog.removeEventListener('scroll', update)
  }, [project])
  const jumpTo = (id: string) => {
    setActive(id); setContentsOpen(false)
    requestAnimationFrame(() => {
      const target = document.getElementById(id)
      const dialog = root.current?.closest('dialog')
      if (target && dialog) dialog.scrollTo({ top: dialog.scrollTop + target.getBoundingClientRect().top - dialog.getBoundingClientRect().top - 102, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
      target?.focus({ preventScroll: true })
    })
  }
  return <article ref={root} className="project-profile" data-category={project.category} data-project={project.id}>
    <header className="project-profile-header">
      <div>
        {project.subtitle && <p className="project-subtitle">{project.subtitle}</p>}
        <h2 id="dialog-heading">{project.title}</h2>
        <p className="project-introduction">{project.summary}</p>
        {project.contribution && <p className="project-contribution">{project.contribution}</p>}
        <div className="project-actions">
          <ContentLinks links={project.links} />
          {primaryDocument && !papers.length && <button className="document-jump" aria-haspopup="dialog" onClick={() => setResource(primaryDocument)}>{primaryDocument.actionLabel}</button>}
          {!!project.documents?.length && <button className="document-jump" onClick={() => jumpTo('project-documents')}>Research materials ↓</button>}
        </div>
        {!!papers.length && <div className="research-paper-previews" aria-label="Research papers">{papers.map(document => <button type="button" key={document.url} aria-haspopup="dialog" onClick={() => setResource(document)}>
          <img src={document.preview} alt={`First page of ${document.title}`} decoding="async" />
          <strong>{document.title}</strong><span>{document.format}</span><span className="paper-open">Read PDF ↗</span>
        </button>)}</div>}
      </div>
      {project.id === 'federated-actor-learning'
        ? <EuroSatSamples project={project} />
        : project.media.kind === 'video'
        ? <VideoPlayer media={project.media} preload="none" playLabel="Play demo" />
        : <ProjectFigure media={{ ...project.media, caption: undefined }} priority />}
    </header>
    <div className="project-layout">
      <nav className={`project-contents ${contentsOpen ? 'is-open' : ''}`} aria-label="On this page">
        <strong>On this page</strong><button className="contents-toggle" aria-expanded={contentsOpen} onClick={() => setContentsOpen(value => !value)}>{contentsOpen ? 'Hide sections −' : 'Show sections +'}</button>
        <div>{project.caseStudy?.map((section, index) => <button key={section.heading} aria-current={active === `project-section-${index}` ? 'location' : undefined} onClick={() => jumpTo(`project-section-${index}`)}>{section.navLabel ?? section.heading}</button>)}{!!project.documents?.length && <button aria-current={active === 'project-documents' ? 'location' : undefined} onClick={() => jumpTo('project-documents')}>Research materials</button>}</div>
      </nav>
      <div className="project-sections">
        {project.caseStudy?.map((section, index) => <CaseSection key={section.heading} section={section} index={index} />)}
        {!!project.documents?.length && <section className="case-section" aria-labelledby="project-documents">
          <h3 id="project-documents" tabIndex={-1}>Research Materials</h3>
          {!!decks.length && <div className="inline-presentation">
            {decks.length > 1 && <div className="deck-selector" role="group" aria-label="Presentation language">{decks.map((item, index) =>
              <button key={item.url} aria-pressed={deck === index} onClick={() => setDeck(index)}>{item.title}</button>)}</div>}
            <Suspense fallback={<p role="status">Loading presentation…</p>}><PresentationViewer key={decks[deck].url} document={decks[deck]} /></Suspense>
            <div className="presentation-links"><a href={decks[deck].original ?? decks[deck].url} download>Download presentation</a></div>
          </div>}
          <div className="project-documents">{project.documents.filter(item => !item.slides).map(document => <button type="button" className="project-document" key={document.url} aria-haspopup="dialog" onClick={() => setResource(document)}>
            <img src={document.preview} alt="" loading="lazy" decoding="async" />
            <strong>{document.title}</strong><span className="document-description">{document.description}</span><span>{document.format}</span>
          </button>)}</div>
        </section>}
        <footer className="project-profile-footer">
          {!!project.technologies?.length && <p><strong>Built with</strong> {project.technologies.join(', ')}</p>}
        </footer>
      </div>
    </div>
    {resource && <MediaDialog document={resource} onClose={() => setResource(null)} />}
  </article>
}

function ProjectFigure({ media, priority = false, children }: { media: MediaAsset; priority?: boolean; children?: ReactNode }) {
  const [open, setOpen] = useState(false)
  if (media.kind === 'video') return <VideoPlayer media={media} preload="none" />
  return <>
    <FramedImage media={media} priority={priority} controls={media.src && <>
      <button type="button" className="figure-open" aria-haspopup="dialog" onClick={() => setOpen(true)}
        aria-label={'Enlarge image: ' + media.alt}><span aria-hidden="true">Enlarge</span></button>
      {children}</>} />
    {open && <MediaDialog image={media} onClose={() => setOpen(false)} />}
  </>
}

function FigureGallery({ gallery, title }: { gallery: NonNullable<ProjectSection['gallery']>; title: string }) {
  const [index, setIndex] = useState(0)
  const move = (step: number) => setIndex(i => (i + step + gallery.slides.length) % gallery.slides.length)
  const root = useRef<HTMLDivElement>(null)
  const slide = gallery.slides[index]
  const media = slide.image
  useEffect(() => {
    if (!root.current || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let timer: number | undefined
    const observer = new IntersectionObserver(([entry]) => {
      clearInterval(timer)
      if (entry.isIntersecting) timer = window.setInterval(() => {
        if (!document.hidden && !root.current?.querySelector('dialog[open]') && !(matchMedia('(hover: hover)').matches && root.current?.querySelector('.gallery-frame:hover'))) {
          setIndex(i => (i + 1) % gallery.slides.length)
        }
      }, 5000)
    })
    observer.observe(root.current)
    return () => { observer.disconnect(); clearInterval(timer) }
  }, [gallery, index])
  return <div className="figure-gallery" ref={root} role="group" aria-label={title}>
    <div className="slide-strip">
      <span>{slide.label}</span>
      <small>{index + 1} / {gallery.slides.length}</small>
    </div>
    <div className="gallery-frame">
      <ProjectFigure media={media}>
        <button className="slide-edge slide-back" aria-label="Previous image" onClick={() => move(-1)}>‹</button>
        <button className="slide-edge slide-forward" aria-label="Next image" onClick={() => move(1)}>›</button>
      </ProjectFigure>
    </div>
  </div>
}

function CaseSection({ section: group, index }: { section: ProjectSection; index: number }) {
  const [choice, setChoice] = useState(0)
  const section = group.variants?.[choice] ?? group
  const headingId = `project-section-${index}`
  const count = section.media?.length
  const layout = section.layout ?? (count === 1 ? 'alongside' : count === 3 || count === 6 ? 'triptych' : undefined)
  return <section className="case-section" data-layout={layout} aria-labelledby={headingId}>
    <div className="case-description">
      <h3 id={headingId} tabIndex={-1}>{group.heading}</h3>
      {group.variants && <>
        <div className="figure-choices">{group.variants.map((variant, i) =>
          <button key={variant.heading} aria-pressed={choice === i} onClick={() => setChoice(i)}>{variant.navLabel}</button>)}</div>
        <h4>{section.heading}</h4>
      </>}
      {section.paragraphs?.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
      {!!section.subsections?.length && <div className="case-columns">{section.subsections.map(part => <div key={part.heading}>
        <h4>{part.heading}</h4>{part.paragraphs?.map(text => <p key={text}>{text}</p>)}
        {!!part.items?.length && <ul>{part.items.map(item => <li key={item}>{item}</li>)}</ul>}
      </div>)}</div>}
      {!!section.items?.length && <ul>{section.items.map(item => <li key={item}>{item}</li>)}</ul>}
    </div>
    {!!section.equations?.length && <Suspense fallback={null}><Equations equations={section.equations} /></Suspense>}
    {section.code && <pre className="case-code"><code>{section.code}</code></pre>}
    {section.table && <div className="table-scroll" tabIndex={0} role="region" aria-label={section.table.caption}><table><caption>{section.table.caption}</caption><thead><tr>{section.table.columns.map(column => <th scope="col" key={column}>{column}</th>)}</tr></thead><tbody>{section.table.rows.map((row, i) => <tr key={i}>{row.map((cell, j) => j === 0 ? <th scope="row" key={j}>{cell}</th> : <td key={j}>{cell}</td>)}</tr>)}</tbody></table></div>}
    {section.chart && <ResultChart chart={section.chart} />}
    {!!section.comparison?.length && <div className="case-comparison">{section.comparison.map(item => <div key={item.label}><h4>{item.label}</h4><ProjectFigure media={item.media} /></div>)}</div>}
    {!!section.media?.length && <div className="case-media" data-layout={layout}>
      {section.media.map(item => <ProjectFigure key={item.id} media={item} />)}
    </div>}
    {section.sceneGraphExample && <SceneGraphExample />}
    {section.federatedPipeline && <FederatedPipeline />}
    {section.gallery && <FigureGallery gallery={section.gallery} title={section.heading} />}
    {section.source && <ContentLinks links={[section.source]} />}
  </section>
}

function ResultChart({ chart }: { chart: ProjectChart }) {
  const format = (value: number) => value.toLocaleString('en-US', { maximumFractionDigits: 2 }) + chart.unit
  if (chart.display === 'table') return <figure className="result-table"><div className="table-scroll" tabIndex={0} role="region" aria-label={chart.label}><table><caption>{chart.label}</caption><thead><tr><th scope="col">{chart.rows.length === 4 ? 'Metric' : 'Method'}</th>{chart.series.map(series => <th scope="col" key={series}>{series}</th>)}</tr></thead><tbody>{chart.rows.map(row => <tr key={row.label}><th scope="row">{row.label}</th>{row.values.map((value, index) => <td key={index}>{format(value)}</td>)}</tr>)}</tbody></table></div><figcaption>{chart.note}</figcaption></figure>
  return <figure className="result-chart">
    <figcaption>{chart.label}</figcaption>
    <div className="chart-legend" aria-hidden="true">{chart.series.map((series, i) => <span key={series} data-series={i}><i />{series}</span>)}</div>
    <p className="chart-scale">Linear scale: 0–{chart.max}{chart.unit}</p>
    <dl className="chart-rows">{chart.rows.map(row => <div key={row.label}>
      <dt>{row.label}</dt>
      <dd>{row.values.map((value, i) => <div className="chart-value" key={i} data-series={i}>
        <span className="sr-only">{chart.series[i]}: </span>
        <div className="chart-track" aria-hidden="true"><span style={{ '--bar-width': `${Math.max(0, Math.min(100, value / chart.max * 100))}%` } as CSSProperties} /></div>
        <span className="chart-number">{format(value)}</span>
      </div>)}</dd>
    </div>)}</dl>
    <p className="chart-note">{chart.note}</p>
  </figure>
}
