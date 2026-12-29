/* oxlint-disable react/only-export-components -- the pieces are shared with the taken-apart view */
import { BallJoint, Bolt, Box, Bush, Clamp, Cyl, Gear, Hull, Label, Pipe, PITCH, Plate, Plug, Real, Row, Tube, Turned, bellows, circle, hole, times, type V3 } from './shapes'

/*
 * Five-speed manual gearbox for an engine that sits across the car, laid out like VW's 02T (self-study programme 237).
 * X runs from the engine at 0 to the end cover. The input shaft lies on the X axis.
 */

/** Teeth on the input and output shaft for each gear. Every pair adds up to the same distance between the shafts. */
export const TEETH: Record<1 | 2 | 3 | 4 | 5, [number, number]> = { 1: [15, 51], 2: [21, 45], 3: [28, 38], 4: [34, 32], 5: [38, 28] }
export const AT_X = { pinion: 0.113, 4: 0.14, sync34: 0.163, 3: 0.186, 2: 0.209, sync12: 0.2275, 1: 0.246, support: 0.27, 5: 0.294, sync5: 0.314 } as const
/** Output shaft and differential, as y and z from the input shaft. */
export const OUT = [-0.045, -0.065] as const
export const DIFF = [-0.065, -0.155] as const

const IN_: V3 = [0, 0, 0.066]
const OUT_: V3 = [OUT[1], OUT[0], 0.072]
const DIFF_: V3 = [DIFF[1], DIFF[0], 0.085]

/** Bell that covers the clutch and carries one side of the differential. Origin at the engine face. */
export const ClutchHousing = () => (
  <>
    <Hull id="bell-rim" m="cast" at={[0.007, 0, 0]} depth={0.014} wall={0.018} circles={[[0, 0, 0.152], [-0.09, -0.05, 0.1]]} />
    <Hull id="bell" m="cast" at={[0.045, 0, 0]} depth={0.07} wall={0.007} circles={[[0, 0, 0.143], [-0.1, -0.05, 0.09]]} />
    <Hull id="bell-end" m="cast" at={[0.085, 0, 0]} depth={0.014} bevel={0.004} circles={[[0, 0, 0.13], DIFF_]} bores={[[0, 0, 0.02], [DIFF[1], DIFF[0], 0.034]]} />
    {circle(9, 0.146, 0.25).map(([y, z, a]) => <group key={a}><Cyl r={0.011} h={0.03} at={[0.016, y, z]} axis="x" m="cast" /><Bolt at={[0.031, y, z]} axis="x" s={0.9} /></group>)}
    {times(12, (i) => { const a = (i / 12) * Math.PI * 2 + 0.1; return <Box key={i} size={[0.066, 0.004, 0.01]} at={[0.046, Math.cos(a) * 0.144, Math.sin(a) * 0.144]} turn={[a, 0, 0]} m="cast" r={0.0015} /> })}
  </>
)

/** Main casing around the gears. Origin at its engine side. */
export const GearHousing = () => (
  <>
    <Hull id="case" m="cast" at={[0.075, 0, 0]} depth={0.15} wall={0.006} circles={[IN_, OUT_]} />
    <Hull id="case-diff" m="cast" at={[0.032, 0, 0]} depth={0.064} wall={0.007} circles={[OUT_, DIFF_]} />
    <Hull id="case-rim" m="cast" at={[0.005, 0, 0]} depth={0.01} wall={0.02} circles={[[0, 0, 0.078], [OUT[1], OUT[0], 0.084], [DIFF[1], DIFF[0], 0.097]]} />
    <Hull id="case-back" m="cast" at={[0.067, 0, 0]} depth={0.008} bevel={0.003} circles={[DIFF_, [-0.1, -0.055, 0.075]]} bores={[[DIFF[1], DIFF[0], 0.034]]} />
    <Hull id="case-end" m="cast" at={[0.152, 0, 0]} depth={0.01} wall={0.022} circles={[[0, 0, 0.072], [OUT[1], OUT[0], 0.078]]} />
    {times(6, (i) => <Hull key={i} id="case-rib" m="cast" at={[0.022 + i * 0.024, 0, 0]} depth={0.004} bevel={0.001} wall={0.01} circles={[[0, 0, 0.07], [OUT[1], OUT[0], 0.076]]} />)}
    {circle(6, 0.1, 0.5).map(([y, z, a]) => <Bolt key={a} at={[0.074, DIFF[0] + y * 0.72, DIFF[1] + z * 0.72]} axis="x" s={0.9} />)}
    <Cyl r={0.011} h={0.016} at={[0.05, -0.05, 0.062]} axis="z" m="cast" />
    <Box size={[0.05, 0.03, 0.05]} at={[0.09, 0.078, 0.03]} m="cast" r={0.006} />
    <Bush r={0.02} h={0.05} at={[0.09, 0.105, 0.03]} axis="z" />
  </>
)

