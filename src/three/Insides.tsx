/* oxlint-disable react/only-export-components -- exported as one placement table */
import type { ReactNode } from 'react'
import * as THREE from 'three'
import { AT_X, BearingSupport, ClutchHousing, DIFF, Differential, DriveFlanges, EndCover, GearHousing, GearKnob, GearPair, InputShaft, LeverAndGaiter, OilPlugs, OutputShaft, OUT, ReleaseLever, ReverseIdler, SelectorCover, ShiftCables, ShiftForks, ShiftHousing, Synchro } from './Gearbox'
import type { RealName } from './realModels'
import { Belt, Bolt, BORES, Box, Cyl, Gear, Hull, Pipe, Plate, Plug, Real, ribbed, Row, Tube, Turned, circle, hole, times, type V3 } from './shapes'
import { Alternator, Clutch, Compressor, EgrValve, EngineCover, GlowPlug, Injector, OilFilter, Sprocket, Starter, Thermostat, TimingBelt, WaterPump } from './Spares'

/* Engine internals. Same position and direction as the engine in Spares.tsx: belt end at -X, intake side at +Z. */

const BORE = 0.03975
/** Half the stroke of 80.5 mm. */
const THROW = 0.04025
const ROD = 0.1
/** Pistons 1 and 4 are up while 2 and 3 are down. */
const UP = [1, -1, -1, 1]

const slab = (w: number, d: number, extra: (s: THREE.Shape) => void = () => {}) => (s: THREE.Shape) => {
  const r = 0.012
  s.moveTo(-w / 2 + r, -d / 2).lineTo(w / 2 - r, -d / 2).quadraticCurveTo(w / 2, -d / 2, w / 2, -d / 2 + r).lineTo(w / 2, d / 2 - r).quadraticCurveTo(w / 2, d / 2, w / 2 - r, d / 2)
  s.lineTo(-w / 2 + r, d / 2).quadraticCurveTo(-w / 2, d / 2, -w / 2, d / 2 - r).lineTo(-w / 2, -d / 2 + r).quadraticCurveTo(-w / 2, -d / 2, -w / 2 + r, -d / 2)
  extra(s)
}
const FLAT: V3 = [-Math.PI / 2, 0, 0]
const BOLT_X = [-0.185, -0.09, 0, 0.09, 0.185]
const headBolts = BOLT_X.flatMap((x) => [-0.078, 0.078].map((z) => [x, z] as const))
const openings = (s: THREE.Shape) => {
  BORES.forEach((x) => hole(s, x, 0, BORE))
  headBolts.forEach(([x, z]) => hole(s, x, z, 0.006))
}
/** Coolant slots around the cylinders. */
const jackets = (s: THREE.Shape) => BORES.forEach((x) => [0.9, 2.24, 4.04, 5.38].forEach((a) => {
  s.holes.push(new THREE.Path().absellipse(x + Math.cos(a) * 0.053, Math.sin(a) * 0.053, 0.0075, 0.0032, 0, Math.PI * 2, true, a + Math.PI / 2))
}))

const Block = () => (
  <>
    <Plate id="in-deck" m="machined" turn={FLAT} at={[0, 0.1, 0]} depth={0.01} bevel={0.0012} draw={slab(0.43, 0.2, (s) => { openings(s); jackets(s) })} />
    <Plate id="in-block" m="iron" turn={FLAT} at={[0, 0.035, 0]} depth={0.125} draw={slab(0.42, 0.19, (s) => { BORES.forEach((x) => hole(s, x, 0, BORE + 0.004)) })} />
    {BORES.map((x) => <Tube key={x} r={BORE + 0.004} wall={0.0042} h={0.13} at={[x, 0.036, 0]} m="machined" seg={80} />)}
    {/* Crankcase: side walls and the webs that carry the main bearings */}
    {[-1, 1].map((s) => (
      <group key={s}>
        <Box size={[0.43, 0.09, 0.012]} at={[0, -0.065, s * 0.1]} m="iron" r={0.004} />
        <Box size={[0.44, 0.012, 0.024]} at={[0, -0.108, s * 0.104]} m="machined" r={0.002} />
        <Row count={6} size={[0.008, 0.15, 0.012]} from={[-0.19, 0.005, s * 0.099]} step={[0.076, 0, 0]} m="iron" />
        <Box size={[0.42, 0.01, 0.014]} at={[0, 0.02, s * 0.099]} m="iron" />
        {BORES.slice(0, 3).map((x) => <Cyl key={x} r={0.02} h={0.006} at={[x + 0.045, 0.06, s * 0.096]} axis="z" m="zinc" />)}
      </group>
    ))}
    {[-0.18, -0.09, 0, 0.09, 0.18].map((x) => (
      <Plate key={x} id="in-web" m="iron" turn={[0, Math.PI / 2, 0]} at={[x, -0.055, 0]} depth={0.02} bevel={0.001} draw={(s) => { s.moveTo(-0.096, 0.03).lineTo(-0.096, -0.025).lineTo(-0.03, -0.025).absarc(0, -0.025, 0.027, Math.PI, 0, true).lineTo(0.096, -0.025).lineTo(0.096, 0.03).closePath() }} />
    ))}
    <Box size={[0.05, 0.05, 0.02]} at={[-0.02, 0.01, 0.105]} m="iron" r={0.004} />
    <Tube r={0.03} wall={0.005} h={0.012} at={[-0.214, 0.05, -0.07]} axis="x" m="machined" />
  </>
)

