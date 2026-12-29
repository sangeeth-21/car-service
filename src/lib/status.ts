import type { Part } from '../data/parts'
import type { Car, Log } from './store'

export type Status = 'overdue' | 'unknown' | 'soon' | 'ok' | 'as-needed'

export const STATUS_LABEL: Record<Status, string> = {
  overdue: 'Overdue',
  unknown: 'Not checked yet',
  soon: 'Due soon',
  ok: 'Up to date',
  'as-needed': 'As needed',
}
export const STATUS_ORDER = Object.keys(STATUS_LABEL) as Status[]
export const isDue = (status: Status) => status === 'overdue' || status === 'unknown' || status === 'soon'

export interface PartStatus {
  part: Part
  status: Status
  last?: Log
  /** For example "29 Jan 2027 or 52,000 km". */
  next?: string
}

const DAY = 86_400_000
const parse = (iso: string) => new Date(`${iso}T00:00:00`)

export function toIso(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}
export const today = () => toIso(new Date())
export const thisYear = () => new Date().getFullYear()
export const formatDate = (iso: string) => parse(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
export const formatKm = (km: number) => `${km.toLocaleString('en-GB')} km`

/** Adds calendar months, landing on the last day when the month is shorter (31 Jan + 1 is 28 Feb). */
export function addMonths(iso: string, months: number) {
  const date = parse(iso)
  const day = date.getDate()
  date.setDate(1)
  date.setMonth(date.getMonth() + months)
  date.setDate(Math.min(day, new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()))
  return toIso(date)
}

export function statusOf(part: Part, car: Car, logs: Log[], now = today()): PartStatus {
  const last = logs
    .filter((l) => l.carId === car.id && l.partId === part.id)
    .reduce<Log | undefined>((a, b) => (!a || b.date > a.date || (b.date === a.date && b.km >= a.km) ? b : a), undefined)
  if (!part.every) return { part, last, status: 'as-needed' }
  if (!last) return { part, status: 'unknown' }

  const { months, km } = part.every
  const dueDate = months ? addMonths(last.date, months) : undefined
  const dueKm = km ? last.km + km : undefined
  const daysLeft = dueDate ? Math.round((parse(dueDate).getTime() - parse(now).getTime()) / DAY) : Infinity
  const kmLeft = dueKm ? dueKm - car.km : Infinity

  // "Soon" is the last tenth of the distance, or the last month of a long interval and the last week of a monthly one.
  const soonDays = months && months > 1 ? 30 : 7
  const soonKm = (km ?? 0) / 10
  const status: Status = daysLeft <= 0 || kmLeft <= 0 ? 'overdue' : daysLeft <= soonDays || kmLeft <= soonKm ? 'soon' : 'ok'
  return { part, last, status, next: [dueDate && formatDate(dueDate), dueKm && formatKm(dueKm)].filter(Boolean).join(' or ') }
}