/** Thin steel cover over fifth gear. Origin at its open side. */
export const EndCover = () => (
  <>
    <Hull id="end" m="painted" at={[0.026, 0, 0]} depth={0.052} bevel={0.006} circles={[[0, 0, 0.064], [OUT[1], OUT[0], 0.056]]} />
    <Hull id="end-rim" m="painted" at={[0.003, 0, 0]} depth={0.005} circles={[[0, 0, 0.073], [OUT[1], OUT[0], 0.079]]} />
    {([[0.05, 0.045], [-0.045, 0.052], [0.06, -0.03], [-0.02, -0.135], [-0.112, -0.09], [-0.11, 0]] as const).map(([y, z]) => <Bolt key={`${y}${z}`} at={[0.006, y, z]} axis="x" s={0.85} />)}
  </>
)

const Splines = ({ r, h, x }: { r: number; h: number; x: number }) => (
  <>{circle(20, r).map(([y, z, a]) => <Box key={a} size={[h, 0.0018, 0.0018]} at={[x, y, z]} turn={[a, 0, 0]} m="steel" r={0.0004} />)}</>
)

/** Input shaft. First, second and reverse gear are part of the shaft. */
export const InputShaft = () => (
  <>
    <Turned axis="x" m="steel" profile={[[0, 0.01], [0.008, 0.01], [0.009, 0.013], [0.009, 0.03], [0.0105, 0.034], [0.0105, 0.085], [0.013, 0.09], [0.013, 0.2], [0.0145, 0.203], [0.0145, 0.257], [0.0125, 0.26], [0.0125, 0.325], [0.0105, 0.328], [0, 0.328]]} />
    <Splines r={0.0108} h={0.045} x={0.057} />
    <Splines r={0.0128} h={0.03} x={0.31} />
    <Gear n={TEETH[2][0]} at={[AT_X[2], 0, 0]} />
    <Gear n={16} width={0.012} slant={0} at={[AT_X.sync12, 0, 0]} />
    <Gear n={TEETH[1][0]} at={[AT_X[1], 0, 0]} />
    <Bearing r={0.026} bore={0.013} width={0.014} at={[0.104, 0, 0]} />
  </>
)

/** Output shaft with the small wheel that drives the differential. Origin on its own axis. */
export const OutputShaft = () => (
  <>
    <Turned axis="x" m="steel" profile={[[0.006, 0.082], [0.012, 0.082], [0.0125, 0.085], [0.0125, 0.125], [0.0155, 0.128], [0.0155, 0.255], [0.0125, 0.258], [0.0125, 0.31], [0.006, 0.312], [0.006, 0.082]]} />
    <Gear n={17} width={0.024} bore={0.012} at={[AT_X.pinion, 0, 0]} />
    <Splines r={0.0156} h={0.05} x={0.165} />
    <Bearing r={0.026} bore={0.0125} width={0.012} at={[0.092, 0, 0]} />
  </>
)

