import { ChartBarBig, Shapes } from 'lucide-react'
import { useState } from 'react'
import { CATEGORIES, partsFor, type Part } from '../data/parts'
import { formatKm, isDue, STATUS_LABEL, STATUS_ORDER, statusOf, type Status } from '../lib/status'
import { editCar, type Car, type Log } from '../lib/store'
import { PartList } from './PartList'

const two = (n: number) => String(n).padStart(2, '0')
const TRACKED: Status[] = ['overdue', 'unknown', 'soon', 'ok']

export function Odometer({ car }: { car: Car }) {
  const [editing, setEditing] = useState(false)
  if (!editing) {
    return (
      <div className="odometer">
        <span>{formatKm(car.km)}</span>
        <button type="button" className="outline" onClick={() => setEditing(true)}>Update odometer</button>
      </div>
    )
  }
  return (
    <form
      className="odometer"
      onSubmit={(e) => {
        e.preventDefault()
        editCar({ ...car, km: Number(new FormData(e.currentTarget).get('km')) })
        setEditing(false)
      }}
    >
      <input name="km" type="number" inputMode="numeric" min="0" max="2000000" step="1" required autoFocus defaultValue={car.km} aria-label="Odometer in km" />
      <button type="submit" className="solid">Save</button>
      <button type="button" className="quiet" onClick={() => setEditing(false)}>Cancel</button>
    </form>
  )
}

interface Props {
  car: Car
  logs: Log[]
  onOpen: (part: Part) => void
  onCheck: (part: Part) => void
}

export function Checks({ car, logs, onOpen, onCheck }: Props) {
  const items = partsFor(car.fuel)
    .map((part) => statusOf(part, car, logs))
    .sort((a, b) => STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status))
  const due = items.filter((i) => isDue(i.status))
  const areas = CATEGORIES.map((c) => ({ ...c, count: due.filter((i) => i.part.category === c.id).length }))
  const most = Math.max(1, ...areas.map((a) => a.count))
  const counts = TRACKED.map((status) => ({ status, count: items.filter((i) => i.status === status).length }))

  return (
    <>
      <div className="summary">
        <section className="card">
          <h2><span className="blob small" data-area="body"><Shapes /></span>Checks due by area</h2>
          <p className="total"><strong>{due.length}</strong> {due.length === 1 ? 'check' : 'checks'} due</p>
          <ul className="bars">
            {areas.map(({ id, label, count }) => (
              <li key={id}>
                <span className="bar" data-area={id} style={{ height: `${count ? 24 + (count / most) * 48 : 6}px` }} />
                <span><b>{two(count)}</b> {label}</span>
              </li>
            ))}
          </ul>
        </section>
        <section className="card">
          <h2><span className="blob small" data-area="cabin"><ChartBarBig /></span>Check status</h2>
          <div className="split" aria-hidden="true">
            {counts.filter((c) => c.count).map(({ status, count }) => <span key={status} data-status={status} style={{ flexGrow: count }} />)}
          </div>
          <dl className="legend">
            {counts.map(({ status, count }) => (
              <div key={status}><dt data-status={status}>{STATUS_LABEL[status]}</dt><dd>{two(count)}</dd></div>
            ))}
          </dl>
        </section>
      </div>

      <PartList key={car.id} title="Parts to check" items={items} withDue onOpen={onOpen} onCheck={onCheck} />
    </>
  )
}
