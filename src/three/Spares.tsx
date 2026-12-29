/* oxlint-disable react/only-export-components -- the parts are exported together as one placement table */
import type { ReactNode } from 'react'
import * as THREE from 'three'
import { GearLever, Gearbox } from './Gearbox'
import type { RealName } from './realModels'
import { BORES, BallJoint, Belt, Bolt, Box, Clamp, Cyl, Label, Pipe, Plate, Plug, Real, Row, Tube, Turned, bellows, circle, hole, hullOf, ribbed, times, type V3, Bush } from './shapes'
import type { Finish } from './surfaces'
import { CORNERS, facing } from './Wheels'

/* Engine. The belt end faces -X, the gearbox end +X, the intake side +Z and the exhaust side -Z. */

export const Injector = () => (
  <>
    <Turned m="steel" seg={40} profile={[[0, -0.098], [0.0025, -0.097], [0.0036, -0.09], [0.0036, -0.072], [0.0072, -0.069], [0.0072, -0.045], [0.0088, -0.042], [0.0088, -0.006], [0.0112, -0.003], [0.0112, 0.012], [0.0095, 0.015], [0.0095, 0.03], [0, 0.03]]} />
    <Tube r={0.0098} wall={0.004} h={0.0018} at={[0, -0.07, 0]} m="copper" />
    <Cyl r={0.0125} h={0.012} at={[0, 0.02, 0]} m="machined" seg={6} />
    <Turned m="gloss" at={[0, 0.03, 0]} profile={[[0.0115, 0], [0.0125, 0.003], [0.0125, 0.02], [0.011, 0.023], [0, 0.024]]} />
    <Plug at={[0.019, 0.044, 0]} axis="x" s={0.62} />
    <group position={[0, 0.006, 0.011]} rotation={[0.9, 0, 0]}>
      <Cyl r={0.006} h={0.022} at={[0, 0.009, 0]} m="steel" />
      <Cyl r={0.0082} h={0.01} at={[0, 0.018, 0]} m="zinc" seg={6} />
    </group>
    <Cyl r={0.0032} h={0.016} at={[-0.013, 0.043, 0]} axis="x" m="plastic" />
  </>
)

export const GlowPlug = () => (
  <Turned m="steel" seg={36} profile={[
    [0, -0.075], [0.0018, -0.074], [0.0024, -0.071], [0.0024, -0.04], [0.004, -0.037], [0.004, -0.02],
    ...times(20, (i) => [i % 2 ? 0.0044 : 0.0051, -0.019 + i * 0.001] as const), [0.0046, 0.003], [0.0046, 0.02], [0.004, 0.022], [0.004, 0.026], [0.0022, 0.027], [0.0022, 0.034], [0.0028, 0.035], [0.0028, 0.04], [0, 0.041],
  ]} />
)

/** Thermostat housing. The radiator and tank hoses both end here, and the pump draws from it. */
export const Thermostat = () => (
  <>
    <Box size={[0.085, 0.07, 0.045]} m="plastic" r={0.012} />
    <Tube r={0.0185} wall={0.003} h={0.035} at={[0.01, -0.01, 0.036]} axis="z" m="plastic" />
    <Tube r={0.0125} wall={0.0025} h={0.035} at={[-0.026, 0.015, 0.036]} axis="z" m="plastic" />
    {([[0.036, 0.028], [-0.036, -0.028], [0.036, -0.028]] as const).map(([x, y]) => <Bolt key={`${x}${y}`} at={[x, y, 0.022]} axis="z" s={0.8} />)}
    <Row count={4} size={[0.004, 0.072, 0.03]} from={[-0.034, 0, 0.002]} step={[0.0225, 0, 0]} m="plastic" />
  </>
)

/** Plastic top cover with its oil filler cap. */
export const EngineCover = () => (
  <>
      <Plate id="engine-cover" m="plastic" at={[0.015, 0, 0.005]} turn={[-Math.PI / 2, 0, 0]} depth={0.034} bevel={0.009} draw={(s) => {
        s.moveTo(-0.18, -0.085).lineTo(0.15, -0.085).quadraticCurveTo(0.185, -0.08, 0.185, -0.045).lineTo(0.185, 0.06).quadraticCurveTo(0.18, 0.09, 0.14, 0.09)
        s.lineTo(-0.1, 0.09).quadraticCurveTo(-0.13, 0.09, -0.14, 0.065).lineTo(-0.18, 0.055).quadraticCurveTo(-0.198, 0.05, -0.198, 0.03).lineTo(-0.198, -0.06).quadraticCurveTo(-0.198, -0.085, -0.18, -0.085)
      }} />
      <Row count={5} size={[0.28, 0.005, 0.005]} from={[0.01, 0.018, -0.06]} step={[0, 0, 0.014]} m="plastic" />
      <Box size={[0.13, 0.006, 0.05]} at={[0.075, 0.018, 0.052]} m="gloss" r={0.003} />
      <Label text={['TDI']} size={[0.1, 0.036]} at={[0.075, 0.0222, 0.052]} turn={[-Math.PI / 2, 0, 0]} color="#cfd2d4" font="italic bold 230px Arial, sans-serif" />
      <Turned m="plastic" at={[-0.165, -0.003, -0.045]} profile={[[0.02, 0], [0.02, 0.02], [0.025, 0.022], [0.025, 0.036], [0.022, 0.039], [0, 0.039]]} />
      <Box size={[0.034, 0.008, 0.008]} at={[-0.165, 0.039, -0.045]} m="plastic" r={0.002} />
  </>
)

/** The engine from outside. Parts that are shown next to it are left off. */
export function Engine({ without = [] }: { without?: string[] }) {
  return (
    <>
      {/* Block and sump */}
      <Box size={[0.42, 0.2, 0.2]} at={[0, -0.03, 0]} r={0.012} m="iron" />
      <Box size={[0.44, 0.014, 0.225]} at={[0, 0.072, 0]} r={0.003} m="machined" />
      <Box size={[0.44, 0.05, 0.225]} at={[0, -0.11, 0]} r={0.008} m="iron" />
      {[1, -1].map((s) => (
        <group key={s}>
          <Row count={6} size={[0.008, 0.15, 0.012]} from={[-0.19, -0.02, s * 0.105]} step={[0.076, 0, 0]} m="iron" />
          <Box size={[0.42, 0.01, 0.014]} at={[0, -0.02, s * 0.104]} m="iron" />
          {BORES.slice(0, 3).map((x) => <Cyl key={x} r={0.02} h={0.006} at={[x + 0.045, 0.028, s * 0.102]} axis="z" m="zinc" />)}
          {times(7, (i) => <Bolt key={i} at={[-0.195 + i * 0.065, -0.146, s * 0.114]} axis="-y" s={0.8} />)}
        </group>
      ))}
      <Box size={[0.43, 0.045, 0.22]} at={[0, -0.16, 0]} r={0.008} m="cast" />
      <Box size={[0.3, 0.07, 0.19]} at={[0.05, -0.205, 0]} r={0.022} m="painted" />
      <Bolt at={[0.12, -0.215, 0.096]} axis="z" s={1.3} />
      {/* Cylinder head and cam cover */}
      <Box size={[0.43, 0.075, 0.19]} at={[0, 0.118, 0]} r={0.008} m="cast" />
      <Box size={[0.44, 0.012, 0.205]} at={[0, 0.158, 0]} r={0.003} m="machined" />
      <Box size={[0.42, 0.05, 0.18]} at={[0, 0.187, 0]} r={0.016} m="plastic" />
      {times(6, (i) => [1, -1].map((s) => <Bolt key={`${i}${s}`} at={[-0.19 + i * 0.076, 0.165, s * 0.097]} s={0.75} />))}
      <group position={[0, 0.228, 0]}><EngineCover /></group>
      {/* Fuel rail, pipes and injectors */}
      <Cyl r={0.0115} h={0.3} at={[0, 0.21, 0.118]} axis="x" m="steel" />
      {[-0.15, 0.15].map((x) => <Cyl key={x} r={0.015} h={0.02} at={[x, 0.21, 0.118]} axis="x" m="zinc" seg={6} />)}
      {BORES.map((x) => (
        <group key={x}>
          <Pipe points={[[x, 0.217, 0.118], [x + 0.004, 0.243, 0.122], [x + 0.016, 0.25, 0.108], [x + 0.02, 0.232, 0.094]]} r={0.0034} m="steel" />
          <Cyl r={0.0075} h={0.013} at={[x, 0.226, 0.118]} m="zinc" seg={6} />
        </group>
      ))}
      {/* Intake manifold */}
      <Box size={[0.38, 0.07, 0.07]} at={[-0.01, 0.07, 0.185]} r={0.028} m="plastic" />
      <Row count={9} size={[0.004, 0.076, 0.074]} from={[-0.17, 0.07, 0.185]} step={[0.04, 0, 0]} m="plastic" />
      {BORES.map((x) => <Pipe key={x} points={[[x, 0.1, 0.19], [x, 0.142, 0.176], [x, 0.142, 0.14], [x, 0.125, 0.09]]} r={0.021} m="plastic" />)}
      <Tube r={0.034} h={0.05} at={[0.2, 0.075, 0.185]} axis="x" m="cast" wall={0.005} />
      <Box size={[0.04, 0.05, 0.05]} at={[0.2, 0.115, 0.185]} m="plastic" r={0.006} />
      <Plug at={[0.2, 0.118, 0.218]} axis="z" s={0.9} />
      {/* Oil filter housing and cooler */}
      <Cyl r={0.043} r2={0.038} h={0.1} at={[-0.02, -0.055, 0.155]} m="cast" />
      <Turned m="plastic" at={[-0.02, -0.004, 0.155]} profile={[[0.045, 0], ...times(12, (i) => [i % 2 ? 0.0455 : 0.044, 0.002 + i * 0.002] as const), [0.04, 0.028], [0.019, 0.03], [0, 0.03]]} />
      <Cyl r={0.0175} h={0.014} at={[-0.02, 0.032, 0.155]} m="plastic" seg={6} />
      <Row count={9} size={[0.075, 0.004, 0.07]} from={[0.075, -0.1, 0.145]} step={[0, 0.0085, 0]} m="machined" />
      <Box size={[0.07, 0.07, 0.062]} at={[0.075, -0.066, 0.145]} m="cast" r={0.006} />
      {/* Exhaust side */}
      <Box size={[0.36, 0.05, 0.012]} at={[0, 0.118, -0.102]} m="machined" r={0.002} />
      <Cyl r={0.026} h={0.33} at={[0, 0.095, -0.15]} axis="x" m="iron" c={0.012} />
      {BORES.map((x) => <Cyl key={x} r={0.02} h={0.06} at={[x, 0.115, -0.125]} axis="z" m="iron" />)}
      {times(8, (i) => <Bolt key={i} at={[-0.16 + i * 0.0457, i % 2 ? 0.138 : 0.1, -0.108]} axis="-z" s={0.75} />)}
      {!without.includes('turbo') && <Real name="turbo" at={[0.01, 0.0, -0.215]} />}
      <Pipe points={[[-0.01, 0.075, -0.2], [-0.05, 0.13, -0.19], [-0.07, 0.12, -0.13], [-0.07, 0.03, -0.105]]} r={0.005} m="steel" />
      {/* Timing cover, crank pulley and belt */}
      <Plate id="timing-cover" m="plastic" at={[-0.236, 0.05, 0]} turn={[0, -Math.PI / 2, 0]} depth={0.042} bevel={0.007} draw={(s) => {
        s.moveTo(-0.05, -0.2).lineTo(0.05, -0.2).quadraticCurveTo(0.07, -0.19, 0.075, -0.15).lineTo(0.092, 0.11).quadraticCurveTo(0.09, 0.18, 0, 0.185).quadraticCurveTo(-0.09, 0.18, -0.092, 0.11).lineTo(-0.075, -0.15).quadraticCurveTo(-0.07, -0.19, -0.05, -0.2)
      }} />
      <Box size={[0.006, 0.006, 0.17]} at={[-0.258, 0.08, 0]} m="plastic" r={0.002} />
      <Row count={4} size={[0.005, 0.11, 0.004]} from={[-0.258, 0.145, -0.05]} step={[0, 0, 0.033]} m="plastic" />
      {([[0.2, -0.05], [0.2, 0.05], [0.07, -0.084], [0.07, 0.084]] as const).map(([y, z]) => <Bolt key={`${y}${z}`} at={[-0.257, y, z]} axis="-x" s={0.8} />)}
      <Turned m="painted" axis="-x" at={[-0.275, -0.11, 0]} profile={ribbed(0.074, 0.032, 7)} />
      {circle(6, 0.036).map(([y, z, a]) => <Bolt key={a} at={[-0.284, -0.11 + y, z]} axis="-x" s={0.8} />)}
      <Bolt at={[-0.29, -0.11, 0]} axis="-x" s={1.7} m="steel" />
      {!without.includes('alternator') && (
        <>
          <Real name="alternator" at={[-0.165, 0.0, 0.215]} />
          <Turned m="steel" axis="-x" at={[-0.262, 0.0, 0.215]} profile={ribbed(0.029, 0.03, 6)} />
          <Belt wheels={[[0, -0.11, 0.076], [0.215, 0, 0.031]]} width={0.021} x={-0.275} teeth={false} />
        </>
      )}
      {/* Gearbox end, wiring and hoses */}
      <Cyl r={0.136} h={0.014} at={[0.226, -0.075, 0]} axis="x" m="iron" />
      <Tube r={0.139} h={0.01} wall={0.008} at={[0.232, -0.075, 0]} axis="x" m="steel" seg={110} />
      {circle(8, 0.034).map(([y, z, a]) => <Bolt key={a} at={[0.232, -0.075 + y, z]} axis="x" s={0.9} />)}
      <Box size={[0.05, 0.065, 0.09]} at={[0.235, 0.125, 0]} m="plastic" r={0.012} />
      <Tube r={0.0165} wall={0.0025} h={0.04} at={[0.272, 0.135, 0.02]} axis="x" m="plastic" />
      <Plug at={[0.235, 0.168, -0.02]} s={0.8} />
      <group position={[0.19, -0.02, 0.135]}><Thermostat /></group>
      {/* High-pressure fuel pump behind the timing belt */}
      <Cyl r={0.032} h={0.07} at={[-0.175, 0.05, 0.12]} axis="x" m="cast" />
      <Cyl r={0.014} h={0.03} at={[-0.165, 0.09, 0.125]} m="cast" />
      <Pipe points={[[-0.165, 0.105, 0.125], [-0.165, 0.15, 0.13], [-0.18, 0.19, 0.125], [-0.15, 0.21, 0.118]]} r={0.0036} m="steel" />
      <Pipe points={[[-0.2, 0.2, 0.09], [-0.1, 0.196, 0.142], [0.05, 0.195, 0.145], [0.2, 0.185, 0.12], [0.25, 0.19, 0.03]]} r={0.0085} m="rubber" />
      {[-0.12, 0, 0.12].map((x) => <Tube key={x} r={0.0105} h={0.007} at={[x, 0.196, 0.143]} axis="x" m="plastic" />)}
      <Pipe points={[[0.17, -0.09, 0.112], [0.172, 0.02, 0.125], [0.178, 0.16, 0.112], [0.18, 0.24, 0.11]]} r={0.004} m="steel" />
      <Pipe points={[[0.18, 0.235, 0.11], [0.166, 0.258, 0.11], [0.18, 0.276, 0.11], [0.194, 0.258, 0.11], [0.18, 0.238, 0.11]]} r={0.0036} m="yellow" />
    </>
  )
}