export const Bearing = ({ r, bore, width, at }: { r: number; bore: number; width: number; at?: V3 }) => (
  <group position={at}>
    <Tube r={r} wall={(r - bore) * 0.28} h={width} axis="x" m="steel" />
    <Tube r={bore + (r - bore) * 0.3} wall={(r - bore) * 0.3} h={width} axis="x" m="steel" />
    <Tube r={(r + bore) / 2 + 0.0008} wall={0.0016} h={width * 0.5} axis="x" m="brass" />
    {circle(9, (r + bore) / 2).map(([y, z, a]) => <mesh key={a} position={[0, y, z]}><sphereGeometry args={[(r - bore) * 0.2, 20, 14]} /><meshStandardMaterial color="#c9ccce" metalness={1} roughness={0.15} /></mesh>)}
  </group>
)

/** Both wheels of one gear, one on each shaft. Origin between the shafts at the input axis. */
export const GearPair = ({ gear }: { gear: 1 | 2 | 3 | 4 | 5 }) => {
  const [a, b] = TEETH[gear]
  return (
    <>
      {gear > 2 && <Gear n={a} bore={0.0145} />}
      {gear > 2 && <Dogs at={[gear === 4 ? 0.0105 : gear === 5 ? 0.0105 : -0.0105, 0, 0]} />}
      <group position={[0, OUT[0], OUT[1]]} rotation={[Math.PI / b, 0, 0]}>
        <Gear n={b} bore={0.0165} slant={-9} />
        {gear < 3 && <Dogs r={0.027} at={[gear === 1 ? -0.0105 : 0.0105, 0, 0]} />}
      </group>
    </>
  )
}

/** Small ring of teeth that the sleeve grips when a gear is chosen. */
const Dogs = ({ r = 0.025, at }: { r?: number; at: V3 }) => (
  <group position={at}>
    <Tube r={r - 0.002} wall={0.008} h={0.006} axis="x" m="steel" />
    {circle(36, r - 0.0015).map(([y, z, a]) => <Box key={a} size={[0.005, 0.0024, 0.0018]} at={[0, y, z]} turn={[a, 0, 0]} m="steel" r={0.0004} />)}
  </group>
)

/** Sliding sleeve, hub and brass rings that bring a gear to shaft speed. Origin on its shaft. */
export const Synchro = ({ r = 0.03, sides = 2 }: { r?: number; sides?: 1 | 2 }) => (
  <>
    <Turned axis="x" m="steel" profile={[[r - 0.005, -0.009], [r + 0.004, -0.009], [r + 0.005, -0.008], [r + 0.005, -0.004], [r, -0.0035], [r, 0.0035], [r + 0.005, 0.004], [r + 0.005, 0.008], [r + 0.004, 0.009], [r - 0.005, 0.009], [r - 0.005, -0.009]]} />
    <Tube r={r - 0.0055} wall={r - 0.021} h={0.012} axis="x" m="cast" />
    {(sides === 2 ? [-1, 1] : [-1]).map((s) => (
      <group key={s}>
        <Tube r={r - 0.003} wall={0.005} h={0.004} axis="x" at={[s * 0.0115, 0, 0]} m="brass" />
        {circle(30, r - 0.0022).map(([y, z, a]) => <Box key={a} size={[0.0028, 0.0024, 0.002]} at={[s * 0.0115, y, z]} turn={[a, 0, 0]} m="brass" r={0.0004} />)}
      </group>
    ))}
  </>
)

/** Plate that holds both shaft bearings. Origin on the input axis. */
export const BearingSupport = () => (
  <>
    <Hull id="support" m="cast" depth={0.012} circles={[[0, 0, 0.05], [OUT[1], OUT[0], 0.053]]} bores={[[0, 0, 0.028], [OUT[1], OUT[0], 0.028]]} />
    <Bearing r={0.028} bore={0.0125} width={0.014} />
    <Bearing r={0.028} bore={0.0125} width={0.014} at={[0, OUT[0], OUT[1]]} />
    {([[0.04, 0.018], [-0.012, 0.045], [0.012, -0.066], [-0.09, -0.068], [-0.056, -0.108], [-0.056, -0.012]] as const).map(([y, z]) => <Bolt key={`${y}${z}`} at={[0.006, y, z]} axis="x" s={0.75} />)}
  </>
)

