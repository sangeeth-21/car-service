import { partById } from '../data/parts'
import { formatDate, formatKm } from '../lib/status'
import { removeLog, type Car, type Log } from '../lib/store'

export function History({ car, logs }: { car: Car; logs: Log[] }) {
  const days = new Map<string, Log[]>()
  for (const log of logs.filter((l) => l.carId === car.id).toSorted((a, b) => b.date.localeCompare(a.date))) {
    days.set(log.date, [...(days.get(log.date) ?? []), log])
  }
  return (
    <>
      {days.size ? [...days].map(([date, entries]) => (
        <section key={date} className="card day">
          <h2>{formatDate(date)}</h2>
          <ul>
            {entries.map((log) => {
              const name = partById(log.partId)?.name ?? log.partId
              return (
                <li key={log.id}>
                  <b>{name}</b><span>{formatKm(log.km)}</span>
                  <button type="button" className="quiet" aria-label={`Delete ${name} check from ${formatDate(date)}`} onClick={() => removeLog(log.id)}>Delete</button>
                </li>
              )
            })}
          </ul>
        </section>
      )) : <div className="card empty"><p>No checks logged yet. Checks you mark as done appear here.</p></div>}
    </>
  )
}