/** Toothed wheel with cut-outs. */
export const Sprocket = ({ r, teeth, windows = 0, at, m = 'steel' }: { r: number; teeth: number; windows?: number; at: V3; m?: Finish }) => (
  <group position={at}>
    <Plate id={`sprocket${r}${teeth}${windows}`} turn={[0, -Math.PI / 2, 0]} depth={0.024} bevel={0.0006} m={m} draw={(s) => {
      times(teeth * 4, (i) => {
        const a = ((i + 0.5) / (teeth * 4)) * Math.PI * 2
        const q = i % 4 < 2 ? r - 0.0006 : r - 0.0034
        if (i) s.lineTo(Math.cos(a) * q, Math.sin(a) * q)
        else s.moveTo(Math.cos(a) * q, Math.sin(a) * q)
      })
      s.closePath()
      circle(windows, r * 0.6).forEach(([x, y]) => hole(s, x, y, r * 0.2))
    }} />
    <Cyl r={r * 0.34} h={0.03} axis="x" m="steel" />
    <Bolt at={[-0.015, 0, 0]} axis="-x" s={Math.max(0.9, r * 26)} m="steel" />
  </group>
)

/** Camshaft, high-pressure pump, crankshaft, coolant pump and tensioner, as z, y and radius. */
const DRIVE: V3[] = [[0, 0.15, 0.06], [0.078, 0.0, 0.041], [0.0, -0.16, 0.031], [-0.07, -0.03, 0.032], [-0.064, 0.055, 0.0205]]
export function TimingBelt({ pump = true }: { pump?: boolean }) {
  return (
    <>
      <Belt wheels={DRIVE} width={0.025} />
      <Sprocket r={0.06} teeth={44} windows={5} at={[0, 0.15, 0]} />
      <Sprocket r={0.041} teeth={30} windows={4} at={[0, 0, 0.078]} />
      <Sprocket r={0.031} teeth={22} at={[0, -0.16, 0]} />
      {pump && <Sprocket r={0.032} teeth={24} at={[0, -0.03, -0.07]} />}
      <group position={[0, 0.055, -0.064]}>
        <Turned axis="-x" m="machined" profile={[[0.009, -0.013], [0.0195, -0.013], [0.0205, -0.012], [0.0205, 0.012], [0.0195, 0.013], [0.016, 0.013], [0.015, 0.009], [0.009, 0.009], [0.009, 0.013]]} />
        <Cyl r={0.0095} h={0.032} axis="x" m="steel" />
        <Box size={[0.004, 0.01, 0.038]} at={[-0.016, 0, 0.01]} m="zinc" r={0.001} turn={[0.5, 0, 0]} />
        <Bolt at={[-0.017, 0, 0]} axis="-x" m="steel" />
      </group>
      <group position={[0, 0.03, 0.012]}>
        <Turned axis="-x" m="plastic" profile={[[0.007, -0.014], [0.018, -0.014], [0.0195, -0.012], [0.0195, 0.012], [0.018, 0.014], [0.007, 0.014]]} />
        <Bolt at={[-0.014, 0, 0]} axis="-x" />
      </group>
    </>
  )
}

/** Coolant pump with a toothed wheel for the timing belt. The wheel faces -X, the impeller dips into the block at +X. */
export const WaterPump = () => (
  <>
    <Sprocket r={0.032} teeth={24} at={[-0.03, 0, 0]} />
    <Turned axis="x" m="cast" seg={80} profile={[[0, -0.014], [0.02, -0.014], [0.022, -0.012], [0.022, -0.004], [0.037, -0.002], [0.037, 0.006], [0.03, 0.008], [0.029, 0.016], [0, 0.016]]} />
    <Plate id="pump-flange" m="cast" turn={[0, Math.PI / 2, 0]} at={[0.001, 0, 0]} depth={0.008} bevel={0.0012} draw={(s) => {
      hullOf([[0, 0.043, 0.011], [0.039, -0.023, 0.011], [-0.039, -0.023, 0.011]]).forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)))
      s.closePath()
      ;([[0, 0.043], [0.039, -0.023], [-0.039, -0.023]] as const).forEach(([x, y]) => hole(s, x, y, 0.0045))
    }} />
    {([[0.043, 0], [-0.023, 0.039], [-0.023, -0.039]] as const).map(([y, z]) => <Bolt key={`${y}${z}`} at={[-0.003, y, z]} axis="-x" s={0.85} />)}
    <Turned axis="x" m="blue" at={[0.011, 0, 0]} profile={[[0.0295, -0.002], [0.0315, -0.001], [0.0315, 0.001], [0.0295, 0.002]]} />
    <Cyl r={0.006} h={0.03} at={[0.026, 0, 0]} axis="x" m="steel" />
    <Turned axis="x" m="plastic" at={[0.024, 0, 0]} profile={[[0.006, -0.003], [0.026, -0.003], [0.027, -0.002], [0.027, 0], [0.012, 0.002], [0.01, 0.014], [0.006, 0.015]]} />
    {times(7, (i) => <group key={i} position={[0.03, 0, 0]} rotation={[(i / 7) * Math.PI * 2, 0, 0]}><Box size={[0.012, 0.017, 0.002]} at={[0, 0.0175, 0]} turn={[0.65, 0, 0]} m="plastic" r={0.0008} /></group>)}
  </>
)

/* Filters */

/** Folded paper in a round cartridge. */
export function OilFilter() {
  return (
    <>
      <Plate id="oil-pleats" m="paper" turn={[Math.PI / 2, 0, 0]} at={[0, -0.012, 0]} depth={0.1} bevel={0} draw={(s) => {
        const n = 58
        times(n * 2, (i) => {
          const a = (i / (n * 2)) * Math.PI * 2
          const q = i % 2 ? 0.0205 : 0.0318
          if (i) s.lineTo(Math.cos(a) * q, Math.sin(a) * q)
          else s.moveTo(Math.cos(a) * q, Math.sin(a) * q)
        })
        s.closePath()
        hole(s, 0, 0, 0.0145)
      }} />
      {[-0.063, 0.039].map((y) => <Tube key={y} r={0.033} wall={0.019} h={0.004} at={[0, y, 0]} m="fleece" />)}
      <Tube r={0.0155} wall={0.002} h={0.115} at={[0, -0.012, 0]} m="plastic" />
      <Turned m="plastic" at={[0, 0.056, 0]} profile={[[0, 0], [0.036, 0], ...times(14, (i) => [i % 2 ? 0.0374 : 0.0392, 0.001 + i * 0.0016] as const), [0.0435, 0.025], [0.0435, 0.03], [0.041, 0.036], [0.022, 0.041], [0, 0.041]]} />
      <Turned m="rubber" at={[0, 0.0775, 0]} profile={[[0.0395, 0], [0.0425, 0.0008], [0.0432, 0.0022], [0.0425, 0.0036], [0.0395, 0.0044]]} />
      <Cyl r={0.0185} h={0.016} at={[0, 0.103, 0]} m="plastic" seg={6} />
      {circle(12, 0.0385).map(([x, z, a]) => <Box key={a} size={[0.004, 0.012, 0.004]} at={[x, 0.09, z]} m="plastic" r={0.001} />)}
    </>
  )
}