/** Extra straight-cut wheel that turns the output shaft the other way. */
export const ReverseIdler = () => (
  <>
    <Cyl r={0.0085} h={0.07} axis="x" m="steel" />
    <Gear n={22} width={0.014} slant={0} bore={0.0095} />
    <Tube r={0.017} wall={0.007} h={0.012} axis="x" at={[0.012, 0, 0]} m="steel" />
  </>
)

/** Final drive wheel, cage and the four small bevel wheels. Origin on the differential axis. */
export const Differential = () => (
  <>
    <Gear n={60} width={0.022} bore={0.036} slant={-9} />
    <Turned axis="x" m="iron" profile={[[0.018, -0.05], [0.024, -0.05], [0.025, -0.03], [0.043, -0.02], [0.046, -0.012], [0.046, 0.01], [0.05, 0.012]]} />
    <Turned axis="x" m="iron" profile={[[0.018, 0.058], [0.024, 0.058], [0.025, 0.042], [0.03, 0.038], [0.018, 0.038]]} />
    {circle(8, 0.05).map(([y, z, a]) => <Bolt key={a} at={[0.012, y, z]} axis="x" s={0.75} m="steel" />)}
    {[0.4, 0.4 + Math.PI].map((a) => <Box key={a} size={[0.03, 0.02, 0.014]} at={[0.026, Math.cos(a) * 0.028, Math.sin(a) * 0.028]} turn={[a, 0, 0]} m="iron" r={0.003} />)}
    <Cyl r={0.007} h={0.07} at={[0.026, 0, 0]} axis="y" m="steel" />
    {[-1, 1].map((s) => (
      <group key={s}>
        <Turned axis={s > 0 ? 'y' : '-y'} m="steel" seg={14} at={[0.026, s * 0.009, 0]} profile={[[0.007, 0], [0.01, 0], [0.018, 0.009], [0.015, 0.012], [0.007, 0.012]]} />
        <Bearing r={0.032} bore={0.024} width={0.012} at={[s > 0 ? 0.052 : -0.044, 0, 0]} />
      </group>
    ))}
  </>
)

/** Flanges the driveshafts bolt to. Origin on the differential axis. */
export const DriveFlanges = () => (
  <>
    {([-1, 1] as const).map((s) => (
      <group key={s} position={[s * 0.066, 0, 0]}>
        <Turned axis={s > 0 ? 'x' : '-x'} m="steel" profile={[[0, 0], [0.02, 0], [0.02, 0.006], [0.043, 0.009], [0.044, 0.011], [0.044, 0.018], [0.036, 0.019], [0.034, 0.013], [0, 0.013]]} />
        {circle(6, 0.039).map(([y, z, a]) => <Cyl key={a} r={0.003} h={0.004} at={[s * 0.0195, y, z]} axis="x" m="plastic" />)}
        <Cyl r={0.012} h={0.05} at={[-s * 0.02, 0, 0]} axis="x" m="steel" />
      </group>
    ))}
  </>
)

/** Rods and forks that push the sleeves. */
export const ShiftForks = () => (
  <>
    {([[-0.05, 0.036], [0, 0.032], [0.05, 0.036]] as const).map(([z, r], i) => (
      <group key={z} position={[i * 0.012, i * 0.006, z]}>
        <Cyl r={0.006} h={0.17} axis="x" m="steel" />
        <Box size={[0.022, 0.024, 0.022]} m="cast" r={0.004} />
        <Plate id={`fork${r}`} m="cast" turn={[0, Math.PI / 2, 0]} at={[0, -0.05, 0]} depth={0.009} bevel={0.0015} draw={(s) => {
          s.absarc(0, 0, r + 0.009, -0.15, Math.PI + 0.15, false)
          s.absarc(0, 0, r, Math.PI + 0.15, -0.15, true)
          s.closePath()
        }} />
        <Box size={[0.016, 0.014, 0.018]} at={[0.07, 0.008, 0]} m="steel" r={0.002} />
      </group>
    ))}
  </>
)

