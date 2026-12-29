import { ArrowLeft, Maximize2, Minimize2 } from 'lucide-react'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { assembliesOf, assemblyParts, type Assembly } from '../data/assemblies'
import { CREDITS } from '../data/credits'
import { INSIDES } from '../data/insides'
import { CATEGORIES, partsFor, type Part } from '../data/parts'
import { SYSTEMS, type LinkKind } from '../data/systems'
import { isVento, PAINTS, VENTO_ID } from '../data/vento'
import type { Car } from '../lib/store'

/** Parts in the colour of the car. */
const PAINTED = new Set(['hood', 'front-bumper', 'fenders', 'roof', 'front-doors', 'rear-doors', 'mirrors', 'trunk', 'rear-bumper'])

const KINDS: Record<LinkKind, string> = { hose: 'Hose', pipe: 'Metal pipe', duct: 'Air pipe', wire: 'Wire', power: 'Thick cable', cable: 'Pull cable', shaft: 'Shaft', fit: 'Bolted on' }
const WAYS = [{ id: 'linked', label: 'Connected' }, { id: 'line', label: 'Taken apart' }, { id: 'car', label: 'In the car' }] as const
type Way = (typeof WAYS)[number]['id']
const letter = (i: number) => String.fromCharCode(65 + i)

/** Fills the screen with an element. Where the browser cannot do that itself, as on an iPhone, the page does it with styles. */
function useFullScreen() {
  const ref = useRef<HTMLDivElement>(null)
  const [full, setFull] = useState(false)
  useEffect(() => {
    if (!full) return
    const onChange = () => { if (!document.fullscreenElement) setFull(false) }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setFull(false) }
    document.addEventListener('fullscreenchange', onChange)
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('fullscreenchange', onChange)
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      if (document.fullscreenElement) void document.exitFullscreen()
    }
  }, [full])
  const toggle = () => {
    if (!full) ref.current?.requestFullscreen?.().catch(() => {})
    setFull(!full)
  }
  return { ref, full, toggle }
}

const CarDrawing = lazy(() => import('../three/CarDrawing'))

