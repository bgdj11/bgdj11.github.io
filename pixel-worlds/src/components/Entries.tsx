import type { DetailContent, Education, Experience, Hobby } from '../data/portfolio'
import type { MouseEvent } from 'react'
import { FramedImage } from './Media'
import { publicAsset } from '../data/assets'

type Select = (entry: DetailContent) => void

function openEntry(event: MouseEvent<HTMLElement>, entry: DetailContent, onSelect: Select) {
  if (window.getSelection()?.isCollapsed === false) return
  const control = (event.target as HTMLElement).closest('button, a, video')
  if (control && !control.classList.contains('title-button')) return
  event.currentTarget.querySelector<HTMLButtonElement>('.title-button')?.focus({ preventScroll: true })
  onSelect(entry)
}

export function AcademicEntry({ entry, onSelect }: { entry: Education; onSelect: Select }) {
  return <article className="academic-entry interactive-entry game-card" onClick={event => openEntry(event, entry, onSelect)}>
    <div className="academic-heading">{entry.media.src && <FramedImage media={entry.media} />}<div>
      <h3><button className="title-button" aria-haspopup="dialog">{entry.title}</button></h3>
      {entry.subtitle && <p className="entry-school">{entry.subtitle}</p>}
      {entry.location && <p className="entry-location">{entry.location}</p>}
    </div></div>
    <p className="entry-date academic-date">{entry.cardDates ?? entry.dates}</p>
    <div className="academic-program">
      <p className="academic-degree">{entry.degree}</p>
      {entry.credential && <p className="degree-level">{entry.credential}</p>}
      {entry.summary && <p className="academic-summary">{entry.summary}</p>}
    </div>
      {(entry.credits || entry.gpa) && <dl className="academic-metrics">
        {entry.credits && <div><dt>ECTS credits</dt><dd>{entry.credits}</dd></div>}
        {entry.gpa && <div><dt>Cumulative GPA</dt><dd>{entry.gpa}</dd></div>}
      </dl>}
    <div className="academic-highlights">
      {entry.details.filter(block => /Awards|Scholarships/.test(block.heading)).map(block => <div key={block.heading}><h4>Scholarships & awards</h4><ul className="scholarship-list">{block.items?.filter(item => !item.includes('Municipality of Odžaci')).map(item => {
        const [name, issuer] = item.split(': ')
        const year = issuer?.match(/\(([^)]+)\)$/)?.[1]
        const organization = issuer?.replace(/\s*\([^)]+\)$/, '')
        const split = name.lastIndexOf(' ')
        return <li key={item}><div className="scholarship-label"><span className="scholarship-name">{year ? <>{name.slice(0, split)} <span className="scholarship-ending">{name.slice(split + 1)} <span className="scholarship-year">({year})</span></span></> : name}</span></div>{organization && <span className="scholarship-issuer">{organization}</span>}</li>
      })}</ul></div>)}
      {!!entry.involvement?.length && <div><h4>Community & volunteering</h4><ul>{entry.involvement.map(item => <li key={item.title}>
        {item.title === 'Member of MOX' && <img className="community-logo" src={publicAsset('/media/education/mox-logo-final.png')} alt="" />}
        {item.title === 'Unibuddy Student Ambassador' && <img className="community-logo unibuddy-logo" src={publicAsset('/media/education/unibuddy.svg')} alt="" />}
        <span className="community-title">{item.title}</span>
      </li>)}</ul></div>}
      {entry.id === 'bachelors' && <div><h4>Community & volunteering</h4><img className="community-logo" src={publicAsset('/media/education/EESTEC_logo.svg.png')} alt="" /><p className="community-title">Member of EESTEC LC Novi Sad</p></div>}
    </div>
  </article>
}

export function ExperienceEntry({ entry, onSelect }: { entry: Experience; onSelect: Select }) {
  return <li className="experience-entry interactive-entry game-card" onClick={event => openEntry(event, entry, onSelect)}>
    <FramedImage media={entry.media} />
    <div className="experience-copy">
      <h3><button className="title-button" aria-haspopup="dialog" aria-label={`${entry.role} at ${entry.title}`}>{entry.role}</button></h3>
      <p className="experience-company">{entry.title}</p>
    </div>
    <div className="experience-meta">
      {(entry.cardDates ?? entry.dates) && <p className="experience-date">{entry.cardDates ?? entry.dates}</p>}
      {entry.location && <p className="entry-location">{entry.location}</p>}
    </div>
    <p className="experience-summary">{entry.summary}</p>
    {!!entry.highlights?.length && <ul className="experience-highlights" aria-label="Areas of work">{entry.highlights.map(highlight => <li key={highlight}>{highlight}</li>)}</ul>}
  </li>
}

export function HobbyCard({ hobby, onSelect }: { hobby: Hobby; onSelect: Select }) {
  return <article className="hobby-card interactive-entry" onClick={event => openEntry(event, hobby, onSelect)}><FramedImage media={hobby.media} /><h3><button className="title-button" aria-haspopup="dialog">{hobby.title}</button></h3></article>
}
