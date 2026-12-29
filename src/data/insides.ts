/** The pieces inside the engine and the gearbox, in the order they are numbered. */
export interface Piece {
  id: string
  name: string
  does: string
  /** Sizes and layout. */
  fact?: string
  /** The spare that this piece belongs to. */
  part?: string
}

export interface Inside {
  title: string
  about: string
  pieces: Piece[]
  sources: { label: string; url: string }[]
}

const SSP442 = { label: 'VW self-study programme 442: 1.6 TDI common rail engine (in French)', url: 'https://touranpassion.com/forum/download/file.php?id=13540' }
const SSP237 = { label: 'VW self-study programme 237: manual gearbox 02T', url: 'https://www.vag-technique.fr/ext_files/ssp/vw/SSP_237_Manual_gearbox_02T.pdf' }

export const INSIDES: Record<string, Inside> = {
  engine: {
    title: 'Inside the engine',
    about: '1.6 TDI diesel: 4 cylinders in line, 1,598 cc, 16 valves and two camshafts.',
    sources: [SSP442],
    pieces: [
      { id: 'cover', name: 'Engine cover', does: 'Plastic cover that muffles noise. It pulls straight off.' },
      { id: 'cam-cover', name: 'Cam cover', does: 'Seals the top of the engine. You add oil through its cap.', fact: 'The injector seals sit in this cover, and one centre bolt clamps two injectors.' },
      { id: 'cams', name: 'Camshafts', does: 'Open the valves at the right moment.', fact: 'Two shafts. The timing belt turns one, and straight gears carry the drive to the other.' },
      { id: 'rockers', name: 'Roller rocker arms', does: 'Pass the push of each cam on to its valve.', fact: '16, each with a hydraulic lifter that takes up the play, so there is no valve gap to set.' },
      { id: 'valves', name: 'Valves and springs', does: 'Let air in and exhaust gas out. The springs close them.', fact: '16: two inlet and two exhaust valves for each cylinder.' },
      { id: 'head', name: 'Cylinder head', does: 'Closes the cylinders and holds the valves, injectors and glow plugs.', fact: 'Each cylinder has an oval exhaust port and a spiral inlet port. The exhaust gas recirculation duct runs through the head.' },
      { id: 'head-bolts', name: 'Head bolts', does: 'Clamp the head and gasket to the block.', fact: 'Drawn with 10 bolts. They are normally replaced once undone.' },
      { id: 'gasket', name: 'Head gasket', does: 'Seals combustion gas, oil and coolant between the head and the block.' },
      { id: 'block', name: 'Cylinder block', does: 'The main casting. Coolant and oil flow through channels around the cylinders.', fact: 'Cylinder bore 79.5 mm.' },
      { id: 'pistons', name: 'Pistons', does: 'Are pushed down by the burning fuel.', fact: 'Cast aluminium. The bowl in the top swirls the fuel and air. Compression 16.5 to 1 on the version in VW’s booklet.' },
      { id: 'rings', name: 'Piston rings and pins', does: 'The rings seal the piston and scrape oil off the wall. The pin joins it to the rod.', fact: 'Three rings on each piston.' },
      { id: 'rods', name: 'Connecting rods', does: 'Join the pistons to the crankshaft.' },
      { id: 'jets', name: 'Oil spray jets', does: 'Spray oil under the pistons to cool them.', fact: 'One for each cylinder.' },
      { id: 'crank', name: 'Crankshaft', does: 'Turns the up and down movement of the pistons into rotation.', fact: 'Stroke 80.5 mm. Pistons 1 and 4 rise together while 2 and 3 fall.' },
      { id: 'bearings', name: 'Bearing shells', does: 'Smooth liners that the crankshaft and rods turn in, on a film of oil.' },
      { id: 'caps', name: 'Main bearing caps', does: 'Hold the crankshaft in the block.', fact: 'Five caps with two bolts each.' },
      { id: 'oil-pump', name: 'Oil pump', does: 'Draws oil from the sump through a strainer and pushes it around the engine.', fact: 'Driven by the crankshaft through its own small toothed belt.' },
      { id: 'sump', name: 'Oil sump', does: 'Holds the oil. The drain plug is at the bottom.' },
      { id: 'dipstick', name: 'Dipstick', does: 'Shows the oil level.' },
      { id: 'injectors', name: 'Injectors', part: 'injectors', does: 'Spray diesel into the cylinders at very high pressure.', fact: 'Four, one for each cylinder.' },
      { id: 'rail', name: 'Common rail and pipes', does: 'Stores fuel at high pressure and feeds all four injectors.', fact: 'Never undo these pipes with the engine running.' },
      { id: 'glow-plugs', name: 'Glow plugs', part: 'glow-plugs', does: 'Heat the cylinders for a cold start.', fact: 'Four, one for each cylinder.' },
      { id: 'hp-pump', name: 'High-pressure fuel pump', does: 'Squeezes the fuel and sends it to the common rail.', fact: 'Driven by the timing belt.' },
      { id: 'timing-belt', name: 'Timing belt, wheels and rollers', part: 'timing-belt', does: 'Keeps the valves in step with the pistons. Also drives the fuel pump and coolant pump.', fact: '25 mm wide.' },
      { id: 'timing-cover', name: 'Timing belt cover', does: 'Keeps dirt and oil off the belt.' },
      { id: 'pump', name: 'Coolant pump', part: 'water-pump', does: 'Pushes coolant around the engine.', fact: 'Driven by the timing belt.' },
      { id: 'pulley', name: 'Crankshaft pulley', does: 'Drives the ribbed belt and damps vibration.' },
      { id: 'aux-belt', name: 'Ribbed belt', does: 'Turns the alternator and the air conditioning compressor.', fact: 'An elastic belt with a guide roller. It has no tensioner.' },
      { id: 'thermostat', name: 'Thermostat housing', does: 'Decides when coolant goes through the radiator.', fact: 'Uses a wax thermostat.' },
      { id: 'intake', name: 'Intake manifold and throttle', does: 'Shares the air out between the cylinders.' },
      { id: 'egr', name: 'EGR valve', part: 'egr-valve', does: 'Returns some exhaust gas to the intake to lower nitrogen oxides.', fact: 'VW builds the valve and its cooler as one unit on the exhaust side. Only the valve is drawn here.' },
      { id: 'manifold', name: 'Exhaust manifold', does: 'Collects the exhaust gas and leads it to the turbocharger.' },
      { id: 'turbo', name: 'Turbocharger', part: 'turbo', does: 'Uses the exhaust gas to push more air into the engine.' },
      { id: 'oil-filter', name: 'Oil filter', part: 'oil-filter', does: 'Cleans the oil. It sits in one module with the oil cooler.', fact: 'If the filter clogs, a bypass valve opens so the engine still gets oil.' },
      { id: 'alternator', name: 'Alternator', part: 'alternator', does: 'Charges the battery while the engine runs.' },
      { id: 'compressor', name: 'AC compressor', part: 'ac-compressor', does: 'Pumps the refrigerant for the air conditioning.' },
      { id: 'starter', name: 'Starter motor', part: 'starter', does: 'Turns the engine until it runs by itself.' },
      { id: 'clutch', name: 'Flywheel and clutch', part: 'clutch', does: 'Smooths the engine and connects it to the gearbox.' },
    ],
  },
  gearbox: {
    title: 'Inside the gearbox',
    about: 'Manual gearbox with 5 gears and reverse, from the knob in your hand to the wheels.',
    sources: [SSP237],
    pieces: [
      { id: 'knob', name: 'Gear knob', part: 'gear-lever', does: 'You choose the gear here.', fact: 'Reverse is at the front left. Push the lever down to select it.' },
      { id: 'lever', name: 'Gear lever and gaiter', part: 'gear-lever', does: 'Tilts on a ball. Forwards and back picks the gear, left and right picks the gate.' },
      { id: 'shift-housing', name: 'Shift housing', part: 'gear-lever', does: 'Holds the lever and turns its movement into a pull on two cables.' },
      { id: 'cables', name: 'Shift cables', does: 'Link the lever to the gearbox and keep engine vibration out of it.', fact: 'Two: one for the gate and one for the gear.' },
      { id: 'selector', name: 'Selector cover and levers', does: 'Turns the pull of the cables into movement of the selector shaft.', fact: 'The heavy lever helps the gears slip in smoothly.' },
      { id: 'forks', name: 'Shift rods and forks', does: 'Slide the sleeves onto the gear you chose.' },
      { id: 'release', name: 'Clutch release bearing and lever', part: 'clutch', does: 'Presses on the clutch when you push the pedal, so the gearbox is free to change gear.' },
      { id: 'bell', name: 'Clutch housing', does: 'Bolts to the engine and covers the clutch.' },
      { id: 'input', name: 'Input shaft', does: 'Brings the engine’s power in from the clutch.', fact: 'The small wheels for 1st, 2nd and reverse are fixed to it.' },
      { id: 'output', name: 'Output shaft', does: 'Sends the power on to the final drive.' },
      { id: 'gear4', name: '4th gear', does: 'About one turn out for each turn in.', fact: 'Its wheel on the input shaft spins freely until 4th is chosen.' },
      { id: 'sync34', name: '3rd and 4th synchroniser', does: 'Brings the gear to the speed of the shaft and then locks it, so it engages without grinding.', fact: 'Sits on the input shaft.' },
      { id: 'gear3', name: '3rd gear', does: 'For medium speeds.', fact: 'Its wheel on the input shaft spins freely until 3rd is chosen.' },
      { id: 'gear2', name: '2nd gear', does: 'For slow driving and tight turns.', fact: 'Its wheel on the output shaft spins freely until 2nd is chosen.' },
      { id: 'sync12', name: '1st and 2nd synchroniser', does: 'Matches the speed of 1st and 2nd gear.', fact: 'Sits on the output shaft. These two gears have double synchronisers.' },
      { id: 'gear1', name: '1st gear', does: 'The strongest pull, for moving off.', fact: 'The smallest wheel drives the largest one.' },
      { id: 'gear5', name: '5th gear', does: 'Lowers the engine speed on the highway.', fact: 'Sits outside the main casing, under the end cover.' },
      { id: 'sync5', name: '5th gear synchroniser', does: 'Matches the speed of 5th gear.', fact: 'Sits on the input shaft.' },
      { id: 'reverse', name: 'Reverse idler gear', does: 'Slides between the two shafts so that the output turns the other way.', fact: 'Straight teeth, which is why reverse whines. It has no synchroniser, so stop before you select it.' },
      { id: 'support', name: 'Bearing support', does: 'One plate with a ball bearing for each shaft.', fact: 'Held to the casing with six bolts.' },
      { id: 'diff', name: 'Final drive and differential', does: 'Slows the rotation once more and lets the outer wheel turn faster in a bend.' },
      { id: 'flanges', name: 'Drive flanges', does: 'The driveshafts to the front wheels bolt on here.' },
      { id: 'case', name: 'Gearbox casing', does: 'Holds the shafts and the gear oil.' },
      { id: 'end-cover', name: 'End cover', does: 'Covers 5th gear.' },
      { id: 'plugs', name: 'Oil filler and drain plugs', does: 'For filling and draining the gear oil. Use new seals each time.' },
    ],
  },
}