const Gasket = () => (
  <>
    <Plate id="in-gasket" m="zinc" turn={FLAT} depth={0.0016} bevel={0.0003} draw={slab(0.435, 0.2, (s) => { openings(s); jackets(s) })} />
    {BORES.map((x) => <Tube key={x} r={BORE + 0.003} wall={0.0028} h={0.0032} at={[x, 0, 0]} m="steel" seg={80} />)}
  </>
)

/** Inlet and exhaust valves: x and z from the middle of the cylinder. */
const VALVES = BORES.flatMap((x) => ([[-0.016, 0.024], [0.016, 0.024], [-0.016, -0.024], [0.016, -0.024]] as const).map(([dx, z]) => [x + dx, z] as const))

const Head = () => (
  <>
    <Plate id="in-head" m="cast" turn={FLAT} depth={0.072} bevel={0.0015} draw={slab(0.43, 0.19, (s) => {
      headBolts.forEach(([x, z]) => hole(s, x, z, 0.0075))
      VALVES.forEach(([x, z]) => hole(s, x, -z, 0.0115))
      BORES.forEach((x) => hole(s, x, 0, 0.0085))
    })} />
    <Plate id="in-headtop" m="machined" turn={FLAT} at={[0, 0.0385, 0]} depth={0.006} bevel={0.001} draw={slab(0.44, 0.205, (s) => s.holes.push(new THREE.Path([[-0.205, -0.088], [-0.205, 0.088], [0.205, 0.088], [0.205, -0.088]].map(([x, y]) => new THREE.Vector2(x, y)))))} />
    {BORES.map((x) => (
      <group key={x}>
        <Tube r={0.021} wall={0.004} h={0.02} at={[x, 0, 0.1]} axis="z" m="machined" />
        <group position={[x, -0.004, -0.1]} scale={[1.3, 0.85, 1]}><Tube r={0.018} wall={0.004} h={0.018} axis="z" m="machined" /></group>
        {[-0.033, 0.033].map((d) => <Cyl key={d} r={0.004} h={0.03} at={[x + d, 0.012, -0.106]} axis="z" m="zinc" />)}
        <Tube r={0.006} wall={0.002} h={0.012} at={[x + 0.02, 0.026, -0.095]} axis="z" m="cast" />
      </group>
    ))}
    {times(5, (i) => [-0.045, 0.045].map((z) => <Box key={`${i}${z}`} size={[0.016, 0.014, 0.034]} at={[BOLT_X[i], 0.046, z]} m="cast" r={0.003} />))}
    <Box size={[0.03, 0.06, 0.08]} at={[0.225, 0, 0.01]} m="cast" r={0.006} />
    <Tube r={0.02} wall={0.004} h={0.02} at={[0.246, 0.004, 0.02]} axis="x" m="machined" />
  </>
)

const HeadBolts = () => (
  <>{headBolts.map(([x, z]) => (
    <group key={`${x}${z}`} position={[x, 0, z]}>
      <Cyl r={0.0046} h={0.11} m="steel" seg={24} />
      <Turned m="steel" seg={24} at={[0, -0.055, 0]} profile={times(26, (i) => [i % 2 ? 0.0046 : 0.0054, i * 0.0014] as const)} />
      <Turned m="steel" at={[0, 0.055, 0]} seg={12} profile={[[0, -0.002], [0.0105, -0.002], [0.0105, 0], [0.0085, 0.001], [0.0085, 0.009], [0.005, 0.009], [0.005, 0.004], [0, 0.004]]} />
    </group>
  ))}</>
)

const Valves = () => (
  <>{VALVES.map(([x, z]) => (
    <group key={`${x}${z}`} position={[x, 0, z]}>
      <Turned m="steel" seg={40} profile={[[0, -0.052], [0.0135, -0.052], [0.0138, -0.05], [0.0125, -0.0475], [0.006, -0.042], [0.0031, -0.034], [0.0031, 0.045], [0, 0.046]]} />
      <Pipe m="zinc" r={0.0013} seg={180} points={times(60, (i) => { const a = i * 0.62; return [Math.cos(a) * 0.0088, 0.005 + (i / 59) * 0.03, Math.sin(a) * 0.0088] as V3 })} />
      <Turned m="steel" at={[0, 0.036, 0]} profile={[[0.003, 0], [0.0105, 0], [0.0105, 0.0025], [0.006, 0.004], [0.003, 0.004]]} />
      <Cyl r={0.0065} h={0.008} at={[0, 0.004, 0]} m="blue" seg={24} />
    </group>
  ))}</>
)

const Rockers = () => (
  <>{VALVES.map(([x, z]) => {
    const s = Math.sign(z)
    return (
      <group key={`${x}${z}`} position={[x, 0, z]}>
        <Box size={[0.0032, 0.009, 0.044]} at={[-0.0052, 0, s * 0.016]} m="steel" r={0.0014} />
        <Box size={[0.0032, 0.009, 0.044]} at={[0.0052, 0, s * 0.016]} m="steel" r={0.0014} />
        <Box size={[0.012, 0.005, 0.01]} at={[0, -0.001, 0]} m="steel" r={0.0015} />
        <Cyl r={0.0088} h={0.0066} at={[0, 0.003, s * 0.016]} axis="x" m="machined" seg={36} />
        <Turned m="zinc" at={[0, -0.026, s * 0.036]} seg={32} profile={[[0, 0], [0.0062, 0], [0.0062, 0.017], [0.0045, 0.019], [0.0042, 0.022], [0, 0.0235]]} />
      </group>
    )
  })}</>
)

