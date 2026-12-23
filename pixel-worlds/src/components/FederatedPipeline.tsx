import { useState } from 'react'
import type { Project } from '../data/portfolio'

export function EuroSatSamples({ project }: { project: Project }) {
  return <figure className="satellite-samples">
    <div>{[project.media, ...(project.previews ?? [])].map(tile =>
      <div key={tile.id}><img src={tile.src} width={64} height={64} alt="" /><span>{tile.alt}</span></div>
    )}</div>
    <figcaption>EuroSAT RGB, Helber et al. Each tile shows one labeled Sentinel-2 sample.</figcaption>
  </figure>
}

const clients = [
  { id: 'A', count: 10500, classes: 'Forest, herbaceous vegetation, pasture, permanent crop' },
  { id: 'B', count: 8000, classes: 'Highway, industrial, residential' },
  { id: 'C', count: 8500, classes: 'Annual crop, river, sea or lake' },
]

export function FederatedPipeline() {
  const [active, setActive] = useState(clients.map(client => client.id))
  const total = clients.reduce((sum, client) => sum + (active.includes(client.id) ? client.count : 0), 0)
  return <div className="federated-pipeline">
    <div className="encoder-steps">
      <div><strong>EuroSAT RGB</strong>64 × 64 × 3</div>
      <div><strong>Resize & normalize</strong>224 × 224 × 3</div>
      <div><strong>Frozen ResNet-18</strong>512 × 7 × 7</div>
      <div><strong>Average pooling</strong>512 features</div>
    </div>
    <p id="fedavg-hint">Select the workers contributing to one example round. Each trains its own 512 × 10 classifier on its local features.</p>
    <div className="client-split" role="group" aria-labelledby="fedavg-hint">
      {clients.map(client => {
        const selected = active.includes(client.id)
        return <button key={client.id} type="button" aria-pressed={selected}
          disabled={selected && active.length === 1}
          onClick={() => setActive(selected ? active.filter(id => id !== client.id) : [...active, client.id])}>
          <strong>Worker {client.id}</strong>
          <span>{client.count.toLocaleString('en-US')} samples</span>
          <small>{client.classes}</small>
        </button>
      })}
    </div>
    <div aria-live="polite" aria-atomic="true">
      <div className="fedavg-caption"><strong>FedAvg weights</strong><span>{total.toLocaleString('en-US')} samples</span></div>
      <div className="fedavg-shares">
        {clients.map(client => active.includes(client.id) &&
          <span key={client.id} style={{ flex: client.count }} data-worker={client.id}>
            {client.id} {(100 * client.count / total).toFixed(1)}%
          </span>)}
      </div>
    </div>
  </div>
}
