export type Category = 'body' | 'cabin' | 'engine' | 'wheels'
export type Fuel = 'petrol' | 'diesel' | 'hybrid' | 'electric' | 'gas'

export const CATEGORIES: { id: Category; label: string }[] = [
  { id: 'body', label: 'Body' },
  { id: 'cabin', label: 'Cabin' },
  { id: 'engine', label: 'Engine' },
  { id: 'wheels', label: 'Wheels' },
]

export const FUELS: { id: Fuel; label: string }[] = [
  { id: 'petrol', label: 'Petrol' },
  { id: 'diesel', label: 'Diesel' },
  { id: 'hybrid', label: 'Hybrid' },
  { id: 'electric', label: 'Electric' },
  { id: 'gas', label: 'CNG or LPG' },
]

/** Due when either limit is reached. Where the advice gives a range, this uses the shorter end. */
export interface Interval {
  months?: number
  km?: number
}

export interface Part {
  id: string
  name: string
  category: Category
  /** Usual number on a car. */
  qty: number
  does: string
  signs: [string, string, string]
  check: string
  /** Missing for parts that are only checked when something happens. */
  every?: Interval
  /** Missing for parts that every car has. */
  fuels?: Fuel[]
}

type Row = [id: string, name: string, qty: number, does: string, signs: Part['signs'], check: string, every?: Interval, fuels?: Fuel[]]

const rows = (category: Category, list: Row[]): Part[] =>
  list.map(([id, name, qty, does, signs, check, every, fuels]) => ({ id, name, category, qty, does, signs, check, every, fuels }))

