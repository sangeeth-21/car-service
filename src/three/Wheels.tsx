/* oxlint-disable react/only-export-components -- exported together as one placement table */
import { useLayoutEffect, useMemo, useRef, type ReactNode } from 'react'
import * as THREE from 'three'

type V3 = [number, number, number]

/* Plain wheels for the line drawing. A picked wheel, tyre or brake uses the detailed model in Spares.tsx. */

const Paint = () => <meshBasicMaterial />

function Cyl({ r, r2 = r, h, at = [0, 0, 0], axis = 'y', seg = 32, children }: {
  r: number; r2?: number; h: number; at?: V3; axis?: 'x' | 'y' | 'z'; seg?: number; children: ReactNode
}) {
  const rotation: V3 = axis === 'x' ? [0, 0, Math.PI / 2] : axis === 'z' ? [Math.PI / 2, 0, 0] : [0, 0, 0]
  return (
    <mesh position={at} rotation={rotation}>
      <cylinderGeometry args={[r, r2, h, seg]} />
      {children}
    </mesh>
  )
}

function Lathe({ profile, children, ...props }: { profile: [number, number][]; children: ReactNode; position?: V3; rotation?: V3 }) {
  const points = useMemo(() => profile.map(([x, y]) => new THREE.Vector2(x, y)), [profile])
  return <mesh {...props}><latheGeometry args={[points, 40]} />{children}</mesh>
}

/* Wheels: 185/60 R15, as fitted to the Vento. The axle runs along X, outer face towards +X. */
const TYRE_PROFILE: [number, number][] = [
  [0.193, -0.078], [0.2, -0.09], [0.225, -0.0955], [0.262, -0.0945], [0.288, -0.085], [0.298, -0.07],
  [0.3, -0.05], [0.293, -0.049], [0.293, -0.041], [0.3015, -0.04], [0.3015, -0.013], [0.294, -0.012], [0.294, -0.004], [0.3015, -0.003],
  [0.3015, 0.003], [0.294, 0.004], [0.294, 0.012], [0.3015, 0.013], [0.3015, 0.04], [0.293, 0.041], [0.293, 0.049], [0.3, 0.05],
  [0.298, 0.07], [0.288, 0.085], [0.262, 0.0945], [0.225, 0.0955], [0.2, 0.09], [0.193, 0.078],
]
const BARREL: [number, number][] = [[0.2, -0.084], [0.194, -0.078], [0.186, -0.06], [0.17, -0.03], [0.17, 0.03], [0.184, 0.062], [0.194, 0.076], [0.2, 0.084], [0.192, 0.084], [0.184, 0.07]]
const TREAD = Array.from({ length: 64 }, (_, i) => (i / 64) * Math.PI * 2)

function Tyre() {
  const sipes = useRef<THREE.InstancedMesh>(null)
  useLayoutEffect(() => {
    const o = new THREE.Object3D()
    TREAD.forEach((a, i) => [-1, 1].forEach((side, j) => {
      o.position.set(side * 0.064, Math.cos(a) * 0.297, Math.sin(a) * 0.297)
      o.rotation.set(a, side * 0.25, 0)
      o.updateMatrix()
      sipes.current!.setMatrixAt(i * 2 + j, o.matrix)
    }))
    sipes.current!.instanceMatrix.needsUpdate = true
  }, [])
  return (
    <>
      <mesh rotation={[0, 0, -Math.PI / 2]}>
        <latheGeometry args={[TYRE_POINTS, 72]} />
        <Paint />
      </mesh>
      <instancedMesh ref={sipes} args={[undefined, undefined, TREAD.length * 2]}>
        <boxGeometry args={[0.032, 0.009, 0.0035]} /><Paint />
      </instancedMesh>
    </>
  )
}
const TYRE_POINTS = TYRE_PROFILE.map(([x, y]) => new THREE.Vector2(x, y))

/** Five twin spokes cut out of a disc, then dished towards the hub. */
const SPOKES = (() => {
  const shape = new THREE.Shape().absarc(0, 0, 0.187, 0, Math.PI * 2, false)
  const window = (from: number, to: number, inner: number, outer: number) => {
    const path = new THREE.Path()
    const pad = 0.012
    path.absarc(0, 0, outer, from + pad / outer, to - pad / outer, false)
    path.absarc(0, 0, inner, to - pad / inner, from + pad / inner, true)
    path.closePath()
    shape.holes.push(path)
  }
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2
    window(a - 0.17, a + 0.17, 0.088, 0.17)
    window(a + 0.17, a + (Math.PI * 2) / 5 - 0.17, 0.062, 0.17)
  }
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.014, bevelEnabled: true, bevelSize: 0.005, bevelThickness: 0.006, bevelSegments: 3, curveSegments: 40 })
  const position = geometry.attributes.position
  for (let i = 0; i < position.count; i++) {
    const r = Math.hypot(position.getX(i), position.getY(i)) / 0.187
    position.setZ(i, position.getZ(i) - 0.024 * (1 - r * r))
  }
  geometry.computeVertexNormals()
  return geometry
})()