/** The filter panel in the lower half of its box. */
const AirBox = () => (
  <>
    <Real name="air" />
    <Box size={[0.29, 0.006, 0.28]} at={[0, -0.13, 0]} m="plastic" r={0.003} />
    {[-1, 1].map((s) => (
      <group key={s}>
        <Box size={[0.29, 0.1, 0.005]} at={[0, -0.082, s * 0.138]} m="plastic" r={0.002} />
        <Box size={[0.005, 0.1, 0.28]} at={[s * 0.143, -0.082, 0]} m="plastic" r={0.002} />
        <Row count={6} size={[0.004, 0.085, 0.004]} from={[-0.11, -0.085, s * 0.142]} step={[0.044, 0, 0]} m="plastic" />
        {[-0.08, 0.08].map((x) => <Box key={x} size={[0.02, 0.036, 0.004]} at={[x, -0.035, s * 0.144]} m="zinc" r={0.001} />)}
      </group>
    ))}
    <Tube r={0.034} wall={0.003} h={0.05} at={[-0.165, -0.085, 0]} axis="x" m="plastic" />
    <Tube r={0.03} wall={0.003} h={0.05} at={[0.06, -0.085, 0.16]} axis="z" m="plastic" />
  </>
)

const PollenFilter = () => (
  <>
    <Plate id="pollen" m="charcoal" depth={0.19} bevel={0} draw={(s) => {
      const n = 25
      times(n * 2 + 1, (i) => { const x = -0.105 + (i / (n * 2)) * 0.21; const y = i % 2 ? 0.013 : -0.013; if (i) s.lineTo(x, y); else s.moveTo(x, y) })
      times(n * 2 + 1, (i) => { s.lineTo(0.105 - (i / (n * 2)) * 0.21, (i % 2 ? 0.013 : -0.013) - 0.0016) })
      s.closePath()
    }} />
    {[-0.0965, 0.0965].map((z) => <Box key={z} size={[0.218, 0.031, 0.0035]} at={[0, 0, z]} m="fleece" r={0.001} />)}
    {[-0.1075, 0.1075].map((x) => <Box key={x} size={[0.0035, 0.031, 0.196]} at={[x, 0, 0]} m="fleece" r={0.001} />)}
    <Label text={['AIR FLOW  ↓']} size={[0.09, 0.014]} at={[0, 0, 0.0987]} color="#33363a" font="bold 74px Arial, sans-serif" />
  </>
)

/* Around the engine */

function Battery() {
  return (
    <>
      <Real name="battery" m="battery" />
      {[-0.108, 0.108].map((z, i) => (
        <group key={z} position={[0.046, 0.06, z]}>
          <Cyl r={0.0085} r2={0.0098} h={0.02} at={[0, 0.006, 0]} m="steel" />
          <Tube r={0.0165} wall={0.006} h={0.004} at={[0, -0.002, 0]} m={i ? 'red' : 'plastic'} />
        </group>
      ))}
      <Label text={['12V  60Ah  540A (EN)', 'Pb   LEAD ACID BATTERY']} size={[0.17, 0.05]} at={[0.0697, -0.022, 0]} turn={[0, Math.PI / 2, 0]} color="#1c1d1f" back="#e4e5e3" font="bold 60px Arial, sans-serif" />
    </>
  )
}

export const Alternator = () => (
  <>
    <Real name="alternator" />
    <Turned m="steel" axis="-x" at={[-0.082, 0, 0]} profile={ribbed(0.028, 0.026, 6)} />
    <Bolt at={[-0.095, 0, 0]} axis="-x" s={1.1} m="steel" />
  </>
)

export const Clutch = () => (
  <>
    <group position={[-0.09, 0, 0]}>
      <Turned m="iron" axis="x" profile={[[0.02, -0.014], [0.12, -0.014], [0.128, -0.01], [0.128, 0.012], [0.116, 0.014], [0.112, 0.01], [0.07, 0.01], [0.066, 0.004], [0.02, 0.004], [0.02, -0.014]]} />
      <Turned m="steel" axis="x" profile={[[0.0705, 0.0104], [0.1115, 0.0104]]} />
      <Plate id="ring-gear" m="steel" turn={[0, Math.PI / 2, 0]} depth={0.011} bevel={0.0005} draw={(s) => {
        times(124 * 4, (i) => { const a = (i / 496) * Math.PI * 2; const q = i % 4 < 2 ? 0.1385 : 0.1345; if (i) s.lineTo(Math.cos(a) * q, Math.sin(a) * q); else s.moveTo(Math.cos(a) * q, Math.sin(a) * q) })
        s.closePath()
        hole(s, 0, 0, 0.127)
      }} />
      {circle(6, 0.034).map(([y, z, a]) => <Bolt key={a} at={[0.004, y, z]} axis="x" m="steel" />)}
    </group>
    <Real name="clutch-disc" at={[-0.02, 0, 0]} />
    <Real name="clutch-cover" at={[0.05, 0, 0]} />
    <Real name="clutch-bearing" at={[0.12, 0, 0]} />
  </>
)

export function EgrValve() {
  return (
    <>
      <Box size={[0.075, 0.058, 0.055]} r={0.014} m="cast" />
      <Row count={5} size={[0.003, 0.062, 0.058]} from={[-0.026, 0, 0]} step={[0.013, 0, 0]} m="cast" />
      <Cyl r={0.031} h={0.014} at={[0, 0.034, 0]} m="machined" />
      {circle(3, 0.034, 0.4).map(([x, z, a]) => <group key={a}><Cyl r={0.009} h={0.014} at={[x, 0.034, z]} m="cast" /><Bolt at={[x, 0.041, z]} s={0.72} /></group>)}
      <Turned m="plastic" at={[0, 0.041, 0]} profile={[[0.029, 0], [0.029, 0.008], [0.0265, 0.01], [0.0265, 0.04], [0.023, 0.046], [0, 0.047]]} />
      {circle(14, 0.0268).map(([x, z, a]) => <Box key={a} size={[0.0025, 0.028, 0.0025]} at={[x, 0.066, z]} m="plastic" r={0.0008} />)}
      <Plug at={[0.037, 0.068, 0]} axis="x" s={0.95} />
      <Cyl r={0.021} h={0.05} at={[-0.058, 0, 0]} axis="x" m="steel" />
      <Turned axis="-x" m="steel" at={[-0.05, 0, 0]} profile={bellows(0.0245, 0.0245, 0.026, 5, 0.003)} />
      <Plate id="egr-flange" m="steel" at={[-0.086, 0, 0]} turn={[0, Math.PI / 2, 0]} depth={0.008} bevel={0.001} draw={(s) => {
        s.moveTo(-0.022, -0.012).lineTo(-0.011, -0.038).absarc(0, -0.036, 0.0115, Math.PI, 0, false).lineTo(0.023, -0.012).lineTo(0.023, 0.012).lineTo(0.0115, 0.036).absarc(0, 0.036, 0.0115, 0, Math.PI, false).lineTo(-0.022, 0.012).closePath()
        hole(s, 0, 0, 0.0175)
        hole(s, 0, 0.036, 0.0045)
        hole(s, 0, -0.036, 0.0045)
      }} />
      <Tube r={0.02} wall={0.003} h={0.024} at={[0.048, -0.004, 0]} axis="x" m="steel" />
      <Tube r={0.0085} h={0.03} wall={0.002} at={[0.02, -0.006, 0.04]} axis="z" m="steel" />
      <Tube r={0.0085} h={0.03} wall={0.002} at={[-0.02, -0.006, 0.04]} axis="z" m="steel" />
    </>
  )
}

/** Tubes with thin fins between them, as in any heat exchanger. */
const Core = ({ w, h, d, rows }: { w: number; h: number; d: number; rows: number }) => (
  <>
    <Row count={rows} size={[w, 0.0022, d]} from={[0, -h / 2 + h / rows / 2, 0]} step={[0, h / rows, 0]} m="machined" />
    <Row count={Math.round(w / 0.0026)} size={[0.0004, h, d * 0.9]} from={[-w / 2, 0, 0]} step={[0.0026, 0, 0]} m="cast" />
    <Box size={[w, h, d * 0.2]} m="gloss" r={0.0005} />
    {[-1, 1].map((s) => <Box key={s} size={[w + 0.01, 0.004, d + 0.004]} at={[0, s * (h / 2 + 0.002), 0]} m="machined" r={0.001} />)}
  </>
)

function Intercooler() {
  return (
    <>
      <Core w={0.44} h={0.13} d={0.05} rows={13} />
      {([-1, 1] as const).map((s) => (
        <group key={s}>
          <Box size={[0.012, 0.142, 0.064]} at={[s * 0.224, 0, 0]} m="machined" r={0.002} />
          <Box size={[0.045, 0.14, 0.058]} at={[s * 0.25, 0, 0]} m="plastic" r={0.016} />
          <Row count={7} size={[0.034, 0.003, 0.061]} from={[s * 0.246, -0.054, 0]} step={[0, 0.018, 0]} m="plastic" />
          <Row count={9} size={[0.016, 0.006, 0.067]} from={[s * 0.224, -0.06, 0]} step={[0, 0.015, 0]} m="machined" />
          <Tube r={0.027} wall={0.0035} h={0.05} at={[s * 0.255, s * 0.035, -0.05]} axis="z" m="plastic" />
          <Turned axis="-z" m="plastic" at={[s * 0.255, s * 0.035, -0.062]} profile={[[0.027, 0], [0.0295, 0.002], [0.0295, 0.004], [0.027, 0.007]]} />
          <Cyl r={0.007} h={0.016} at={[s * 0.25, 0.077, 0]} m="plastic" />
        </group>
      ))}
    </>
  )
}

