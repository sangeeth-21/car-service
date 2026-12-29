import { useState } from 'react'
import { FUELS, type Fuel } from '../data/parts'
import { VENTO } from '../data/vento'
import { formatKm, thisYear, today } from '../lib/status'
import { addCar, editCar, removeCar, type Car } from '../lib/store'

/** Suggestions only. Any make can be typed. */
const MAKES = ['Audi', 'BMW', 'BYD', 'Chevrolet', 'Citroën', 'Dacia', 'Fiat', 'Ford', 'Honda', 'Hyundai', 'Jaguar', 'Jeep', 'Kia', 'Land Rover', 'Lexus', 'Mahindra', 'Maruti Suzuki', 'Mazda', 'Mercedes-Benz', 'MG', 'Mini', 'Mitsubishi', 'Nissan', 'Opel', 'Peugeot', 'Porsche', 'Renault', 'SEAT', 'Škoda', 'Subaru', 'Suzuki', 'Tata', 'Tesla', 'Toyota', 'Volkswagen', 'Volvo']

export function CarForm({ car, onDone, onCancel }: { car?: Car; onDone: (newId?: string) => void; onCancel?: () => void }) {
  const [serviceDate, setServiceDate] = useState('')
  const [km, setKm] = useState(car ? String(car.km) : '')
  return (
    <form
      className="card car-form"
      onSubmit={(e) => {
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        const text = (name: string) => String(data.get(name)).trim()
        const next = { make: text('make'), model: text('model'), year: Number(data.get('year')), fuel: data.get('fuel') as Fuel, km: Number(km) }
        if (car) {
          editCar({ ...next, id: car.id })
          onDone()
        } else {
          onDone(addCar(next, serviceDate ? { date: serviceDate, km: Number(data.get('serviceKm')) } : undefined))
        }
      }}
    >
      <h2>{car ? `Edit ${car.make} ${car.model}` : 'Add a car'}</h2>
      <div className="fields">
        <label>Make<input name="make" list="makes" required pattern=".*\S.*" title="Enter the make" maxLength={40} autoComplete="off" defaultValue={car?.make} placeholder="Toyota" /></label>
        <datalist id="makes">{MAKES.map((m) => <option key={m} value={m} />)}</datalist>
        <label>Model<input name="model" required pattern=".*\S.*" title="Enter the model" maxLength={40} autoComplete="off" defaultValue={car?.model} placeholder="Corolla" /></label>
        <label>Year<input name="year" type="number" inputMode="numeric" required min="1900" max={thisYear() + 1} defaultValue={car?.year} placeholder="2018" /></label>
        <label>Fuel<select name="fuel" defaultValue={car?.fuel ?? 'petrol'}>{FUELS.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}</select></label>
        <label>Odometer, km<input name="km" type="number" inputMode="numeric" required min="0" max="2000000" step="1" value={km} onChange={(e) => setKm(e.target.value)} placeholder="42000" /></label>
      </div>
      {!car && (
        <fieldset>
          <legend>Last full service, if you know it</legend>
          <p>Every check will be counted from here. Leave it empty to log checks one at a time.</p>
          <div className="fields">
            <label>Date<input type="date" max={today()} value={serviceDate} onChange={(e) => setServiceDate(e.target.value)} /></label>
            <label>Odometer then, km<input name="serviceKm" type="number" inputMode="numeric" min="0" max={km || '2000000'} step="1" required={!!serviceDate} disabled={!serviceDate} /></label>
          </div>
        </fieldset>
      )}
      <div className="form-actions">
        <button type="submit" className="solid">{car ? 'Save changes' : 'Add car'}</button>
        {onCancel && <button type="button" className="quiet" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  )
}

export function Cars({ cars }: { cars: Car[] }) {
  const [form, setForm] = useState<string | null>(null)
  const [removing, setRemoving] = useState<string | null>(null)
  const editing = cars.find((c) => c.id === form)
  const open = (id: string) => { location.hash = `cars/${id}` }

  return (
    <>
      <header className="page-head">
        <h1>Cars</h1>
        {!form && <button type="button" className="solid" onClick={() => setForm('new')}>Add a car</button>}
      </header>
      {form && <CarForm key={form} car={editing} onCancel={() => setForm(null)} onDone={(id) => { setForm(null); if (id) open(id) }} />}
      <ul className="rows cars">
        <li className="row">
          <span className="blob initial" data-area="body" aria-hidden="true">V</span>
          <div className="row-text">
            <p className="row-title"><b>Volkswagen Vento 1.6 TDI</b><em className="badge" data-status="current">Manual</em></p>
            <p className="row-sub">2010 to 2014<i aria-hidden="true" />Diesel<i aria-hidden="true" />{VENTO.length} sections</p>
          </div>
          <div className="row-actions"><a className="outline" href="#cars/vento-1-6-tdi">Open manual</a></div>
        </li>
        {cars.map((car) => (
          <li key={car.id} className="row">
            <span className="blob initial" data-area="engine" aria-hidden="true">{car.make[0]}</span>
            <div className="row-text">
              <p className="row-title"><b>{car.make} {car.model}</b></p>
              <p className="row-sub">{car.year}<i aria-hidden="true" />{FUELS.find((f) => f.id === car.fuel)?.label}<i aria-hidden="true" />{formatKm(car.km)}</p>
            </div>
            {removing === car.id ? (
              <div className="row-actions">
                <span>Remove this car and its history?</span>
                <button type="button" className="quiet" autoFocus onClick={() => setRemoving(null)}>Keep</button>
                <button type="button" className="outline danger" onClick={() => { removeCar(car.id); setRemoving(null); setForm(null) }}>Remove</button>
              </div>
            ) : (
              <div className="row-actions">
                <button type="button" className="quiet" aria-label={`Remove ${car.make} ${car.model}`} onClick={() => setRemoving(car.id)}>Remove</button>
                <button type="button" className="quiet" aria-label={`Edit ${car.make} ${car.model}`} onClick={() => setForm(car.id)}>Edit</button>
                <a className="outline" aria-label={`Open checks for ${car.make} ${car.model}`} href={`#cars/${car.id}`}>Open checks</a>
              </div>
            )}
          </li>
        ))}
      </ul>
    </>
  )
}
