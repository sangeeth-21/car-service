/**
 * Volkswagen Vento 1.6 TDI (India, 2010 to 2014, engine code CLNA).
 * Facts are restated from the sources below, and every block names where it came from.
 */
export const SOURCES = {
  brochure: { label: 'VW India Vento brochure, 2014', url: 'https://autocatalogarchive.com/wp-content/uploads/2024/09/VW-Vento-2014-IN.pdf' },
  handbook: { label: 'VW Polo 6R owner’s manual', url: 'https://polo6r.net/' },
  laterBrochure: { label: 'VW India, later Vento brochure', url: 'https://www.volkswagen.co.in/idhub/content/dam/onehub_pkw/importers/in/pdf/New-Vento-Brochure-Web.pdf' },
  autocar: { label: 'Autocar India: 2014 facelift', url: 'https://www.autocarindia.com/car-news/volkswagen-vento-facelift-launched-at-rs-744-lakh-390623' },
  airFilter: { label: 'Team-BHP: Polo thread', url: 'https://www.team-bhp.com/forum/official-new-car-reviews/135550-volkswagen-polo-1-2l-gt-tsi-official-review-310.html' },
  boodmo: { label: 'Boodmo: Vento bulbs', url: 'https://boodmo.com/catalog/3567-bulbs/m11401-vw-vento/' },
  rapid: { label: 'Skoda Rapid workshop manual (CLNA)', url: 'https://www.scribd.com/document/492151245/Skoda-Rapid-Maintenance-Workshop-Manual' },
  rapidWiki: { label: 'Wikipedia: Skoda Rapid (India)', url: 'https://en.wikipedia.org/wiki/%C5%A0koda_Rapid_(India)' },
  kit: { label: 'Aspire Motor: 1.6 TDI service data', url: 'https://www.aspiremotor.com/products/aftemarket-golf-6-1-6-tdi-intermediate-service-kit-cay' },
  kroon: { label: 'Kroon-Oil: Polo 1.6 TDI', url: 'https://www.kroon-oil.com/en/product-recommendation/cars/volkswagen-vw-eu/polo-v-6r-6c/polo-v-1-6-tdi-66-kw/30829/' },
  polo: { label: 'MyCarHelpline: Polo diesel schedule', url: 'https://www.mycarhelpline.com/index.php?option=com_easyblog&view=entry&id=479&Itemid=91' },
  vento: { label: 'MyCarHelpline: Vento schedule', url: 'https://www.mycarhelpline.com/index.php?option=com_easyblog&view=entry&id=435&Itemid=91' },
  belt: { label: 'Team-BHP: Polo maintenance', url: 'https://www.team-bhp.com/forum/technical-stuff/101925-vw-polo-maintenance-service-cost-dos-donts-82.html' },
  autodoc: { label: 'Autodoc: CLNA timing belt', url: 'https://www.autodoc.co.uk/car-parts/timing-belt-10504/vw/polo/polo-6r-6c/31607-1-6-tdi' },
  owner: { label: 'Team-BHP: 2010 Vento 1.6 TDI', url: 'https://www.team-bhp.com/forum/long-term-ownership-reviews/182008-volkswagen-vento-1-6-tdi-highline-2010-edit-now-2-00-000-km-up-7.html' },
  injectors: { label: 'Team-BHP: Vento thread', url: 'https://www.team-bhp.com/forum/official-new-car-reviews/94990-volkswagen-vento-test-drive-review-561.html' },
  faults: { label: 'Gaga workshop: Polo 6R 1.6 TDI faults', url: 'https://gaga.ba/en/najcesci-kvarovi/vw-polo-6r-1-6-tdi' },
  torque: { label: 'Torque Genie: Polo 1.6 TDI', url: 'https://torque-genie.pirug.fr/en/torque-specs/volkswagen/polo-5/' },
  fuses: { label: 'FuseAndRelay: Polo and Polo Sedan', url: 'https://fuseandrelay.com/volkswagen/polo-sedan.html' },
} as const
export type SourceId = keyof typeof SOURCES

export interface Block {
  title: string
  /** Name and value pairs. */
  rows?: [name: string, value: string][]
  /** Numbered, in order. */
  steps?: string[]
  points?: string[]
  /** Which trims have each item: Trendline, Comfortline, Highline. */
  trims?: [item: string, trendline: Fit, comfortline: Fit, highline: Fit][]
  /** Safety or accuracy warning. */
  warn?: string
  sources: SourceId[]
}
type Fit = 'yes' | 'no' | 'option'

export interface Section {
  id: string
  label: string
  blocks: Block[]
}

const all = (item: string): [string, Fit, Fit, Fit] => [item, 'yes', 'yes', 'yes']
const upper = (item: string): [string, Fit, Fit, Fit] => [item, 'no', 'yes', 'yes']
const top = (item: string): [string, Fit, Fit, Fit] => [item, 'no', 'no', 'yes']