function Condenser() {
  return (
    <>
      <Core w={0.6} h={0.32} d={0.018} rows={34} />
      {[-0.307, 0.307].map((x) => (
        <group key={x}>
          <Cyl r={0.0115} h={0.336} at={[x, 0, 0]} m="machined" />
          {[-0.12, 0.12].map((y) => <Box key={y} size={[0.022, 0.022, 0.006]} at={[x + Math.sign(x) * 0.012, y, -0.008]} m="cast" r={0.002} />)}
        </group>
      ))}
      <Turned m="machined" at={[0.342, -0.02, 0]} profile={[[0, -0.13], [0.013, -0.13], [0.0175, -0.125], [0.0175, 0.125], [0.013, 0.13], [0, 0.13]]} />
      {[-0.1, 0.07].map((y) => <Box key={y} size={[0.03, 0.014, 0.014]} at={[0.323, y, 0]} m="machined" r={0.002} />)}
      <Label text={['R134a']} size={[0.03, 0.016]} at={[0.342, -0.01, 0.0177]} color="#1d4d86" back="#eceded" font="bold 200px Arial, sans-serif" />
      <Box size={[0.03, 0.04, 0.022]} at={[-0.326, 0.1, 0]} m="machined" r={0.003} />
      <Pipe points={[[-0.33, 0.115, 0], [-0.33, 0.15, 0], [-0.335, 0.175, -0.012], [-0.335, 0.19, -0.05]]} r={0.0065} m="machined" />
      <Pipe points={[[-0.33, 0.08, 0], [-0.352, 0.078, 0], [-0.36, 0.1, -0.012], [-0.36, 0.16, -0.05]]} r={0.0048} m="machined" />
    </>
  )
}

export function Compressor() {
  return (
    <>
      <Turned axis="x" m="cast" profile={[[0, -0.062], [0.052, -0.062], [0.056, -0.056], [0.056, -0.006], [0.0585, -0.004], [0.0585, 0.004], [0.056, 0.006], [0.056, 0.05], [0.052, 0.054], [0, 0.054]]} />
      {circle(6, 0.056, 0.3).map(([y, z, a]) => (
        <group key={a}>
          <Cyl r={0.0085} h={0.125} at={[0.01, y, z]} axis="x" m="cast" />
          <Bolt at={[0.073, y, z]} axis="x" s={0.72} />
        </group>
      ))}
      <Turned axis="x" m="cast" at={[0.054, 0, 0]} profile={[[0.054, 0], [0.054, 0.016], [0.048, 0.022], [0.022, 0.024], [0.02, 0.03], [0, 0.03]]} />
      <Box size={[0.055, 0.03, 0.04]} at={[0.03, 0.06, 0]} m="cast" r={0.006} />
      {[-0.012, 0.012].map((z, i) => <group key={z}><Tube r={i ? 0.009 : 0.0075} wall={0.0025} h={0.014} at={[0.03, 0.08, z]} m="machined" /></group>)}
      <Bolt at={[0.046, 0.075, 0]} s={0.8} />
      <Turned axis="-x" m="painted" at={[-0.083, 0, 0]} profile={ribbed(0.057, 0.03, 7)} />
      <Turned axis="-x" m="steel" at={[-0.098, 0, 0]} profile={[[0, 0], [0.045, 0], [0.046, 0.002], [0.046, 0.006], [0.04, 0.008], [0.018, 0.008], [0.016, 0.012], [0, 0.012]]} />
      {circle(3, 0.031).map(([y, z, a]) => <Cyl key={a} r={0.0065} h={0.005} at={[-0.107, y, z]} axis="x" m="zinc" />)}
      <Bolt at={[-0.11, 0, 0]} axis="-x" m="steel" />
      {[[-0.05, 0.07], [0.045, 0.07]].map(([x, d]) => [1, -1].map((s) => (
        <group key={`${x}${s}`}><Box size={[0.018, 0.035, 0.024]} at={[x, -s * 0.03, s * d * 0.86]} m="cast" r={0.005} /><Tube r={0.011} wall={0.0045} h={0.024} at={[x, -s * 0.03, s * (d + 0.005)]} axis="x" m="cast" /></group>
      )))}
      <Plug at={[0.075, 0.03, 0.03]} axis="x" s={0.7} />
      <Label text={['PXC16  R134a  135ml PAG']} size={[0.07, 0.022]} at={[0.005, 0.0, 0.0588]} back="#d9dadb" color="#222426" font="bold 58px Arial, sans-serif" />
    </>
  )
}

export function Starter() {
  return (
    <>
      <Turned axis="x" m="painted" at={[-0.03, 0, 0]} profile={[[0, -0.055], [0.03, -0.055], [0.036, -0.05], [0.036, -0.038], [0.0375, -0.036], [0.0375, 0.05], [0, 0.05]]} />
      {circle(2, 0.03, 0.7).map(([y, z, a]) => <Bolt key={a} at={[-0.085, y, z]} axis="-x" s={0.6} />)}
      <Cyl r={0.0245} h={0.075} at={[-0.005, 0.058, 0]} axis="x" m="steel" />
      <Tube r={0.0255} wall={0.004} h={0.008} at={[-0.04, 0.058, 0]} axis="x" m="steel" />
      <Cyl r={0.022} h={0.016} at={[-0.05, 0.058, 0]} axis="x" m="plastic" />
      {([[0.012, 0.004], [-0.012, 0.004]] as const).map(([z, y]) => (
        <group key={z}><Cyl r={0.0038} h={0.022} at={[-0.066, 0.058 + y, z]} axis="x" m="copper" /><Cyl r={0.007} h={0.006} at={[-0.064, 0.058 + y, z]} axis="x" m="copper" seg={6} /></group>
      ))}
      <Pipe points={[[-0.07, 0.056, -0.012], [-0.082, 0.045, -0.014], [-0.075, 0.034, -0.012], [-0.058, 0.03, -0.008]]} r={0.0032} m="copper" />
      <Plug at={[-0.055, 0.082, 0]} s={0.55} />
      <Turned axis="x" m="cast" at={[0.02, 0, 0]} profile={[[0.0375, 0], [0.04, 0.004], [0.044, 0.028], [0.036, 0.05], [0.026, 0.078], [0.024, 0.09], [0.014, 0.092], [0.014, 0.088]]} />
      <Box size={[0.03, 0.055, 0.05]} at={[0.04, 0.045, 0]} m="cast" r={0.012} />
      <Plate id="starter-flange" m="cast" at={[0.052, 0.014, 0]} turn={[0, Math.PI / 2, 0]} depth={0.012} bevel={0.0015} draw={(s) => {
        s.moveTo(-0.04, -0.03).quadraticCurveTo(0, -0.05, 0.04, -0.03).lineTo(0.064, -0.012).absarc(0.066, 0, 0.0125, -Math.PI / 2, Math.PI / 2, false).lineTo(0.036, 0.042).quadraticCurveTo(0, 0.07, -0.036, 0.042).lineTo(-0.066, 0.0125).absarc(-0.066, 0, 0.0125, Math.PI / 2, Math.PI * 1.5, false).closePath()
        hole(s, 0.066, 0, 0.0055)
        hole(s, -0.066, 0, 0.0055)
      }} />
      <Plate id="starter-pinion" m="steel" at={[0.126, 0, 0]} turn={[0, Math.PI / 2, 0]} depth={0.02} bevel={0.0008} draw={(s) => {
        times(11 * 4, (i) => { const a = (i / 44) * Math.PI * 2; const q = i % 4 < 2 ? 0.0155 : 0.0105; if (i) s.lineTo(Math.cos(a) * q, Math.sin(a) * q); else s.moveTo(Math.cos(a) * q, Math.sin(a) * q) })
        s.closePath()
      }} />
      <Cyl r={0.006} h={0.03} at={[0.128, 0, 0]} axis="x" m="steel" />
    </>
  )
}

function CoolantTank() {
  return (
    <>
      <Turned m="tank" profile={times(33, (i) => { const a = -Math.PI / 2 + (i / 32) * Math.PI; return [Math.cos(a) ** 0.72 * 0.08, Math.sin(a) * 0.066] as const })} seg={80} />
      <Turned m="tank" profile={[[0.079, -0.0028], [0.0855, -0.0022], [0.086, 0], [0.0855, 0.0022], [0.079, 0.0028]]} seg={80} />
      <Turned m="tank" at={[0, 0.058, 0]} profile={[[0.034, -0.004], [0.028, 0.004], [0.028, 0.02], [0, 0.02]]} />
      <Turned m="blue" at={[0, 0.071, 0]} profile={[[0.0335, 0], [0.035, 0.002], [0.035, 0.02], [0.032, 0.024], [0.012, 0.025], [0.01, 0.0235], [0, 0.0235]]} />
      {circle(26, 0.0352).map(([x, z, a]) => <Cyl key={a} r={0.0018} h={0.018} at={[x, 0.082, z]} m="blue" seg={12} />)}
      <Box size={[0.046, 0.0085, 0.009]} at={[0, 0.0985, 0]} m="blue" r={0.002} />
      <Label text={['MAX', '━━━', 'MIN', '━━━']} size={[0.03, 0.038]} at={[0, -0.002, 0.0868]} color="#2c2f33" font="bold 230px Arial, sans-serif" />
      {([[0.082, 0.03, 0.007], [0.07, -0.046, 0.0125]] as const).map(([x, y, r]) => (
        <group key={y}>
          <Tube r={r} wall={0.002} h={0.034} at={[x, y, 0]} axis="x" m="tank" />
        </group>
      ))}
      {([[-0.6, -1], [0.75, -1], [-0.9, 0.7]] as const).map(([x, z]) => { const d = Math.hypot(x, z); return (
        <group key={x} position={[(x / d) * 0.092, 0, (z / d) * 0.092]} rotation={[0, Math.atan2(x, z), 0]}><Box size={[0.022, 0.006, 0.024]} m="tank" r={0.002} /><Tube r={0.012} wall={0.006} h={0.008} at={[0, 0, 0.014]} m="tank" /></group>
      ) })}
      <Plug at={[-0.03, -0.068, 0.02]} axis="-y" s={0.8} />
    </>
  )
}

