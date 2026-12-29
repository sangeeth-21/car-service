import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'

/** Scans and detailed models in public/models/parts, already turned, centred and sized in metres. */
export type RealName =
  | 'air' | 'alternator' | 'battery' | 'clutch-bearing' | 'clutch-cover' | 'clutch-disc' | 'cv' | 'diesel' | 'gearbox' | 'knuckle'
  | 'muffler' | 'pads' | 'radiator' | 'rim' | 'shoe' | 'spark' | 'turbo' | 'tyre' | 'water-pump'

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
const loads = new Map<RealName, Promise<void>>()
const scenes = new Map<RealName, THREE.Object3D>()

/** Fetches the models a part needs, once each. */
export const loadReal = (names: RealName[]) => Promise.all(names.map((name) => {
  let load = loads.get(name)
  if (!load) {
    load = loader.loadAsync(`${import.meta.env.BASE_URL}models/parts/${name}.glb`).then((gltf) => { scenes.set(name, gltf.scene) })
    // A failed download can be tried again.
    load.catch(() => loads.delete(name))
    loads.set(name, load)
  }
  return load
}))

export const realScene = (name: RealName) => scenes.get(name)