/** Egg-shaped cam. */
const Lobe = ({ at, turn }: { at: V3; turn: number }) => (
  <group position={at} rotation={[turn, 0, 0]}>
    <Plate id="lobe" m="steel" turn={[0, Math.PI / 2, 0]} depth={0.0115} bevel={0.0008} draw={(s) => { s.absarc(0, 0, 0.0155, Math.PI * 0.87, Math.PI * 2.13, false); s.absarc(0, 0.0115, 0.0068, Math.PI * 0.13, Math.PI * 0.87, false); s.closePath() }} />
  </group>
)
/** Working order 1-3-4-2, as a turn of each cylinder's cams. */
const PHASE = [0, 3, 1, 2]
const Camshafts = () => (
  <>{([1, -1] as const).map((side) => (
    <group key={side} position={[0, 0, side * 0.04]}>
      <Cyl r={0.0105} h={0.42} axis="x" m="steel" />
      {BOLT_X.map((x) => <Cyl key={x} r={0.0135} h={0.018} at={[x, 0, 0]} axis="x" m="machined" />)}
      {BORES.map((x, i) => [-0.016, 0.016].map((d) => <Lobe key={`${x}${d}`} at={[x + d, 0, 0]} turn={PHASE[i] * (Math.PI / 2) + (side > 0 ? 0.9 : -0.9)} />))}
      <Gear n={33} width={0.014} slant={0} bore={0.01} at={[0.2, 0, 0]} />
      {side < 0 && <Cyl r={0.012} h={0.03} at={[-0.222, 0, 0]} axis="x" m="steel" />}
    </group>
  ))}</>
)

const CamCover = () => (
  <>
    <Plate id="in-camcover" m="plastic" turn={FLAT} depth={0.045} bevel={0.006} draw={slab(0.43, 0.19, (s) => BORES.forEach((x) => hole(s, x, 0, 0.014)))} />
    <Plate id="in-camrim" m="plastic" turn={FLAT} at={[0, -0.0215, 0]} depth={0.007} bevel={0.0015} draw={slab(0.44, 0.205, (s) => BORES.forEach((x) => hole(s, x, 0, 0.014)))} />
    {BORES.map((x) => <Tube key={x} r={0.0175} wall={0.0035} h={0.012} at={[x, 0.025, 0]} m="rubber" />)}
    {[-0.09, 0.09].map((x) => <group key={x}><Box size={[0.085, 0.008, 0.016]} at={[x, 0.031, 0.026]} m="zinc" r={0.003} /><Bolt at={[x, 0.034, 0.026]} m="steel" /></group>)}
    {times(6, (i) => [1, -1].map((s) => <Bolt key={`${i}${s}`} at={[-0.2 + i * 0.08, -0.018, s * 0.096]} s={0.7} />))}
    <Row count={9} size={[0.004, 0.004, 0.05]} from={[-0.16, 0.0235, -0.055]} step={[0.03, 0, 0]} m="plastic" />
    <Tube r={0.024} wall={0.004} h={0.016} at={[-0.165, 0.028, -0.05]} m="plastic" />
    <Turned m="gloss" at={[-0.165, 0.036, -0.05]} profile={[[0.026, 0], [0.026, 0.013], [0.023, 0.016], [0, 0.016]]} />
    <Box size={[0.036, 0.008, 0.008]} at={[-0.165, 0.055, -0.05]} m="gloss" r={0.002} />
    <Tube r={0.01} wall={0.0025} h={0.03} at={[0.165, 0.03, -0.055]} m="plastic" />
  </>
)

const Piston = () => (
  <>
    <Turned m="cast" seg={80} profile={[
      [0, 0.0185], [0.006, 0.0215], [0.0115, 0.015], [0.02, 0.0135], [0.0235, 0.019], [0.022, 0.028], [0.0375, 0.0282], [0.0392, 0.027],
      [0.0392, 0.0225], [0.0355, 0.0225], [0.0355, 0.02], [0.0392, 0.02], [0.0392, 0.0165], [0.0355, 0.0165], [0.0355, 0.0145], [0.0392, 0.0145], [0.0392, 0.011], [0.0355, 0.011], [0.0355, 0.0078], [0.0392, 0.0078], [0.0392, 0.002], [0.034, 0.0005], [0.0335, 0.014],
    ]} />
    {[0, Math.PI].map((turn) => (
      <group key={turn} rotation={[0, turn, 0]}>
        <Plate id="skirt" m="cast" turn={[Math.PI / 2, 0, 0]} at={[0, -0.0115, 0]} depth={0.028} bevel={0.0006} draw={(q) => { q.absarc(0, 0, 0.039, 0.95, Math.PI - 0.95, false); q.absarc(0, 0, 0.0355, Math.PI - 0.95, 0.95, true); q.closePath() }} />
        <Tube r={0.016} wall={0.0045} h={0.016} at={[0.022, -0.008, 0]} axis="x" m="cast" />
      </group>
    ))}
  </>
)

/** Ring with its small gap. */
const Ring = ({ y, m = 'steel' }: { y: number; m?: 'steel' | 'zinc' }) => (
  <Plate id="piston-ring" m={m} turn={[Math.PI / 2, 0, 0.6]} at={[0, y, 0]} depth={0.002} bevel={0.0003} draw={(s) => { s.absarc(0, 0, 0.0398, 0.05, Math.PI * 2 - 0.05, false); s.absarc(0, 0, 0.0362, Math.PI * 2 - 0.05, 0.05, true); s.closePath() }} />
)
const Rings = () => (
  <>
    <Ring y={0.0213} /><Ring y={0.0155} /><Ring y={0.0094} m="zinc" />
    <Tube r={0.0112} wall={0.0045} h={0.056} at={[0, -0.008, 0]} axis="x" m="machined" />
  </>
)