function WasherTank() {
  return (
    <>
      <Box size={[0.13, 0.2, 0.15]} r={0.03} m="tank" />
      <Box size={[0.1, 0.1, 0.09]} at={[0.02, 0.09, -0.02]} r={0.028} m="tank" />
      <Box size={[0.1335, 0.203, 0.003]} r={0.0014} at={[0, 0, 0.01]} m="tank" />
      {[-0.05, 0, 0.05].map((y) => <Box key={y} size={[0.134, 0.006, 0.12]} at={[0, y, 0]} r={0.003} m="tank" />)}
      <Pipe points={[[0.025, 0.12, -0.03], [0.026, 0.16, -0.032], [0.036, 0.21, -0.046], [0.04, 0.265, -0.055]]} r={0.0185} m="tank" />
      <Turned m="tank" at={[0.04, 0.26, -0.055]} profile={[[0.0185, 0], [0.026, 0.004], [0.026, 0.01], [0.022, 0.012]]} />
      <Turned m="blue" at={[0.04, 0.27, -0.055]} profile={[[0.026, 0], [0.0285, 0.002], [0.0285, 0.011], [0.026, 0.014], [0, 0.0145]]} />
      <Box size={[0.012, 0.005, 0.02]} at={[0.04, 0.28, -0.022]} m="blue" r={0.002} />
      <Label text={['⟰  ONLY WASHER FLUID']} size={[0.075, 0.012]} at={[0, -0.022, 0.0762]} color="#3a3d42" font="bold 58px Arial, sans-serif" />
      <group position={[0.076, -0.062, 0.02]}>
        <Cyl r={0.0155} h={0.052} m="plastic" />
        <Cyl r={0.011} h={0.014} at={[0, -0.03, 0]} m="plastic" />
        <Tube r={0.004} wall={0.0014} h={0.02} at={[0.018, -0.024, 0]} axis="x" m="plastic" />
        <Plug at={[0, 0.036, 0]} s={0.75} />
        <Pipe points={[[0.022, -0.024, 0], [0.045, -0.02, 0], [0.056, 0.02, -0.01], [0.05, 0.12, -0.03]]} r={0.0052} m="rubber" />
      </group>
      {[[0, 0.11, 0.055], [-0.03, -0.108, 0]].map(([x, y, z]) => <Tube key={y} r={0.012} wall={0.005} h={0.012} at={[x, y, z]} m="tank" />)}
    </>
  )
}

function BrakeCylinder() {
  return (
    <>
      <Turned axis="z" m="gloss" at={[0, 0, -0.03]} seg={90} profile={[
        [0, -0.04], [0.045, -0.04], [0.05, -0.034], [0.098, -0.026], [0.112, -0.016], [0.118, 0], [0.1235, 0.002], [0.1235, 0.01], [0.118, 0.012],
        [0.113, 0.024], [0.1, 0.036], [0.074, 0.044], [0.07, 0.05], [0.044, 0.052], [0.04, 0.058], [0, 0.058],
      ]} />
      {circle(12, 0.1205).map(([x, y, a]) => <Box key={a} size={[0.012, 0.012, 0.014]} at={[x, y, -0.024]} m="gloss" r={0.002} turn={[0, 0, a]} />)}
      {[-0.033, 0.033].map((x) => <group key={x}><Cyl r={0.004} h={0.034} at={[x, 0, 0.036]} axis="z" m="zinc" /><Bolt at={[x, 0, 0.043]} axis="z" s={0.9} /></group>)}
      <Plate id="mc-flange" m="cast" at={[0, 0, 0.036]} depth={0.011} bevel={0.0014} draw={(s) => {
        s.moveTo(-0.033, -0.013).lineTo(0, -0.026).lineTo(0.033, -0.013).absarc(0.033, 0, 0.013, -Math.PI / 2, Math.PI / 2, false).lineTo(0, 0.026).lineTo(-0.033, 0.013).absarc(-0.033, 0, 0.013, Math.PI / 2, Math.PI * 1.5, false)
      }} />
      <Turned axis="z" m="cast" at={[0, 0, 0.04]} profile={[[0.022, 0], [0.022, 0.03], [0.019, 0.034], [0.019, 0.12], [0.016, 0.126], [0, 0.126]]} />
      <Cyl r={0.0125} h={0.01} at={[0, 0, 0.169]} axis="z" m="steel" seg={6} />
      {[0.075, 0.125].map((z) => (
        <group key={z}>
          <Cyl r={0.012} h={0.02} at={[0, 0.022, z]} m="cast" />
          <Cyl r={0.0135} h={0.009} at={[0, 0.034, z]} m="rubber" />
          <Cyl r={0.0095} h={0.014} at={[0.022, -0.002, z]} axis="x" m="cast" />
          <Cyl r={0.006} h={0.013} at={[0.033, -0.002, z]} axis="x" m="zinc" seg={6} />
          <Pipe points={[[0.036, -0.002, z], [0.06, -0.002, z], [0.075, -0.02, z - 0.01], [0.078, -0.07, z - 0.04]]} r={0.0026} m="steel" />
        </group>
      ))}
      <Box size={[0.066, 0.036, 0.125]} at={[0, 0.057, 0.1]} m="tank" r={0.012} />
      <Box size={[0.071, 0.0035, 0.13]} at={[0, 0.059, 0.1]} m="tank" r={0.0015} />
      <Box size={[0.05, 0.022, 0.07]} at={[0, 0.08, 0.115]} m="tank" r={0.009} />
      <Turned m="tank" at={[0, 0.088, 0.125]} profile={[[0.021, 0], [0.021, 0.008], [0, 0.008]]} />
      <Turned m="plastic" at={[0, 0.095, 0.125]} profile={[[0.0245, 0], [0.026, 0.002], [0.026, 0.015], [0.0235, 0.018], [0, 0.0185]]} />
      {circle(20, 0.0262).map(([x, z, a]) => <Cyl key={a} r={0.0014} h={0.013} at={[x, 0.1035, 0.125 + z]} m="plastic" seg={10} />)}
      <Label text={['DOT 4', 'BRAKE FLUID']} size={[0.034, 0.018]} at={[0, 0.1137, 0.125]} turn={[-Math.PI / 2, 0, 0]} color="#e2b52a" font="bold 130px Arial, sans-serif" />
      <Cyl r={0.013} h={0.02} at={[0.062, 0.052, 0.018]} axis="z" m="plastic" />
      <Pipe points={[[0.062, 0.052, 0.028], [0.066, 0.07, 0.045], [0.09, 0.1, 0.05], [0.13, 0.115, 0.05]]} r={0.0085} m="plastic" />
      <Cyl r={0.006} h={0.05} at={[0, 0, -0.09]} axis="z" m="zinc" />
      {circle(4, 0.052, Math.PI / 4).map(([x, y, a]) => <Cyl key={a} r={0.004} h={0.03} at={[x, y, -0.075]} axis="z" m="zinc" />)}
    </>
  )
}

const HornPart = () => (
  <>
    <Turned axis="z" m="gloss" profile={[[0, -0.024], [0.018, -0.024], [0.021, -0.02], [0.034, -0.014], [0.043, -0.006], [0.0465, -0.004], [0.0465, 0.004], [0.043, 0.005], [0.041, 0.011], [0.036, 0.013], [0.033, 0.009], [0.027, 0.009], [0.024, 0.014], [0.018, 0.015], [0.015, 0.011], [0.009, 0.011], [0.007, 0.016], [0, 0.016]]} seg={90} />
    {circle(18, 0.0415).map(([x, y, a]) => <Box key={a} size={[0.005, 0.0022, 0.003]} at={[x, y, 0.0085]} m="gloss" r={0.0008} turn={[0, 0, a]} />)}
    <Bolt at={[0, 0, 0.0155]} axis="z" s={0.8} />
    <Bolt at={[0, 0, -0.029]} axis="-z" m="steel" />
    <Plate id="horn-bracket" m="zinc" at={[0, 0.036, -0.026]} depth={0.0028} bevel={0.0005} draw={(s) => { s.moveTo(-0.0105, -0.042).lineTo(0.0105, -0.042).lineTo(0.0105, 0.04).absarc(0, 0.04, 0.0105, 0, Math.PI, false).closePath(); hole(s, 0, 0.04, 0.0044) }} />
    <Plug at={[0.02, -0.022, -0.028]} axis="-y" s={0.75} />
    <Label text={['12V  400Hz']} size={[0.03, 0.007]} at={[0, -0.03, 0.0098]} color="#b9bcc0" font="bold 130px Arial, sans-serif" />
  </>
)

function FuelTank() {
  return (
    <>
      <Box size={[0.5, 0.18, 0.44]} at={[-0.2, 0, 0]} r={0.055} m="plastic" />
      <Box size={[0.42, 0.15, 0.4]} at={[0.23, -0.014, 0.01]} r={0.05} m="plastic" />
      <Box size={[0.92, 0.0045, 0.465]} at={[0, -0.012, 0.002]} r={0.0022} m="plastic" />
      {[-0.32, -0.12].map((x) => <Box key={x} size={[0.12, 0.016, 0.3]} at={[x, 0.088, 0]} r={0.008} m="plastic" />)}
      {[0.16, 0.32].map((x) => <Box key={x} size={[0.09, 0.014, 0.28]} at={[x, 0.058, 0.01]} r={0.007} m="plastic" />)}
      <Row count={6} size={[0.36, 0.008, 0.014]} from={[-0.2, -0.09, -0.14]} step={[0, 0, 0.056]} m="plastic" />
      <group position={[0.24, 0.062, 0.01]}>
        <Tube r={0.068} wall={0.012} h={0.014} at={[0, 0.006, 0]} m="plastic" />
        {circle(24, 0.0685).map(([x, z, a]) => <Box key={a} size={[0.005, 0.013, 0.006]} at={[x, 0.006, z]} m="plastic" r={0.001} turn={[0, -a, 0]} />)}
        <Cyl r={0.056} h={0.01} at={[0, 0.006, 0]} m="gloss" />
        <Plug at={[0.018, 0.022, 0.016]} s={0.85} />
        {[-0.024, -0.004].map((x) => <Pipe key={x} points={[[x, 0.01, -0.02], [x, 0.03, -0.022], [x - 0.01, 0.034, -0.05], [x - 0.02, 0.034, -0.17]]} r={0.0045} m="plastic" />)}
      </group>
      {[-0.27, 0.05].map((x) => (
        <group key={x}>
          <Box size={[0.034, 0.003, 0.47]} at={[x, -0.094, 0]} m="zinc" r={0.001} />
          {[-1, 1].map((s) => <group key={s}><Box size={[0.034, 0.16, 0.003]} at={[x, -0.016, s * 0.235]} m="zinc" r={0.001} /><Box size={[0.034, 0.003, 0.034]} at={[x, 0.064, s * 0.25]} m="zinc" r={0.001} /><Bolt at={[x, 0.066, s * 0.25]} /></group>)}
        </group>
      ))}
      <Pipe points={[[-0.42, 0.04, -0.12], [-0.5, 0.06, -0.24], [-0.57, 0.14, -0.4], [-0.63, 0.36, -0.62], [-0.68, 0.51, -0.77]]} r={0.021} m="plastic" />
      <Pipe points={[[-0.4, 0.06, -0.1], [-0.47, 0.1, -0.24], [-0.54, 0.18, -0.4], [-0.6, 0.39, -0.62], [-0.655, 0.52, -0.76]]} r={0.0075} m="plastic" />
      <group position={[-0.69, 0.53, -0.79]} rotation={[-0.6, 0, 0.55]}>
        <Turned m="plastic" profile={[[0.022, -0.02], [0.032, -0.01], [0.034, 0], [0.034, 0.006], [0, 0.006]]} />
        <Turned m="gloss" at={[0, 0.006, 0]} profile={[[0.029, 0], [0.029, 0.016], [0.026, 0.019], [0, 0.019]]} />
        <Box size={[0.05, 0.014, 0.008]} at={[0, 0.03, 0]} m="gloss" r={0.003} />
      </group>
    </>
  )
}

/* Exhaust, from the turbocharger at the front to the tailpipe */

