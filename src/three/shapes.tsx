/* oxlint-disable react/only-export-components -- shared building blocks for the drawn parts */
import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js'
import { realScene, type RealName } from './realModels'
import { M, type Finish } from './surfaces'

export type V3 = [number, number, number]
export type Axis = 'x' | 'y' | 'z' | '-x' | '-z' | '-y'

export const TURN: Record<Axis, V3> = {
  y: [0, 0, 0], '-y': [Math.PI, 0, 0], x: [0, 0, -Math.PI / 2], '-x': [0, 0, Math.PI / 2], z: [Math.PI / 2, 0, 0], '-z': [-Math.PI / 2, 0, 0],
}
export const times = <T,>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i))
/** Cylinder centres along the crankshaft. */
export const BORES = [-0.135, -0.045, 0.045, 0.135]
/** Points spread evenly on a circle. */
export const circle = (n: number, r: number, start = 0) => times(n, (i) => {
  const a = start + (i / n) * Math.PI * 2
  return [Math.cos(a) * r, Math.sin(a) * r, a] as const
})

/* Building blocks. Turned and pressed pieces have small chamfers, because real edges catch the light. */

const cache = new Map<string, THREE.BufferGeometry>()
export const cached = (key: string, build: () => THREE.BufferGeometry) => {
  let geometry = cache.get(key)
  if (!geometry) cache.set(key, geometry = build())
  return geometry
}

/** A shape turned on a lathe around its axis. The profile lists radius and height. */
/** Outlines can be written in either direction. Three.js needs them anticlockwise, or the surface faces inwards. */
const anticlockwise = (profile: readonly (readonly [number, number])[]) => {
  const area = profile.reduce((sum, [r, h], i) => { const [r2, h2] = profile[(i + 1) % profile.length]; return sum + r * h2 - r2 * h }, 0)
  return area < 0 ? [...profile].reverse() : profile
}

export function Turned({ profile, m, at = [0, 0, 0], axis = 'y', seg = 64 }: { profile: readonly (readonly [number, number])[]; m: Finish; at?: V3; axis?: Axis; seg?: number }) {
  const geometry = cached(`t${seg}${profile.join()}`, () =>
    toCreasedNormals(new THREE.LatheGeometry(anticlockwise(profile).map(([r, h]) => new THREE.Vector2(Math.max(r, 0.00001), h)), seg), 0.55))
  return <mesh geometry={geometry} material={M[m]} position={at} rotation={TURN[axis]} />
}

export function Cyl({ r, r2 = r, h, m, at, axis, seg, c = 0.0016 }: { r: number; r2?: number; h: number; m: Finish; at?: V3; axis?: Axis; seg?: number; c?: number }) {
  const e = Math.min(c, h * 0.25, r * 0.25, r2 * 0.25)
  return <Turned m={m} at={at} axis={axis} seg={seg} profile={[[0, -h / 2], [r2 - e, -h / 2], [r2, -h / 2 + e], [r, h / 2 - e], [r - e, h / 2], [0, h / 2]]} />
}

/** An open ring or tube with wall thickness. */
export const Tube = ({ r, wall = 0.003, h, ...rest }: { r: number; wall?: number; h: number; m: Finish; at?: V3; axis?: Axis; seg?: number }) => {
  const e = Math.min(0.001, wall / 3)
  const i = r - wall
  return <Turned {...rest} profile={[[i, -h / 2 + e], [i + e, -h / 2], [r - e, -h / 2], [r, -h / 2 + e], [r, h / 2 - e], [r - e, h / 2], [i + e, h / 2], [i, h / 2 - e], [i, -h / 2 + e]]} />
}

export function Box({ size: [x, y, z], at, r = 0.004, m, turn }: { size: V3; at?: V3; r?: number; m: Finish; turn?: V3 }) {
  const geometry = cached(`b${x},${y},${z},${r}`, () => new RoundedBoxGeometry(x, y, z, 4, Math.min(r, x / 2.01, y / 2.01, z / 2.01)))
  return <mesh geometry={geometry} material={M[m]} position={at} rotation={turn} />
}

export function Pipe({ points, r, m, seg = 64 }: { points: V3[]; r: number; m: Finish; seg?: number }) {
  const geometry = cached(`p${r}${seg}${points.join()}`, () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, 'centripetal'), seg, r, 20))
  return <mesh geometry={geometry} material={M[m]} />
}

