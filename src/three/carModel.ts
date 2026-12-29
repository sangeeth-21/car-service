import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'

export const carModel = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  .loadAsync(`${import.meta.env.BASE_URL}models/vento.glb`).then((gltf) => gltf.scene)
// The viewer shows its own message when this fails.
carModel.catch(() => {})

type Look = THREE.MeshPhysicalMaterialParameters

/** The model file carries shapes only. Surfaces are defined here, by the material names in the file. */
const LOOKS: Record<string, Look> = {
  Paint: { metalness: 0.35, roughness: 0.38, envMapIntensity: 0.8, clearcoat: 1, clearcoatRoughness: 0.03 },
  Glass: { color: '#5c7f7a', roughness: 0.02, transparent: true, opacity: 0.62, depthWrite: false },
  Black: { color: '#141415', roughness: 0.35 },
  Plastic: { color: '#1f2021', roughness: 0.72 },
  Chrome: { color: '#e9ebec', metalness: 1, roughness: 0.1 },
  Lamp: { color: '#eef1f2', metalness: 0.55, roughness: 0.18 },
  RedLens: { color: '#a3000c', roughness: 0.12, clearcoat: 1 },
  Interior: { color: '#bfa57c', roughness: 0.88 },
  Dials: { color: '#0a0a0a', roughness: 0.25 },
  Carpet: { color: '#1a1a1a', roughness: 1 },
  Under: { color: '#242526', roughness: 0.85 },
}
const CLEAR_LENS: Look = { color: '#ffffff', roughness: 0.02, transparent: true, opacity: 0.16, depthWrite: false }
const TAIL: Look = { color: '#8c0a10', metalness: 0.4, roughness: 0.25 }
const DARK_TRIM: Look = { color: '#262627', roughness: 0.8 }

function lookFor(node: string, material: string): Look {
  if (material === 'Glass' && (node === 'Headlamps' || node === 'TailLamps')) return CLEAR_LENS
  if (material === 'Lamp' && node === 'TailLamps') return TAIL
  if (material === 'Interior' && (node === 'Dashboard' || node === 'Steering')) return DARK_TRIM
  return LOOKS[material] ?? LOOKS.Plastic
}

/** Which pieces of the model belong to which spare. All other spares are drawn in Spares.tsx. */
const NODES: Record<string, string[]> = {
  hood: ['Hood'], 'front-bumper': ['FrontBumper'], grille: ['Grille'], headlights: ['Headlamps'], 'fog-lamps': ['FogLamps'],
  fenders: ['FenderL', 'FenderR'], windshield: ['Windshield'], wipers: ['Wipers'], roof: ['Roof'],
  'front-doors': ['FrontDoorL', 'FrontDoorR'], 'rear-doors': ['RearDoorL', 'RearDoorR'], 'door-glass': ['DoorGlassL', 'DoorGlassR'],
  mirrors: ['MirrorL', 'MirrorR'], 'rear-window': ['RearWindow'], trunk: ['Trunk'], 'tail-lights': ['TailLamps'], 'rear-bumper': ['RearBumper'],
  seats: ['Seats'], dashboard: ['Dashboard'], steering: ['Steering'],
}

export interface Body {
  root: THREE.Group
  paint: THREE.MeshPhysicalMaterial[]
}

/** Gives every piece its real surface and marks it with the spare it belongs to. */
export function buildBody(source: THREE.Object3D): Body {
  const root = new THREE.Group()
  root.add(source.clone(true))
  const paint: THREE.MeshPhysicalMaterial[] = []
  const dress = (name: string, partId: string | null, repeat = false) => {
    const node = root.getObjectByName(name)
    if (!node) throw new Error(`Car model has no node "${name}"`)
    node.userData.partId = partId
    node.userData.repeat = repeat
    const own = new Map<string, THREE.MeshPhysicalMaterial>()
    node.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return
      const key = (o.material as THREE.Material).name
      let material = own.get(key)
      if (!material) {
        material = new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide, ...lookFor(name, key) })
        own.set(key, material)
        if (key === 'Paint') paint.push(material)
      }
      o.material = material
    })
  }
  for (const [partId, names] of Object.entries(NODES)) names.forEach((name, i) => dress(name, partId, i > 0))
  dress('Chassis', null)
  return { root, paint }
}