const Exhaust = () => (
  <>
    <Pipe points={[[-0.12, 0.2, 1.18], [-0.11, 0.1, 1.12], [-0.08, 0.02, 1.02], [-0.05, 0, 0.9]]} r={0.025} m="heat" />
    <Tube r={0.045} wall={0.02} h={0.01} at={[-0.12, 0.2, 1.18]} m="steel" />
    {circle(3, 0.036).map(([x, z, a]) => <Bolt key={a} at={[-0.12 + x, 0.205, 1.18 + z]} s={0.8} />)}
    {/* Catalytic converter */}
    <group position={[-0.045, 0, 0.74]}>
      <Turned axis="z" m="heat" profile={[[0.026, -0.16], [0.036, -0.14], [0.058, -0.105], [0.062, -0.095], [0.062, 0.095], [0.058, 0.105], [0.036, 0.14], [0.026, 0.16]]} />
      {[-0.1, 0.1].map((z) => <Tube key={z} r={0.0635} wall={0.004} h={0.006} at={[0, 0, z]} axis="z" m="heat" />)}
      <Row count={7} size={[0.1, 0.004, 0.005]} from={[0, 0.0615, -0.07]} step={[0, 0, 0.0233]} m="heat" />
      <Cyl r={0.009} h={0.03} at={[0.045, 0.045, 0.13]} m="steel" seg={6} />
      <Pipe points={[[0.045, 0.06, 0.13], [0.06, 0.09, 0.12], [0.1, 0.1, 0.1], [0.16, 0.1, 0.1]]} r={0.0036} m="rubber" />
    </group>
    {/* Flexible joint, middle and rear silencers */}
    <Turned axis="z" m="steel" at={[-0.035, 0, 0.42]} profile={bellows(0.034, 0.034, 0.12, 14, 0.004)} />
    {[0.425, 0.538].map((z) => <Tube key={z} r={0.037} wall={0.008} h={0.016} at={[-0.035, 0, z]} axis="z" m="steel" />)}
    <Pipe points={[[-0.04, 0, 0.6], [-0.035, 0, 0.5], [-0.035, 0, 0.42], [-0.02, 0, 0.3], [0, 0, 0.1]]} r={0.024} m="steel" />
    <Turned axis="z" m="steel" at={[0, 0, -0.1]} profile={[[0.025, -0.21], [0.03, -0.205], [0.054, -0.185], [0.058, -0.178], [0.058, 0.178], [0.054, 0.185], [0.03, 0.205], [0.025, 0.21]]} />
    {[-0.178, 0.178].map((z) => <Tube key={z} r={0.0596} wall={0.004} h={0.005} at={[0, 0, -0.1 + z]} axis="z" m="steel" />)}
    <Pipe points={[[0, 0, -0.28], [0, 0, -0.7], [0.04, 0.02, -0.94], [0.16, 0.07, -1.14], [0.3, 0.07, -1.3], [0.33, 0.07, -1.42]]} r={0.024} m="steel" seg={110} />
    <Tube r={0.028} wall={0.004} h={0.055} at={[0, 0, -0.52]} axis="z" m="zinc" />
    <group scale={[1.35, 1, 1]} position={[0.33, 0.07, -1.66]}><Real name="muffler" turn={[0, Math.PI, 0]} /></group>
    <Pipe points={[[0.33, 0.07, -1.9], [0.335, 0.066, -1.97], [0.34, 0.05, -2.04], [0.345, 0.02, -2.1]]} r={0.025} m="steel" />
    {([[0, 0.05, -0.36], [0.42, 0.16, -1.56], [0.24, 0.16, -1.78]] as const).map(([x, y, z]) => (
      <group key={z}><Cyl r={0.005} h={0.05} at={[x, y - 0.012, z]} m="steel" /><Box size={[0.02, 0.05, 0.03]} at={[x, y + 0.03, z]} m="rubber" r={0.009} /></group>
    ))}
  </>
)

/* Wheels and brakes. The axle runs along X, the outer face towards +X. */

const BARREL = [[0.176, -0.088], [0.18, -0.084], [0.168, -0.076], [0.166, -0.05], [0.156, -0.03], [0.156, 0.03], [0.17, 0.052], [0.172, 0.07], [0.169, 0.07], [0.167, 0.054], [0.153, 0.032], [0.153, -0.032], [0.163, -0.052], [0.165, -0.078], [0.176, -0.088]] as const
const Rim = () => (
  <>
    <Turned axis="x" m="alloy" profile={BARREL} seg={110} />
    <Real name="rim" m="alloy" at={[0.05, 0, 0]} turn={[0, Math.PI, 0]} />
  </>
)

const LUGS = circle(5, 0.05, 0.63)
const Disc = () => (
  <>
    {[-0.0075, 0.0075].map((x) => (
      <Turned key={x} axis="x" m="machined" at={[x, 0, 0]} seg={120} profile={[[0.07, -0.0036], [0.127, -0.0036], [0.128, -0.0026], [0.128, 0.0026], [0.127, 0.0036], [0.122, 0.0036], [0.1215, 0.0033], [0.08, 0.0033], [0.0795, 0.0036], [0.07, 0.0036]]} />
    ))}
    {times(40, (i) => <group key={i} rotation={[(i / 40) * Math.PI * 2, 0, 0]}><Box size={[0.009, 0.05, 0.0045]} at={[0, 0.1, 0]} r={0.0015} m="iron" /></group>)}
    <Turned axis="x" m="iron" seg={96} profile={[[0.0325, 0.036], [0.0325, 0.0425], [0.064, 0.0425], [0.0685, 0.039], [0.071, 0.0115], [0.077, 0.0112], [0.077, 0.004], [0.066, 0.004], [0.063, 0.036], [0.0325, 0.036]]} />
    <Turned axis="x" m="machined" seg={80} profile={[[0.036, 0.0427], [0.061, 0.0427]]} />
    {LUGS.map(([y, z, a]) => <group key={a}><Tube r={0.0088} wall={0.0012} h={0.002} at={[0.0425, y, z]} axis="x" m="iron" /><Cyl r={0.0076} h={0.0012} at={[0.0427, y, z]} axis="x" m="rubber" /></group>)}
    <Cyl r={0.0045} h={0.003} at={[0.043, 0.05, 0]} axis="x" m="zinc" />
  </>
)

const Drum = () => (
  <>
    <Turned axis="x" m="iron" seg={120} profile={[
      [0.032, 0.036], [0.032, 0.046], [0.07, 0.046], [0.074, 0.043], [0.098, 0.043], [0.104, 0.038], [0.1055, 0.028], [0.109, 0.027], [0.109, 0.022], [0.1055, 0.021],
      [0.1055, 0.006], [0.116, 0.004], [0.1165, -0.002], [0.116, -0.008], [0.101, -0.008], [0.1, -0.006], [0.1, 0.032], [0.094, 0.036], [0.032, 0.036],
    ]} />
    <Turned axis="x" m="machined" seg={80} profile={[[0.034, 0.0463], [0.066, 0.0463]]} />
    <Turned axis="x" m="painted" at={[-0.011, 0, 0]} profile={[[0.03, 0], [0.112, 0], [0.114, 0.003], [0.114, 0.006], [0.03, 0.006]]} />
    {LUGS.map(([y, z, a]) => <group key={a}><Tube r={0.0088} wall={0.0012} h={0.002} at={[0.0462, y, z]} axis="x" m="iron" /><Cyl r={0.0076} h={0.0012} at={[0.0464, y, z]} axis="x" m="rubber" /></group>)}
    <Turned axis="x" m="zinc" at={[0.034, 0, 0]} profile={[[0.03, 0], [0.03, 0.022], [0.026, 0.027], [0, 0.028]]} />
  </>
)

/** Floating caliper with one piston, drawn with the brake disc's centre at the origin and the caliper to +Y. */
function Caliper() {
  const arc = (s: THREE.Shape, outer: number, inner: number, half: number) => { s.absarc(0, 0, outer, Math.PI / 2 - half, Math.PI / 2 + half, false); s.absarc(0, 0, inner, Math.PI / 2 + half * 0.94, Math.PI / 2 - half * 0.94, true); s.closePath() }
  return (
    <>
      {/* Outer fingers and bridge */}
      <Plate id="caliper-finger" m="iron" turn={[0, Math.PI / 2, 0]} at={[0.036, 0, 0]} depth={0.018} bevel={0.004} draw={(s) => { arc(s, 0.146, 0.092, 0.44); hole(s, 0, 0.108, 0.017) }} />
      <Plate id="caliper-bridge" m="iron" turn={[0, Math.PI / 2, 0]} at={[0, 0, 0]} depth={0.086} bevel={0.004} draw={(s) => arc(s, 0.15, 0.135, 0.36)} />
      {/* Piston housing */}
      <Turned axis="-x" m="iron" at={[-0.028, 0.109, 0]} profile={[[0.024, 0], [0.034, 0], [0.036, 0.003], [0.036, 0.032], [0.031, 0.04], [0.018, 0.043], [0, 0.043]]} />
      <Cyl r={0.0265} h={0.02} at={[-0.024, 0.109, 0]} axis="x" m="machined" />
      <Turned axis="x" m="rubber" at={[-0.03, 0.109, 0]} profile={bellows(0.032, 0.028, 0.008, 2, 0.002)} />
      <Box size={[0.03, 0.03, 0.11]} at={[-0.045, 0.118, 0]} m="iron" r={0.009} />
      {/* Carrier, slide pins and boots */}
      {([1, -1] as const).map((s) => (
        <group key={s}>
          <Box size={[0.07, 0.022, 0.02]} at={[-0.008, 0.103, s * 0.074]} m="iron" r={0.005} turn={[s * 0.5, 0, 0]} />
          <Box size={[0.018, 0.06, 0.022]} at={[-0.036, 0.084, s * 0.072]} m="iron" r={0.006} />
          <Turned axis="-x" m="rubber" at={[-0.018, 0.118, s * 0.066]} profile={bellows(0.0085, 0.0085, 0.022, 4, 0.002)} />
          <Cyl r={0.005} h={0.06} at={[-0.03, 0.118, s * 0.066]} axis="x" m="steel" />
          <Bolt at={[-0.061, 0.118, s * 0.066]} axis="-x" s={0.9} />
          <Bolt at={[-0.046, 0.066, s * 0.072]} axis="-x" s={1.15} />
        </group>
      ))}
      {/* The scanned pads */}
      <Real name="pads" at={[0.017, 0.11, 0]} turn={[0, Math.PI, 0]} flip={[0.8, 0.8, 0.74]} />
      <Real name="pads" at={[-0.02, 0.11, 0]} flip={[0.8, 0.8, 0.74]} />
      {/* Bleed screw and brake hose */}
      <Turned m="zinc" at={[-0.055, 0.137, 0.022]} profile={[[0.0045, 0], [0.0045, 0.008], [0.003, 0.009], [0.0036, 0.015], [0, 0.016]]} />
      <Turned m="rubber" at={[-0.055, 0.147, 0.022]} profile={[[0.0052, 0], [0.0056, 0.008], [0, 0.011]]} />
      <Cyl r={0.0095} h={0.01} at={[-0.073, 0.112, -0.012]} axis="x" m="zinc" />
      <Bolt at={[-0.078, 0.112, -0.012]} axis="-x" />
    </>
  )
}

