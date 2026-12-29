import { partsFor, type Category, type Fuel, type Part } from './parts'

/** Parts that work together, in working order where there is one. */
export interface Assembly {
  id: string
  name: string
  area: Category
  /** How the parts work together. */
  does: string
  /** The first part is the one the assembly cannot do without. */
  parts: string[]
  /** True when each part passes something on to the next. */
  flow?: boolean
}

export const ASSEMBLIES: Assembly[] = [
  { id: 'cooling', name: 'Cooling system', area: 'engine', flow: true, parts: ['coolant-tank', 'water-pump', 'engine', 'radiator'], does: 'The pump pushes coolant through the engine, where it picks up heat. The radiator cools it and it goes round again.' },
  { id: 'timing', name: 'Timing belt drive', area: 'engine', parts: ['timing-belt', 'water-pump', 'engine'], does: 'The belt turns the camshafts in step with the crankshaft and drives the water pump. Replace the belt and pump together.' },
  { id: 'lubrication', name: 'Oil system', area: 'engine', flow: true, parts: ['oil-filter', 'engine', 'turbo'], does: 'Oil passes through the filter, then reaches the engine bearings and the turbocharger.' },
  { id: 'air', name: 'Air intake and turbo', area: 'engine', flow: true, parts: ['air-filter', 'turbo', 'intercooler', 'egr-valve', 'engine'], does: 'Air is cleaned, squeezed by the turbocharger and cooled. The EGR valve adds some exhaust gas before the engine.' },
  { id: 'exhaust', name: 'Exhaust line', area: 'engine', flow: true, parts: ['exhaust', 'engine', 'turbo'], does: 'Exhaust gas leaves the engine, spins the turbocharger and goes out through the pipe and silencer.' },
  { id: 'fuel', name: 'Fuel system', area: 'engine', flow: true, parts: ['fuel-tank', 'diesel-filter', 'injectors', 'engine'], does: 'Fuel travels from the tank to the injectors, which spray it into the cylinders. A diesel also has a filter that traps water.' },
  { id: 'starting', name: 'Starting and charging', area: 'engine', flow: true, parts: ['battery', 'starter', 'glow-plugs', 'spark-plugs', 'engine', 'alternator'], does: 'The battery powers the starter, which turns the engine. Once it runs, the alternator charges the battery again.' },
  { id: 'drive', name: 'Clutch, gearbox and drive', area: 'engine', flow: true, parts: ['gearbox', 'engine', 'clutch', 'wheel-hubs', 'rims', 'tyres'], does: 'Power goes from the engine through the clutch and gearbox to the driveshafts, hubs and wheels.' },
  { id: 'gear-shift', name: 'Gear shift', area: 'engine', parts: ['gear-lever', 'gearbox', 'clutch'], does: 'Moving the gear knob pulls two cables. They turn the selector on the gearbox, which slides the gear you chose into place while the clutch is pressed.' },
  { id: 'climate', name: 'Air conditioning', area: 'engine', parts: ['ac-compressor', 'condenser', 'pollen-filter'], does: 'The compressor pumps refrigerant to the condenser, which sheds heat. Cabin air passes through the pollen filter.' },
  { id: 'front-brakes', name: 'Front brakes', area: 'wheels', flow: true, parts: ['brake-cylinder', 'calipers', 'brake-discs', 'wheel-hubs'], does: 'The pedal pushes brake fluid to the calipers, which clamp the pads onto the discs.' },
  { id: 'rear-brakes', name: 'Rear brakes', area: 'wheels', flow: true, parts: ['brake-cylinder', 'brake-shoes', 'drums', 'wheel-hubs'], does: 'Brake fluid pushes the shoes outwards against the drums. The handbrake uses the same shoes.' },
  { id: 'steering', name: 'Steering', area: 'wheels', flow: true, parts: ['steering', 'steering-rack', 'wheel-hubs', 'rims', 'tyres'], does: 'The steering wheel turns the rack, and the tie rods push the front wheels left or right.' },
  { id: 'front-suspension', name: 'Front suspension', area: 'wheels', parts: ['shocks', 'control-arms', 'stabiliser', 'wheel-hubs'], does: 'The arms guide the wheel, the spring and shock absorber cushion it, and the bar limits lean in corners.' },
  { id: 'rear-suspension', name: 'Rear suspension', area: 'wheels', parts: ['rear-axle', 'shocks', 'wheel-hubs'], does: 'One axle joins both rear wheels. Springs and shock absorbers cushion its movement.' },
  { id: 'wheel', name: 'Wheel', area: 'wheels', parts: ['rims', 'tyres', 'wheel-hubs'], does: 'The tyre sits on the rim, and the rim bolts to the hub.' },
  { id: 'front-body', name: 'Front body', area: 'body', parts: ['front-bumper', 'grille', 'headlights', 'fog-lamps', 'hood', 'fenders', 'horn'], does: 'The panels and lamps at the front of the car. Many of them come off together after a knock.' },
  { id: 'doors', name: 'Doors and glass', area: 'body', parts: ['front-doors', 'rear-doors', 'door-glass', 'mirrors'], does: 'The glass slides inside the doors, and the mirrors are fixed to the front doors.' },
  { id: 'wash-wipe', name: 'Wipers and washer', area: 'body', flow: true, parts: ['washer-tank', 'windshield', 'wipers'], does: 'The pump on the bottle sprays fluid on the glass and the wipers clear it.' },
  { id: 'rear-body', name: 'Rear body', area: 'body', parts: ['trunk', 'rear-window', 'tail-lights', 'rear-bumper'], does: 'The panels, glass and lamps at the back of the car.' },
  { id: 'cabin', name: 'Cabin', area: 'cabin', parts: ['seats', 'dashboard', 'steering', 'roof'], does: 'Everything you sit on, hold or look at inside the car.' },
]

/** Working order, where it differs from the order above. */
const ORDER: Record<string, string[]> = {
  exhaust: ['engine', 'turbo', 'exhaust'],
  drive: ['engine', 'clutch', 'gearbox', 'wheel-hubs', 'rims', 'tyres'],
}

/** The parts of an assembly that a car with this fuel has. Empty when the car has no such assembly. */
export function assemblyParts(assembly: Assembly, fuel?: Fuel): Part[] {
  const parts = partsFor(fuel)
  const found = (ORDER[assembly.id] ?? assembly.parts).flatMap((id) => parts.find((p) => p.id === id) ?? [])
  return found.length > 1 && found.some((p) => p.id === assembly.parts[0]) ? found : []
}

export const assembliesOf = (partId: string, fuel: Fuel) =>
  ASSEMBLIES.filter((a) => a.parts.includes(partId) && assemblyParts(a, fuel).length)
