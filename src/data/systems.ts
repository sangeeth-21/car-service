/** How the parts of an assembly are joined: the pipes, hoses, wires and cables, and where they end. All sizes are in metres. */
type V3 = [number, number, number]

/** An end on a part: the part's id, the place on it and the direction the pipe leaves in. An empty id is a place in the scene. */
export type End = [part: string, at: V3, out: V3]
export interface Run { from: End; to: End; via?: V3[] }

/** hose: rubber with clamps. pipe: metal with nuts. duct: wide plastic. wire: loom with plugs. power: thick cable. cable: pulled by hand or foot. shaft: turning rod. fit: these parts bolt together. */
export type LinkKind = 'hose' | 'pipe' | 'duct' | 'wire' | 'power' | 'cable' | 'shaft' | 'fit'

export interface Link {
  id: string
  name: string
  does: string
  kind: LinkKind
  /** Radius, where it differs from the usual one for its kind. */
  r?: number
  runs: Run[]
}

export interface System {
  /** Where the camera starts. */
  az: number
  el: number
  /** Place of each part: x, y, z and a turn around the upright axis. */
  place: Record<string, [x: number, y: number, z: number, turn?: number]>
  links: Link[]
  /** Where to put the name of a part that comes in pairs. */
  names?: Record<string, V3>
}

const { PI } = Math
const X: V3 = [1, 0, 0], NX: V3 = [-1, 0, 0], Y: V3 = [0, 1, 0], NY: V3 = [0, -1, 0], Z: V3 = [0, 0, 1], NZ: V3 = [0, 0, -1]
const ENGINE = 'engine'
const BORES = [-0.135, -0.045, 0.045, 0.135]
const fit = (id: string, name: string, does: string, ...runs: [string, V3, string, V3][]): Link =>
  ({ id, name, does, kind: 'fit', runs: runs.map(([a, p, b, q]) => ({ from: [a, p, X], to: [b, q, X] })) })