const BrakeShoes = () => (
  <>
    {([1, -1] as const).map((s) => <group key={s} rotation={[s * Math.PI / 2 + 0.36, 0, 0]}><Real name="shoe" at={[0, 0.045, 0.012]} /></group>)}
    <Cyl r={0.011} h={0.05} at={[0, 0.08, 0]} axis="z" m="cast" />
    {[-1, 1].map((s) => <Turned key={s} axis={s > 0 ? 'z' : '-z'} m="rubber" at={[0, 0.08, s * 0.024]} profile={[[0.0115, 0], [0.0115, 0.005], [0.007, 0.008], [0, 0.009]]} />)}
    {([[0.052, 0.09], [-0.052, 0.075]] as const).map(([y, w]) => (
      <Pipe key={y} m="steel" r={0.0011} seg={420} points={times(130, (i) => { const a = i * 0.8; return [0.014 + Math.cos(a) * 0.0048, y + Math.sin(a) * 0.0048, -w / 2 + (i / 129) * w] as V3 })} />
    ))}
    <Box size={[0.018, 0.026, 0.034]} at={[0, -0.09, 0]} m="iron" r={0.004} />
  </>
)

/** Spring coils, flattened at both ends. */
const SPRING: V3[] = times(200, (i) => {
  const t = i / 199
  const a = t * Math.PI * 2 * 6.4
  return [Math.cos(a) * 0.056, -0.076 + 0.246 * THREE.MathUtils.smootherstep(t, -0.12, 1.12) ** 1, Math.sin(a) * 0.056]
})
const Shock = () => (
  <>
    <Turned m="painted" at={[0, -0.25, 0]} profile={[[0, 0], [0.024, 0], [0.027, 0.004], [0.027, 0.21], [0.024, 0.216], [0.012, 0.218]]} />
    <Turned m="painted" at={[0, -0.1, 0]} profile={[[0.027, -0.014], [0.03, -0.012], [0.034, 0], [0.066, 0.004], [0.071, 0.012], [0.073, 0.012], [0.069, 0], [0.036, -0.006]]} />
    <Cyl r={0.0105} h={0.24} at={[0, 0.07, 0]} m="machined" />
    <Pipe points={SPRING} r={0.0062} m="painted" seg={700} />
    <Turned m="rubber" at={[0, 0.02, 0]} profile={bellows(0.0235, 0.025, 0.13, 10, 0.005)} />
    <Turned m="rubber" at={[0, 0.165, 0]} profile={[[0.03, -0.012], [0.062, -0.002], [0.068, 0.004], [0.066, 0.012], [0.03, 0.018]]} />
    <Turned m="painted" at={[0, 0.18, 0]} profile={[[0, 0.022], [0.02, 0.022], [0.026, 0.016], [0.045, 0.012], [0.058, 0.004], [0.06, 0], [0.03, -0.004]]} />
    <Cyl r={0.0065} h={0.034} at={[0, 0.212, 0]} m="steel" />
    <Bolt at={[0, 0.202, 0]} s={1.3} />
    {circle(3, 0.043).map(([x, z, a]) => <group key={a}><Cyl r={0.0038} h={0.022} at={[x, 0.202, z]} m="zinc" /><Bolt at={[x, 0.194, z]} s={0.75} /></group>)}
    {[-0.0165, 0.0165].map((x) => <Plate key={x} id="strut-lug" m="painted" at={[x, -0.225, 0.033]} turn={[0, Math.PI / 2, 0]} depth={0.005} bevel={0.0008} draw={(s) => { s.moveTo(-0.022, -0.03).lineTo(0.026, -0.03).lineTo(0.026, 0.045).lineTo(-0.022, 0.045).closePath(); hole(s, -0.01, -0.014, 0.0055); hole(s, -0.01, 0.028, 0.0055) }} />)}
    {[-0.239, -0.197].map((y) => <Bolt key={y} at={[0.019, y, 0.043]} axis="x" s={1.05} />)}
    <Box size={[0.028, 0.02, 0.006]} at={[0, -0.13, -0.031]} m="painted" r={0.002} />
  </>
)

const RearHub = () => (
  <>
    <Turned axis="x" m="steel" seg={90} profile={[[0.013, -0.045], [0.034, -0.045], [0.036, -0.043], [0.036, -0.006], [0.042, -0.002], [0.066, 0], [0.068, 0.002], [0.068, 0.009], [0.066, 0.011], [0.033, 0.0115], [0.032, 0.026], [0.028, 0.028], [0.013, 0.028], [0.013, -0.045]]} />
    <Tube r={0.0385} wall={0.003} h={0.01} at={[-0.038, 0, 0]} axis="x" m="iron" />
    {LUGS.map(([y, z, a]) => <Cyl key={a} r={0.007} h={0.002} at={[0.0112, y, z]} axis="x" m="rubber" />)}
    <Cyl r={0.0115} h={0.085} at={[-0.004, 0, 0]} axis="x" m="steel" />
    <Cyl r={0.018} h={0.012} at={[0.034, 0, 0]} axis="x" m="zinc" seg={12} />
  </>
)

/* Suspension and steering */

const armOutline = (inset: number) => (s: THREE.Shape) => {
  const i = inset
  s.moveTo(0.158 - i, -0.018 + i).quadraticCurveTo(0.168 - i, 0, 0.158 - i, 0.018 - i).bezierCurveTo(0.09, 0.03 - i, 0, 0.055 - i, -0.12, 0.082 - i).lineTo(-0.15 + i, 0.078 - i).lineTo(-0.15 + i, 0.046 + i)
  s.bezierCurveTo(-0.08, 0.02 + i, -0.088, -0.06, -0.135 + i, -0.165).lineTo(-0.13 + i, -0.19 + i).lineTo(-0.1 - i, -0.19 + i).bezierCurveTo(-0.04 - i, -0.08, 0.05, -0.035 + i, 0.158 - i, -0.018 + i)
}
const ControlArm = () => (
  <>
    <Plate id="arm-base" m="painted" turn={[-Math.PI / 2, 0, 0]} depth={0.006} bevel={0.0015} draw={(s) => { armOutline(0)(s); hole(s, -0.075, 0.02, 0.016); hole(s, 0.03, 0.01, 0.0095); hole(s, -0.075, -0.045, 0.012) }} />
    <Plate id="arm-lip" m="painted" turn={[-Math.PI / 2, 0, 0]} at={[0, 0.013, 0]} depth={0.022} bevel={0.0014} draw={(s) => {
      armOutline(0)(s)
      const inner = new THREE.Shape()
      armOutline(0.0055)(inner)
      s.holes.push(new THREE.Path(inner.getPoints(40).reverse()))
    }} />
    <Bush r={0.024} h={0.046} at={[-0.158, 0.012, -0.062]} axis="z" />
    <Bush r={0.031} h={0.038} at={[-0.122, 0.012, 0.19]} axis="y" />
    <BallJoint at={[0.158, 0.02, 0]} />
    {[-0.012, 0.012].map((z) => <Bolt key={z} at={[0.134, 0.004, z]} s={0.8} />)}
  </>
)

const Stabiliser = () => (
  <>
    <Pipe points={[[-0.56, 0.02, 0.19], [-0.545, 0.012, 0.12], [-0.525, 0, 0.05], [-0.46, 0, 0.004], [-0.2, 0, 0], [0.2, 0, 0], [0.46, 0, 0.004], [0.525, 0, 0.05], [0.545, 0.012, 0.12], [0.56, 0.02, 0.19]]} r={0.0105} m="painted" seg={200} />
    {([-1, 1] as const).map((s) => (
      <group key={s}>
        <Box size={[0.008, 0.026, 0.05]} at={[s * 0.563, 0.022, 0.2]} m="painted" r={0.0035} />
        <group position={[s * 0.3, 0, 0]}>
          <Box size={[0.036, 0.04, 0.038]} m="rubber" r={0.014} />
          <Box size={[0.026, 0.004, 0.046]} at={[0, 0.021, 0]} m="zinc" r={0.001} />
          {[-1, 1].map((k) => <group key={k}><Box size={[0.026, 0.04, 0.004]} at={[0, 0, k * 0.021]} m="zinc" r={0.001} /><Box size={[0.026, 0.004, 0.026]} at={[0, -0.019, k * 0.034]} m="zinc" r={0.001} /><Bolt at={[0, -0.017, k * 0.036]} s={0.9} /></group>)}
        </group>
        <group position={[s * 0.6, 0.03, 0.205]}>
          <Cyl r={0.0055} h={0.2} at={[0, 0.1, 0]} m="painted" />
          {[0, 0.2].map((y) => <BallJoint key={y} at={[0, y, 0]} axis={s > 0 ? '-x' : 'x'} s={0.78} />)}
        </group>
      </group>
    ))}
  </>
)

const Rack = () => (
  <>
    <Turned axis="x" m="cast" profile={[[0, -0.27], [0.026, -0.27], [0.028, -0.262], [0.028, -0.24], [0.0235, -0.232], [0.0235, 0.232], [0.028, 0.24], [0.028, 0.262], [0.026, 0.27], [0, 0.27]]} />
    {[-0.2, 0.2].map((x) => <group key={x}><Box size={[0.04, 0.03, 0.05]} at={[x, -0.006, -0.03]} m="cast" r={0.008} /><Tube r={0.016} wall={0.006} h={0.036} at={[x, -0.004, -0.056]} m="cast" /><Bush r={0.0115} h={0.034} at={[x, -0.004, -0.056]} axis="y" /></group>)}
    {/* Electric motor and control unit */}
    <Turned axis="x" m="cast" at={[0.1, 0.05, 0.042]} profile={[[0, -0.06], [0.036, -0.06], [0.04, -0.056], [0.04, -0.02], [0.043, -0.018], [0.043, 0.035], [0.04, 0.04], [0, 0.04]]} />
    {circle(16, 0.0405).map(([y, z, a]) => <Box key={a} size={[0.034, 0.003, 0.003]} at={[0.062, 0.05 + y, 0.042 + z]} m="cast" r={0.001} />)}
    <Box size={[0.075, 0.08, 0.075]} at={[0.18, 0.046, 0.04]} m="cast" r={0.008} />
    <Row count={8} size={[0.0025, 0.084, 0.07]} from={[0.152, 0.048, 0.04]} step={[0.008, 0, 0]} m="cast" />
    <Plug at={[0.225, 0.055, 0.05]} axis="x" s={1.1} />
    <Plug at={[0.225, 0.028, 0.04]} axis="x" s={0.8} />
    {/* Pinion housing and shaft */}
    <group position={[-0.17, 0.02, 0.012]} rotation={[-0.35, 0, 0]}>
      <Turned m="cast" profile={[[0.027, -0.05], [0.029, -0.045], [0.029, 0.03], [0.024, 0.036], [0.021, 0.06], [0, 0.06]]} />
      <Cyl r={0.022} h={0.006} at={[0, 0.062, 0]} m="rubber" />
      <Turned m="steel" at={[0, 0.06, 0]} seg={36} profile={[[0.009, 0], [0.009, 0.05], [0.0075, 0.053], [0, 0.054]]} />
      {circle(18, 0.009).map(([x, z, a]) => <Box key={a} size={[0.0016, 0.026, 0.0016]} at={[x, 0.096, z]} m="steel" r={0.0003} />)}
    </group>
    {([-1, 1] as const).map((s) => (
      <group key={s}>
        <Turned axis={s > 0 ? 'x' : '-x'} m="rubber" at={[s * 0.262, 0, 0]} profile={bellows(0.032, 0.014, 0.15, 11, 0.007)} />
        <Clamp r={0.032} at={[s * 0.266, 0, 0]} axis="x" />
        <Cyl r={0.0078} h={0.2} at={[s * 0.48, 0, 0]} axis="x" m="steel" />
        <Turned axis="x" m="zinc" at={[s * 0.545, 0, 0]} seg={30} profile={times(41, (i) => [i % 2 ? 0.0068 : 0.0078, -0.02 + i * 0.001] as const)} />
        <Cyl r={0.013} h={0.01} at={[s * 0.562, 0, 0]} axis="x" m="zinc" seg={6} />
        <Cyl r={0.0115} h={0.045} at={[s * 0.587, 0, 0]} axis="x" m="painted" />
        <BallJoint at={[s * 0.617, 0, 0]} />
      </group>
    ))}
  </>
)