/** Rod with its origin at the small end. */
const Rod = () => (
  <>
    <Tube r={0.0165} wall={0.005} h={0.02} axis="x" m="steel" />
    <Plate id="rod-beam" m="steel" turn={[0, Math.PI / 2, 0]} at={[0, -ROD / 2, 0]} depth={0.007} bevel={0.0012} draw={(s) => { s.moveTo(-0.0095, 0.037).lineTo(0.0095, 0.037).lineTo(0.0165, -0.025).lineTo(-0.0165, -0.025).closePath() }} />
    {[-1, 1].map((s) => <Box key={s} size={[0.014, 0.058, 0.004]} at={[0, -ROD / 2 + 0.006, s * 0.0115]} turn={[s * -0.11, 0, 0]} m="steel" r={0.0015} />)}
    <Tube r={0.0295} wall={0.0065} h={0.02} at={[0, -ROD, 0]} axis="x" m="steel" />
    {[-1, 1].map((s) => (
      <group key={s}>
        <Box size={[0.019, 0.034, 0.011]} at={[0, -ROD, s * 0.029]} m="steel" r={0.003} />
        <Box size={[0.0195, 0.0008, 0.0125]} at={[0, -ROD, s * 0.029]} m="rubber" r={0.0002} />
        <Bolt at={[0, -ROD - 0.017, s * 0.03]} axis="-y" s={0.75} m="steel" />
      </group>
    ))}
  </>
)

const Crankshaft = () => (
  <>
    {[-0.18, -0.09, 0, 0.09, 0.18].map((x) => <Cyl key={x} r={0.024} h={0.024} at={[x, 0, 0]} axis="x" m="machined" seg={64} />)}
    {BORES.map((x, i) => (
      <group key={x} position={[x, 0, 0]} rotation={[UP[i] > 0 ? 0 : Math.PI, 0, 0]}>
        <Cyl r={0.0225} h={0.03} at={[0, THROW, 0]} axis="x" m="machined" seg={64} />
        {[-0.0235, 0.0235].map((d) => (
          <Plate key={d} id="crank-web" m="iron" turn={[0, Math.PI / 2, 0]} at={[d, 0, 0]} depth={0.0165} bevel={0.002} draw={(s) => {
            s.absarc(0, THROW, 0.029, 0.1, Math.PI - 0.1, false)
            s.lineTo(-0.032, 0.0).lineTo(-0.056, -0.012).absarc(0, 0, 0.0575, Math.PI + 0.22, Math.PI * 2 - 0.22, false).lineTo(0.032, 0.0).closePath()
          }} />
        ))}
      </group>
    ))}
    <Turned axis="-x" m="steel" at={[-0.19, 0, 0]} profile={[[0, 0], [0.021, 0], [0.021, 0.02], [0.0165, 0.022], [0.0165, 0.06], [0, 0.06]]} />
    <Gear n={22} width={0.012} slant={0} bore={0.014} at={[-0.206, 0, 0]} />
    <Turned axis="x" m="machined" at={[0.19, 0, 0]} profile={[[0, 0], [0.03, 0], [0.043, 0.006], [0.043, 0.022], [0.012, 0.022], [0.012, 0.012], [0, 0.012]]} />
    {circle(6, 0.034).map(([y, z, a]) => <Cyl key={a} r={0.0045} h={0.001} at={[0.2122, y, z]} axis="x" m="rubber" seg={20} />)}
  </>
)

const HalfShell = ({ r, w, at, flip }: { r: number; w: number; at: V3; flip?: boolean }) => (
  <Plate id={`shell${r}${w}`} m="copper" turn={[flip ? Math.PI : 0, Math.PI / 2, 0]} at={at} depth={w} bevel={0.0003} draw={(s) => { s.absarc(0, 0, r, 0.03, Math.PI - 0.03, false); s.absarc(0, 0, r - 0.0024, Math.PI - 0.03, 0.03, true); s.closePath() }} />
)
const Bearings = () => (
  <>
    {[-0.18, -0.09, 0, 0.09, 0.18].map((x) => <group key={x}><HalfShell r={0.0262} w={0.018} at={[x, 0.004, 0]} /><HalfShell r={0.0262} w={0.018} at={[x, -0.004, 0]} flip /></group>)}
  </>
)

const MainCaps = () => (
  <>{[-0.18, -0.09, 0, 0.09, 0.18].map((x) => (
    <group key={x} position={[x, 0, 0]}>
      <Plate id="main-cap" m="iron" turn={[0, Math.PI / 2, 0]} depth={0.021} bevel={0.0015} draw={(s) => { s.moveTo(-0.055, 0.022).lineTo(-0.0268, 0.022).absarc(0, 0.022, 0.0268, Math.PI, Math.PI * 2, false).lineTo(0.055, 0.022).lineTo(0.055, -0.004).lineTo(0.034, -0.022).lineTo(-0.034, -0.022).lineTo(-0.055, -0.004).closePath() }} />
      {[-0.042, 0.042].map((z) => <group key={z}><Bolt at={[0, -0.011, z]} axis="-y" m="steel" s={1.05} /><Cyl r={0.0048} h={0.03} at={[0, 0.034, z]} m="steel" seg={24} /></group>)}
    </group>
  ))}</>
)