/** A flat outline with thickness and a rounded edge, lying in the XY plane. */
export function Plate({ id, draw, depth, bevel = 0.002, m, at, turn }: { id: string; draw: (s: THREE.Shape) => void; depth: number; bevel?: number; m: Finish; at?: V3; turn?: V3 }) {
  const geometry = cached(`e${id}`, () => {
    const shape = new THREE.Shape()
    draw(shape)
    const g = new THREE.ExtrudeGeometry(shape, { depth: depth - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 32 })
    return toCreasedNormals(g.translate(0, 0, -depth / 2 + bevel), 0.6)
  })
  return <mesh geometry={geometry} material={M[m]} position={at} rotation={turn} />
}
export const hole = (s: THREE.Shape, x: number, y: number, r: number) => { s.holes.push(new THREE.Path().absarc(x, y, r, 0, Math.PI * 2, true)) }

/** Repeats one box along a line in a single draw call. */
export function Row({ count, size, from, step, m }: { count: number; size: V3; from: V3; step: V3; m: Finish }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const key = [from, step].join()
  useLayoutEffect(() => {
    const [x, y, z, dx, dy, dz] = key.split(',').map(Number)
    const o = new THREE.Matrix4()
    for (let i = 0; i < count; i++) ref.current!.setMatrixAt(i, o.makeTranslation(x + dx * i, y + dy * i, z + dz * i))
    ref.current!.instanceMatrix.needsUpdate = true
    ref.current!.computeBoundingBox()
    ref.current!.computeBoundingSphere()
  }, [count, key])
  return <instancedMesh ref={ref} args={[cached(`r${size.join()}`, () => new THREE.BoxGeometry(...size)), M[m], count]} />
}

/** Flanged hex bolt. */
export const Bolt = ({ at, axis = 'y', s = 1, m = 'zinc' }: { at: V3; axis?: Axis; s?: number; m?: Finish }) => (
  <group position={at} rotation={TURN[axis]} scale={s}>
    <Cyl r={0.0085} r2={0.0092} h={0.002} m={m} at={[0, 0.001, 0]} seg={32} />
    <Turned m={m} seg={6} profile={[[0, 0.002], [0.0064, 0.002], [0.0064, 0.0072], [0.0052, 0.0082], [0, 0.0082]]} />
    <Cyl r={0.0032} h={0.001} m={m} at={[0, 0.0084, 0]} seg={20} />
  </group>
)

/** Electrical connector with its locking tab and a short sleeve for the wires. */
export const Plug = ({ at, axis = 'y', s = 1 }: { at: V3; axis?: Axis; s?: number }) => (
  <group position={at} rotation={TURN[axis]} scale={s}>
    <Box size={[0.026, 0.024, 0.019]} m="plastic" r={0.0025} />
    <Box size={[0.0285, 0.004, 0.0215]} at={[0, -0.007, 0]} m="plastic" r={0.001} />
    <Row count={5} size={[0.0014, 0.016, 0.021]} from={[-0.009, 0.002, 0]} step={[0.0045, 0, 0]} m="plastic" />
    <Box size={[0.009, 0.015, 0.004]} at={[0, 0.003, 0.0115]} m="gloss" r={0.001} />
    <Turned m="rubber" seg={24} profile={times(9, (i) => [i % 2 ? 0.0062 : 0.0074, 0.012 + i * 0.0022] as const)} />
  </group>
)

/** Hose clamp with its screw. */
export const Clamp = ({ r, at, axis = 'y' }: { r: number; at: V3; axis?: Axis }) => (
  <group position={at} rotation={TURN[axis]}>
    <Tube r={r + 0.0016} wall={0.0016} h={0.009} m="steel" />
    <Box size={[0.009, 0.01, 0.016]} at={[r + 0.005, 0, 0]} m="steel" r={0.002} />
    <Cyl r={0.0036} h={0.022} axis="z" at={[r + 0.006, 0, 0.004]} m="steel" seg={6} />
  </group>
)

/** Folded rubber boot between two radii. */
export const bellows = (r1: number, r2: number, length: number, folds: number, depth = 0.006) => times(folds * 2 + 1, (i) => {
  const t = i / (folds * 2)
  return [r1 + (r2 - r1) * t + (i % 2 ? -depth : 0), t * length] as const
})

/** Ribbed belt pulley. */
export const ribbed = (r: number, width: number, ribs = 6) => [
  [0, -width / 2], [r + 0.002, -width / 2], [r + 0.002, -width / 2 + 0.002],
  ...times(ribs * 2 + 1, (i) => [r - (i % 2 ? 0.0032 : 0), -width / 2 + 0.003 + (i / (ribs * 2)) * (width - 0.006)] as const),
  [r + 0.002, width / 2 - 0.002], [r + 0.002, width / 2], [r * 0.72, width / 2], [r * 0.68, width / 2 - 0.006], [r * 0.34, width / 2 - 0.006], [r * 0.3, width / 2], [0, width / 2],
] as const

