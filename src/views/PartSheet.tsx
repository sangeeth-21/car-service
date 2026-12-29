import { X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import type { Part } from '../data/parts'
import { formatDate, formatKm, statusOf, today } from '../lib/status'
import type { Car, Log } from '../lib/store'

interface Props {
  part: Part
  car?: Car
  logs: Log[]
  onClose: () => void
  onLog: (part: Part, date: string, km: number) => void
}

export function PartSheet({ part, car, logs, onClose, onLog }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])
  const state = car && statusOf(part, car, logs)

  return (
    <dialog ref={ref} className="sheet" aria-labelledby="sheet-title" onCancel={(e) => { e.preventDefault(); onClose() }} onClick={(e) => { if (e.target === ref.current) onClose() }}>
      <div className="sheet-body">
        <header>
          <h2 id="sheet-title">{part.name}</h2>
          <button type="button" className="round" aria-label="Close" onClick={onClose}><X /></button>
        </header>
        <p>{part.does}</p>
        <h3>Signs of wear</h3>
        <ul>{part.signs.map((s) => <li key={s}>{s}</li>)}</ul>
        <dl className="facts">
          <div><dt>Check</dt><dd>{part.check}</dd></div>
          <div><dt>Usual number</dt><dd>{part.qty}</dd></div>
          {state?.last && <div><dt>Last checked</dt><dd>{formatDate(state.last.date)}, {formatKm(state.last.km)}</dd></div>}
          {state?.next && <div><dt>Next due</dt><dd>{state.next}</dd></div>}
        </dl>
        {car && <a className="outline see" href={`#parts/${part.id}/${car.id}`}>See in 3D</a>}
        {car && (
          <form
            onSubmit={(e) => {
              e.preventDefault()
              const data = new FormData(e.currentTarget)
              onLog(part, String(data.get('date')), Number(data.get('km')))
            }}
          >
            <h3>Log a check</h3>
            <div className="fields">
              <label>Date<input name="date" type="date" required max={today()} defaultValue={today()} /></label>
              <label>Odometer, km<input name="km" type="number" inputMode="numeric" min="0" max="2000000" step="1" required defaultValue={car.km} /></label>
            </div>
            <button type="submit" className="solid">Save check</button>
          </form>
        )}
      </div>
    </dialog>
  )
}