/** The car that comes with the site, in the same shape as cars people add. */
export const VENTO_ID = 'vento-1-6-tdi'
export const VENTO_CAR = { id: VENTO_ID, make: 'Volkswagen', model: 'Vento 1.6 TDI', year: 2014, fuel: 'diesel' as const }

/** Names and codes from the 2014 brochure. Screen colours are close matches. */
export const PAINTS = [
  { name: 'Shadow Blue', code: 'P6', color: '#1d3f8c' },
  { name: 'Candy White', code: 'B4', color: '#eceeed' },
  { name: 'Reflex Silver', code: '8E', color: '#b4b9be' },
  { name: 'Pepper Grey', code: 'U5', color: '#6f7072' },
  { name: 'Terra Beige', code: '4G', color: '#a7a184' },
  { name: 'Deep Black', code: '2T', color: '#0c0d0f' },
]

export const VENTO: Section[] = [
  {
    id: 'specs',
    label: 'Specifications',
    blocks: [
      {
        title: 'Engine',
        rows: [
          ['Engine code', 'CLNA, without a diesel particulate filter'],
          ['Type', '4 cylinders in line, DOHC, common-rail turbo diesel'],
          ['Displacement', '1,598 cc'],
          ['Maximum power', '105 PS (77 kW) at 4,400 rpm'],
          ['Maximum torque', '250 Nm at 1,500 to 2,500 rpm'],
          ['Gearbox', '5-speed manual'],
          ['Top speed', '186 km/h'],
          ['Fuel economy', '20.54 km/l in the official test'],
        ],
        warn: 'Check the engine code on the sticker in the spare wheel well before you order parts. Later Ventos have a 1.5 TDI, which needs different parts.',
        sources: ['brochure', 'handbook', 'rapidWiki'],
      },
      {
        title: 'Size and weight',
        rows: [
          ['Length', '4,384 mm'],
          ['Width', '1,699 mm'],
          ['Height', '1,466 mm'],
          ['Wheelbase', '2,552 mm'],
          ['Ground clearance', '168 mm'],
          ['Turning radius', '5.4 m'],
          ['Kerb weight', 'Trendline 1,190 kg, Comfortline and Highline 1,220 kg'],
          ['Gross vehicle weight', '1,760 kg'],
          ['Fuel tank', '55 litres'],
        ],
        sources: ['brochure'],
      },
      {
        title: 'Steering, brakes and suspension',
        rows: [
          ['Steering', 'Electric power steering that adjusts to speed'],
          ['Front brakes', 'Disc'],
          ['Rear brakes', 'Drum'],
          ['Front suspension', 'McPherson strut with stabiliser bar'],
          ['Rear suspension', 'Semi-independent trailing arm'],
        ],
        sources: ['brochure'],
      },
      {
        title: 'Where to find the car’s numbers',
        rows: [
          ['Chassis number (VIN)', 'Bottom corner of the windscreen, and stamped on the right water channel under the bonnet'],
          ['Engine and gearbox code, paint code', 'Sticker in the spare wheel well'],
          ['Permitted weights', 'Type plate low on the door pillar'],
          ['Tyre pressures', 'Sticker inside the fuel flap'],
        ],
        sources: ['handbook'],
      },
      {
        title: 'Which car this covers',
        points: [
          'VW launched the Vento in India in 2010.',
          'The facelift of September 2014 replaced the 1.6 TDI with a 1.5 TDI.',
          'A 2014 car can have either engine, so check the engine code.',
        ],
        sources: ['autocar', 'brochure'],
      },
      {
        title: 'Colours and seats',
        rows: [
          ['Candy White (B4)', 'All trims'],
          ['Reflex Silver (8E)', 'Highline'],
          ['Pepper Grey (U5)', 'Highline'],
          ['Terra Beige (4G)', 'Highline'],
          ['Shadow Blue (P6)', 'Highline'],
          ['Deep Black (2T)', 'Highline'],
          ['Trendline and Comfortline seats', 'Seashell cloth (NX)'],
          ['Highline seats', 'Corn Silk Beige leatherette (GN)'],
        ],
        sources: ['brochure'],
      },
      {
        title: 'Part numbers',
        rows: [
          ['Air filter', '6R0 129 620'],
          ['Diesel filter', '6RF 127 401 A, or 6RF 127 400 A'],
        ],
        warn: 'These come from owner sites, not from VW. Give a dealer your VIN and have them confirm the number before you buy.',
        sources: ['airFilter', 'polo'],
      },
    ],
  },
  {
    id: 'service',
    label: 'Service schedule',
    blocks: [
      {
        title: 'First year from new',
        rows: [
          ['1 month or 1,000 km', 'Welcome check'],
          ['6 months or 7,500 km', 'Free inspection'],
          ['12 months or 15,000 km', 'First full service'],
        ],
        sources: ['brochure', 'vento'],
      },
      {
        title: 'Regular replacements',
        rows: [
          ['Engine oil and filter', 'Every 15,000 km or 1 year'],
          ['Air filter', 'Every 15,000 km or 1 year'],
          ['Pollen filter', 'Every 15,000 km or 1 year'],
          ['Diesel filter', 'Every 15,000 km or 1 year'],
          ['Brake fluid', 'At 45,000 km or 3 years, then every 30,000 km or 2 years'],
          ['Timing belt', 'By 90,000 km or 5 years. Sources differ, see Timing belt'],
          ['Wheel alignment and balancing', 'Every 10,000 to 15,000 km'],
          ['Brake pads and shoes', 'By wear'],
          ['Coolant', 'Top up when needed. No fixed replacement'],
          ['Manual gearbox oil', 'No fixed replacement'],
        ],
        warn: 'These intervals come from an independent Indian guide to the Polo and Vento, not from VW. The service booklet for your car comes first.',
        sources: ['polo', 'vento'],
      },
      {
        title: 'Timing belt',
        points: [
          'If the belt breaks, the valves hit the pistons and the engine is badly damaged. There is usually no warning.',
          'Owners in India quote 90,000 km or 5 years from their VW service book.',
          'Other sources give 90,000 km or 6 years, 120,000 km or 5 years, and up to 210,000 km. This guide uses the shortest.',
          'Replace the water pump, tensioner and guide pulley at the same time. The belt drives the pump.',
          'No proof of a belt change on a used car? Treat it as due now.',
        ],
        sources: ['belt', 'polo', 'faults', 'autodoc'],
      },
      {
        title: 'Tightening torques',
        rows: [
          ['Wheel bolts', '120 Nm'],
          ['Oil drain plug', '30 Nm, with a new washer'],
          ['Oil filter cap', '25 Nm, with a lightly oiled new seal'],
          ['Front disc retaining screw', '4 Nm'],
        ],
        warn: 'The wheel bolt figure is from the owner’s manual. The others are third-party values for the 90 hp Polo 1.6 TDI, so confirm them with a workshop.',
        sources: ['handbook', 'torque'],
      },
    ],
  },
  {
    id: 'fluids',
    label: 'Fluids',
    blocks: [
      {
        title: 'Types and amounts',
        rows: [
          ['Engine oil type', 'VW 505 01, or VW 507 00 with low-sulphur diesel (EN 590)'],
          ['Engine oil amount', '4.3 litres with a new filter'],
          ['Coolant type', 'G13 or G12++ (purple), at least 40% mixed with distilled water'],
          ['Coolant amount', 'About 8 litres'],
          ['Manual gearbox oil', 'About 2 litres'],
          ['Brake fluid', 'VW standard 501 14'],
          ['Fuel', 'Diesel to EN 590. Never pure biodiesel or petrol'],
          ['Fuel tank', '55 litres'],
        ],
        warn: 'The coolant and gearbox amounts come from closely related cars. Fill to the marks, not to the number.',
        sources: ['handbook', 'rapid', 'kit', 'kroon', 'brochure'],
      },
      {
        title: 'Check the engine oil',
        steps: [
          'Warm the engine up, park on level ground and switch off.',
          'Wait a few minutes for the oil to drain down.',
          'Pull out the dipstick, wipe it and push it fully back in.',
          'Pull it out again and read the level.',
          'If it is low, add up to 0.5 litres, wait a minute and check again.',
          'Stop before the top of the marked area. Refit the cap and dipstick firmly.',
        ],
        points: ['Check at fuel stops and before long trips. Use of up to 1 litre per 2,000 km can be normal.'],
        warn: 'Do not start the engine if the oil is above the top mark. Have the extra oil removed.',
        sources: ['handbook'],
      },
      {
        title: 'Check the coolant',
        steps: [
          'Park on level ground and let the engine cool down completely.',
          'Read the level on the side of the expansion tank. It must be between the marks.',
          'If it is low, cover the cap with a thick cloth and open it slowly.',
          'Add the right mixture up to the top mark, no higher. Close the cap tightly.',
        ],
        points: [
          'In an emergency, add distilled water only, then correct the mixture soon.',
          'Do not mix G13 with red G12 or blue-green G11.',
          'A large loss means a leak. Have it checked.',
        ],
        warn: 'Never open the cap on a hot engine. Scalding coolant can spray out.',
        sources: ['handbook'],
      },
      {
        title: 'Check the battery',
        points: [
          'If the battery has a round window: black is fine, light yellow or clear means it needs replacing.',
          'To disconnect it, switch everything off, then take off the negative cable first and the positive second.',
          'To reconnect, fit the positive first. Some lamps stay on until you drive a short way at 15 to 20 km/h.',
        ],
        warn: 'Battery acid burns and the gas can explode. Wear eye protection and keep flames away.',
        sources: ['handbook'],
      },
    ],
  },
  {
    id: 'warnings',
    label: 'Warning lights',
    blocks: [
      {
        title: 'Stop now',
        rows: [
          ['Oil pressure', 'Stop, switch off and check the oil level. If the lamp flashes, do not drive or idle, even when the level is right'],
          ['Coolant', 'Stop and let the engine cool. Check the level once it is cold. Do not drive on with a fault'],
          ['Brakes', 'Release the handbrake. If the lamp stays on, brake fluid is low or the brakes have a fault. Stop and get help'],
          ['Water in the diesel', 'Switch off and get help'],
          ['Door or boot open', 'Stop and close it'],
          ['Airbag', 'The airbags may not work, or may go off without a crash. Drive straight to a workshop. Put no child seat in front'],
        ],
        sources: ['handbook'],
      },
      {
        title: 'Get it checked soon',
        rows: [
          ['Glow plug lamp, flashing', 'Engine management fault. Go to a workshop'],
          ['EPC lamp', 'Engine control fault. Go to a workshop'],
          ['Engine lamp', 'Emissions fault. Slow down and drive gently to a workshop'],
          ['Battery', 'The alternator is not charging. Switch off what you can and go to a workshop'],
          ['ABS', 'ABS is not working. Normal braking may still work, but the wheels can lock'],
          ['Steering', 'Less steering help. Restart and drive a short way. If it stays on, have it checked'],
          ['Oil level', 'Switch off, check the oil and top up'],
        ],
        sources: ['handbook'],
      },
      {
        title: 'For your information',
        rows: [
          ['Glow plug lamp, steady', 'The engine is preheating. Wait for it to go out, then start'],
          ['Bulb', 'An outside light has failed'],
          ['Indicator, flashing fast', 'An indicator bulb has failed'],
          ['Blue headlight symbol', 'Main beam is on'],
          ['Rear fog light', 'Switch it off when you can see clearly again'],
          ['Seat belt', 'A front belt is not fastened. A chime sounds above about 25 km/h'],
          ['Fuel', 'The tank is nearly empty. Do not run a diesel dry'],
          ['Washer fluid', 'Refill the washer bottle'],
        ],
        points: ['Several lamps light for a few seconds when you turn the key. That is a self-test.', 'Your car may not have every lamp. It depends on the trim.'],
        sources: ['handbook'],
      },
    ],
  },
  {
    id: 'driving',
    label: 'Driving',
    blocks: [
      {
        title: 'Start the engine',
        steps: [
          'Hold the brake and press the clutch fully down.',
          'Put the gear lever in neutral.',
          'Turn the key to ignition and wait for the glow plug lamp to go out.',
          'Turn the key to start without touching the accelerator. Let go when it fires.',
          'If it does not start, wait about a minute and try again.',
        ],
        points: ['Drive off gently straight away. Do not warm the engine up at a standstill.', 'Avoid high revs until the engine is warm.'],
        warn: 'Never use starter spray in this engine. It can explode.',
        sources: ['handbook'],
      },
      {
        title: 'Stop the engine',
        steps: [
          'Stop fully and hold the brake.',
          'After a long, hard drive, let the engine idle for about 2 minutes.',
          'Pull the handbrake up firmly and switch off.',
          'Select first gear or reverse.',
        ],
        points: ['The radiator fan may keep running for a few minutes. That is normal.'],
        sources: ['handbook'],
      },
      {
        title: 'Change gear',
        rows: [
          ['3rd gear', 'From about 30 km/h'],
          ['4th gear', 'From about 40 km/h'],
          ['5th gear', 'From about 50 km/h'],
        ],
        steps: [
          'For reverse, stop fully and press the clutch down.',
          'From neutral, push the lever down, then fully left and forward.',
        ],
        points: [
          'Do not rest your hand on the lever or your foot on the clutch. Both wear parts out.',
          'Hold the car on a slope with the brake, not the clutch.',
        ],
        sources: ['handbook'],
      },
      {
        title: 'Park',
        points: [
          'Pull the handbrake up firmly.',
          'On the flat or facing uphill, select first gear. Facing downhill, select reverse.',
          'On a slope, turn the front wheels towards the kerb.',
          'Do not park over dry grass. The hot exhaust can start a fire.',
        ],
        sources: ['handbook'],
      },
      {
        title: 'New engine or tyres',
        points: [
          'For the first 1,500 km, avoid full throttle and high revs.',
          'New tyres need about 600 km before they grip fully. Drive carefully until then.',
        ],
        sources: ['handbook'],
      },
      {
        title: 'Refuel',
        points: [
          'The fuel flap is at the rear right. Unlock the car, then press the flap to open it.',
          'Stop when the nozzle clicks off the first time.',
          'Diesel that contains some biodiesel is fine if it still meets EN 590.',
          'Do not add thinners or other additives to the diesel.',
        ],
        warn: 'Filled up with petrol by mistake? Do not start the engine or switch on the ignition. Get help.',
        sources: ['handbook'],
      },
    ],
  },
  {
    id: 'keys',
    label: 'Keys, doors, windows',
    blocks: [
      {
        title: 'Lock and unlock',
        rows: [
          ['Unlock', 'Indicators flash twice'],
          ['Lock', 'Indicators flash once'],
          ['No door opened after unlocking', 'The car locks itself again'],
        ],
        points: [
          'Without the remote, turn the key in the driver’s door.',
          'Highline: the doors lock by themselves above about 15 km/h.',
          'Hold the unlock or lock button to open or close all the windows from outside, where fitted.',
        ],
        sources: ['handbook'],
      },
      {
        title: 'Change the key battery',
        steps: [
          'Fold out the key and lever off the cover on the back.',
          'Note which way up the battery sits, then lift it out.',
          'Fit a new battery of the same type, the same way up.',
          'Press the cover on until it clicks.',
        ],
        warn: 'A swallowed button battery can kill. Keep it away from children.',
        sources: ['handbook'],
      },
      {
        title: 'The key stops working',
        steps: [
          'Stand next to the car and press unlock.',
          'Within 1 minute, unlock the driver’s door with the key itself. This pairs the key again.',
        ],
        points: [
          'Try a new battery first.',
        ],
        sources: ['handbook'],
      },
      {
        title: 'Windows',
        steps: [
          'After the battery has been disconnected, close all the windows and doors.',
          'Pull a window switch up and hold it for at least 1 second.',
          'Repeat for the other windows. One-touch closing works again.',
        ],
        points: [
          'The safety button on the driver’s door turns off the rear window switches. Use it with children in the back.',
        ],
        warn: 'A closing window can crush fingers. Take the key with you when you leave the car.',
        sources: ['handbook'],
      },
      {
        title: 'Child lock',
        steps: [
          'Open the rear door and find the slot on its edge.',
          'Turn the slot with the key.',
          'Close the door. It now opens only from the outside.',
        ],
        sources: ['handbook'],
      },
      {
        title: 'Open and close the bonnet',
        steps: [
          'Pull the release lever in the driver’s footwell.',
          'Lift the bonnet slightly, push the catch under its edge and open it.',
          'Take the stay out of its clip and hook it into the bonnet.',
          'To close, put the stay back, lower the bonnet to about 30 cm and let it drop.',
        ],
        points: [
          'Do not press the bonnet down. If it is not fully shut, open it and drop it again.',
        ],
        warn: 'Never open the bonnet if you see steam. The radiator fan can start by itself.',
        sources: ['handbook'],
      },
    ],
  },
  {
    id: 'seats',
    label: 'Seats and safety',
    blocks: [
      {
        title: 'Sit correctly',
        points: [
          'Keep at least 25 cm between your breastbone and the steering wheel.',
          'Set the head restraint so its top is level with the top of your head.',
          'You must be able to press the pedals fully with your knees slightly bent.',
          'Keep both feet in the footwell, never on the dashboard.',
        ],
        sources: ['handbook'],
      },
      {
        title: 'Seat belts',
        points: [
          'Run the shoulder belt over the middle of the shoulder, never across the neck.',
          'Run the lap belt flat and low across the hips. In pregnancy, keep it below the bump.',
          'The belt must not be twisted or lie over hard objects.',
          'Have the belts checked after a crash, and replaced if they were under load.',
        ],
        sources: ['handbook'],
      },
      {
        title: 'Airbags',
        points: [
          'Front airbags came only with the Highline in the 2014 list.',
          'They work with the seat belts, not instead of them.',
          'Each airbag works once. A workshop must then replace it.',
          'Keep covers, stickers and phone holders off the airbag areas.',
        ],
        sources: ['handbook', 'brochure'],
      },
      {
        title: 'Child seats',
        rows: [
          ['Group 0', 'Up to 10 kg'],
          ['Group 0+', 'Up to 13 kg'],
          ['Group 1', '9 to 18 kg'],
          ['Group 2', '15 to 25 kg'],
          ['Group 3', '22 to 36 kg'],
        ],
        points: [
          'Children under 12 belong in the back. The safest place is behind the front passenger.',
          'Not every car has ISOFIX or top tether points. Look for them before you buy a seat.',
        ],
        warn: 'Never fit a rear-facing child seat in front of an active airbag. It can kill the child.',
        sources: ['handbook'],
      },
    ],
  },
  {
    id: 'controls',
    label: 'Controls and climate',
    blocks: [
      {
        title: 'Lights',
        rows: [
          ['Front fog lights', 'Lights on, pull the switch to the first stop'],
          ['Rear fog light', 'Pull the switch fully out'],
          ['Main beam', 'Works only with dipped beam on'],
          ['Lane change', 'Tap the stalk. The indicators flash three times'],
          ['Headlight range', 'Turn the knob down when the car is loaded'],
        ],
        sources: ['handbook'],
      },
      {
        title: 'Wipers',
        points: [
          'The stalk has intermittent, slow, fast and single wipe positions. Pull it towards you to wash.',
          'Never run the wipers on dry glass.',
          'Do not put radiator antifreeze in the washer bottle.',
        ],
        sources: ['handbook'],
      },
      {
        title: 'Change the wiper blades',
        steps: [
          'Close the bonnet. Turn the ignition on, then off.',
          'Press the wiper stalk down briefly. The wipers stop in the service position.',
          'Lift the arm, press the release and pull off the blade.',
          'Push on a new blade of the same length and type until it clicks.',
          'Lower the arm onto the glass before you drive.',
        ],
        warn: 'Do not open the bonnet with the arms lifted. It damages the paint.',
        sources: ['handbook'],
      },
      {
        title: 'Air conditioning',
        points: [
          'Keep the AC on in damp weather. It dries the air and clears the windows.',
          'Use recirculation only for a short time. The windows mist up and the air gets stale.',
          'Keep the slots below the windscreen free of leaves.',
          'Replace the pollen filter earlier if you drive in dust or heavy traffic.',
        ],
        sources: ['handbook'],
      },
    ],
  },
  {
    id: 'care',
    label: 'Loading and car care',
    blocks: [
      {
        title: 'Loading',
        rows: [
          ['Boot space', '494 litres'],
          ['Maximum roof load', '75 kg, including the carrier'],
        ],
        points: [
          'Put heavy things low in the boot, against the upright rear seat, and strap them down.',
          'Raise the tyre pressure for a full load. The figure is on the sticker inside the fuel flap.',
          'An extra 100 kg can use up to 0.3 litres more per 100 km.',
        ],
        warn: 'The roof load comes from the Polo handbook. Check your own handbook before you use a roof carrier.',
        sources: ['handbook', 'laterBrochure'],
      },
      {
        title: 'Wash the car',
        steps: [
          'Park out of direct sun and rinse the dirt off with plenty of water.',
          'Wash from the top down with a soft sponge and light pressure.',
          'Wash the wheels last, with a different sponge.',
          'Rinse and dry. Then drive a short way and brake gently to dry the brakes.',
        ],
        points: [
          'Keep the water below 60 °C.',
          'Never clean with petrol, diesel or thinners.',
        ],
        warn: 'Wet brakes can respond late. Test them carefully after a wash.',
        sources: ['handbook'],
      },
    ],
  },
  {
    id: 'wheels',
    label: 'Wheels and tyres',
    blocks: [
      {
        title: 'Sizes and pressure',
        rows: [
          ['Trendline', '175/70 R14 on 5J x 14 steel wheels'],
          ['Comfortline', '185/60 R15 on 6J x 15 steel wheels'],
          ['Highline', '185/60 R15 on 6J x 15 alloy wheels'],
          ['Tyre pressure', 'Use the sticker inside the fuel flap. One owner reports 32 psi front and 29 psi rear'],
          ['Minimum tread', '1.6 mm'],
          ['Tyre age', 'Replace after 6 years, including the spare'],
        ],
        points: ['Check pressures monthly with cold tyres, and before long trips.', 'Never let air out of a warm tyre to reach the cold pressure.'],
        sources: ['brochure', 'handbook', 'owner'],
      },
      {
        title: 'Change a wheel',
        steps: [
          'Park on firm, level ground away from traffic. Turn on the hazard lights and get everyone out.',
          'Pull the handbrake up, switch off and select a gear.',
          'Chock the wheel diagonally opposite the flat one.',
          'Take out the spare wheel and tools. Remove the wheel cover.',
          'Loosen each wheel bolt by one turn. Use the adapter for a locking bolt.',
          'Place the jack under the marked point nearest the wheel, upright, gripping the rib under the sill.',
          'Raise the car until the wheel just clears the ground.',
          'Take out the bolts, swap the wheel and screw the bolts in by hand.',
          'Lower the car and tighten the bolts in a diagonal order.',
          'Check they are at 120 Nm with a torque wrench as soon as you can.',
        ],
        warn: 'Never get under a car that is held only by the jack. Do not oil or grease the wheel bolts.',
        sources: ['handbook'],
      },
    ],
  },
  {
    id: 'lights',
    label: 'Lights and bulbs',
    blocks: [
      {
        title: 'Before you change a bulb',
        points: [
          'Switch off the lights, take out the key and let the bulb cool.',
          'Check the fuse first.',
          'Match the code printed on the old bulb. The headlight can use H4 or H7 bulbs, depending on the unit fitted. Indian parts shops list H4 for the Vento.',
          'Do not touch the glass. Finger marks burn on and dull the reflector.',
          'Have the headlight aim checked after any front bulb change.',
        ],
        sources: ['handbook', 'boodmo'],
      },
      {
        title: 'Headlight, front indicator and side light',
        steps: [
          'Open the bonnet. Remove the headlight screws with the Torx driver.',
          'Ease the headlight out of its guides, press the connector catch and unplug it.',
          'Take off the cover behind the bulb.',
          'H4 main bulb: push the wire clip down and unhook it. H7 bulb or indicator: turn the holder anticlockwise.',
          'Swap the bulb and refit the holder and cover. The cover must seal, or water gets in.',
          'Plug in the headlight, seat it in the guides and tighten the screws. Test the light.',
        ],
        sources: ['handbook'],
      },
      {
        title: 'Fog light',
        steps: [
          'Pull off the bumper trim next to the light with the wire hook from the toolkit.',
          'Remove the screws, ease the light out and unplug it.',
          'Turn the bulb holder anticlockwise and swap the bulb.',
          'Refit in reverse order and press the trim in until it clicks.',
        ],
        sources: ['handbook'],
      },
      {
        title: 'Tail light',
        steps: [
          'Open the boot and remove the cover in the side trim.',
          'Unplug the connector and undo the fixing bolt by hand.',
          'Ease the light out to the rear.',
          'Release the tabs, lift out the bulb holder and swap the bulb.',
          'Refit in reverse order and test the lights.',
        ],
        warn: 'These steps are written for the Polo hatchback. The saloon’s boot trim can differ.',
        sources: ['handbook'],
      },
    ],
  },
  {
    id: 'fuses',
    label: 'Fuses',
    blocks: [
      {
        title: 'Change a fuse',
        steps: [
          'Switch off the ignition, the lights and everything electrical. Take out the key.',
          'Open the fuse box: prise off the cover on the driver’s side of the dashboard, or press the catches on the box at the front left of the engine bay.',
          'Find the fuse with a melted strip and pull it out with the plastic pliers.',
          'Fit a new one with the same colour, number and size.',
        ],
        warn: 'Never fit a stronger fuse or bridge one with metal. It can start a fire. If the new fuse blows too, have the wiring checked.',
        sources: ['handbook'],
      },
      {
        title: 'Fuse colours',
        rows: [
          ['Purple', '3 A'],
          ['Light brown', '5 A'],
          ['Brown', '7.5 A'],
          ['Red', '10 A'],
          ['Blue', '15 A'],
          ['Yellow', '20 A'],
          ['White or clear', '25 A'],
          ['Green', '30 A'],
          ['Orange', '40 A'],
        ],
        sources: ['handbook'],
      },
      {
        title: 'Dashboard fuse box',
        rows: [
          ['1', '5 A: instruments, ABS'],
          ['2', '10 or 15 A: washer pump, stalk switches'],
          ['3', '5 or 7.5 A: fuel pump relay, engine control'],
          ['12', '5 A: door mirror adjustment'],
          ['14', '5 or 10 A: airbags'],
          ['16', '5 or 10 A: parking sensors'],
          ['22', '5 or 10 A: air conditioning, diagnostic socket'],
          ['27', '5 or 15 A: reversing light'],
          ['39', '10 or 15 A: right dipped beam'],
          ['40', '30 A: cabin fan'],
          ['42', '15 or 20 A: 12 V socket'],
          ['43', '15 or 20 A: indicators, brake lights'],
          ['45', '15 or 30 A: radio'],
          ['47', '20 or 30 A: wipers'],
          ['48', '25 or 30 A: central locking, boot release'],
          ['50 and 51', '25 or 30 A: front door windows'],
          ['52', '30 A: rear door windows'],
          ['53', '30 A: rear defogger'],
          ['54', '15 A: fog lights'],
          ['59', '10 or 15 A: left dipped beam'],
        ],
        warn: 'Fuse positions change with year and trim, and some owners report a different layout. Trust the sticker on your own fuse box cover. On right-hand-drive cars the layout is mirrored.',
        sources: ['fuses'],
      },
      {
        title: 'Engine bay fuse box',
        rows: [
          ['1', '25 A: ABS'],
          ['2', '30 A: radiator fan'],
          ['4', '10 A: ABS'],
          ['SA1', '150 or 175 A: alternator'],
          ['SA3', '110 A: main supply'],
          ['SA4', '50 A: power steering'],
          ['SA5', '40 A: ABS'],
          ['SA6', '40 A: radiator fan'],
        ],
        warn: 'Leave the large SA fuses to a workshop.',
        sources: ['fuses'],
      },
    ],
  },
  {
    id: 'breakdown',
    label: 'Breakdown',
    blocks: [
      {
        title: 'Make the car safe',
        steps: [
          'Pull off the road onto firm ground and turn on the hazard lights.',
          'Pull up the handbrake, select neutral and switch off.',
          'Get everyone out on the side away from traffic.',
          'Set up the warning triangle behind the car.',
        ],
        sources: ['handbook'],
      },
      {
        title: 'Jump start',
        steps: [
          'Park close without the cars touching. Switch both off.',
          'Connect red to the positive terminal of the flat battery.',
          'Connect the other red end to the positive of the good battery.',
          'Connect black to the negative of the good battery.',
          'Connect the other black end to bare metal on your engine block, away from the battery.',
          'Start the good car and let it idle, then start yours. Try for up to 10 seconds, then wait half a minute.',
          'Let it run for 2 to 3 minutes. Turn on the cabin fan and rear defogger, and turn off the headlights.',
          'With both engines running, remove the leads in the reverse order.',
        ],
        points: ['Use leads of at least 35 mm² for a diesel.'],
        warn: 'Do not jump start a battery that is damaged, frozen, or shows light yellow in its window. It can explode.',
        sources: ['handbook'],
      },
      {
        title: 'Towing',
        steps: [
          'Take the towing eye from the toolkit in the boot.',
          'Open the cover on the right of the front bumper.',
          'Screw the eye in anticlockwise and tighten it fully with the wheel spanner.',
          'Leave the key in with the ignition on, so that the steering does not lock.',
          'Put the car in neutral and release the handbrake.',
        ],
        rows: [
          ['Maximum speed', '50 km/h'],
          ['Maximum distance', '50 km'],
        ],
        points: ['Without the engine, the brakes and steering need much more force.', 'Use a flatbed if the gearbox has lost oil or a wheel cannot turn freely.', 'Use jump leads to start the car. Do not tow-start it.'],
        sources: ['handbook'],
      },
      {
        title: 'Engine overheating',
        steps: [
          'Stop as soon as it is safe and switch off the engine.',
          'If you see or hear steam, keep the bonnet closed until it stops.',
          'Wait for the engine to cool, then check the coolant level.',
          'If the level is right or drops again, do not drive on. Call for help.',
        ],
        sources: ['handbook'],
      },
      {
        title: 'VW India phone numbers',
        rows: [
          ['Roadside assistance', '1800-102-1155 or 1800-419-1155'],
          ['Customer care', '1800-102-0909 or 1800-209-0909'],
        ],
        warn: 'These numbers were printed in March 2014. Check that they still work before you rely on them.',
        sources: ['brochure'],
      },
    ],
  },
  {
    id: 'problems',
    label: 'Known problems',
    blocks: [
      {
        title: 'Injectors',
        points: [
          'An owner thread reports faulty injectors on 2011 and 2012 Vento TDIs. This is an owner’s report, not a VW recall.',
          'Black, oily deposits around an injector mean its copper seal leaks. Fix it early, before the injector seizes in the head.',
          'Watch for rough running, a burning smell or higher fuel use.',
        ],
        sources: ['injectors', 'faults'],
      },
      {
        title: 'EGR valve and intake',
        points: ['Short city trips clog the valve and intake with soot.', 'One workshop suggests cleaning them every 80,000 to 100,000 km.', 'Regular longer drives slow the build-up.'],
        sources: ['faults'],
      },
      {
        title: 'Water pump',
        points: ['It can start to leak before the timing belt is due, and a failure can take the belt with it.', 'Always replace it with the belt.'],
        sources: ['faults'],
      },
      {
        title: 'Dual-mass flywheel',
        points: ['It typically lasts 150,000 to 200,000 km. City driving wears it faster.', 'Replace the clutch kit at the same time.'],
        sources: ['faults'],
      },
    ],
  },
  {
    id: 'features',
    label: 'Features by trim',
    blocks: [
      {
        title: 'Safety',
        trims: [
          all('Front disc brakes'), all('Engine immobiliser'), all('Rear fog light'), upper('Front fog lights'),
          upper('Anti-pinch on all 4 windows'), top('ABS'), top('Two front airbags'),
        ],
        points: ['The middle rear seat has a lap belt.', 'ESP and hill hold came only with the petrol TSI automatic.'],
        sources: ['brochure'],
      },
      {
        title: 'Comfort',
        trims: [
          all('Air conditioning'), upper('Automatic climate control'), all('Rear parking sensors'), all('Height-adjustable driver’s seat'),
          all('Tilt and reach steering wheel'), all('Power windows, front and rear'), upper('Remote central locking'),
          upper('Electric door mirrors'), upper('Front and rear armrests'), upper('Multi-function display'),
          top('Multi-function steering wheel'), top('Automatic door locks'), top('Leatherette seats'),
        ],
        sources: ['brochure'],
      },
      {
        title: 'Audio and exterior',
        trims: [
          all('4 speakers'), ['RCD 220 radio', 'no', 'yes', 'no'], ['RCD 320 radio', 'no', 'no', 'yes'], upper('USB, AUX and SD card'), top('Bluetooth'),
          top('Alloy wheels'), upper('Body-coloured handles and mirrors'), ['Metallic paint', 'option', 'option', 'yes'],
        ],
        warn: 'This is the 2014 list. Earlier cars can differ.',
        sources: ['brochure'],
      },
    ],
  },
]

/** True when a car someone added is the one this manual covers. */
export const isVento = (car: { make: string; model: string; year: number; fuel: string }) =>
  /^(volkswagen|vw)$/i.test(car.make.trim()) && /vento/i.test(car.model) && car.fuel === 'diesel' && car.year >= 2010 && car.year <= 2014