/** Cover on top of the gearbox with the levers that the two cables pull. Origin at its base. */
export const SelectorCover = () => (
  <>
    <Hull id="turret" m="cast" depth={0.09} circles={[[0, 0.006, 0.02], [0.03, 0.004, 0.018], [-0.03, 0.004, 0.018]]} />
    <Turned m="cast" profile={[[0.03, 0.01], [0.028, 0.03], [0.02, 0.036], [0.02, 0.052], [0, 0.052]]} />
    <Cyl r={0.008} h={0.05} at={[0, 0.07, 0]} m="steel" />
    <Cyl r={0.007} h={0.07} at={[0, -0.04, 0]} m="steel" />
    <Box size={[0.012, 0.012, 0.026]} at={[0, -0.066, 0.01]} m="steel" r={0.002} />
    {/* Weighted shift lever */}
    <Box size={[0.03, 0.008, 0.085]} at={[-0.012, 0.09, -0.03]} m="zinc" r={0.003} />
    <Box size={[0.055, 0.026, 0.026]} at={[-0.02, 0.092, 0.03]} m="iron" r={0.006} />
    <Bolt at={[0, 0.095, 0]} />
    <BallJoint at={[-0.02, 0.095, -0.064]} s={0.42} />
    {/* Relay lever for the gate */}
    <Box size={[0.05, 0.007, 0.018]} at={[0.028, 0.058, -0.02]} m="zinc" r={0.002} />
    <BallJoint at={[0.046, 0.062, -0.022]} s={0.42} />
    {/* Bracket that holds the cable sleeves */}
    <Box size={[0.095, 0.004, 0.02]} at={[0.01, 0.028, -0.1]} m="zinc" r={0.001} />
    {[-0.02, 0.046].map((x, i) => (
      <group key={x} position={[x, i ? 0.078 : 0.108, -0.1]}>
        <Box size={[0.03, i ? 0.1 : 0.16, 0.004]} at={[0, -0.03, 0]} m="zinc" r={0.001} />
        <Cyl r={0.011} h={0.024} axis="z" m={i ? 'blue' : 'plastic'} />
        <Cyl r={0.0026} h={0.05} at={[0, 0, 0.035]} axis="z" m="steel" />
      </group>
    ))}
    {[[-0.035, 0.026], [0.035, 0.026], [-0.035, -0.03], [0.035, -0.03]].map(([x, z]) => <Bolt key={`${x}${z}`} at={[x, 0.022, z]} s={0.8} />)}
    <Plug at={[0.02, 0.035, 0.034]} axis="z" s={0.65} />
  </>
)

/** Clutch release fork, guide sleeve and slave cylinder. Origin on the input axis. */
export const ReleaseLever = () => (
  <>
    <Turned axis="x" m="steel" profile={[[0.0135, -0.03], [0.0165, -0.03], [0.0165, 0.02], [0.034, 0.022], [0.034, 0.027], [0.0135, 0.027], [0.0135, -0.03]]} />
    <Plate id="release-fork" m="painted" turn={[0, Math.PI / 2, 0]} at={[-0.012, 0, 0]} depth={0.007} bevel={0.0015} draw={(s) => {
      s.moveTo(-0.024, -0.05).lineTo(0.024, -0.05).lineTo(0.026, 0.02).lineTo(0.014, 0.12).lineTo(-0.014, 0.12).lineTo(-0.026, 0.02).closePath()
      hole(s, 0, 0, 0.019)
    }} />
    <Cyl r={0.013} h={0.06} at={[0.026, 0.108, 0]} axis="x" m="plastic" />
    <Turned axis="-x" m="rubber" at={[-0.002, 0.108, 0]} profile={bellows(0.012, 0.007, 0.014, 3, 0.002)} />
    <Tube r={0.005} wall={0.002} h={0.024} at={[0.05, 0.124, 0]} m="plastic" />
  </>
)

