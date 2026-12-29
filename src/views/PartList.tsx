import { Search, SlidersHorizontal } from 'lucide-react'
import { useState } from 'react'
import { CATEGORIES, type Category, type Part } from '../data/parts'
import { isDue, STATUS_LABEL, type PartStatus } from '../lib/status'
import { AreaIcon } from './AreaIcon'

export type ListItem = Partial<PartStatus> & { part: Part }

interface Props {
  title: string
  items: ListItem[]
  /** Adds the "Due only" tab. */
  withDue?: boolean
  onOpen: (part: Part) => void
  onCheck?: (part: Part) => void
}

export function PartList({ title, items, withDue = false, onOpen, onCheck }: Props) {
  const [dueOnly, setDueOnly] = useState(false)
  const [searching, setSearching] = useState(false)
  const [filtering, setFiltering] = useState(false)
  const [query, setQuery] = useState('')
  const [area, setArea] = useState<Category | 'all'>('all')

  const text = query.trim().toLowerCase()
  const shown = items.filter(({ part, status }) =>
    (!dueOnly || (status && isDue(status))) &&
    (area === 'all' || part.category === area) &&
    [part.name, part.does, ...part.signs].some((field) => field.toLowerCase().includes(text)))
  const reset = () => { setQuery(''); setArea('all'); setDueOnly(false) }

  return (
    <section className="card list-card" aria-label={title}>
      <h2>{title}</h2>
      <div className="list-tools">
        <div className="tabs" role="group" aria-label="Show">
          <button type="button" aria-pressed={!dueOnly} onClick={() => setDueOnly(false)}>All parts ({items.length})</button>
          {withDue && <button type="button" aria-pressed={dueOnly} onClick={() => setDueOnly(true)}>Due only ({items.filter((i) => i.status && isDue(i.status)).length})</button>}
        </div>
        {searching && (
          <input
            autoFocus type="search" aria-label="Search by part or symptom" placeholder="Part or symptom, like squealing"
            value={query} onChange={(e) => setQuery(e.target.value)}
          />
        )}
        <button
          type="button" className="round" aria-label="Search parts" aria-expanded={searching}
          onClick={() => { setSearching(!searching); setQuery('') }}
        ><Search /></button>
        <button
          type="button" className="round" aria-label="Filter by area" aria-expanded={filtering}
          onClick={() => { setFiltering(!filtering); setArea('all') }}
        ><SlidersHorizontal /></button>
      </div>
      {filtering && (
        <div className="tabs areas" role="group" aria-label="Area">
          {[{ id: 'all' as const, label: 'All areas' }, ...CATEGORIES].map(({ id, label }) => (
            <button key={id} type="button" aria-pressed={area === id} onClick={() => setArea(id)}>{label}</button>
          ))}
        </div>
      )}
      <p className="sr-only" role="status">{shown.length} parts shown</p>
      {shown.length ? (
        <ul className="rows">
          {shown.map(({ part, status, next }) => (
              <li key={part.id} className="row">
                <AreaIcon area={part.category} />
                <div className="row-text">
                  <p className="row-title">
                    <b>{part.name}</b> <span>{part.check}</span>
                    {status && status !== 'as-needed' && <em className="badge" data-status={status}>{STATUS_LABEL[status]}</em>}
                  </p>
                  <p className="row-sub">
                    {CATEGORIES.find((c) => c.id === part.category)!.label}
                    <i aria-hidden="true" />
                    {next ? `${status === 'overdue' ? 'Was due' : 'Next'}: ${next}` : part.does}
                  </p>
                </div>
                <div className="row-actions">
                  <button type="button" className={onCheck ? 'quiet' : 'outline'} aria-label={`Details for ${part.name}`} onClick={() => onOpen(part)}>Details</button>
                  {onCheck && <button type="button" className="outline" aria-label={`Mark ${part.name} as checked`} onClick={() => onCheck(part)}>Mark checked</button>}
                </div>
              </li>
          ))}
        </ul>
      ) : (
        <div className="empty">
          <p>{dueOnly && !text && area === 'all' ? 'Nothing is due. Every scheduled check is up to date.' : 'No parts match.'}</p>
          <button type="button" className="outline" onClick={reset}>Show all parts</button>
        </div>
      )}
    </section>
  )
}