const Jets = () => (
  <>{BORES.map((x) => (
    <group key={x} position={[x, 0, 0]}>
      <Box size={[0.022, 0.005, 0.018]} m="zinc" r={0.002} />
      <Bolt at={[0.004, 0.002, 0]} s={0.7} />
      <Pipe points={[[-0.006, 0, 0], [-0.012, 0.008, -0.012], [-0.012, 0.022, -0.022], [-0.008, 0.034, -0.022]]} r={0.0022} m="steel" />
    </group>
  ))}</>
)

const OilPump = () => (
  <>
    <Box size={[0.07, 0.045, 0.075]} m="cast" r={0.01} />
    <Turned axis="-x" m="cast" at={[-0.034, 0, 0]} profile={[[0, 0], [0.026, 0], [0.026, 0.01], [0.012, 0.012], [0.012, 0.022], [0, 0.022]]} />
    <Sprocket r={0.03} teeth={24} windows={5} at={[-0.066, 0, 0]} />
    {([[0.022, 0.025], [-0.022, -0.025], [0.022, -0.025]] as const).map(([x, z]) => <Bolt key={`${x}${z}`} at={[x, -0.0225, z]} axis="-y" s={0.85} />)}
    <Pipe points={[[0.03, 0, 0], [0.07, 0, 0], [0.105, -0.005, -0.004], [0.13, -0.02, -0.01], [0.135, -0.04, -0.012]]} r={0.0095} m="painted" />
    <Turned m="painted" at={[0.135, -0.05, -0.012]} profile={[[0.0095, 0.012], [0.03, 0.006], [0.031, -0.004], [0, -0.004]]} />
    <Row count={9} size={[0.0015, 0.001, 0.05]} from={[0.115, -0.0545, -0.012]} step={[0.005, 0, 0]} m="zinc" />
    <Tube r={0.01} wall={0.003} h={0.03} at={[0.012, 0.034, 0.012]} m="steel" />
  </>
)

const Sump = () => (
  <>
    <Plate id="in-sumprim" m="cast" turn={FLAT} at={[0, 0.05, 0]} depth={0.012} bevel={0.0015} draw={slab(0.44, 0.225, (s) => s.holes.push(new THREE.Path([[-0.195, -0.09], [-0.195, 0.09], [0.195, 0.09], [0.195, -0.09]].map(([x, y]) => new THREE.Vector2(x, y)))))} />
    <Plate id="in-sump" m="cast" turn={FLAT} at={[0, 0.012, 0]} depth={0.07} bevel={0.002} draw={slab(0.41, 0.2, (s) => s.holes.push(new THREE.Path([[-0.198, -0.093], [-0.198, 0.093], [0.198, 0.093], [0.198, -0.093]].map(([x, y]) => new THREE.Vector2(x, y)))))} />
    <Box size={[0.41, 0.01, 0.2]} at={[0, -0.022, 0]} m="cast" r={0.004} />
    <Box size={[0.26, 0.04, 0.17]} at={[0.05, -0.043, 0]} m="cast" r={0.018} />
    <Row count={7} size={[0.004, 0.06, 0.008]} from={[-0.16, 0.01, 0.103]} step={[0.053, 0, 0]} m="cast" />
    {times(7, (i) => [1, -1].map((s) => <Bolt key={`${i}${s}`} at={[-0.195 + i * 0.065, 0.044, s * 0.108]} axis="-y" s={0.75} />))}
    <Bolt at={[0.13, -0.046, 0.085]} axis="z" s={1.5} m="steel" />
    <Tube r={0.0135} wall={0.004} h={0.002} at={[0.13, -0.046, 0.086]} axis="z" m="copper" />
  </>
)

const Dipstick = () => (
  <>
    <Pipe points={[[0.018, -0.11, 0], [0.01, -0.03, 0], [0, 0.05, 0], [-0.004, 0.13, 0]]} r={0.0036} m="steel" />
    <Pipe points={[[0.0195, -0.2, 0], [0.019, -0.16, 0], [0.018, -0.11, 0]]} r={0.0018} m="zinc" />
    <Box size={[0.006, 0.035, 0.0016]} at={[0.02, -0.21, 0]} m="zinc" r={0.0006} />
    <Pipe points={[[-0.004, 0.128, 0], [-0.018, 0.15, 0], [-0.004, 0.168, 0], [0.01, 0.15, 0], [-0.004, 0.13, 0]]} r={0.0036} m="yellow" />
    <Bolt at={[0.012, -0.02, 0.006]} axis="z" s={0.7} />
  </>
)

const FuelRail = () => (
  <>
    <Cyl r={0.0115} h={0.3} axis="x" m="steel" />
    {[-0.15, 0.15].map((x) => <Cyl key={x} r={0.015} h={0.02} at={[x, 0, 0]} axis="x" m="zinc" seg={6} />)}
    <Cyl r={0.0115} h={0.035} at={[0.176, 0, 0]} axis="x" m="steel" /><Plug at={[0.2, 0, 0]} axis="x" s={0.75} />
    {BORES.map((x) => (
      <group key={x}>
        <Cyl r={0.0075} h={0.013} at={[x, 0.016, 0]} m="zinc" seg={6} />
        <Pipe points={[[x, 0.02, 0], [x, 0.045, 0.004], [x + 0.012, 0.062, -0.018], [x + 0.012, 0.055, -0.055], [x, 0.035, -0.078]]} r={0.0034} m="steel" />
        <group position={[x, 0.032, -0.081]} rotation={[-0.9, 0, 0]}><Cyl r={0.0078} h={0.014} m="zinc" seg={6} /></group>
      </group>
    ))}
    {[-0.09, 0.09].map((x) => <group key={x}><Box size={[0.018, 0.03, 0.008]} at={[x, -0.018, 0.004]} m="zinc" r={0.002} /><Bolt at={[x, -0.026, 0.008]} axis="z" s={0.8} /></group>)}
  </>
)

