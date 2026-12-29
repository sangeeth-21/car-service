/* oxlint-disable react/only-export-components -- the curves are worked out next to where they are drawn */
import { useMemo } from 'react'
import * as THREE from 'three'
import type { End, Link, LinkKind } from '../data/systems'
import { Clamp, Cyl, Plug, times, Tube, Turned } from './shapes'
import { M, type Finish } from './surfaces'

const LOOK: Record<LinkKind, { r: number; m: Finish }> = {
  hose: { r: 0.0165, m: 'rubber' }, pipe: { r: 0.005, m: 'steel' }, duct: { r: 0.03, m: 'plastic' }, wire: { r: 0.0042, m: 'plastic' },
  power: { r: 0.0075, m: 'red' }, cable: { r: 0.0048, m: 'rubber' }, shaft: { r: 0.009, m: 'steel' }, fit: { r: 0.004, m: 'picked' },
}

interface Point { at: THREE.Vector3; out: THREE.Vector3 }
interface BuiltRun { a: Point; b: Point; curve: THREE.Curve<THREE.Vector3>; geometry: THREE.BufferGeometry | null; free: [boolean, boolean] }
export interface Built { link: Link; r: number; runs: BuiltRun[]; middle: THREE.Vector3 }
/** Turns an end on a part into a place in the scene. Null when that part is not shown. */
export type Resolve = (end: End) => Point | null

/** Surface of a bent tube. Wire looms and ducts get the ribs of corrugated sleeving. */
function tube(curve: THREE.Curve<THREE.Vector3>, r: number, kind: LinkKind) {
  const length = curve.getLength()
  const step = kind === 'wire' ? 0.0022 : kind === 'duct' ? 0.009 : 0
  const segments = step ? Math.min(900, Math.round((length / step) * 2)) : Math.min(260, Math.max(48, Math.round(length / 0.006)))
  const geometry = new THREE.TubeGeometry(curve, segments, r, step === 0.0022 ? 10 : 20)
  if (!step) return geometry
  // Ribs in the middle, smooth ends.
  const p = geometry.getAttribute('position')
  const around = step === 0.0022 ? 11 : 21
  const c = new THREE.Vector3()
  const v = new THREE.Vector3()
  for (let i = 0; i <= segments; i++) {
    const t = i / segments
    if (i % 2 || (kind === 'duct' && (t < 0.22 || t > 0.78))) continue
    curve.getPointAt(t, c)
    for (let j = 0; j < around; j++) {
      const n = i * around + j
      v.fromBufferAttribute(p, n).sub(c).multiplyScalar(kind === 'wire' ? 0.8 : 0.9).add(c)
      p.setXYZ(n, v.x, v.y, v.z)
    }
  }
  geometry.computeVertexNormals()
  return geometry
}

export function buildLinks(links: Link[], resolve: Resolve, useVia: boolean): Built[] {
  return links.flatMap((link) => {
    const r = link.r ?? LOOK[link.kind].r
    const runs = link.runs.flatMap(({ from, to, via }): BuiltRun[] => {
      const a = resolve(from)
      const b = resolve(to)
      if (!a || !b) return []
      const free: [boolean, boolean] = [!from[0], !to[0]]
      if (link.kind === 'fit') return [{ a, b, free, curve: new THREE.LineCurve3(a.at, b.at), geometry: null }]
      const lead = THREE.MathUtils.clamp(a.at.distanceTo(b.at) * 0.22, 0.02, 0.13)
      const start = a.at.clone().addScaledVector(a.out, lead)
      const end = b.at.clone().addScaledVector(b.out, lead)
      const points = [a.at, start, ...(useVia && via ? via.map((p) => new THREE.Vector3(...p)) : []), end, b.at]
      const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal')
      return [{ a, b, free, curve, geometry: tube(curve, r, link.kind) }]
    })
    return runs.length ? [{ link, r, runs, middle: runs[0].curve.getPoint(0.5) }] : []
  })
}

const UP = new THREE.Vector3(0, 1, 0)

/** The fitting on the end of a hose, pipe or wire. */
function Fitting({ point, r, kind, free, m }: { point: Point; r: number; kind: LinkKind; free: boolean; m: Finish }) {
  const turn = useMemo(() => new THREE.Quaternion().setFromUnitVectors(UP, point.out), [point])
  return (
    <group position={point.at} quaternion={turn}>
      {kind === 'hose' || kind === 'duct' ? (
        <>
          <Tube r={r + 0.0012} wall={0.0022} h={0.03} at={[0, 0.006, 0]} m={m} />
          <Clamp r={r + 0.0012} at={[0, 0.006, 0]} />
        </>
      ) : kind === 'pipe' ? (
        <>
          <Cyl r={r * 1.75} h={Math.max(0.01, r * 1.8)} at={[0, r, 0]} m="zinc" seg={6} />
          <Cyl r={r * 1.35} h={r * 3} at={[0, r * 2.4, 0]} m="zinc" seg={32} />
        </>
      ) : kind === 'wire' ? (
        free ? <group rotation={[0, 0.6, 0]}><Plug at={[0, -0.02, 0]} s={0.8} /></group> : <Cyl r={r * 1.3} h={0.012} at={[0, 0.004, 0]} m="rubber" />
      ) : kind === 'power' ? (
        <>
          <Turned m="copper" profile={[[0.0045, -0.0015], [0.0105, -0.0015], [0.0105, 0.0015], [0.0045, 0.0015], [0.0045, -0.0015]]} />
          <Cyl r={r * 0.85} h={0.024} at={[0, 0.012, 0]} m="copper" />
          <Cyl r={r * 1.25} h={0.03} at={[0, 0.034, 0]} m="rubber" />
        </>
      ) : kind === 'cable' ? (
        <Cyl r={r * 1.9} h={0.036} at={[0, 0.016, 0]} m="plastic" />
      ) : kind === 'shaft' ? (
        <>
          <Cyl r={r * 1.8} h={0.03} at={[0, 0.03, 0]} m="cast" />
          <Cyl r={r * 0.8} h={r * 5} at={[0, 0.008, 0]} axis="x" m="steel" />
          <Cyl r={r * 1.6} h={0.024} at={[0, -0.01, 0]} m="cast" />
        </>
      ) : null}
    </group>
  )
}

const dot = new THREE.SphereGeometry(1, 16, 12)

export function Links({ built, selected }: { built: Built[]; selected: string | null }) {
  return built.map(({ link, r, runs }) => {
    const chosen = link.id === selected
    const m: Finish = chosen ? 'picked' : link.kind === 'power' && link.id === 'earth' ? 'rubber' : LOOK[link.kind].m
    return (
      <group key={link.id} userData={{ partId: '#link', pieceId: link.id }}>
        {runs.map((run, i) => (run.geometry ? (
          <group key={i}>
            <mesh geometry={run.geometry} material={M[m]} />
            <Fitting point={run.a} r={r} kind={link.kind} free={run.free[0]} m={m} />
            <Fitting point={run.b} r={r} kind={link.kind} free={run.free[1]} m={m} />
          </group>
        ) : (
          <group key={i}>
            {/* A dotted line where parts bolt straight together. */}
            {times(Math.max(1, Math.round(run.curve.getLength() / 0.026)) + 1, (k) => {
              const n = Math.max(1, Math.round(run.curve.getLength() / 0.026))
              return <mesh key={k} geometry={dot} material={M.picked} position={run.curve.getPoint(k / n)} scale={k % n ? (chosen ? 0.0055 : 0.0036) : 0.0085} />
            })}
          </group>
        )))}
      </group>
    )
  })
}