export const PARTS: Part[] = [
  ...rows('body', [
    ['hood', 'Hood', 1, 'Covers the engine bay and folds in a controlled way in a front impact.', ['Uneven gaps along the fenders', 'Latch needs a second push to close', 'Paint bubbling at the front edge'], 'Latch and hinges at every service', { months: 12, km: 10000 }],
    ['front-bumper', 'Front bumper', 1, 'Takes light knocks and guides air to the radiator.', ['Sags at one corner', 'Broken clips at the fender', 'Rubs the tyre on full lock'], 'Clips and brackets after any knock', undefined],
    ['grille', 'Radiator grille', 1, 'Lets cooling air in and keeps road debris out.', ['Broken slats', 'Peeling chrome', 'Rattle at speed'], 'Clear leaves and insects at every wash', undefined],
    ['headlights', 'Headlights', 2, 'Light the road ahead and make the car visible to others.', ['Cloudy or yellow lens', 'Moisture inside the unit', 'Beam sits too high or too low'], 'Bulbs monthly, beam aim once a year', { months: 1 }],
    ['fog-lamps', 'Fog lamps', 2, 'Light the road edge close to the car in fog and heavy rain.', ['Cracked lens from stones', 'One side out', 'Water inside'], 'Before the rainy season', undefined],
    ['fenders', 'Front fenders', 2, 'Cover the front wheels and carry the bumper edge.', ['Rust on the arch lip', 'Uneven door gap', 'Loose inner liner'], 'Arch lips for rust once a year', { months: 12 }],
    ['windshield', 'Windshield', 1, 'Shields the cabin and adds stiffness to the roof.', ['Chips in the driver’s line of sight', 'A crack that is growing', 'Wind noise or water at the seal'], 'Repair chips as soon as they appear', undefined],
    ['wipers', 'Wiper blades', 2, 'Clear rain and dirt from the windshield.', ['Streaks or missed bands', 'Squeaking or juddering', 'Split rubber edge'], 'Replace every 6 to 12 months', { months: 6 }],
    ['roof', 'Roof and headliner', 1, 'Closes the top of the cabin and ties the pillars together.', ['Water marks on the headliner', 'Dents that hold water', 'Sagging fabric'], 'Seals once a year', { months: 12 }],
    ['front-doors', 'Front doors', 2, 'Give access to the front seats and protect them from the side.', ['Door drops when opened', 'Rattle over bumps', 'Damp carpet after rain'], 'Hinges, seals and locks once a year', { months: 12 }],
    ['rear-doors', 'Rear doors', 2, 'Give access to the rear seats and hold the child locks.', ['Child lock does not engage', 'Rattle over bumps', 'Stiff handle'], 'Hinges, seals and locks once a year', { months: 12 }],
    ['door-glass', 'Door glass', 4, 'Seals the side of the cabin and slides into the door.', ['Slow or crooked travel', 'Scratches running up the glass', 'Whistling at speed'], 'Runners and seals once a year', { months: 12 }],
    ['mirrors', 'Door mirrors', 2, 'Show the lanes beside and behind the car.', ['Vibrating image at speed', 'Glass will not adjust', 'Broken trim or cover'], 'Glass, trim and motor at every service', { months: 12, km: 10000 }],
    ['rear-window', 'Rear window', 1, 'Gives the rear view and carries the demister lines.', ['Demister leaves foggy bands', 'Chips at the edge', 'Leaks at the seal'], 'Demister once a year', { months: 12 }],
    ['trunk', 'Trunk lid or tailgate', 1, 'Closes the luggage space and holds the rear plate.', ['Will not stay open', 'Water in the spare wheel well', 'Lock needs a slam'], 'Seal and gas struts once a year', { months: 12 }],
    ['tail-lights', 'Tail lights', 2, 'Warn drivers behind when you brake, turn or slow down.', ['One side dimmer than the other', 'Fast clicking indicator', 'Cracked lens'], 'All bulbs once a month', { months: 1 }],
    ['rear-bumper', 'Rear bumper', 1, 'Takes parking knocks and protects the rear panel.', ['Loose at the wheel arch', 'Cracks at the clips', 'Parking sensor dropouts'], 'Clips and brackets after any knock', undefined],
  ]),
  ...rows('cabin', [
    ['seats', 'Seats', 5, 'Hold everyone in position and work with the belts and airbags.', ['Seat moves on its rail', 'Airbag warning light', 'Collapsed side bolster'], 'Rails and belt anchors once a year', { months: 12 }],
    ['dashboard', 'Dashboard and dials', 1, 'Carries the instruments, vents and passenger airbag.', ['Warning light stays on', 'Rattle behind the trim', 'Weak air from the vents'], 'Scan warning lights as they appear', undefined],
    ['steering', 'Steering wheel', 1, 'Turns your input into movement at the front wheels.', ['Free play before the wheels respond', 'Clunk when turning', 'Wheel off-centre on a straight road'], 'Play and joints at every service', { months: 12, km: 10000 }],
    ['pollen-filter', 'Pollen filter', 1, 'Cleans the air that enters the cabin.', ['Weak air from the vents', 'Musty smell', 'Windows mist up easily'], 'Replace every 15,000 km or once a year', { months: 12, km: 15000 }],
  ]),
  ...rows('engine', [
    ['engine', 'Engine', 1, 'Burns fuel and air to make the power that moves the car.', ['Oil warning light', 'Knocking when cold', 'Blue or white exhaust smoke'], 'Oil and filter every 10,000 to 15,000 km', { months: 12, km: 10000 }, ['petrol', 'diesel', 'hybrid', 'gas']],
    ['spark-plugs', 'Spark plugs', 4, 'Ignite the fuel and air mixture in each cylinder.', ['Rough idle', 'Hesitation when accelerating', 'Higher fuel use'], 'Replace every 40,000 to 60,000 km', { km: 40000 }, ['petrol', 'hybrid', 'gas']],
    ['battery', 'Battery', 1, 'Powers the electrics and starts the car.', ['Slow cranking', 'White powder on the terminals', 'Swollen case'], 'Test every year after year three', { months: 12 }],
    ['alternator', 'Alternator', 1, 'Charges the battery and runs the electrics while you drive.', ['Battery light while driving', 'Lights dim at idle', 'Whining from the belt side'], 'Charging voltage at every service', { months: 12, km: 10000 }, ['petrol', 'diesel', 'gas']],
    ['air-filter', 'Air filter', 1, 'Keeps dust out of the engine’s intake air.', ['Grey, clogged pleats', 'Sluggish acceleration', 'Whistling from the intake'], 'Replace every 15,000 to 30,000 km', { km: 15000 }, ['petrol', 'diesel', 'hybrid', 'gas']],
    ['radiator', 'Radiator and fans', 1, 'Sheds heat by passing hot coolant through thin fins.', ['Temperature gauge climbs in traffic', 'Coolant under the car', 'Bent or blocked fins'], 'Coolant level monthly', { months: 1 }],
    ['gearbox', 'Gearbox and driveshafts', 1, 'Sends power to the driven wheels at the right speed.', ['Slipping or late shifts', 'Clicking on full lock', 'Oil spots under the front'], 'Joint boots at every service', { months: 12, km: 10000 }],
    ['exhaust', 'Exhaust system', 1, 'Cleans the exhaust gas, quiets it and carries it to the rear.', ['Louder than usual', 'Rattle underneath at idle', 'Fumes in the cabin'], 'Mounts and joints once a year', { months: 12 }, ['petrol', 'diesel', 'hybrid', 'gas']],
    ['oil-filter', 'Oil filter', 1, 'Catches metal and soot before the oil reaches the bearings.', ['Oil warning light', 'Oil leaking at the housing', 'No record of the last change'], 'Replace with every oil change', { months: 12, km: 15000 }, ['petrol', 'diesel', 'hybrid', 'gas']],
    ['timing-belt', 'Timing belt', 1, 'Keeps the valves in step with the pistons. Some engines use a chain instead.', ['Often no warning at all', 'Cracked or frayed edges', 'Ticking from the belt cover'], 'Replace by 90,000 km or 5 years if yours has a belt', { months: 60, km: 90000 }, ['diesel']],
    ['water-pump', 'Water pump', 1, 'Moves coolant around the engine.', ['Coolant drips at the belt end', 'Whine that rises with revs', 'Engine runs hot'], 'Replace with the timing belt', undefined, ['petrol', 'diesel', 'hybrid', 'gas']],
    ['diesel-filter', 'Diesel filter', 1, 'Removes dirt and water before the fuel reaches the injectors.', ['Hard starting', 'Loss of power uphill', 'Water in fuel light'], 'Replace every 15,000 to 30,000 km', { months: 12, km: 15000 }, ['diesel']],
    ['injectors', 'Injectors', 4, 'Spray a fine mist of fuel into each cylinder.', ['Rough idle', 'Black, oily marks around the injector', 'More smoke or fuel use'], 'Look for leaks at every service', undefined, ['petrol', 'diesel', 'hybrid', 'gas']],
    ['glow-plugs', 'Glow plugs', 4, 'Heat the cylinders so a cold diesel can start.', ['Slow start on cold mornings', 'White smoke at start-up', 'Glow plug light flashes'], 'Test when cold starts get slow', undefined, ['diesel']],
    ['turbo', 'Turbocharger', 1, 'Uses exhaust gas to push more air into the engine.', ['Whistling or siren noise', 'Blue smoke when accelerating', 'Sudden loss of power'], 'Hoses and oil leaks at every service', undefined, ['petrol', 'diesel', 'hybrid', 'gas']],
    ['intercooler', 'Intercooler', 1, 'Cools the air from the turbocharger before it enters the engine.', ['Oily film on the hoses', 'Weak pull', 'Hissing under load'], 'Hoses and clips when power drops', undefined, ['petrol', 'diesel', 'hybrid', 'gas']],
    ['egr-valve', 'EGR valve', 1, 'Sends some exhaust gas back in to cut emissions.', ['Engine light on', 'Jerky at low speed', 'Black smoke'], 'Clean when it clogs with soot', undefined, ['petrol', 'diesel', 'hybrid']],
    ['starter', 'Starter motor', 1, 'Spins the engine until it fires.', ['Single click and no crank', 'Grinding when starting', 'Works only sometimes'], 'Test the battery first, then the starter', undefined, ['petrol', 'diesel', 'gas']],
    ['gear-lever', 'Gear lever and knob', 1, 'Moves two cables that select the gears in the gearbox.', ['Gears are hard to find', 'Lever feels loose or sloppy', 'Lever pops out of gear'], 'Movement through all gears every 30,000 km', { km: 30000 }, ['petrol', 'diesel', 'gas']],
    ['clutch', 'Clutch and flywheel', 1, 'Connect the engine to a manual gearbox.', ['Revs rise but speed does not', 'Heavy or shaking pedal', 'Rattle at idle that stops with the pedal down'], 'By wear, often after 100,000 km', undefined, ['petrol', 'diesel', 'gas']],
    ['ac-compressor', 'AC compressor', 1, 'Pumps refrigerant around the air conditioning.', ['Weak cooling', 'Loud click or grinding', 'Oily marks on the pipes'], 'Run the AC at least once a month', undefined],
    ['condenser', 'AC condenser', 1, 'Sheds heat from the air conditioning at the front of the car.', ['Cools only while moving', 'Bent or blocked fins', 'Oily patch on the front face'], 'Clear leaves and insects once a year', { months: 12 }],
    ['coolant-tank', 'Coolant tank', 1, 'Holds spare coolant and lets it expand when hot.', ['Level drops between checks', 'Cracks or crust at the seams', 'Brown or oily coolant'], 'Level monthly, with the engine cold', { months: 1 }],
    ['washer-tank', 'Washer bottle', 1, 'Holds the fluid that cleans the windshield.', ['Pump runs but nothing sprays', 'Wet patch behind the bumper', 'Washer light on'], 'Top up once a month', { months: 1 }],
    ['horn', 'Horn', 1, 'Warns other people on the road.', ['Weak or hoarse sound', 'Works only sometimes', 'No sound at all'], 'Test once a month', { months: 1 }],
    ['fuel-tank', 'Fuel tank', 1, 'Stores the fuel under the rear seat.', ['Smell of fuel', 'Damp patch under the car', 'Gauge reads wrong'], 'Straps and pipes once a year', { months: 12 }, ['petrol', 'diesel', 'hybrid', 'gas']],
  ]),
  ...rows('wheels', [
    ['rims', 'Alloy wheels', 4, 'Carry the tyres and bolt the car to its hubs.', ['Vibration through the steering', 'Slow loss of air', 'Cracks or bent lips'], 'Wheel bolt torque after any wheel change', undefined],
    ['tyres', 'Tyres', 4, 'Provide all of the car’s grip on the road.', ['Tread close to the wear bars', 'Bulge in the sidewall', 'Uneven wear across the tread'], 'Pressure monthly, tread at every service', { months: 1 }],
    ['brake-discs', 'Front brake discs', 2, 'Spin with the wheel and turn speed into heat when clamped.', ['Pedal pulses under braking', 'Deep grooves', 'A raised lip at the edge'], 'Thickness at every service', { months: 12, km: 10000 }],
    ['calipers', 'Brake calipers and pads', 2, 'Press the pads against the disc to slow the wheel.', ['Squealing or grinding', 'Car pulls to one side', 'Less than 3 mm of pad left'], 'Pad thickness at every service', { months: 12, km: 10000 }],
    ['drums', 'Rear brake drums', 2, 'House the rear brake shoes, on cars that have drums.', ['Handbrake lever travels too far', 'Scraping from the rear', 'Fluid on the inner wheel'], 'Clean and adjust every 30,000 km', { km: 30000 }],
    ['shocks', 'Shock absorbers', 4, 'Control the springs so the tyres stay on the road.', ['Car keeps bouncing after a bump', 'Oil on the damper body', 'Nose dives under braking'], 'Inspect every 20,000 km', { km: 20000 }],
    ['brake-shoes', 'Rear brake shoes', 4, 'Press outwards against the drum to slow the rear wheels.', ['Handbrake lever travels too far', 'Scraping from the rear', 'Car rolls on a slope'], 'Thickness every 30,000 km', { km: 30000 }],
    ['brake-cylinder', 'Brake servo and master cylinder', 1, 'Turn your foot pressure into brake pressure at all four wheels.', ['Pedal sinks slowly', 'Pedal is suddenly hard', 'Fluid level drops'], 'Replace the fluid every 2 years', { months: 24, km: 30000 }],
    ['wheel-hubs', 'Wheel hubs and bearings', 4, 'Let the wheels spin freely and hold them in line.', ['Hum that rises with speed', 'Wheel wobbles when lifted', 'ABS light on'], 'Play and noise at every service', { months: 12, km: 10000 }],
    ['control-arms', 'Front control arms', 2, 'Hold the front wheels in place as they move up and down.', ['Knock over small bumps', 'Car wanders', 'Inner edge of the tyre wears'], 'Bushes and ball joints every 20,000 km', { km: 20000 }],
    ['stabiliser', 'Stabiliser bar', 1, 'Stops the body leaning too far in corners.', ['Rattle over rough roads', 'More lean in bends', 'Split rubber mounts'], 'Links and bushes every 20,000 km', { km: 20000 }],
    ['steering-rack', 'Steering rack and tie rods', 1, 'Turns the front wheels when you turn the steering wheel.', ['Play in the steering', 'Torn rubber boots', 'Uneven front tyre wear'], 'Boots and joints at every service', { months: 12, km: 10000 }],
    ['rear-axle', 'Rear axle', 1, 'Joins the rear wheels and lets them move with the road.', ['Creak from the rear', 'Uneven rear tyre wear', 'Car feels loose in bends'], 'Bushes every 40,000 km', { km: 40000 }],
  ]),
]

export const partById = (id: string) => PARTS.find((p) => p.id === id)
export const partsFor = (fuel?: Fuel) => PARTS.filter((p) => !fuel || !p.fuels || p.fuels.includes(fuel))