const HighPressurePump = () => (
  <>
    <Turned axis="x" m="cast" profile={[[0, -0.045], [0.02, -0.045], [0.022, -0.04], [0.035, -0.036], [0.036, -0.03], [0.036, 0.02], [0.03, 0.028], [0, 0.028]]} />
    <Hull id="hp-flange" m="cast" at={[-0.032, 0, 0]} depth={0.009} circles={[[0, 0.046, 0.011], [0.042, -0.026, 0.011], [-0.042, -0.026, 0.011]]} />
    <Turned m="cast" at={[0, 0.03, 0]} profile={[[0.024, 0], [0.024, 0.022], [0.02, 0.026], [0.014, 0.028], [0.014, 0.036], [0, 0.036]]} />
    <Cyl r={0.0085} h={0.012} at={[0, 0.07, 0]} m="zinc" seg={6} />
    <Tube r={0.0065} wall={0.002} h={0.03} at={[0.024, 0.02, 0.034]} axis="z" m="steel" />
    <Tube r={0.0065} wall={0.002} h={0.03} at={[-0.004, -0.012, 0.045]} axis="z" m="steel" />
    <Plug at={[0.04, 0.0, 0]} axis="x" s={0.8} />
    <Cyl r={0.009} h={0.03} at={[-0.055, 0, 0]} axis="x" m="steel" />
  </>
)

const TimingCover = () => {
  const outline: V3[] = [[0, 0.15, 0.082], [0.078, 0, 0.056], [0, -0.16, 0.05], [-0.07, -0.03, 0.048]]
  return (
    <>
      <Hull id="tcover" m="plastic" at={[0.008, 0, 0]} depth={0.036} wall={0.0035} bevel={0.0012} circles={outline} />
      <Hull id="tcover-face" m="plastic" at={[-0.0115, 0, 0]} depth={0.005} bevel={0.0015} circles={outline} />
      <Hull id="tcover-step" m="plastic" at={[-0.016, 0, 0]} depth={0.006} circles={[[0, 0.15, 0.06], [0.05, 0.02, 0.05], [-0.04, 0.0, 0.05]]} />
      <Row count={5} size={[0.004, 0.1, 0.004]} from={[-0.019, 0.09, -0.05]} step={[0, 0, 0.025]} m="plastic" />
      <Box size={[0.004, 0.006, 0.17]} at={[-0.0155, -0.045, 0.004]} m="plastic" r={0.0015} />
      {([[0.21, -0.055], [0.21, 0.055], [0.02, 0.12], [0.0, -0.105], [-0.19, 0.045]] as const).map(([y, z]) => <group key={`${y}${z}`}><Cyl r={0.011} h={0.03} at={[0.006, y, z]} axis="x" m="plastic" /><Bolt at={[-0.01, y, z]} axis="-x" s={0.8} /></group>)}
    </>
  )
}

const CrankPulley = () => (
  <>
    <Turned m="painted" axis="-x" profile={ribbed(0.074, 0.032, 7)} />
    <Turned m="rubber" axis="-x" profile={[[0.05, 0.0105], [0.056, 0.0108]]} />
    {circle(6, 0.036).map(([y, z, a]) => <Bolt key={a} at={[-0.01, y, z]} axis="-x" s={0.8} />)}
    <Bolt at={[-0.015, 0, 0]} axis="-x" s={1.7} m="steel" />
  </>
)

/** Ribbed belt around the pulley, alternator and compressor, with its guide roller. */
const AuxBelt = () => (
  <>
    <Belt wheels={[[0, 0, 0.076], [0.215, 0.11, 0.031], [0.2, -0.05, 0.059]]} width={0.023} teeth={false} />
    <Turned axis="-x" m="plastic" at={[0, 0.02, 0.118]} profile={[[0.008, -0.013], [0.026, -0.013], [0.028, -0.011], [0.028, 0.011], [0.026, 0.013], [0.008, 0.013]]} />
    <Bolt at={[-0.013, 0.02, 0.118]} axis="-x" />
  </>
)

const Intake = () => (
  <>
    <Box size={[0.38, 0.07, 0.07]} at={[0, -0.03, 0.035]} r={0.028} m="plastic" />
    <Row count={9} size={[0.004, 0.076, 0.074]} from={[-0.16, -0.03, 0.035]} step={[0.04, 0, 0]} m="plastic" />
    {BORES.map((x) => (
      <group key={x}>
        <Pipe points={[[x, 0, 0.04], [x, 0.042, 0.026], [x, 0.042, -0.01], [x, 0.025, -0.045]]} r={0.021} m="plastic" />
        <Tube r={0.024} wall={0.006} h={0.008} at={[x, 0.022, -0.05]} axis="z" m="plastic" />
      </group>
    ))}
    <Tube r={0.034} h={0.05} at={[0.21, -0.025, 0.035]} axis="x" m="cast" wall={0.005} />
    <Cyl r={0.0285} h={0.002} at={[0.21, -0.025, 0.035]} axis="x" m="brass" />
    <Box size={[0.04, 0.05, 0.05]} at={[0.21, 0.015, 0.035]} m="plastic" r={0.006} />
    <Plug at={[0.21, 0.018, 0.068]} axis="z" s={0.9} />
    <Plug at={[-0.1, 0.012, 0.045]} s={0.7} />
  </>
)

