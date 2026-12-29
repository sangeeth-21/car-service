/** Models by other people, licensed CC BY 4.0. The licence asks for this credit wherever they are shown. */
interface Credit { title: string; by: string; uid: string }

const ALTERNATOR = { title: 'Alternator', by: 'Brett Dow', uid: 'aa66f85cff60443ea36c93a8ccd9ef84' }
const TURBO = { title: 'Basic Turbo Charger', by: 'Angus Whitburn', uid: '414dd8615bb24b798807fd187cedfe73' }

export const CREDITS: Record<string, Credit[]> = {
  'air-filter': [{ title: 'PB178 Wix Air Filter SM', by: 'SCANIMAT', uid: 'c3adea2b73564ffaa5156085a629823f' }],
  alternator: [ALTERNATOR],
  battery: [{ title: 'Battery Box', by: 'Diana Liu', uid: '2a6f9eb562e44c7598984526adddf8e6' }],
  'brake-shoes': [{ title: 'Brake Shoe', by: 'Addere Creations', uid: 'c2b2e708f2fd4bd297c353776abb39a9' }],
  calipers: [{ title: 'brake_pads', by: 'SCANIMAT', uid: 'bcfcf3678ddb49c89f871d934475ec28' }],
  clutch: [
    { title: 'Clutch LUK', by: 'SCANIMAT', uid: 'f5c6a1dd30a94d47925ce073fb041424' },
    { title: 'clutch basket luk', by: 'SCANIMAT', uid: '0d29644534ea4e818f6a28a0bb014300' },
    { title: 'clutch_bearing_luk', by: 'SCANIMAT', uid: 'd50408a1d4f94ea3bfca167664cf7ca9' },
  ],
  'diesel-filter': [{ title: 'PB179 FUEL FILTER SM', by: 'SCANIMAT', uid: '17ef0d92a6f147df91132dc9a1506ed3' }],
  engine: [ALTERNATOR, TURBO],
  exhaust: [{ title: 'Exhuast muffler', by: 'Silver10211', uid: '3163e0c9ef224901a33568113f62582d' }],
  gearbox: [
    { title: 'Transmission 3D Scan', by: 'CIMtech Inc.', uid: '9e12a9e6275e4380ab5d51d047d5ee18' },
    { title: 'CV Joint', by: 'StevenVE', uid: '5374202ad612455ab0ade980bd507cc0' },
  ],
  radiator: [{ title: 'Dual-flow Radiator', by: 'Steven Samuel', uid: 'c636a988e9974ba28b2a4beb6679f589' }],
  rims: [{ title: 'Volkswagen Rim', by: 'PolyTigr', uid: 'c5798e6b29d046c798c38647455dfab2' }],
  'spark-plugs': [{ title: 'Sparkplug', by: 'tok124', uid: '9be21efd2c134312bdd0833e288c79be' }],
  turbo: [TURBO],
  tyres: [{ title: 'Car Tyre', by: 'Anwar Ali', uid: '7082e523f27d4c14ae9e76c29ba4ca75' }],
  'water-pump': [{ title: 'Honda CRV Waterpump', by: 'onearmnick', uid: '71d65e8fba86493bb467e1d897ec0a96' }],
  'wheel-hubs': [{ title: 'Steering Knuckle', by: 'miketator', uid: 'bcd4bad5d6b34da7a353907a4512698b' }],
}

/** Where the model clearly comes from a different car. */
export const DIFFERS: Record<string, string> = {
  gearbox: 'The gearbox housing is scanned from an automatic gearbox. The Vento has a 5-speed manual that looks different.',
  'water-pump': 'This pump is scanned from a Honda CR-V. The VW pump is driven by the timing belt and looks different.',
}
