import { useState } from 'react'
import { publicAsset } from '../data/assets'

// Local IDs follow image order. Labels come from the thesis figure.
const nodes = [
  { x: 191, y: 286, color: 'purple', shape: 'cylinder' },
  { x: 325, y: 440, color: 'brown', shape: 'cylinder' },
  { x: 466, y: 370, color: 'brown', shape: 'sphere' },
  { x: 590, y: 257, color: 'yellow', shape: 'cube' },
  { x: 708, y: 242, color: 'blue', shape: 'sphere' },
  { x: 840, y: 300, color: 'green', shape: 'sphere' },
]

export function SceneGraphExample() {
  const [corrected, setCorrected] = useState(false)
  const [step, setStep] = useState(3)
  const objects = nodes.map((node, id) => ({
    ...node, id, shape: corrected && id === 1 ? 'cube' : node.shape,
  }))
  const reference = objects.filter(o => o.color === 'blue' && o.shape === 'sphere')
  const anchor = reference[0]
  const left = objects.filter(o => o.x < anchor.x)
  const cubes = left.filter(o => o.shape === 'cube')
  const steps = [
    { op: 'scene', result: objects, note: 'Start with all six nodes. Each ID links a position in the image to its attributes.' },
    { op: 'filter_color blue | filter_shape sphere | unique', result: reference, note: 'Only node 4 matches both filters. The unique operator turns that one-element set into an object reference.' },
    { op: 'relate left', result: left, note: 'Follow the left edges from node 4. The green sphere lies to its right, so it drops out here.' },
    { op: 'filter_shape cube', result: cubes, note: 'Keep only nodes whose stored shape is cube. The executor reads the labels in the graph without seeing the image again.' },
    { op: 'count', result: cubes, note: 'Count the remaining IDs. The program and spatial edges stay fixed when you change the shape label.' },
  ]
  const active = steps[step]
  return <div className="graph-example">
    <h4>How many cubes are to the left of the blue sphere?</h4>
    <div className="graph-demo">
      <div>
        <div className="graph-photo">
          <img src={publicAsset('/media/projects/visual-reasoning/scene.webp')} alt="Six CLEVR objects, including a large brown cube and a small yellow cube left of the blue sphere" />
          <svg viewBox="0 0 1080 729" aria-hidden="true">
            {step >= 2 && left.map(o => <line key={o.id} x1={anchor.x} y1={anchor.y} x2={o.x} y2={o.y} stroke="white" strokeDasharray="10 8" strokeWidth="4" />)}
            {objects.map(o => <g key={o.id} transform={`translate(${o.x} ${o.y})`}>
              <circle r="32" stroke="white" strokeWidth="3" fill={active.result.includes(o) ? '#6c21bd' : '#17141d'} />
              <text textAnchor="middle" y="13" fontSize="39" fill="white">{o.id}</text>
            </g>)}
          </svg>
        </div>
        <div className="graph-nodes">{objects.map(o => <span key={o.id} data-selected={active.result.includes(o)}>{o.id} · {o.color} {o.shape}</span>)}</div>
        <label><input type="checkbox" checked={corrected} onChange={e => setCorrected(e.target.checked)} /> Correct node 1 from cylinder to cube</label>
      </div>
      <div>
        <div className="graph-trace">{steps.map(({ op, result }, i) =>
          <button key={op} aria-pressed={step === i} onClick={() => setStep(i)}>
            <code>{op}</code><strong>{i === 4 ? result.length : i === 1 ? anchor.id : '[' + result.map(o => o.id).join(', ') + ']'}</strong>
          </button>)}</div>
        <p>{active.note}</p>
        <output aria-live="polite">Answer · {cubes.length} {cubes.length === 1 ? 'cube' : 'cubes'}</output>
      </div>
    </div>
  </div>
}
