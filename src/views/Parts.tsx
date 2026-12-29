import { ChevronRight, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { ASSEMBLIES, assemblyParts, type Assembly } from '../data/assemblies'
import { CATEGORIES, FUELS, PARTS, type Category, type Part } from '../data/parts'
import { VENTO_CAR, VENTO_ID } from '../data/vento'
import type { Car } from '../lib/store'
import { AreaIcon } from './AreaIcon'

type Item = Part | Assembly

/** Where to see this part or assembly on a car. Undefined when the car does not have it. */
function linkFor(item: Item, car: Pick<Car, 'id' | 'fuel'>) {
  if ('category' in item) return !item.fuels || item.fuels.includes(car.fuel) ? `#parts/${item.id}/${car.id}` : undefined
  const first = assemblyParts(item, car.fuel)[0]
  return first && `#parts/${first.id}/${car.id}/${item.id}`
}

function CarPicker({ item, cars, onClose }: { item: Item; cars: Car[]; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return (
    <dialog ref={ref} className="picker" aria-labelledby="picker-title" onCancel={(e) => { e.preventDefault(); onClose() }} onClick={(e) => { if (e.target === ref.current) onClose() }}>
      <div className="picker-body">
        <header>
          <div><h2 id="picker-title">Select a car</h2><p>To see its {item.name.toLowerCase()}</p></div>
          <button type="button" className="round" aria-label="Close" onClick={onClose}><X /></button>
        </header>
        <ul>
          {[VENTO_CAR, ...cars].map((car) => {
            const link = linkFor(item, car)
            const fuel = FUELS.find((f) => f.id === car.fuel)!.label
            const text = <><span className="blob initial" data-area={car.id === VENTO_ID ? 'body' : 'engine'} aria-hidden="true">{car.make[0]}</span><span><b>{car.make} {car.model}</b><small>{link ? `${car.id === VENTO_ID ? '2010 to 2014' : car.year}, ${fuel}` : `Not fitted to this ${fuel.toLowerCase()} car`}</small></span></>
            return <li key={car.id}>{link ? <a href={link}>{text}<ChevronRight /></a> : <span className="off">{text}</span>}</li>
          })}
        </ul>
        <a className="add-car" href="#cars">Add another car</a>
      </div>
    </dialog>
  )
}

export function Parts({ cars, byAssembly }: { cars: Car[]; byAssembly: boolean }) {
  const [query, setQuery] = useState('')
  const [area, setArea] = useState<Category | 'all'>('all')
  const [picked, setPicked] = useState<Item | null>(null)
  const text = query.trim().toLowerCase()
  const has = (...fields: string[]) => fields.some((t) => t.toLowerCase().includes(text))
  const all: { item: Item; area: Category; count?: number; found: boolean }[] = byAssembly
    ? ASSEMBLIES.map((a) => ({ item: a, area: a.area, count: a.parts.length, found: has(a.name, a.does, ...assemblyParts(a).map((p) => p.name)) }))
    : PARTS.map((p) => ({ item: p, area: p.category, found: has(p.name, p.does, ...p.signs) }))
  const shown = all.filter((a) => a.found && (area === 'all' || a.area === area))

  return (
    <>
      <header className="page-head">
        <div><p>{byAssembly ? 'Select an assembly to see it taken apart in 3D' : 'Select a part to see it on your car in 3D'}</p><h1>Parts</h1></div>
        <input type="search" className="manual-search" aria-label={byAssembly ? 'Search by assembly or part' : 'Search by part or symptom'} placeholder={byAssembly ? 'Assembly or part' : 'Part or symptom'} value={query} onChange={(e) => setQuery(e.target.value)} />
      </header>
      <nav className="switch" aria-label="Show">
        <a href="#parts" aria-current={byAssembly ? undefined : 'page'}>Single parts</a>
        <a href="#parts/assemblies" aria-current={byAssembly ? 'page' : undefined}>Assemblies</a>
      </nav>
      <div className="tabs sections" role="group" aria-label="Area">
        {[{ id: 'all' as const, label: byAssembly ? 'All assemblies' : 'All parts' }, ...CATEGORIES].map(({ id, label }) => (
          <button key={id} type="button" aria-pressed={area === id} onClick={() => setArea(id)}>{label} ({id === 'all' ? all.length : all.filter((a) => a.area === id).length})</button>
        ))}
      </div>
      <p className="sr-only" role="status">{shown.length} {byAssembly ? 'assemblies' : 'parts'} shown</p>
      {shown.length ? (
        <ul className="part-grid">
          {shown.map(({ item, area: itemArea, count }) => (
            <li key={item.id}>
              <button type="button" aria-haspopup="dialog" onClick={() => setPicked(item)}>
                <AreaIcon area={itemArea} />
                <span><b>{item.name}</b><small>{count ? assemblyParts(item as Assembly).map((p) => p.name).join(', ') : item.does}</small></span>
              </button>
            </li>
          ))}
        </ul>
      ) : <div className="card empty"><p>Nothing matches.</p><button type="button" className="outline" onClick={() => { setQuery(''); setArea('all') }}>Show all</button></div>}
      {picked && <CarPicker item={picked} cars={cars} onClose={() => setPicked(null)} />}
    </>
  )
}
