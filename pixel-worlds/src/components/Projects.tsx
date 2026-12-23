import { projects } from '../data/portfolio'
import type { Project } from '../data/portfolio'

type Props = { onSelect: (project: Project) => void }

export function ProjectCollection({ onSelect, research = false }: Props & { research?: boolean }) {
  return <div className="project-grid">
    {projects.filter(project => project.featured === research).map(project => <ProjectCard key={project.id} project={project} onSelect={onSelect} />)}
  </div>
}

function ProjectCard({ project, onSelect }: Props & { project: Project }) {
  const cover = project.cardMedia ?? project.media
  const satellite = project.id === 'federated-actor-learning'
  const showcase = project.coursework || project.id === 'botanica' || satellite
  const images = [cover, ...(project.previews ?? [])]
  return <article data-project={project.id} className={'project-card' + (project.featured ? ' is-featured' : showcase ? ' is-showcase' : '')}>
    <div className="project-preview">
      {(satellite ? images.slice(0, 6) : images).map(image =>
        image.kind === 'video' ? <video key={image.id} src={image.src} autoPlay muted loop playsInline aria-label={image.alt} /> : <img key={image.id} src={image.kind === 'gif' ? image.src : image.poster ?? image.src} alt={image.alt} loading={project.featured ? 'eager' : 'lazy'} decoding="async"
          style={{ backgroundColor: image.background, objectPosition: image.position,
            objectFit: image.fit }} />
      )}
    </div>
    <div className="project-copy">
        {project.subtitle && !satellite && <p className="project-subtitle">{project.subtitle}</p>}
      <h3><button aria-label={'Open project: ' + project.title} aria-haspopup="dialog" onClick={() => onSelect(project)}>
        {project.title}
      </button></h3>
      <p>{project.cardSummary ?? project.summary}</p>
      {project.featured && <span className="project-action" aria-hidden="true">View project <span>↗</span></span>}
    </div>
  </article>
}
