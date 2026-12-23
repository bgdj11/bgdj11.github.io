import katex from 'katex'
import 'katex/dist/katex.min.css'
import type { ProjectSection } from '../data/portfolio'

export default function Equations({ equations }: { equations: NonNullable<ProjectSection['equations']> }) {
  return <div className="case-equations">{equations.map(({ tex, explanation }) =>
    <figure key={tex}>
      <div className="case-equation" dangerouslySetInnerHTML={{ __html: katex.renderToString(tex, { displayMode: true, trust: false }) }} />
      <figcaption>{explanation}</figcaption>
    </figure>)}</div>
}
