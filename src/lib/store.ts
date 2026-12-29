import { useSyncExternalStore } from 'react'
import { partsFor, type Fuel } from '../data/parts'

export interface Car {
  id: string
  make: string
  model: string
  year: number
  fuel: Fuel
  km: number
}

export interface Log {
  id: string
  carId: string
  partId: string
  /** Local calendar day, YYYY-MM-DD. */
  date: string
  km: number
}

interface State {
  cars: Car[]
  logs: Log[]
}

const KEY = 'car-service'
const EMPTY: State = { cars: [], logs: [] }

function read(): State {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (saved && Array.isArray(saved.cars) && Array.isArray(saved.logs)) return saved
  } catch {
    // Storage is blocked or damaged. Start empty.
  }
  return EMPTY
}

let state = read()
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((listener) => listener())

function update(next: Partial<State>) {
  state = { ...state, ...next }
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    // Storage is full or blocked. The app keeps working until the tab closes.
  }
  notify()
}

// Keep several open tabs in step.
window.addEventListener('storage', (e) => {
  if (e.key !== KEY && e.key !== null) return
  state = read()
  notify()
})

export const useStore = () =>
  useSyncExternalStore((listener) => {
    listeners.add(listener)
    return () => listeners.delete(listener)
  }, () => state)

// randomUUID needs https or localhost, so it is missing when testing from a phone over Wi-Fi.
const newId = () => crypto.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`

export function addCar(car: Omit<Car, 'id'>, lastService?: { date: string; km: number }) {
  const id = newId()
  const logs = lastService
    ? partsFor(car.fuel).filter((p) => p.every).map((p) => ({ id: newId(), carId: id, partId: p.id, ...lastService }))
    : []
  update({ cars: [...state.cars, { ...car, id }], logs: [...state.logs, ...logs] })
  return id
}

export const editCar = (car: Car) => update({ cars: state.cars.map((c) => (c.id === car.id ? car : c)) })

export const removeCar = (id: string) =>
  update({ cars: state.cars.filter((c) => c.id !== id), logs: state.logs.filter((l) => l.carId !== id) })

/** Records a check and returns a function that takes it back. */
export function logCheck(car: Car, partId: string, date: string, km: number) {
  const log: Log = { id: newId(), carId: car.id, partId, date, km }
  update({
    logs: [...state.logs, log],
    // A higher reading than the one on file means the car has been driven since.
    cars: state.cars.map((c) => (c.id === car.id ? { ...c, km: Math.max(c.km, km) } : c)),
  })
  return () => {
    removeLog(log.id)
    if (km > car.km) editCar(car)
  }
}

export const removeLog = (id: string) => update({ logs: state.logs.filter((l) => l.id !== id) })