/** Oil filler and drain plugs with their seals. */
export const OilPlugs = () => (
  <>{[-0.03, 0.03].map((x) => <group key={x} position={[x, 0, 0]}><Turned m="zinc" seg={40} profile={[[0, -0.016], ...times(12, (i) => [i % 2 ? 0.0098 : 0.011, -0.015 + i * 0.0012] as const), [0.0155, 0], [0.0155, 0.004], [0.011, 0.005], [0, 0.005]]} /><Cyl r={0.007} h={0.002} at={[0, 0.0055, 0]} m="plastic" seg={6} /><Tube r={0.0145} wall={0.004} h={0.0015} at={[0, -0.001, 0]} m="copper" /></group>)}</>
)

/** The gearbox from outside with both driveshafts. */
export const Gearbox = () => (
  <>
    <group position={[0.07, 0.045, 0.095]}>
      <ClutchHousing />
      <group position={[0.105, 0, 0]}><GearHousing /></group>
      <group position={[0.262, 0, 0]}><EndCover /></group>
      <group position={[0.2, 0.07, -0.02]}><SelectorCover /></group>
      <group position={[0.113, DIFF[0], DIFF[1]]}><DriveFlanges /></group>
      <Turned axis="x" m="steel" profile={[[0, 0.01], [0.009, 0.013], [0.0105, 0.034], [0.0105, 0.085]]} />
      <Splines r={0.0108} h={0.045} x={0.057} />
      <group position={[0.06, 0, 0]}><ReleaseLever /></group>
      <group position={[0.155, -0.05, 0.07]} rotation={[Math.PI / 2, 0, 0]}><OilPlugs /></group>
    </group>
    {([1, -1] as const).map((side) => (
      <group key={side}>
        <Real name="cv" at={[side * 0.56, -0.02, -0.06]} turn={side > 0 ? undefined : [0, Math.PI, 0]} />
        <Cyl r={0.0125} h={side > 0 ? 0.1 : 0.42} at={[side > 0 ? 0.36 : -0.19, -0.02, -0.06]} axis="x" m="steel" />
        <Turned axis={side > 0 ? '-x' : 'x'} m="rubber" at={[side > 0 ? 0.345 : 0.0, -0.02, -0.06]} profile={bellows(0.016, 0.036, 0.055, 5)} />
        <Turned axis="x" m="steel" at={[side > 0 ? 0.279 : 0.07, -0.02, -0.06]} profile={[[0, -0.017], [0.042, -0.017], [0.044, -0.015], [0.044, 0.015], [0.042, 0.017], [0, 0.017]]} />
      </group>
    ))}
  </>
)

/* Gear lever. Origin at the middle of its housing, the front of the car is +Z. */

/** Knob with the shift pattern. Origin at its base. */
export const GearKnob = () => (
  <>
    <Turned m="machined" profile={[[0.0095, 0], [0.013, 0.001], [0.0135, 0.006], [0.011, 0.008]]} />
    <Turned m="leather" seg={72} profile={[[0.0095, 0.007], [0.0125, 0.014], [0.018, 0.028], [0.0228, 0.044], [0.0238, 0.054], [0.0215, 0.063], [0.0185, 0.066]]} />
    <Turned m="machined" profile={[[0.0188, 0.0655], [0.0188, 0.0675], [0.0172, 0.068]]} />
    <Turned m="gloss" profile={[[0.0173, 0.0672], [0.013, 0.0688], [0, 0.0692]]} />
    <Label text={['R 1 3 5', '┃┃┃┃', '   2 4  ']} size={[0.021, 0.017]} at={[0, 0.0702, 0]} turn={[-Math.PI / 2, 0, 0]} font="bold 200px Arial, sans-serif" />
  </>
)