export function PartOnCar({ part, car, assembly, inside }: { part: Part; car: Omit<Car, 'km'>; assembly?: Assembly; inside: boolean }) {
  const [paint, setPaint] = useState(PAINTS[0])
  const [alone, setAlone] = useState(false)
  const [way, setWay] = useState<Way>('linked')
  const [open, setOpen] = useState(1)
  const [chosen, setChosen] = useState({ where: '', id: '' })
  const { ref, full, toggle } = useFullScreen()
  const name = `${car.make} ${car.model}`
  const parts = partsFor(car.fuel)
  const options = assembliesOf(part.id, car.fuel)
  const names = assembly ? assemblyParts(assembly, car.fuel) : [part]
  const pieces = INSIDES[part.id]
  const opened = inside && pieces ? pieces : undefined
  const system = assembly && SYSTEMS[assembly.id]
  const mode = opened ? 'inside' : assembly ? (way === 'linked' && !system ? 'line' : way) : alone ? 'alone' : 'car'
  const go = (id: string, view?: string) => { location.hash = `parts/${id}/${car.id}${view ? `/${view}` : ''}` }
  const show = (id: string) => {
    // Clicking the engine or gearbox once more opens it.
    if (id === part.id && INSIDES[id]) go(id, 'inside')
    // Stays in the assembly when the part belongs to it.
    else go(id, assembly && (assembly.parts.includes(id) ? assembly.id : assembliesOf(id, car.fuel)[0]?.id))
  }

  const links = (mode === 'linked' && system ? system.links : []).filter((l) => l.runs.some((r) => [r.from[0], r.to[0]].every((id) => !id || names.some((p) => p.id === id))))
  const where = `${mode} ${opened ? part.id : assembly?.id}`
  const piece = chosen.where === where ? chosen.id : null
  const choose = (id: string) => setChosen({ where, id: id === piece ? '' : id })
  const list = opened ? opened.pieces : links
  const at = list.findIndex((p) => p.id === piece)
  const picked = at < 0 ? undefined : list[at]
  const mark = (i: number) => (opened ? String(i + 1) : letter(i))
  const labels = opened
    ? opened.pieces.map((p, i) => ({ id: p.id, kind: 'piece' as const, mark: mark(i), name: p.name }))
    : mode === 'linked' ? [...names.map((p, i) => ({ id: p.id, kind: 'part' as const, mark: String(i + 1), name: p.name })), ...links.map((l, i) => ({ id: l.id, kind: 'link' as const, mark: mark(i), name: l.name }))] : []
  const credits = [...new Map((opened ? ['turbo', 'alternator', 'clutch'].filter((id) => part.id === 'engine' || id === 'clutch') : names.map((p) => p.id)).flatMap((id) => CREDITS[id] ?? []).map((c) => [c.uid, c])).values()]
  const hint = {
    inside: 'Drag to turn, scroll or pinch to zoom. Select a number to move in on that piece.',
    linked: 'Numbers are parts, letters are pipes and wires. Parts are spread out so you can see what joins them.',
    line: 'Drag to turn the parts, scroll or pinch to zoom. Zooming goes to the selected part. Sizes are not to scale.',
    alone: 'Drag to turn. Scroll or pinch to zoom, and hold Shift while dragging to move.',
    car: 'Drag to turn. Scroll or pinch to zoom in on the part. Select any other part to switch to it.',
  }[mode]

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
      <div className="viewer" ref={ref} data-full={full || undefined}>
        <section className="card stage-card" aria-label="3D drawing">
          <div className="stage-head">
            <div className="tabs" role="group" aria-label="View">
              <button type="button" aria-pressed={mode === 'car' && !assembly} onClick={() => { setAlone(false); go(part.id) }}>On the car</button>
              <button type="button" aria-pressed={mode === 'alone'} onClick={() => { setAlone(true); go(part.id) }}>Part only</button>
              {options.length > 0 && <button type="button" aria-pressed={!!assembly} onClick={() => { if (!assembly) go(part.id, options[0].id) }}>Assembly</button>}
              {pieces && <button type="button" aria-pressed={!!opened} onClick={() => go(part.id, 'inside')}>Inside</button>}
            </div>
            <button type="button" className="outline full" aria-pressed={full} onClick={toggle}>{full ? <Minimize2 /> : <Maximize2 />}{full ? 'Exit full screen' : 'Full screen'}</button>
          </div>
          {assembly && (
            <div className="assembly-tools">
              {options.length > 1 ? (
                <select aria-label="Assembly" value={assembly.id} onChange={(e) => go(part.id, e.target.value)}>
                  {options.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                </select>
              ) : <b>{assembly.name}</b>}
              <div className="ways" role="group" aria-label="Show the assembly">
                {WAYS.filter((w) => w.id !== 'linked' || system).map((w) => <button key={w.id} type="button" aria-pressed={mode === w.id} onClick={() => setWay(w.id)}>{w.label}</button>)}
              </div>
            </div>
          )}
          {opened && (
            <div className="assembly-tools">
              <b>{opened.title}</b>
              <label className="opener">Closed<input type="range" min={0} max={100} value={Math.round(open * 100)} aria-label="How far the pieces are pulled apart" onChange={(e) => setOpen(Number(e.target.value) / 100)} />Apart</label>
            </div>
          )}
          <Suspense fallback={<p className="stage-note" role="status">Loading the drawing</p>}>
            <CarDrawing
              ids={names.map((p) => p.id).join(' ')} names={names} current={part.id} flow={!!assembly?.flow} paint={paint.color} mode={mode} onPick={show}
              system={assembly?.id ?? ''} labels={labels} piece={piece || null} onPiece={choose} open={open}
              label={opened ? `${opened.title} in 3D, taken to pieces` : mode === 'linked' ? `${assembly!.name} in 3D with its pipes and wires` : mode === 'line' ? `${assembly!.name} in 3D, taken apart` : `3D drawing of a Volkswagen Vento with the ${(assembly ?? part).name.toLowerCase()} in colour`}
            />
          </Suspense>
          <div className="stage-foot">
            <p>{hint}</p>
            {names.some((p) => PAINTED.has(p.id)) && <div className="paints" role="group" aria-label="Paint colour">
              {PAINTS.map((p) => <button key={p.code} type="button" aria-label={`${p.name} (${p.code})`} title={p.name} aria-pressed={p === paint} style={{ background: p.color }} onClick={() => setPaint(p)} />)}
              <span>{paint.name}</span>
            </div>}
          </div>
        </section>
        <section className="card part-info" aria-label="Part details">
          {picked && (
            <div className="picked" role="status">
              <h2><span>{mark(at)}</span>{picked.name}</h2>
              <p>{picked.does}</p>
              {'fact' in picked && picked.fact && <p>{picked.fact}</p>}
              {'part' in picked && picked.part && picked.part !== part.id && parts.some((p) => p.id === picked.part) && <a href={`#parts/${picked.part}/${car.id}`}>Signs of wear and checks</a>}
            </div>
          )}
          {opened ? <><h2>{opened.title}</h2><p>{opened.about}</p></> : assembly && <><h2>{assembly.name}</h2><p>{assembly.does}</p></>}
          {mode === 'linked' && (
            <>
              <h2>Parts</h2>
              <ol className="pieces">
                {names.map((p, i) => (
                  <li key={p.id}><button type="button" aria-pressed={p === part} onClick={() => show(p.id)}><span>{i + 1}</span><b>{p.name}</b></button></li>
                ))}
              </ol>
            </>
          )}
          {list.length > 0 && (
            <>
              <h2>{opened ? `All ${list.length} pieces` : 'Pipes, wires and joints'}</h2>
              <ol className="pieces">
                {list.map((p, i) => (
                  <li key={p.id}>
                    <button type="button" aria-pressed={p.id === piece} onClick={() => choose(p.id)}>
                      <span>{mark(i)}</span><b>{p.name}</b>{'kind' in p && <small>{KINDS[p.kind]}</small>}
                    </button>
                  </li>
                ))}
              </ol>
            </>
          )}
          {opened ? (
            <p className="source">Layout and facts from {opened.sources.map((s) => <a key={s.url} href={s.url} target="_blank" rel="noreferrer">{s.label}</a>)}. Shapes are drawn by us and simplified.</p>
          ) : (
            <>
              {assembly && <h2>{part.name}</h2>}
              <p>{part.does}</p>
              {pieces && <a className="outline" href={`#parts/${part.id}/${car.id}/inside`}>See inside the {part.id}</a>}
              <h2>Signs of wear</h2>
              <ul>{part.signs.map((s) => <li key={s}>{s}</li>)}</ul>
              <dl className="facts">
                <div><dt>Check</dt><dd>{part.check}</dd></div>
                <div><dt>Usual number</dt><dd>{part.qty}</dd></div>
              </dl>
            </>
          )}
          {car.id === VENTO_ID || isVento(car)
            ? <a className="outline" href={`#cars/${VENTO_ID}`}>Open Vento manual</a>
            : <a className="outline" href={`#cars/${car.id}`}>Open checks</a>}
        </section>
      </div>
      <p className="note">
        {car.id !== VENTO_ID && !/vento/i.test(car.model) && `The drawing is of a Volkswagen Vento. On your ${name} this part can look different and sit elsewhere. `}
        Parts under the bonnet and under the car show typical shapes and positions, not original VW parts. {opened && part.id === 'engine' && car.fuel !== 'diesel' && 'This is the diesel engine of the Vento, so your engine is different inside. '}{mode === 'linked' && 'Pipes and wires show what joins what, not their exact route in the car. '}Car body adapted from “<a href="https://sketchfab.com/3d-models/004bef020bb34445b2b31e97552cd421" target="_blank" rel="noreferrer">Volkswagen Polo sedan</a>” by poormancantaffordto3dmodels, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>.
        {credits.length > 0 && <> Part models adapted from {credits.map((c, i) => (
          <span key={c.uid}>{i > 0 && ', '}“<a href={`https://sketchfab.com/3d-models/${c.uid}`} target="_blank" rel="noreferrer">{c.title}</a>” by {c.by}</span>
        ))}, all <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>.</>}
      </p>
    </>
  )
}