export const SYSTEMS: Record<string, System> = {
  cooling: {
    az: 0.12, el: 0.22,
    place: { [ENGINE]: [-0.42, 0, 0], 'water-pump': [-0.95, 0.02, 0.02], 'coolant-tank': [0.02, 0.5, 0.05], radiator: [0.75, -0.02, 0, PI] },
    links: [
      { id: 'top', name: 'Top radiator hose', kind: 'hose', does: 'Carries hot coolant from the cylinder head to the radiator.', runs: [{ from: [ENGINE, [0.292, 0.135, 0.02], X], to: ['radiator', [0.322, 0.138, 0.004], NZ] }] },
      { id: 'bottom', name: 'Bottom radiator hose', kind: 'hose', does: 'Brings cooled coolant back to the thermostat housing.', runs: [{ from: ['radiator', [0.322, -0.157, 0.004], NZ], to: [ENGINE, [0.2, -0.03, 0.19], Z] }] },
      { id: 'tank', name: 'Coolant tank hose', kind: 'hose', r: 0.0125, does: 'Lets coolant move between the tank and the engine as it expands and shrinks.', runs: [{ from: ['coolant-tank', [0.088, -0.046, 0], X], to: [ENGINE, [0.164, -0.005, 0.19], Z], via: [[0.17, 0.4, 0.14], [0.08, 0.2, 0.26]] }] },
      { id: 'engine-end', name: 'Engine connection', kind: 'fit', does: 'The thermostat housing on the block. The bottom hose and the tank hose both end here, and the pump draws from it. The heater and the EGR cooler have smaller hoses of their own, which are not drawn.', runs: [{ from: [ENGINE, [0.19, -0.02, 0.155], Z], to: [ENGINE, [0.19, -0.02, 0.16], Z] }] },
      { id: 'vent', name: 'Vent hose', kind: 'hose', r: 0.0062, does: 'Thin hose that takes air bubbles from the radiator back to the tank.', runs: [{ from: ['radiator', [0.322, 0.186, 0.045], Y], to: ['coolant-tank', [0.1, 0.03, 0], X] }] },
      { id: 'sensor', name: 'Temperature sensor wire', kind: 'wire', does: 'Tells the engine computer how hot the coolant is.', runs: [{ from: [ENGINE, [0.235, 0.186, -0.02], Y], to: ['', [-0.42, 0.52, -0.05], Y] }] },
      fit('pump-seat', 'Pump seat', 'The pump bolts straight onto the block here, so no hose is needed. It is shown apart to make it easier to see.', ['water-pump', [0.045, 0, 0], ENGINE, [-0.235, 0.02, -0.02]]),
    ],
  },
  timing: {
    az: -0.75, el: 0.2,
    place: { 'timing-belt': [-0.5, 0.05, 0], 'water-pump': [-0.12, 0.02, -0.02], [ENGINE]: [0.5, 0, 0] },
    links: [
      fit('pump-wheel', 'Pump wheel', 'The toothed wheel of the pump sits inside the belt.', ['timing-belt', [0.015, -0.03, -0.07], 'water-pump', [-0.045, 0, 0]]),
      fit('pump-seat', 'Pump seat', 'The pump bolts to the block, with a seal around it.', ['water-pump', [0.045, 0, 0], ENGINE, [-0.262, 0.02, -0.07]]),
      fit('cam-end', 'Camshaft end', 'The top wheel bolts to the camshaft.', ['timing-belt', [0.015, 0.15, 0], ENGINE, [-0.262, 0.17, 0]]),
      fit('crank-end', 'Crankshaft end', 'The bottom wheel is fixed to the crankshaft, which drives the belt.', ['timing-belt', [0.015, -0.16, 0], ENGINE, [-0.262, -0.11, 0]]),
    ],
  },
  lubrication: {
    az: 2.6, el: 0.2,
    place: { [ENGINE]: [0, 0, 0], turbo: [-0.62, 0.06, -0.1], 'oil-filter': [0.52, 0.12, 0] },
    links: [
      { id: 'feed', name: 'Oil feed pipe', kind: 'pipe', r: 0.0045, does: 'Brings clean oil under pressure to the turbocharger bearing.', runs: [{ from: [ENGINE, [-0.15, 0.03, -0.106], NZ], to: ['turbo', [0.012, 0.05, 0], Y] }] },
      { id: 'return', name: 'Oil return pipe', kind: 'pipe', r: 0.0095, does: 'Lets the oil run back down into the sump.', runs: [{ from: ['turbo', [0.012, -0.045, 0], NY], to: [ENGINE, [-0.13, -0.15, -0.115], NZ] }] },
      { id: 'pressure', name: 'Oil pressure switch wire', kind: 'wire', does: 'Turns on the oil warning light when pressure is too low.', runs: [{ from: [ENGINE, [0.17, 0.05, -0.106], NZ], to: ['', [0.3, 0.42, -0.2], Y] }] },
      fit('filter-seat', 'Filter housing', 'The filter drops into its housing on the front of the engine, next to the oil cooler.', ['oil-filter', [-0.03, 0, 0], ENGINE, [0.24, -0.02, 0.1]]),
    ],
  },
  air: {
    az: 0.25, el: 0.22,
    place: { [ENGINE]: [-0.5, 0.05, 0], turbo: [0.34, 0.0, 0], 'air-filter': [0.98, 0.26, 0], intercooler: [0.1, -0.42, 0.05, PI], 'egr-valve': [-0.02, 0.5, 0, PI] },
    links: [
      { id: 'intake', name: 'Intake duct', kind: 'duct', does: 'Clean air from the filter box to the turbocharger.', runs: [{ from: ['air-filter', [-0.19, -0.085, 0], NX], to: ['turbo', [0.1, -0.008, 0], X] }] },
      { id: 'boost', name: 'Hot boost pipe', kind: 'duct', r: 0.024, does: 'Squeezed, hot air from the turbocharger to the intercooler.', runs: [{ from: ['turbo', [0.056, 0.1, -0.055], Y], to: ['intercooler', [-0.255, -0.035, -0.085], NZ], via: [[0.42, 0.26, 0.1], [0.52, 0.02, 0.24], [0.5, -0.28, 0.25]] }] },
      { id: 'charge', name: 'Cold charge pipe', kind: 'duct', r: 0.024, does: 'Cooled air from the intercooler to the throttle.', runs: [{ from: ['intercooler', [0.255, 0.035, -0.085], NZ], to: [ENGINE, [0.225, 0.075, 0.185], X], via: [[-0.13, -0.2, 0.28]] }] },
      { id: 'egr-in', name: 'Exhaust gas pipe', kind: 'pipe', r: 0.014, does: 'Takes some exhaust gas from the manifold to the EGR valve.', runs: [{ from: [ENGINE, [0.165, 0.095, -0.15], X], to: ['egr-valve', [-0.091, 0, 0], NX], via: [[0.12, 0.3, -0.12]] }] },
      { id: 'egr-out', name: 'Gas to intake', kind: 'pipe', r: 0.014, does: 'Returns that gas to the intake manifold. On this engine it passes through the cylinder head.', runs: [{ from: ['egr-valve', [0.06, -0.004, 0], X], to: [ENGINE, [0.12, 0.158, 0.12], Y] }] },
      { id: 'egr-wire', name: 'EGR valve wire', kind: 'wire', does: 'The engine computer opens and closes the valve.', runs: [{ from: ['egr-valve', [0.06, 0.068, 0], X], to: ['', [-0.45, 0.62, 0], NX] }] },
    ],
  },
  exhaust: {
    az: 0.3, el: 0.28,
    place: { [ENGINE]: [-1.35, 0.42, 0], turbo: [-0.72, 0.32, 0.02], exhaust: [0.72, -0.2, 0, -PI / 2] },
    links: [
      { id: 'manifold', name: 'Exhaust manifold outlet', kind: 'pipe', r: 0.024, does: 'Hot gas from all four cylinders to the turbocharger.', runs: [{ from: [ENGINE, [0.165, 0.095, -0.15], X], to: ['turbo', [-0.045, -0.1, 0.056], NY], via: [[-1.02, 0.3, 0.02], [-0.88, 0.08, 0.08]] }] },
      { id: 'down', name: 'Down pipe', kind: 'pipe', r: 0.025, does: 'Used gas from the turbocharger to the catalytic converter.', runs: [{ from: ['turbo', [-0.1, -0.008, 0], NX], to: ['exhaust', [-0.12, 0.206, 1.18], Y] }] },
      { id: 'probe', name: 'Exhaust sensor wire', kind: 'wire', does: 'Reports on the exhaust gas to the engine computer.', runs: [{ from: ['exhaust', [0.16, 0.1, 0.84], Y], to: ['', [0.15, 0.42, 0.1], Y] }] },
    ],
  },
  fuel: {
    az: 0.3, el: 0.3,
    place: { 'fuel-tank': [-0.75, -0.2, 0, PI], 'diesel-filter': [-0.1, 0.22, 0], injectors: [0.72, 0.5, 0.0], [ENGINE]: [0.72, -0.1, 0] },
    links: [
      { id: 'feed', name: 'Fuel feed line', kind: 'pipe', r: 0.0055, does: 'The pump in the tank pushes diesel forward to the filter.', runs: [{ from: ['fuel-tank', [0.196, 0.096, -0.16], NZ], to: ['diesel-filter', [-0.022, 0.085, 0.012], Y] }] },
      { id: 'return', name: 'Fuel return line', kind: 'pipe', r: 0.0045, does: 'Fuel that is not used flows back to the tank.', runs: [{ from: [ENGINE, [-0.21, 0.075, 0.13], NX], to: ['fuel-tank', [0.216, 0.096, -0.16], NZ], via: [[0.3, -0.12, 0.25], [-0.3, -0.16, 0.36]] }] },
      { id: 'clean', name: 'Clean fuel line', kind: 'hose', r: 0.0065, does: 'Filtered diesel from the filter to the high-pressure pump.', runs: [{ from: ['diesel-filter', [0.018, 0.083, 0.03], Y], to: [ENGINE, [-0.21, 0.045, 0.12], NX], via: [[0.12, 0.42, 0.06], [0.28, 0.12, 0.13]] }] },
      { id: 'high', name: 'High-pressure pipes', kind: 'pipe', r: 0.0034, does: 'One steel pipe from the common rail to each injector. Never open these with the engine running.', runs: BORES.map((x) => ({ from: [ENGINE, [x + 0.018, 0.247, 0.102], Y] as End, to: ['injectors', [x, 0.02, 0.031], [0, 0.62, 0.78]] as End })) },
      { id: 'leak', name: 'Leak-off hose', kind: 'hose', r: 0.0032, does: 'Collects the spare fuel from the injectors.', runs: [{ from: ['injectors', [-0.157, 0.043, 0], NX], to: ['', [0.32, 0.62, 0], NX] }] },
      { id: 'signal', name: 'Injector wires', kind: 'wire', does: 'The engine computer fires each injector through its own plug.', runs: BORES.map((x) => ({ from: ['injectors', [x + 0.043, 0.044, 0], X] as End, to: ['', [1.12, 0.74, 0], X] as End, via: [[0.72 + x + 0.08, 0.64, 0.01]] as V3[] })) },
    ],
  },
  starting: {
    az: 0.25, el: 0.25,
    place: { battery: [-0.85, 0.05, 0, -PI / 2], starter: [-0.1, -0.3, 0.05], alternator: [-0.1, 0.32, 0], 'glow-plugs': [0.75, 0.5, 0], 'spark-plugs': [0.75, 0.5, 0], [ENGINE]: [0.75, -0.08, 0] },
    links: [
      { id: 'main', name: 'Main positive cable', kind: 'power', does: 'Thick red cable that carries the starting current from the battery to the starter.', runs: [{ from: ['battery', [0.046, 0.082, 0.108], Y], to: ['starter', [-0.077, 0.062, 0.012], NX], via: [[-0.66, 0.36, 0.1], [-0.48, 0.0, 0.14]] }] },
      { id: 'charge', name: 'Charging cable', kind: 'power', r: 0.0055, does: 'Sends current from the alternator back to the battery.', runs: [{ from: ['alternator', [0.078, 0.036, 0], X], to: ['battery', [0.046, 0.09, 0.108], Y], via: [[0.06, 0.52, 0], [-0.4, 0.54, 0.02]] }] },
      { id: 'earth', name: 'Earth cable', kind: 'power', does: 'Black cable that closes the circuit through the engine and body.', runs: [{ from: ['battery', [0.046, 0.082, -0.108], Y], to: [ENGINE, [-0.17, -0.13, 0.112], Z], via: [[-0.7, 0.16, 0.2], [-0.56, -0.38, 0.22], [0.1, -0.52, 0.26]] }] },
      { id: 'trigger', name: 'Start signal wire', kind: 'wire', does: 'Tells the starter to turn when you use the key.', runs: [{ from: ['starter', [-0.055, 0.102, 0], Y], to: ['', [-0.3, 0.12, 0], NX] }] },
      { id: 'glow', name: 'Glow plug wires', kind: 'wire', does: 'Power for the glow plugs from their control unit.', runs: BORES.map((x) => ({ from: ['glow-plugs', [x, 0.044, 0], Y] as End, to: ['', [0.38, 0.72, 0], NX] as End })) },
      { id: 'ignition', name: 'Ignition wires', kind: 'wire', does: 'High voltage from the ignition coils to the spark plugs.', runs: BORES.map((x) => ({ from: ['spark-plugs', [x, 0.044, 0], Y] as End, to: ['', [0.38, 0.76, 0], NX] as End })) },
      fit('starter-seat', 'Starter seat', 'Two bolts hold the starter to the gearbox end of the engine.', ['starter', [0.14, 0, 0], ENGINE, [0.05, -0.1, 0.12]]),
      fit('plug-seat', 'Glow plug seats', 'Each glow plug screws into the cylinder head.', ...BORES.map((x) => ['glow-plugs', [x, -0.08, 0], ENGINE, [x, 0.265, 0]] as [string, V3, string, V3])),
    ],
  },
  drive: {
    az: 0.5, el: 0.25,
    place: { [ENGINE]: [-1.35, 0.25, 0], clutch: [-0.78, 0.14, 0], gearbox: [-0.1, 0.1, -0.09], 'wheel-hubs': [0.98, 0.08, -0.15], rims: [1.32, 0.08, -0.15], tyres: [1.7, 0.08, -0.15] },
    links: [
      fit('flywheel', 'Flywheel bolts', 'The flywheel bolts to the end of the crankshaft.', [ENGINE, [0.24, -0.11, 0], 'clutch', [-0.11, 0, 0]]),
      fit('spline', 'Input shaft', 'The splined shaft of the gearbox slides into the clutch disc.', ['clutch', [0.14, 0, 0], 'gearbox', [0.08, 0.045, 0.095]]),
      { id: 'release', name: 'Clutch fluid pipe', kind: 'pipe', r: 0.004, does: 'Fluid from the clutch pedal moves the release lever.', runs: [{ from: ['gearbox', [0.18, 0.18, 0.095], Y], to: ['', [-0.2, 0.62, -0.1], Y] }] },
      fit('axle', 'Driveshaft end', 'The splined end of the driveshaft passes through the hub and is held by a large nut.', ['gearbox', [0.745, -0.02, -0.06], 'wheel-hubs', [-0.05, 0, 0]]),
      fit('studs', 'Wheel bolts', 'Five bolts hold the wheel to the hub.', ['wheel-hubs', [0.095, 0, 0], 'rims', [-0.09, 0, 0]], ['rims', [0.09, 0, 0], 'tyres', [-0.1, 0, 0]]),
    ],
  },
  'gear-shift': {
    az: 0.35, el: 0.32,
    place: { 'gear-lever': [0.72, 0.2, 0.05, -PI / 2], gearbox: [-0.25, 0, 0, -0.5], clutch: [-0.98, 0.1, 0.12, -0.5] },
    links: [
      { id: 'gear-cable', name: 'Gear cable', kind: 'cable', does: 'Moves when you push the lever forwards or back. It picks the gear.', runs: [{ from: ['gear-lever', [-0.022, 0.004, 0.13], Z], to: ['gearbox', [0.25, 0.223, -0.04], NZ] }] },
      { id: 'gate-cable', name: 'Gate cable', kind: 'cable', does: 'Moves when you push the lever left or right. It picks the pair of gears.', runs: [{ from: ['gear-lever', [0.022, 0.004, 0.13], Z], to: ['gearbox', [0.316, 0.193, -0.04], NZ] }] },
      { id: 'release', name: 'Clutch fluid pipe', kind: 'pipe', r: 0.004, does: 'Fluid from the clutch pedal moves the release lever, which frees the gearbox while you change gear.', runs: [{ from: ['gearbox', [0.18, 0.18, 0.095], Y], to: ['', [-0.55, 0.5, -0.1], Y] }] },
      { id: 'reverse-light', name: 'Reversing light wire', kind: 'wire', does: 'Switches on the white light at the back when you select reverse.', runs: [{ from: ['gearbox', [0.29, 0.15, 0.125], Z], to: ['', [0.3, 0.5, 0.1], Y] }] },
      fit('spline', 'Input shaft', 'The splined shaft of the gearbox slides into the clutch disc.', ['clutch', [0.14, 0, 0], 'gearbox', [0.08, 0.045, 0.095]]),
    ],
  },
  climate: {
    az: 0.3, el: 0.25,
    place: { 'ac-compressor': [-0.45, -0.12, 0], condenser: [0.4, 0, 0], 'pollen-filter': [-0.4, 0.42, -0.05] },
    links: [
      { id: 'high', name: 'High-pressure hose', kind: 'hose', r: 0.008, does: 'Hot refrigerant gas from the compressor to the condenser.', runs: [{ from: ['ac-compressor', [0.03, 0.088, 0.012], Y], to: ['condenser', [-0.335, 0.19, -0.05], NZ], via: [[-0.36, 0.12, 0.06], [-0.12, 0.26, 0]] }] },
      { id: 'liquid', name: 'Liquid pipe', kind: 'pipe', r: 0.005, does: 'Cooled, liquid refrigerant to the evaporator behind the dashboard.', runs: [{ from: ['condenser', [-0.36, 0.16, -0.05], NZ], to: ['', [0.12, 0.5, -0.25], Y] }] },
      { id: 'low', name: 'Low-pressure hose', kind: 'hose', r: 0.0105, does: 'Cold gas from the evaporator back to the compressor.', runs: [{ from: ['', [0.02, 0.5, -0.25], Y], to: ['ac-compressor', [0.03, 0.088, -0.012], Y], via: [[-0.08, 0.2, -0.16], [-0.38, 0.12, -0.08]] }] },
      { id: 'coil', name: 'Compressor wire', kind: 'wire', does: 'Switches the compressor on and sets how hard it works.', runs: [{ from: ['ac-compressor', [0.1, 0.03, 0.03], X], to: ['', [-0.2, -0.3, 0.05], NY] }] },
    ],
  },
  'front-brakes': {
    az: 0.45, el: 0.25,
    place: { 'brake-cylinder': [-0.75, 0.2, -0.05], calipers: [0.0, 0, 0], 'brake-discs': [0.34, 0, 0], 'wheel-hubs': [0.72, 0, 0] },
    links: [
      { id: 'pipe', name: 'Brake pipe and hose', kind: 'pipe', r: 0.0036, does: 'Carries brake fluid to the caliper. The last part is a flexible hose, so the wheel can move.', runs: [{ from: ['brake-cylinder', [0.078, -0.07, 0.035], NY], to: ['calipers', [-0.084, 0.024, -0.111], NX] }] },
      { id: 'other', name: 'Pipe to the other wheels', kind: 'pipe', r: 0.0036, does: 'The second circuit works even if the first one leaks.', runs: [{ from: ['brake-cylinder', [0.078, -0.07, 0.085], NY], to: ['', [-0.5, -0.28, 0.1], NY] }] },
      { id: 'vacuum', name: 'Vacuum hose', kind: 'hose', r: 0.0085, does: 'Vacuum from the pump on the engine makes the pedal light.', runs: [{ from: ['brake-cylinder', [0.13, 0.115, 0.02], X], to: ['', [-0.35, 0.48, 0], Y] }] },
      { id: 'abs', name: 'Wheel speed sensor wire', kind: 'wire', does: 'Tells the ABS how fast the wheel turns.', runs: [{ from: ['wheel-hubs', [-0.02, 0.02, -0.06], NX], to: ['', [0.5, 0.36, -0.1], Y] }] },
      fit('grip', 'Caliper seat', 'The caliper sits over the edge of the disc and is held by two bolts.', ['calipers', [0.045, 0.04, -0.1], 'brake-discs', [-0.02, 0.04, -0.1]]),
      fit('hub', 'Disc seat', 'The disc slides over the hub.', ['brake-discs', [0.045, 0, 0], 'wheel-hubs', [0.03, -0.05, -0.01]]),
    ],
  },
  'rear-brakes': {
    az: 0.45, el: 0.25,
    place: { 'brake-cylinder': [-0.75, 0.2, -0.05], 'brake-shoes': [0.0, 0, 0], drums: [0.36, 0, 0], 'wheel-hubs': [0.72, 0, 0] },
    links: [
      { id: 'pipe', name: 'Brake pipe', kind: 'pipe', r: 0.0036, does: 'Carries brake fluid to the small cylinder that pushes the shoes apart.', runs: [{ from: ['brake-cylinder', [0.078, -0.07, 0.035], NY], to: ['brake-shoes', [-0.012, 0.08, 0], NX] }] },
      { id: 'hand', name: 'Handbrake cable', kind: 'cable', does: 'Pulls the shoes apart when you lift the handbrake lever.', runs: [{ from: ['', [-0.55, -0.22, 0.12], NX], to: ['brake-shoes', [-0.02, -0.055, 0.03], NX] }] },
      { id: 'vacuum', name: 'Vacuum hose', kind: 'hose', r: 0.0085, does: 'Vacuum from the pump on the engine makes the pedal light.', runs: [{ from: ['brake-cylinder', [0.13, 0.115, 0.02], X], to: ['', [-0.35, 0.48, 0], Y] }] },
      fit('drum', 'Drum seat', 'The drum slides over the shoes.', ['brake-shoes', [0.03, 0, 0], 'drums', [-0.02, 0, 0]]),
      fit('hub', 'Hub seat', 'The hub carries the drum and the wheel.', ['drums', [0.065, 0, 0], 'wheel-hubs', [-0.06, 0, 0]]),
    ],
  },
  steering: {
    az: 0.4, el: 0.3,
    place: { steering: [-0.62, 0.62, -0.5], 'steering-rack': [-0.2, 0, 0], 'wheel-hubs': [0.75, 0.04, -0.02], rims: [1.12, 0.04, -0.02], tyres: [1.52, 0.04, -0.02] },
    links: [
      { id: 'shaft', name: 'Steering shaft', kind: 'shaft', does: 'Joins the steering wheel to the rack through two flexible joints.', runs: [{ from: ['steering', [0, -0.12, 0.2], [0, -0.45, 0.9]], to: ['steering-rack', [-0.17, 0.127, -0.027], [0, 0.94, -0.34]] }] },
      { id: 'motor', name: 'Power steering wire', kind: 'wire', does: 'Power for the electric motor that helps you steer.', runs: [{ from: ['steering-rack', [0.255, 0.055, 0.05], X], to: ['', [0.2, 0.36, 0], Y] }] },
      fit('tie', 'Tie rod end', 'The ball joint bolts to the arm on the hub.', ['steering-rack', [0.617, 0.05, 0], 'wheel-hubs', [-0.03, -0.02, 0.06]]),
      fit('studs', 'Wheel bolts', 'Five bolts hold the wheel to the hub.', ['wheel-hubs', [0.095, 0, 0], 'rims', [-0.09, 0, 0]], ['rims', [0.09, 0, 0], 'tyres', [-0.1, 0, 0]]),
    ],
  },
  'front-suspension': {
    az: 0.45, el: 0.22,
    place: { shocks: [0.15, 0.36, 0], 'wheel-hubs': [0.5, -0.06, 0], 'control-arms': [0.1, -0.36, 0], stabiliser: [-0.85, -0.08, -0.05] },
    links: [
      fit('strut', 'Strut bolts', 'Two bolts clamp the strut to the hub carrier.', ['shocks', [0, -0.225, 0.045], 'wheel-hubs', [-0.075, 0.12, -0.08]]),
      fit('ball', 'Lower ball joint', 'Lets the hub turn and move up and down.', ['control-arms', [0.158, 0.075, 0], 'wheel-hubs', [0.0, -0.13, 0]]),
      fit('drop', 'Drop link', 'Joins the stabiliser bar to the strut.', ['stabiliser', [0.6, 0.23, 0.205], 'shocks', [-0.03, -0.13, 0]]),
    ],
  },
  'rear-suspension': {
    az: 0.45, el: 0.28,
    place: { 'rear-axle': [-0.25, -0.12, 0], shocks: [0.45, 0.32, 0], 'wheel-hubs': [0.72, -0.1, -0.06] },
    links: [
      fit('damper', 'Shock absorber bolt', 'The lower end bolts to the arm of the axle.', ['shocks', [0, -0.26, 0.03], 'rear-axle', [0.51, -0.03, -0.11]]),
      fit('stub', 'Stub axle', 'The hub turns on this pin and is held by a large nut.', ['rear-axle', [0.655, 0.012, -0.06], 'wheel-hubs', [-0.06, 0, 0]]),
    ],
  },
  wheel: {
    az: 0.55, el: 0.2,
    place: { 'wheel-hubs': [-0.55, 0, 0], rims: [0, 0, 0], tyres: [0.5, 0, 0] },
    links: [
      fit('studs', 'Wheel bolts', 'Five bolts hold the wheel to the hub.', ['wheel-hubs', [0.095, -0.05, -0.01], 'rims', [-0.09, 0, 0]]),
      fit('bead', 'Tyre seat', 'Air pressure holds the edge of the tyre against the rim.', ['rims', [0.09, 0, 0], 'tyres', [-0.1, 0, 0]]),
    ],
  },
  'front-body': {
    az: 0.4, el: 0.25,
    place: { hood: [0, 0.95, -0.2], fenders: [0, 0.52, -0.2], headlights: [0, 0.28, 0.35], grille: [0, 0.06, 0.5], horn: [0, -0.18, 0.45], 'fog-lamps': [0, -0.32, 0.5], 'front-bumper': [0, -0.62, 0.5] },
    names: { fenders: [0.75, 0.32, -0.2], headlights: [0.58, 0.14, 0.35], 'fog-lamps': [0.58, -0.4, 0.5], grille: [-0.4, 0, 0.5] },
    links: [
      { id: 'lamps', name: 'Headlight wires', kind: 'wire', does: 'Power for the headlights, side lights and indicators.', runs: [-0.52, 0.52].map((x) => ({ from: ['headlights', [x, 0, -0.1], NZ] as End, to: ['', [0, 0.36, -0.15], NZ] as End })) },
      { id: 'fogs', name: 'Fog lamp wires', kind: 'wire', does: 'Power for the front fog lamps.', runs: [-0.58, 0.58].map((x) => ({ from: ['fog-lamps', [x, 0, -0.05], NZ] as End, to: ['', [0, -0.1, -0.05], NZ] as End })) },
      { id: 'horn', name: 'Horn wire', kind: 'wire', does: 'Power for the horn when you press the wheel.', runs: [{ from: ['horn', [0.02, -0.055, -0.028], NY], to: ['', [0, -0.1, -0.05], NZ] }] },
    ],
  },
  'wash-wipe': {
    az: 0.3, el: 0.3,
    place: { 'washer-tank': [-0.95, -0.05, 0], windshield: [0.1, 0.12, 0], wipers: [0.1, -0.3, 0.35] },
    links: [
      { id: 'hose', name: 'Washer hose', kind: 'hose', r: 0.0042, does: 'Takes washer fluid from the pump to the jets below the glass.', runs: [-0.3, 0.3].map((x) => ({ from: ['washer-tank', [0.126, 0.058, -0.01], Y] as End, to: ['', [0.1 + x, -0.16, 0.42], Y] as End, via: [[-0.6, -0.02, 0.2]] as V3[] })) },
      { id: 'pump', name: 'Washer pump wire', kind: 'wire', does: 'Runs the pump while you pull the wiper stalk.', runs: [{ from: ['washer-tank', [0.076, -0.015, 0.02], Y], to: ['', [-0.62, 0.32, 0.05], Y] }] },
    ],
  },
  'rear-body': {
    az: 2.6, el: 0.25,
    place: { 'rear-window': [0, 0.75, 0.2], trunk: [0, 0.38, 0], 'tail-lights': [0, 0.0, -0.1], 'rear-bumper': [0, -0.4, -0.1] },
    names: { 'tail-lights': [0.55, -0.12, -0.1] },
    links: [
      { id: 'lamps', name: 'Tail light wires', kind: 'wire', does: 'Power for the tail, brake, indicator and reversing lights.', runs: [-0.52, 0.52].map((x) => ({ from: ['tail-lights', [x, 0, 0.1], Z] as End, to: ['', [0, 0.0, 0.45], Z] as End })) },
    ],
  },
}
