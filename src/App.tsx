import { ArrowLeft, CarFront, Cog, PanelLeft, Wrench } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { assembliesOf } from './data/assemblies'
import { PARTS, partsFor, type Part } from './data/parts'
import { isVento, VENTO_CAR, VENTO_ID } from './data/vento'
import { today } from './lib/status'
import { logCheck, useStore } from './lib/store'
import { Cars } from './views/Cars'
import { Checks, Odometer } from './views/Checks'
import { History } from './views/History'
import { Manual } from './views/Manual'
import { PartList } from './views/PartList'
import { PartOnCar } from './views/PartOnCar'
import { Parts } from './views/Parts'
import { PartSheet } from './views/PartSheet'

const TABS = [
  { id: 'checks', label: 'Checks' },
  { id: 'parts', label: 'Parts guide' },
  { id: 'history', label: 'History' },
]

/** Routes: #cars, #cars/vento-1-6-tdi/<section>, #cars/<car id>/<tab>, #parts, #parts/assemblies and #parts/<part id>/<car id>/<assembly id or inside>. */
const readRoute = () => {
  const [root, page, tab, view] = location.hash.slice(1).split('/')
  return { root, page, tab, view }
}

export default function App() {
  const { cars, logs } = useStore()
  const [{ root, page, tab, view }, setRoute] = useState(readRoute)
  const [collapsed, setCollapsed] = useState(false)
  const [open, setOpen] = useState<Part | null>(null)
  const [toast, setToast] = useState<{ text: string; undo: () => void } | null>(null)
  const main = useRef<HTMLElement>(null)
  const onParts = root === 'parts'
  const car = cars.find((c) => c.id === page)
  const shownCar = tab === VENTO_ID ? VENTO_CAR : cars.find((c) => c.id === tab)
  const shownPart = onParts && shownCar ? partsFor(shownCar.fuel).find((p) => p.id === page) : undefined

  useEffect(() => {
    const inViewer = (url: string) => /#parts\/[^/]+\/[^/]+/.test(url)
    const onHash = (e: HashChangeEvent) => {
      setRoute(readRoute())
      setOpen(null)
      setToast(null)
      // Switching parts in the 3D view keeps your place on the page.
      if (inViewer(e.oldURL) && inViewer(e.newURL)) return
      window.scrollTo(0, 0)
      main.current?.focus({ preventScroll: true })
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(null), 7000)
    return () => clearTimeout(timer)
  }, [toast])

  const log = (part: Part, date: string, km: number) => {
    if (!car) return
    const undo = logCheck(car, part.id, date, km)
    setOpen(null)
    setToast({ text: `${part.name} logged as checked`, undo })
  }

  return (
    <div className="shell" data-collapsed={collapsed || undefined}>
      <aside className="sidebar">
        <div className="brand">
          <span className="logo"><Wrench /></span>
          <span className="label">Car Service</span>
          <button type="button" aria-label={collapsed ? 'Expand menu' : 'Collapse menu'} aria-expanded={!collapsed} onClick={() => setCollapsed(!collapsed)}><PanelLeft /></button>
        </div>
        <nav aria-label="Main">
          <a href="#cars" aria-current={onParts ? undefined : 'page'} aria-label="Cars" title={collapsed ? 'Cars' : undefined}>
            <CarFront /><span className="label">Cars</span><span className="num">{cars.length + 1}</span>
          </a>
          <a href="#parts" aria-current={onParts ? 'page' : undefined} aria-label="Parts" title={collapsed ? 'Parts' : undefined}>
            <Cog /><span className="label">Parts</span><span className="num">{PARTS.length}</span>
          </a>
        </nav>
      </aside>

      <main ref={main} tabIndex={-1}>
        {shownPart && shownCar ? <PartOnCar part={shownPart} car={shownCar} assembly={assembliesOf(shownPart.id, shownCar.fuel).find((a) => a.id === view)} inside={view === 'inside'} /> : onParts ? <Parts key={page} cars={cars} byAssembly={page === 'assemblies'} /> : page === VENTO_ID ? <Manual sectionId={tab} /> : car ? (
          <>
            <a className="back" href="#cars"><ArrowLeft />Cars</a>
            <header className="page-head">
              <div><p>{car.year}</p><h1>{car.make} {car.model}</h1></div>
              <Odometer key={car.id} car={car} />
            </header>
            <nav className="tabs sections" aria-label="Car">
              {TABS.map(({ id, label }) => <a key={id} href={`#cars/${car.id}/${id}`} aria-current={(tab ?? 'checks') === id ? 'page' : undefined}>{label}</a>)}
              {isVento(car) && <a href="#cars/vento-1-6-tdi">Manual</a>}
            </nav>
            {tab === 'parts' ? (
              <PartList title="What each part does" items={partsFor(car.fuel).map((part) => ({ part }))} onOpen={setOpen} />
            ) : tab === 'history' ? (
              <History car={car} logs={logs} />
            ) : (
              <Checks car={car} logs={logs} onOpen={setOpen} onCheck={(part) => log(part, today(), car.km)} />
            )}
            <p className="note">Check intervals are typical values. Follow the handbook for your own car.</p>
          </>
        ) : (
          <>
            <Cars cars={cars} />
            <p className="note">Cars you add are saved only in this browser.</p>
          </>
        )}
      </main>

      {open && <PartSheet key={open.id} part={open} car={car} logs={logs} onClose={() => setOpen(null)} onLog={log} />}
      <div className="toast-area" role="status">
        {toast && <p className="toast">{toast.text}<button type="button" onClick={() => { toast.undo(); setToast(null) }}>Undo</button></p>}
      </div>
    </div>
  )
}