function Rim() {
  return (
    <>
      <mesh rotation={[0, 0, -Math.PI / 2]}>
        <latheGeometry args={[BARREL_POINTS, 64]} />
        <Paint />
      </mesh>
      <mesh geometry={SPOKES} position={[0.052, 0, 0]} rotation={[0, Math.PI / 2, 0]}><Paint /></mesh>
      <Cyl r={0.05} h={0.05} at={[0.026, 0, 0]} axis="x"><Paint /></Cyl>
      <Cyl r={0.03} h={0.012} at={[0.056, 0, 0]} axis="x"><Paint /></Cyl>
      {Array.from({ length: 5 }, (_, i) => {
        const a = (i / 5) * Math.PI * 2 + 0.63
        return <Cyl key={i} r={0.0085} h={0.016} at={[0.052, Math.cos(a) * 0.044, Math.sin(a) * 0.044]} axis="x" seg={6}><Paint /></Cyl>
      })}
    </>
  )
}
const BARREL_POINTS = BARREL.map(([x, y]) => new THREE.Vector2(x, y))

const DISC_FACE: [number, number][] = [[0.078, 0], [0.128, 0], [0.128, 0.008], [0.078, 0.008]]
const DISC_HAT: [number, number][] = [[0.034, 0.042], [0.066, 0.042], [0.07, 0.038], [0.07, 0], [0.08, 0]]
const DRUM: [number, number][] = [[0.034, 0.05], [0.096, 0.05], [0.104, 0.044], [0.106, 0.01], [0.116, 0.008], [0.116, -0.004], [0.1, -0.004], [0.1, 0.02], [0.034, 0.03]]
const LUGS = Array.from({ length: 5 }, (_, i) => (i / 5) * Math.PI * 2 + 0.63)

function Disc() {
  return (
    <>
      {[-0.012, 0.006].map((x) => <Lathe key={x} profile={DISC_FACE} position={[x, 0, 0]} rotation={[0, 0, -Math.PI / 2]}><Paint /></Lathe>)}
      {Array.from({ length: 30 }, (_, i) => (
        <group key={i} rotation={[(i / 30) * Math.PI * 2, 0, 0]}>
          <mesh position={[0.001, 0.102, 0]}><boxGeometry args={[0.012, 0.046, 0.005]} /><Paint /></mesh>
        </group>
      ))}
      <Lathe profile={DISC_HAT} rotation={[0, 0, -Math.PI / 2]}><Paint /></Lathe>
      {LUGS.map((a) => <Cyl key={a} r={0.007} h={0.004} at={[0.043, Math.cos(a) * 0.05, Math.sin(a) * 0.05]} axis="x" seg={12}><Paint /></Cyl>)}
    </>
  )
}

function Drum() {
  return (
    <>
      <Lathe profile={DRUM} rotation={[0, 0, -Math.PI / 2]}><Paint /></Lathe>
      <Cyl r={0.112} h={0.006} at={[-0.008, 0, 0]} axis="x"><Paint /></Cyl>
      <Cyl r={0.03} h={0.03} at={[0.05, 0, 0]} axis="x"><Paint /></Cyl>
      {LUGS.map((a) => <Cyl key={a} r={0.007} h={0.004} at={[0.052, Math.cos(a) * 0.05, Math.sin(a) * 0.05]} axis="x" seg={12}><Paint /></Cyl>)}
    </>
  )
}


const TRACK = 0.735
/** Middle of each wheel. */
export const CORNERS: { x: number; z: number; side: 1 | -1 }[] = [
  { x: TRACK, z: 1.29, side: 1 }, { x: -TRACK, z: 1.29, side: -1 },
  { x: TRACK, z: -1.26, side: 1 }, { x: -TRACK, z: -1.26, side: -1 },
]
/** Faces an item on the right of the car outwards. */
export const facing = (side: 1 | -1, el: ReactNode) => (side > 0 ? el : <group rotation={[0, Math.PI, 0]}>{el}</group>)

export const WHEELS: { partId: string; at: V3; el: ReactNode }[] = CORNERS.flatMap(({ x, z, side }) => [
  { partId: 'rims', at: [x, 0.3, z] as V3, el: facing(side, <Rim />) },
  { partId: 'tyres', at: [x, 0.3, z] as V3, el: <Tyre /> },
  z > 0
    ? { partId: 'brake-discs', at: [x - side * 0.02, 0.3, z] as V3, el: facing(side, <Disc />) }
    : { partId: 'drums', at: [x - side * 0.03, 0.3, z] as V3, el: facing(side, <Drum />) },
])