const Manifold = () => (
  <>
    <Plate id="in-manifold" m="machined" at={[0, 0.018, 0.04]} depth={0.01} bevel={0.001} draw={(s) => {
      s.moveTo(-0.185, -0.026).lineTo(0.185, -0.026).lineTo(0.185, 0.026).lineTo(-0.185, 0.026).closePath()
      BORES.forEach((x) => { s.holes.push(new THREE.Path().absellipse(x, 0, 0.019, 0.0125, 0, Math.PI * 2, true)); hole(s, x - 0.034, 0, 0.0045); hole(s, x + 0.034, 0, 0.0045) })
    }} />
    <Cyl r={0.027} h={0.33} at={[0, -0.012, -0.012]} axis="x" m="iron" c={0.012} />
    {BORES.map((x) => <group key={x} scale={[1.2, 1, 1]} position={[x, 0.01, 0.015]}><Cyl r={0.019} h={0.05} axis="z" m="iron" /></group>)}
    <Pipe points={[[0, -0.02, -0.015], [0.0, -0.045, -0.024], [0, -0.075, -0.026]]} r={0.026} m="iron" />
    <Box size={[0.09, 0.012, 0.075]} at={[0, -0.08, -0.026]} m="iron" r={0.004} />
    {([[-0.034, -0.054], [0.034, -0.054], [-0.034, 0.002], [0.034, 0.002]] as const).map(([x, z]) => <Bolt key={`${x}${z}`} at={[x, -0.074, z]} s={0.8} m="steel" />)}
    {BORES.map((x) => <Bolt key={x} at={[x + 0.034, 0.018, 0.035]} axis="-z" s={0.8} m="steel" />)}
  </>
)

/** A piece: where it sits when closed, and where it goes when open. The open place is measured in metres across and up on the screen. */
export interface Placed { id: string; at: V3; to: [number, number]; el: ReactNode }
interface Scene { az: number; el: number; needs: RealName[]; pieces: Placed[] }

const pistonY = (i: number) => -0.11 + UP[i] * THROW + ROD