/** Ball joint: housing, rubber boot and threaded stud. */
export const BallJoint = ({ at, axis = 'y', s = 1 }: { at?: V3; axis?: Axis; s?: number }) => (
  <group position={at} rotation={TURN[axis]} scale={s}>
    <Turned m="steel" profile={[[0, -0.016], [0.013, -0.016], [0.0175, -0.012], [0.0185, 0], [0.0165, 0.007], [0, 0.007]]} />
    <Turned m="rubber" profile={[[0.015, 0.006], [0.0185, 0.011], [0.0165, 0.017], [0.011, 0.023], [0.0075, 0.025]]} />
    <Turned m="steel" profile={[[0.0075, 0.02], [0.0065, 0.034], ...times(12, (i) => [i % 2 ? 0.0052 : 0.006, 0.035 + i * 0.0013] as const), [0.0045, 0.052], [0, 0.052]]} seg={32} />
  </group>
)

/** Printed lettering. */
export function Label({ text, size, at, turn, color = '#e8e8e6', font = 'bold 90px Arial, sans-serif', back }: { text: string[]; size: [number, number]; at: V3; turn?: V3; color?: string; font?: string; back?: string }) {
  const key = text.join('|')
  const map = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 768
    canvas.height = Math.round((768 * size[1]) / size[0])
    const g = canvas.getContext('2d')!
    if (back) { g.fillStyle = back; g.fillRect(0, 0, canvas.width, canvas.height) }
    g.fillStyle = color
    g.font = font
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    const lines = key.split('|')
    lines.forEach((line, i) => g.fillText(line, canvas.width / 2, (canvas.height * (i + 0.5)) / lines.length, canvas.width * 0.94))
    const texture = new THREE.CanvasTexture(canvas)
    texture.colorSpace = THREE.SRGBColorSpace
    texture.anisotropy = 8
    return texture
  }, [key, size, color, font, back])
  return <mesh position={at} rotation={turn}><planeGeometry args={size} /><meshStandardMaterial map={map} transparent={!back} roughness={0.45} polygonOffset polygonOffsetFactor={-2} /></mesh>
}

/** One of the scanned or detailed models. */
export function Real({ name, m, at, turn, flip }: { name: RealName; m?: Finish; at?: V3; turn?: V3; flip?: V3 }) {
  const object = useMemo(() => {
    const copy = realScene(name)?.clone(true)
    if (copy && m) copy.traverse((o) => { if (o instanceof THREE.Mesh) o.material = M[m] })
    return copy
  }, [name, m])
  return object ? <group position={at} rotation={turn} scale={flip}><primitive object={object} /></group> : null
}

/* Belt drives. Wheels lie in the YZ plane. */

/** Outline of a belt pulled tight around wheels given as z, y and radius. */
export function hullOf(wheels: readonly V3[]) {
  const points = wheels.flatMap(([z, y, r]) => circle(90, r).map(([a, b]) => [z + a, y + b])).sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const half = (list: number[][]) => {
    const out: number[][] = []
    for (const p of list) {
      while (out.length > 1 && (out.at(-1)![0] - out.at(-2)![0]) * (p[1] - out.at(-2)![1]) - (out.at(-1)![1] - out.at(-2)![1]) * (p[0] - out.at(-2)![0]) <= 0) out.pop()
      out.push(p)
    }
    return out.slice(0, -1)
  }
  return [...half(points), ...half(points.reverse())]
}
function beltPath(wheels: V3[]) {
  const hull = hullOf(wheels)
  const path = new THREE.CurvePath<THREE.Vector2>()
  hull.forEach((p, i) => { const q = hull[(i + 1) % hull.length]; path.add(new THREE.LineCurve(new THREE.Vector2(p[0], p[1]), new THREE.Vector2(q[0], q[1]))) })
  return path
}