/** Lever, gaiter and frame. Origin at the pivot. */
export const LeverAndGaiter = () => (
  <>
    <Cyl r={0.0058} h={0.23} at={[0, 0.1, 0]} m="steel" />
    <mesh><sphereGeometry args={[0.014, 32, 20]} /><meshStandardMaterial color="#d7d6d0" roughness={0.4} /></mesh>
    <group rotation={[0, Math.PI / 4, 0]} position={[0, 0.045, 0]}>
      <Turned m="leather" seg={4} profile={[[0.078, 0], [0.074, 0.008], [0.077, 0.014], [0.064, 0.024], [0.066, 0.031], [0.05, 0.044], [0.05, 0.052], [0.034, 0.068], [0.033, 0.077], [0.016, 0.1], [0.011, 0.108]]} />
      <Turned m="machined" seg={4} profile={[[0.074, -0.004], [0.084, -0.004], [0.084, 0.002], [0.076, 0.003], [0.074, -0.004]]} />
    </group>
    <Clamp r={0.008} at={[0, 0.15, 0]} />
  </>
)

/** Base with the cable ends. */
export const ShiftHousing = () => (
  <>
    <Box size={[0.1, 0.035, 0.2]} m="plastic" r={0.008} />
    <Box size={[0.14, 0.006, 0.23]} at={[0, -0.018, 0]} m="plastic" r={0.003} />
    <Tube r={0.03} wall={0.012} h={0.022} at={[0, 0.026, 0]} m="plastic" />
    <Row count={7} size={[0.104, 0.028, 0.003]} from={[0, 0, -0.078]} step={[0, 0, 0.026]} m="plastic" />
    <Box size={[0.012, 0.034, 0.02]} at={[0.034, 0.03, 0.02]} m="zinc" r={0.003} />
    <Box size={[0.012, 0.03, 0.02]} at={[-0.03, 0.028, 0.03]} m="zinc" r={0.003} />
    {[-0.022, 0.022].map((x, i) => <group key={x}><Cyl r={0.011} h={0.03} at={[x, 0.004, 0.112]} axis="z" m={i ? 'blue' : 'plastic'} /><Cyl r={0.0026} h={0.09} at={[x, 0.03, 0.07]} axis="z" m="steel" /></group>)}
    {[[-0.058, -0.1], [0.058, -0.1], [-0.058, 0.1], [0.058, 0.1]].map(([x, z]) => <Bolt key={`${x}${z}`} at={[x, -0.015, z]} s={0.9} />)}
  </>
)

/** The two cables, cut short for the taken-apart view. */
export const ShiftCables = () => (
  <>
    {[0, 1].map((i) => (
      <group key={i} position={[0, i * -0.055, 0]}>
        <Pipe points={[[-0.26, 0.03, 0], [-0.16, 0.035, 0.01], [0, -0.02, 0], [0.16, 0.035, -0.01], [0.26, 0.03, 0]]} r={0.0048} m="rubber" />
        {[-1, 1].map((s) => (
          <group key={s}>
            <Cyl r={0.0095} h={0.04} at={[s * 0.27, 0.03, 0]} axis="x" m={i ? 'blue' : 'plastic'} />
            <Cyl r={0.0024} h={0.06} at={[s * 0.31, 0.03, 0]} axis="x" m="steel" />
            <Tube r={0.0085} wall={0.004} h={0.01} at={[s * 0.345, 0.03, 0]} m="steel" />
          </group>
        ))}
      </group>
    ))}
  </>
)

export const GearLever = () => (
  <>
    <ShiftHousing />
    <group position={[0, 0.03, 0]}><LeverAndGaiter /></group>
    <group position={[0, 0.222, 0]}><GearKnob /></group>
  </>
)

export const SHAFT_GAP = 66 * PITCH