const RearAxle = () => (
  <>
    {/* Open V-section beam that twists */}
    <Plate id="beam" m="painted" turn={[0, Math.PI / 2, 0]} at={[0, 0, 0.14]} depth={0.94} bevel={0.001} draw={(s) => {
      s.moveTo(-0.044, -0.03).quadraticCurveTo(-0.03, 0.034, 0, 0.038).quadraticCurveTo(0.03, 0.034, 0.044, -0.03).lineTo(0.038, -0.03).quadraticCurveTo(0.026, 0.026, 0, 0.03).quadraticCurveTo(-0.026, 0.026, -0.038, -0.03).closePath()
    }} />
    {([-1, 1] as const).map((s) => (
      <group key={s}>
        <Pipe points={[[s * 0.5, 0, 0.36], [s * 0.505, 0.004, 0.2], [s * 0.53, 0.004, 0.06], [s * 0.545, 0, -0.08], [s * 0.545, 0, -0.13]]} r={0.03} m="painted" seg={90} />
        <Cyl r={0.031} h={0.01} at={[s * 0.545, 0, -0.13]} axis="z" m="painted" c={0.004} />
        <Bush r={0.037} h={0.06} at={[s * 0.5, 0, 0.385]} axis="x" />
        <Turned m="painted" at={[s * 0.44, -0.02, -0.02]} profile={[[0, 0], [0.05, 0], [0.056, 0.005], [0.058, 0.016], [0.06, 0.016], [0.0595, 0.002], [0.05, -0.005], [0, -0.005]]} />
        <Cyl r={0.018} h={0.026} at={[s * 0.44, -0.006, -0.02]} m="rubber" />
        <Box size={[0.1, 0.02, 0.09]} at={[s * 0.5, -0.026, -0.02]} m="painted" r={0.005} />
        <Box size={[0.07, 0.03, 0.11]} at={[s * 0.485, 0.002, 0.14]} m="painted" r={0.008} />
        <Plate id="stub-plate" m="iron" turn={[0, Math.PI / 2, 0]} at={[s * 0.582, 0.012, -0.06]} depth={0.012} bevel={0.0015} draw={(q) => { q.moveTo(-0.05, -0.04).lineTo(0.05, -0.04).lineTo(0.05, 0.03).lineTo(0.03, 0.05).lineTo(-0.03, 0.05).lineTo(-0.05, 0.03).closePath(); hole(q, 0, 0, 0.018) }} />
        <Turned axis={s > 0 ? 'x' : '-x'} m="steel" at={[s * 0.585, 0.012, -0.06]} profile={[[0.03, 0], [0.026, 0.008], [0.017, 0.012], [0.017, 0.045], [0.0115, 0.048], ...times(16, (i) => [i % 2 ? 0.0095 : 0.0108, 0.05 + i * 0.0012] as const), [0, 0.07]]} />
        {([[-0.036, -0.026], [0.036, -0.026], [-0.032, 0.03], [0.032, 0.03]] as const).map(([z, y]) => <Bolt key={`${z}${y}`} at={[s * 0.589, 0.012 + y, -0.06 + z]} axis={s > 0 ? 'x' : '-x'} />)}
        <Tube r={0.014} wall={0.005} h={0.034} at={[s * 0.51, -0.03, -0.11]} axis="x" m="painted" />
      </group>
    ))}
  </>
)

/** Models each part needs before it can be drawn. */
export const NEEDS: Record<string, RealName[]> = {
  engine: ['turbo', 'alternator'], 'spark-plugs': ['spark'], battery: ['battery'], alternator: ['alternator'], 'air-filter': ['air'], radiator: ['radiator'],
  gearbox: ['cv'], exhaust: ['muffler'], 'diesel-filter': ['diesel'], turbo: ['turbo'], clutch: ['clutch-disc', 'clutch-cover', 'clutch-bearing'],
  rims: ['rim'], tyres: ['tyre'], calipers: ['pads'], 'wheel-hubs': ['knuckle'], 'brake-shoes': ['shoe'],
}

const ENGINE_X = -0.17

/** Where each part sits in the assembled car. */
export const SPARES: { partId: string; at: V3; el: ReactNode }[] = [
  { partId: 'engine', at: [ENGINE_X, 0.46, 1.42], el: <Engine /> },
  { partId: 'spark-plugs', at: [ENGINE_X, 0.62, 1.42], el: BORES.map((x) => <Real key={x} name="spark" at={[x, 0, 0]} />) },
  { partId: 'battery', at: [0.42, 0.62, 1.3], el: <Battery /> },
  { partId: 'alternator', at: [-0.33, 0.46, 1.635], el: <Alternator /> },
  { partId: 'air-filter', at: [0.22, 0.68, 1.5], el: <AirBox /> },
  { partId: 'radiator', at: [0, 0.45, 1.86], el: <><Real name="radiator" /><group position={[0.002, -0.009, 0.061]}><Core w={0.584} h={0.372} d={0.016} rows={40} /></group></> },
  { partId: 'gearbox', at: [0, 0.32, 1.32], el: <Gearbox /> },
  { partId: 'gear-lever', at: [0, 0.42, 0.25], el: <GearLever /> },
  { partId: 'exhaust', at: [0, 0.19, 0], el: <Exhaust /> },
  { partId: 'diesel-filter', at: [-0.5, 0.64, 1.36], el: <Real name="diesel" /> },
  { partId: 'turbo', at: [-0.16, 0.46, 1.205], el: <Real name="turbo" /> },
  { partId: 'injectors', at: [ENGINE_X, 0.7, 1.42], el: BORES.map((x) => <group key={x} position={[x, 0, 0]}><Injector /></group>) },
  { partId: 'glow-plugs', at: [ENGINE_X, 0.62, 1.34], el: BORES.map((x) => <group key={x} position={[x, 0, 0]}><GlowPlug /></group>) },
  { partId: 'timing-belt', at: [-0.406, 0.51, 1.42], el: <TimingBelt /> },
  { partId: 'water-pump', at: [-0.376, 0.48, 1.35], el: <WaterPump /> },
  { partId: 'oil-filter', at: [-0.19, 0.42, 1.575], el: <OilFilter /> },
  { partId: 'egr-valve', at: [0.1, 0.62, 1.24], el: <EgrValve /> },
  { partId: 'intercooler', at: [0, 0.27, 1.95], el: <Intercooler /> },
  { partId: 'condenser', at: [0, 0.45, 1.945], el: <Condenser /> },
  { partId: 'ac-compressor', at: [-0.32, 0.27, 1.6], el: <Compressor /> },
  { partId: 'starter', at: [0.02, 0.36, 1.6], el: <Starter /> },
  { partId: 'clutch', at: [0.14, 0.38, 1.42], el: <Clutch /> },
  { partId: 'coolant-tank', at: [-0.5, 0.76, 1.12], el: <CoolantTank /> },
  { partId: 'washer-tank', at: [-0.6, 0.42, 1.78], el: <WasherTank /> },
  { partId: 'brake-cylinder', at: [-0.38, 0.74, 0.98], el: <BrakeCylinder /> },
  { partId: 'horn', at: [0.42, 0.42, 1.98], el: <HornPart /> },
  { partId: 'fuel-tank', at: [0, 0.29, -0.72], el: <FuelTank /> },
  { partId: 'pollen-filter', at: [0.3, 0.6, 0.72], el: <PollenFilter /> },
  { partId: 'stabiliser', at: [0, 0.24, 1.08], el: <Stabiliser /> },
  { partId: 'steering-rack', at: [0, 0.3, 1.1], el: <Rack /> },
  { partId: 'rear-axle', at: [0, 0.28, -1.2], el: <RearAxle /> },
  ...CORNERS.flatMap(({ x, z, side }) => {
    const mirror = (el: ReactNode) => <group scale={[side, 1, 1]}>{el}</group>
    return [
      { partId: 'rims', at: [x, 0.3, z] as V3, el: facing(side, <Rim />) },
      { partId: 'tyres', at: [x, 0.3, z] as V3, el: <Real name="tyre" m="tyre" /> },
      { partId: 'wheel-hubs', at: [x - side * 0.05, 0.3, z] as V3, el: z > 0 ? mirror(<Real name="knuckle" m="cast" at={[-0.06, 0.05, 0]} />) : facing(side, <RearHub />) },
      { partId: 'shocks', at: [side * 0.55, z > 0 ? 0.56 : 0.5, z] as V3, el: <Shock /> },
      ...(z > 0 ? [
        { partId: 'brake-discs', at: [x - side * 0.02, 0.3, z] as V3, el: facing(side, <Disc />) },
        { partId: 'calipers', at: [x - side * 0.02, 0.3, z] as V3, el: mirror(<group rotation={[-1.2, 0, 0]}><Caliper /></group>) },
        { partId: 'control-arms', at: [side * 0.46, 0.2, z] as V3, el: mirror(<ControlArm />) },
      ] : [
        { partId: 'drums', at: [x - side * 0.03, 0.3, z] as V3, el: facing(side, <Drum />) },
        { partId: 'brake-shoes', at: [x - side * 0.015, 0.3, z] as V3, el: <BrakeShoes /> },
      ]),
    ]
  }),
]