export function Belt({ wheels, width, x = 0, teeth = true }: { wheels: V3[]; width: number; x?: number; teeth?: boolean }) {
  const key = JSON.stringify([wheels, width, teeth])
  const { band, spots } = useMemo(() => {
    const path = beltPath(JSON.parse(key)[0])
    const at = (n: number) => times(n, (i) => {
      const u = i / n
      const p = path.getPointAt(u)
      const t = path.getPointAt((u + 0.002) % 1).sub(path.getPointAt((u + 0.998) % 1)).normalize()
      return { p, out: new THREE.Vector2(t.y, -t.x) }
    })
    const ring = at(360)
    const corners = [[-1, 0.0002], [1, 0.0002], [1, 0.0022], [-1, 0.0022]]
    const position: number[] = []
    ring.forEach((_, i) => corners.forEach((_, j) => {
      const [a, b] = [ring[i], ring[(i + 1) % ring.length]]
      const [c, d] = [corners[j], corners[(j + 1) % 4]]
      const v = (s: typeof a, [e, o]: number[]) => [e * width / 2, s.p.y + s.out.y * o, s.p.x + s.out.x * o]
      position.push(...v(a, c), ...v(b, c), ...v(b, d), ...v(a, c), ...v(b, d), ...v(a, d))
    }))
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3))
    return { band: toCreasedNormals(g, 0.6), spots: at(Math.round(path.getLength() / 0.0085)) }
  }, [key, width])
  const ref = useRef<THREE.InstancedMesh>(null)
  useLayoutEffect(() => {
    if (!ref.current) return
    const o = new THREE.Object3D()
    spots.forEach(({ p, out }, i) => {
      o.position.set(0, p.y - out.y * 0.0012, p.x - out.x * 0.0012)
      o.rotation.set(Math.atan2(-out.y, out.x), 0, 0)
      o.updateMatrix()
      ref.current!.setMatrixAt(i, o.matrix)
    })
    ref.current.instanceMatrix.needsUpdate = true
    ref.current.computeBoundingBox()
    ref.current.computeBoundingSphere()
  }, [spots])
  return (
    <group position={[x, 0, 0]}>
      <mesh geometry={band}><meshStandardMaterial color="#1a1a1a" roughness={0.8} side={THREE.DoubleSide} /></mesh>
      {teeth && <instancedMesh ref={ref} args={[cached(`tooth${width}`, () => new RoundedBoxGeometry(width, 0.0042, 0.0034, 2, 0.001)), M.rubber, spots.length]} />}
    </group>
  )
}


/** A casing around several round openings, drawn along X. Circles are z, y and radius. With a wall it is an open shell. */
export function Hull({ id, circles, depth, wall, bores = [], bevel = 0.002, m, at }: { id: string; circles: V3[]; depth: number; wall?: number; bores?: V3[]; bevel?: number; m: Finish; at?: V3 }) {
  return (
    <Plate id={`hull-${id}`} m={m} at={at} turn={[0, -Math.PI / 2, 0]} depth={depth} bevel={bevel} draw={(shape) => {
      hullOf(circles).forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)))
      shape.closePath()
      if (wall) shape.holes.push(new THREE.Path(hullOf(circles.map(([z, y, r]) => [z, y, r - wall] as V3)).reverse().map(([x, y]) => new THREE.Vector2(x, y))))
      bores.forEach(([z, y, r]) => hole(shape, z, y, r))
    }} />
  )
}

/** Half the size of one tooth step for all gears, in metres. The pitch radius is this times the number of teeth. */
export const PITCH = 0.0012

/** Gear wheel around X. Slanted teeth unless straight. */
export function Gear({ n, width = 0.015, bore = 0.013, slant = 9, m = 'steel', at }: { n: number; width?: number; bore?: number; slant?: number; m?: Finish; at?: V3 }) {
  const r = n * PITCH
  const geometry = cached(`g${n},${width},${bore},${slant}`, () => {
    const shape = new THREE.Shape()
    for (let i = 0; i < n; i++) {
      ([[-0.3, -0.0027], [-0.14, 0.0021], [0.14, 0.0021], [0.3, -0.0027]] as const).forEach(([t, h], k) => {
        const a = ((i + t) / n) * Math.PI * 2
        const p = [Math.cos(a) * (r + h), Math.sin(a) * (r + h)] as const
        if (i + k) shape.lineTo(...p)
        else shape.moveTo(...p)
      })
    }
    shape.closePath()
    hole(shape, 0, 0, bore)
    const g = new THREE.ExtrudeGeometry(shape, { depth: width, bevelEnabled: false, steps: 4, curveSegments: 20 }).translate(0, 0, -width / 2)
    const p = g.getAttribute('position')
    for (let i = 0; i < p.count; i++) {
      const a = (p.getZ(i) * slant * 0.045) / r
      const [x, y] = [p.getX(i), p.getY(i)]
      p.setXY(i, x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a))
    }
    return toCreasedNormals(g, 0.5)
  })
  return (
    <group position={at} rotation={[0, Math.PI / 2, 0]}>
      <mesh geometry={geometry} material={M[m]} />
      {r > 0.026 && [-1, 1].map((s) => <Tube key={s} r={bore + 0.007} wall={0.007} h={0.004} axis="z" at={[0, 0, s * (width / 2 + 0.0015)]} m={m} />)}
    </group>
  )
}

/** Rubber bush in a steel sleeve. */
export const Bush = ({ r, h, at, axis }: { r: number; h: number; at: V3; axis: Axis }) => (
  <group position={at} rotation={TURN[axis]}>
    <Tube r={r} wall={0.003} h={h} m="steel" />
    <Turned m="rubber" profile={[[r * 0.42, -h * 0.55], [r * 0.7, -h * 0.5], [r - 0.003, -h * 0.42], [r - 0.003, h * 0.42], [r * 0.7, h * 0.5], [r * 0.42, h * 0.55]]} />
    <Tube r={r * 0.44} wall={0.003} h={h * 1.25} m="zinc" />
  </group>
)
