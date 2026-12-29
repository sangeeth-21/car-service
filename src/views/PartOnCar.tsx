import { ArrowLeft } from 'lucide-react'
import { lazy, Suspense, useState } from 'react'
import { assembliesOf, assemblyParts, type Assembly } from '../data/assemblies'
import { CREDITS, DIFFERS } from '../data/credits'
import { CATEGORIES, partsFor, type Part } from '../data/parts'
import { isVento, PAINTS, VENTO_ID } from '../data/vento'
import type { Car } from '../lib/store'

/** Parts in the colour of the car. */
const PAINTED = new Set(['hood', 'front-bumper', 'fenders', 'roof', 'front-doors', 'rear-doors', 'mirrors', 'trunk', 'rear-bumper'])

const CarDrawing = lazy(() => import('../three/CarDrawing'))

export function PartOnCar({ part, car, assembly }: { part: Part; car: Omit<Car, 'km'>; assembly?: Assembly }) {
  const [paint, setPaint] = useState(PAINTS[0])
  const [alone, setAlone] = useState(false)
  const [fitted, setFitted] = useState(false)
  const name = `${car.make} ${car.model}`
  const parts = partsFor(car.fuel)
  const options = assembliesOf(part.id, car.fuel)
  const names = assembly ? assemblyParts(assembly, car.fuel) : [part]
  const go = (id: string, inAssembly?: string) => { location.hash = `parts/${id}/${car.id}${inAssembly ? `/${inAssembly}` : ''}` }
  /** Stays in the assembly when the part belongs to it. */
  const show = (id: string) => go(id, assembly && (assembly.parts.includes(id) ? assembly.id : assembliesOf(id, car.fuel)[0]?.id))
  const credits = [...new Map(names.flatMap((p) => CREDITS[p.id] ?? []).map((c) => [c.uid, c])).values()]
  const mode = assembly ? (fitted ? 'car' : 'line') : alone ? 'alone' : 'car'

  return (
    <>
      <a className="back" href="#parts"><ArrowLeft />Parts</a>
      <header className="page-head">
        <div><p>{name}</p><h1>{part.name}</h1></div>
        <label className="part-select">Part
          <select value={part.id} onChange={(e) => show(e.target.value)}>
            {CATEGORIES.map((c) => (
              <optgroup key={c.id} label={c.label}>
                {parts.filter((p) => p.category === c.id).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </optgroup>
            ))}
          </select>
        </label>
      </header>
      <div className="viewer">
        <section className="card stage-card" aria-label="3D drawing">
          <div className="tabs" role="group" aria-label="View">
            <button type="button" aria-pressed={!assembly && !alone} onClick={() => { setAlone(false); go(part.id) }}>On the car</button>
            <button type="button" aria-pressed={!assembly && alone} onClick={() => { setAlone(true); go(part.id) }}>Part only</button>
            {options.length > 0 && <button type="button" aria-pressed={!!assembly} onClick={() => { if (!assembly) { setFitted(false); go(part.id, options[0].id) } }}>Assembly</button>}
          </div>
          {assembly && (
            <div className="assembly-tools">
              {options.length > 1 ? (
                <select aria-label="Assembly" value={assembly.id} onChange={(e) => go(part.id, e.target.value)}>
                  {options.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                </select>
              ) : <b>{assembly.name}</b>}
              <label className="check"><input type="checkbox" checked={fitted} onChange={(e) => setFitted(e.target.checked)} />Show fitted in the car</label>
            </div>
          )}
          <Suspense fallback={<p className="stage-note" role="status">Loading the drawing</p>}>
            <CarDrawing
              ids={names.map((p) => p.id).join(' ')} names={names} current={part.id} flow={!!assembly?.flow} paint={paint.color} mode={mode} onPick={show}
              label={mode === 'line' ? `${assembly!.name} in 3D, taken apart` : `3D drawing of a Volkswagen Vento with the ${(assembly ?? part).name.toLowerCase()} in colour`}
            />
          </Suspense>
          <div className="stage-foot">
            <p>{mode === 'line' ? 'Drag to turn the parts, scroll or pinch to zoom. Zooming goes to the selected part. Sizes are not to scale.' : alone ? 'Drag to turn. Scroll or pinch to zoom, and hold Shift while dragging to move.' : 'Drag to turn. Scroll or pinch to zoom in on the part. Select any other part to switch to it.'}</p>
            {names.some((p) => PAINTED.has(p.id)) && <div className="paints" role="group" aria-label="Paint colour">
              {PAINTS.map((p) => <button key={p.code} type="button" aria-label={`${p.name} (${p.code})`} title={p.name} aria-pressed={p === paint} style={{ background: p.color }} onClick={() => setPaint(p)} />)}
              <span>{paint.name}</span>
            </div>}
          </div>
        </section>
        <section className="card part-info" aria-label="Part details">
          {assembly && <><h2>{assembly.name}</h2><p>{assembly.does}</p><h2>{part.name}</h2></>}
          <p>{part.does}</p>
          <h2>Signs of wear</h2>
          <ul>{part.signs.map((s) => <li key={s}>{s}</li>)}</ul>
          <dl className="facts">
            <div><dt>Check</dt><dd>{part.check}</dd></div>
            <div><dt>Usual number</dt><dd>{part.qty}</dd></div>
          </dl>
          {car.id === VENTO_ID || isVento(car)
            ? <a className="outline" href={`#cars/${VENTO_ID}`}>Open Vento manual</a>
            : <a className="outline" href={`#cars/${car.id}`}>Open checks</a>}
        </section>
      </div>
      <p className="note">
        {car.id !== VENTO_ID && !/vento/i.test(car.model) && `The drawing is of a Volkswagen Vento. On your ${name} this part can look different and sit elsewhere. `}
        Parts under the bonnet and under the car show typical shapes and positions, not original VW parts. {names.map((p) => DIFFERS[p.id]).filter(Boolean).join(' ')} Car body adapted from “<a href="https://sketchfab.com/3d-models/004bef020bb34445b2b31e97552cd421" target="_blank" rel="noreferrer">Volkswagen Polo sedan</a>” by poormancantaffordto3dmodels, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>.
        {credits.length > 0 && <> Part models adapted from {credits.map((c, i) => (
          <span key={c.uid}>{i > 0 && ', '}“<a href={`https://sketchfab.com/3d-models/${c.uid}`} target="_blank" rel="noreferrer">{c.title}</a>” by {c.by}</span>
        ))}, all <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>.</>}
      </p>
    </>
  )
}