export const INSIDE_SCENES: Record<string, Scene> = {
  engine: {
    az: -0.6, el: 0.3, needs: ['turbo', 'alternator', 'clutch-disc', 'clutch-cover', 'clutch-bearing'],
    pieces: [
      { id: 'cover', at: [0, 0.236, 0], to: [0, 1.18], el: <EngineCover /> },
      { id: 'cam-cover', at: [0, 0.19, 0], to: [0, 1.0], el: <CamCover /> },
      { id: 'cams', at: [0, 0.172, 0], to: [0, 0.85], el: <Camshafts /> },
      { id: 'rockers', at: [0, 0.152, 0], to: [0, 0.73], el: <Rockers /> },
      { id: 'valves', at: [0, 0.128, 0], to: [0, 0.6], el: <Valves /> },
      { id: 'head', at: [0, 0.118, 0], to: [0, 0.42], el: <Head /> },
      { id: 'head-bolts', at: [0, 0.135, 0], to: [-0.5, 0.5], el: <HeadBolts /> },
      { id: 'gasket', at: [0, 0.079, 0], to: [0, 0.25], el: <Gasket /> },
      { id: 'block', at: [0, -0.027, 0], to: [0, 0.02], el: <Block /> },
      { id: 'pistons', at: [0, 0, 0], to: [0, -0.27], el: BORES.map((x, i) => <group key={x} position={[x, pistonY(i) + 0.008, 0]}><Piston /></group>) },
      { id: 'rings', at: [0, 0, 0], to: [-0.52, -0.3], el: BORES.map((x, i) => <group key={x} position={[x, pistonY(i) + 0.008, 0]}><Rings /></group>) },
      { id: 'rods', at: [0, 0, 0], to: [0, -0.45], el: BORES.map((x, i) => <group key={x} position={[x, pistonY(i), 0]}><Rod /></group>) },
      { id: 'jets', at: [0, -0.02, 0.05], to: [0.46, -0.72], el: <Jets /> },
      { id: 'crank', at: [0, -0.11, 0], to: [0, -0.74], el: <Crankshaft /> },
      { id: 'bearings', at: [0, -0.11, 0], to: [-0.52, -0.62], el: <Bearings /> },
      { id: 'caps', at: [0, -0.132, 0], to: [0, -0.91], el: <MainCaps /> },
      { id: 'oil-pump', at: [-0.12, -0.185, 0.03], to: [-0.52, -0.88], el: <OilPump /> },
      { id: 'sump', at: [0, -0.19, 0], to: [0, -1.1], el: <Sump /> },
      { id: 'dipstick', at: [0.2, 0.13, 0.125], to: [0.36, 0.3], el: <Dipstick /> },
      { id: 'injectors', at: [0, 0.2, 0], to: [0.52, 0.92], el: BORES.map((x) => <group key={x} position={[x, 0, 0]}><Injector /></group>) },
      { id: 'rail', at: [0, 0.215, 0.112], to: [0.52, 1.15], el: <FuelRail /> },
      { id: 'glow-plugs', at: [0, 0.13, -0.04], to: [0.52, 0.66], el: BORES.map((x) => <group key={x} position={[x, 0, 0]}><GlowPlug /></group>) },
      { id: 'hp-pump', at: [-0.165, 0.05, 0.078], to: [-0.56, 0.86], el: <HighPressurePump /> },
      { id: 'timing-belt', at: [-0.236, 0.05, 0], to: [-0.82, 0.14], el: <TimingBelt pump={false} /> },
      { id: 'timing-cover', at: [-0.245, 0.05, 0], to: [-1.16, 0.2], el: <TimingCover /> },
      { id: 'pump', at: [-0.206, 0.02, -0.07], to: [-0.5, 0.12], el: <WaterPump /> },
      { id: 'pulley', at: [-0.275, -0.11, 0], to: [-1.2, -0.28], el: <CrankPulley /> },
      { id: 'aux-belt', at: [-0.275, -0.11, 0], to: [-0.92, -0.3], el: <AuxBelt /> },
      { id: 'thermostat', at: [0.19, -0.02, 0.135], to: [0.5, 0.2], el: <Thermostat /> },
      { id: 'intake', at: [-0.01, 0.1, 0.15], to: [1.02, 1.05], el: <Intake /> },
      { id: 'egr', at: [0.12, 0.17, -0.2], to: [0.9, 0.72], el: <EgrValve /> },
      { id: 'manifold', at: [0, 0.1, -0.145], to: [-1.02, 0.98], el: <Manifold /> },
      { id: 'turbo', at: [0.01, 0, -0.215], to: [-1.05, 0.66], el: <Real name="turbo" /> },
      { id: 'oil-filter', at: [-0.02, -0.04, 0.155], to: [1.2, 0.72], el: <OilFilter /> },
      { id: 'alternator', at: [-0.18, 0, 0.215], to: [0.92, 0.36], el: <Alternator /> },
      { id: 'compressor', at: [-0.17, -0.16, 0.2], to: [1.2, 0.04], el: <Compressor /> },
      { id: 'starter', at: [0.12, -0.17, 0.17], to: [1.2, -0.36], el: <Starter /> },
      { id: 'clutch', at: [0.32, -0.11, 0], to: [0.72, -0.16], el: <Clutch /> },
    ],
  },
  gearbox: {
    az: 0.6, el: 0.28, needs: ['clutch-bearing'],
    pieces: [
      { id: 'knob', at: [0.16, 0.44, -0.42], to: [0.782, 0.9], el: <group scale={1.4}><GearKnob /></group> },
      { id: 'lever', at: [0.16, 0.25, -0.42], to: [0.782, 0.6], el: <LeverAndGaiter /> },
      { id: 'shift-housing', at: [0.16, 0.22, -0.42], to: [0.782, 0.46], el: <ShiftHousing /> },
      { id: 'cables', at: [0.2, 0.2, -0.28], to: [0.238, 0.72], el: <group rotation={[0, 0.6, 0]}><ShiftCables /></group> },
      { id: 'selector', at: [0.2, 0.07, -0.02], to: [-0.306, 0.62], el: <SelectorCover /> },
      { id: 'forks', at: [0.19, 0.045, -0.04], to: [-0.731, 0.66], el: <ShiftForks /> },
      { id: 'release', at: [0.06, 0, 0], to: [-0.663, 0.2], el: <><ReleaseLever /><Real name="clutch-bearing" at={[0.0, 0, 0]} /></> },
      { id: 'bell', at: [0, 0, 0], to: [-0.986, 0.2], el: <ClutchHousing /> },
      { id: 'input', at: [0, 0, 0], to: [-0.17, 0.36], el: <InputShaft /> },
      { id: 'output', at: [0, OUT[0], OUT[1]], to: [-0.17, -0.3], el: <OutputShaft /> },
      { id: 'gear4', at: [AT_X[4], 0, 0], to: [-0.425, 0.06], el: <GearPair gear={4} /> },
      { id: 'sync34', at: [AT_X.sync34, 0, 0], to: [-0.289, 0.09], el: <Synchro /> },
      { id: 'gear3', at: [AT_X[3], 0, 0], to: [-0.153, 0.06], el: <GearPair gear={3} /> },
      { id: 'gear2', at: [AT_X[2], 0, 0], to: [0.017, 0.06], el: <GearPair gear={2} /> },
      { id: 'sync12', at: [AT_X.sync12, OUT[0], OUT[1]], to: [0.17, 0.0], el: <Synchro r={0.034} /> },
      { id: 'gear1', at: [AT_X[1], 0, 0], to: [0.306, 0.06], el: <GearPair gear={1} /> },
      { id: 'support', at: [AT_X.support, 0, 0], to: [0.476, 0.06], el: <BearingSupport /> },
      { id: 'gear5', at: [AT_X[5], 0, 0], to: [0.629, 0.06], el: <GearPair gear={5} /> },
      { id: 'sync5', at: [AT_X.sync5, 0, 0], to: [0.765, 0.09], el: <Synchro sides={1} /> },
      { id: 'reverse', at: [0.215, 0.02, -0.06], to: [0.17, -0.3], el: <ReverseIdler /> },
      { id: 'diff', at: [AT_X.pinion, DIFF[0], DIFF[1]], to: [-0.612, -0.34], el: <Differential /> },
      { id: 'flanges', at: [AT_X.pinion, DIFF[0], DIFF[1]], to: [-0.969, -0.36], el: <DriveFlanges /> },
      { id: 'case', at: [0.105, 0, 0], to: [0.527, -0.42], el: <GearHousing /> },
      { id: 'end-cover', at: [0.262, 0, 0], to: [0.986, 0.06], el: <EndCover /> },
      { id: 'plugs', at: [0.155, -0.06, 0.03], to: [0.952, -0.4], el: <OilPlugs /> },
    ],
  },
}
