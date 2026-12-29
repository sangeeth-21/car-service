import { Component, Suspense, use, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react'
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { ArrowRight, Focus, Minus, Plus, RotateCcw } from 'lucide-react'
import * as THREE from 'three'
import { buildBody, carModel } from './carModel'
import { loadReal } from './realModels'
import { SYSTEMS } from '../data/systems'
import { INSIDE_SCENES } from './Insides'
import { buildLinks, Links, type Resolve } from './Links'
import { Engine, NEEDS, SPARES } from './Spares'
import { WHEELS } from './Wheels'

/* oxlint-disable react/immutability -- Three.js objects are mutable by design */

/** Best seen from low down, because they sit under the car. */
const UNDERSIDE = new Set(['exhaust', 'gearbox', 'control-arms', 'stabiliser', 'rear-axle', 'steering-rack', 'fuel-tank'])

const FILL = new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide, toneMapped: false, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 2 })
const INK = new THREE.LineBasicMaterial({ color: '#5b5b62', toneMapped: false })
/** One of each set, so that "Part only" can fill the view with a single wheel instead of four small ones. */
const REPEATS = new Set(SPARES.filter((s, i) => SPARES.findIndex((o) => o.partId === s.partId) < i))

/** A ring that points out small parts on the drawing. */
const RING = (() => {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const ctx = canvas.getContext('2d')!
  ctx.strokeStyle = '#7a12c4'
  ctx.lineWidth = 7
  ctx.arc(128, 128, 120, 0, Math.PI * 2)
  ctx.stroke()
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  return new THREE.SpriteMaterial({ map, transparent: true, depthTest: false, depthWrite: false, toneMapped: false })
})()
const FOV_TAN = Math.tan(THREE.MathUtils.degToRad(14))

/** The real surface of each drawn piece, kept while the piece is shown as a line drawing. */
const REAL = new WeakMap<THREE.Mesh, THREE.Material>()
const LINES = new WeakMap<THREE.Mesh, THREE.LineSegments>()

const partIdOf = (object: THREE.Object3D): string | null => {
  for (let o: THREE.Object3D | null = object; o; o = o.parent) if (o.userData.partId) return o.userData.partId
  return null
}

/** Ink lines along the creases and outer edges of a piece. Made once, when first needed. */
function linesFor(mesh: THREE.Mesh) {
  let lines = LINES.get(mesh)
  if (!lines) {
    lines = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, 28), INK)
    lines.raycast = () => {}
    lines.renderOrder = 1
    mesh.add(lines)
    LINES.set(mesh, lines)
  }
  return lines
}

export interface Turn {
  yaw: number
  pitch: number
  /** 1 shows everything. */
  zoom: number
  /** Sideways and upwards shift, in half view heights at zoom 1. */
  x: number
  y: number
}
/** Zoom limits for what is on show, and the zoom that fills the view with the part. */
export interface Zoom { min: number; max: number; part: number }

/** car: on the drawing. alone: one part fills the view. line: parts side by side, each in its own cell. linked: joined by their pipes and wires. inside: one part taken to pieces. */
export type Mode = 'car' | 'alone' | 'line' | 'linked' | 'inside'

/** A label that follows its piece on the screen. */
export interface Pin { id: string; kind: 'part' | 'link' | 'piece'; mark: string; name: string }

interface Props {
  /** The parts to show in colour, joined with spaces. */
  ids: string
  paint: string
  mode: Mode
  /** Columns in line mode. */
  cols: number
  turn: RefObject<Turn>
  zoom: RefObject<Zoom>
  /** The part to zoom in on when several are shown. */
  current: string
  /** The assembly, for its pipes and wires. */
  system: string
  /** The pipe or inner piece that is selected. */
  piece: string | null
  onPiece: (id: string) => void
  /** How far the inner pieces are pulled apart, from 0 to 1. */
  open: number
  /** The label elements, by pin id. */
  pins: RefObject<Map<string, HTMLElement>>
  /** Called when the starting zoom of a new view is known. */
  onFrame: () => void
  onPick: (partId: string) => void
}

/** Height of the name under each part in line mode, in pixels. */
const NAME = 52
/** Middle of the view in line mode. */
const MIDDLE = 0.68

/** One spare on its way from its place in the car to its cell. */
interface Mover {
  objects: { object: THREE.Object3D; position: THREE.Vector3; quaternion: THREE.Quaternion; scale: THREE.Vector3 }[]
  from: THREE.Vector3
  half: THREE.Vector3
  yaw: number
  id: string
  /** Middle of its cell. */
  cell: THREE.Vector3
}

function Car({ ids, paint, mode, cols, turn, zoom, current, system, piece, onPiece, open, pins, onFrame, onPick }: Props) {
  const alone = mode === 'alone'
  const line = mode === 'line'
  const linked = mode === 'linked'
  const inside = mode === 'inside'
  /** Everything on show is framed, instead of the whole car. */
  const solo = alone || linked || inside
  const source = use(carModel)
  const body = useMemo(() => buildBody(source), [source])
  const group = useRef<THREE.Group>(null)
  const light = useRef<THREE.DirectionalLight>(null)
  const floor = useRef<THREE.Mesh>(null)
  const goal = useRef({ center: new THREE.Vector3(0, 0.7, 0), focus: new THREE.Vector3(), half: new THREE.Vector3(1, 1, 1), radius: 1, az: 0.7, el: 0.2 })
  const view = useRef<{ x: number; y: number; z: number; dist: number; az: number; el: number } | null>(null)
  const ring = useRef<THREE.Sprite>(null)
  const movers = useRef<Mover[]>([])
  /** 0: in the car or closed. 1: in the cells, or pulled apart. */
  const apart = useRef(0)
  const invalidate = useThree((s) => s.invalidate)
  const scene = inside ? INSIDE_SCENES[ids] : undefined
  const plan = SYSTEMS[system]

  /** Middle of each body part, which stands in for the origin that the drawn parts have. */
  const origins = useMemo(() => {
    const at = new Map<string, THREE.Vector3>()
    const boxes = new Map<string, THREE.Box3>()
    body.root.updateWorldMatrix(true, true)
    body.root.traverse((o) => {
      const id = o instanceof THREE.Mesh ? partIdOf(o) : null
      if (id) boxes.set(id, (boxes.get(id) ?? new THREE.Box3()).union(new THREE.Box3().setFromObject(o)))
    })
    boxes.forEach((b, id) => at.set(id, b.getCenter(new THREE.Vector3())))
    ;[...SPARES].reverse().forEach((spare) => at.set(spare.partId, new THREE.Vector3(...spare.at)))
    return at
  }, [body])

  const built = useMemo(() => {
    if (!plan || !(linked || mode === 'car')) return []
    const shown = ids.split(' ')
    const resolve: Resolve = ([id, at, out]) => {
      const p = new THREE.Vector3(...at)
      const d = new THREE.Vector3(...out).normalize()
      // A pipe that runs on to something that is not shown arrives from the other side.
      if (!id) return linked ? { at: p, out: d.negate() } : null
      if (!shown.includes(id)) return null
      if (!linked) return { at: p.add(origins.get(id)!), out: d }
      const [x, y, z, turned = 0] = plan.place[id] ?? [0, 0, 0]
      return { at: p.applyAxisAngle(UP, turned).add(AT.set(x, y, z)), out: d.applyAxisAngle(UP, turned) }
    }
    return buildLinks(mode === 'car' ? plan.links.filter((l) => l.kind !== 'fit') : plan.links, resolve, linked)
  }, [plan, linked, mode, ids, origins])
  const joints = useRef<THREE.Group>(null)

  /** Pieces and parts that travel between two places, for the linked and inside views. */
  const travel = useRef<Traveller[]>([])
  /** Corners of everything on show when closed and when open. They decide how far back the camera stands. */
  const corners = useRef<[THREE.Vector3[], THREE.Vector3[]]>([[], []])
  const middles = useRef<[THREE.Vector3, THREE.Vector3]>([new THREE.Vector3(), new THREE.Vector3()])
  /** Places that labels point at. */
  const spots = useRef(new Map<string, { at: THREE.Vector3; with?: Traveller }>())

  useLayoutEffect(() => {
    body.paint.forEach((m) => m.color.set(paint))
    invalidate()
  }, [body, paint, invalidate])

  useLayoutEffect(() => {
    const picks = ids.split(' ')
    const box = new THREE.Box3()
    /** One of the part, to zoom in on: the left front brake disc, not the space between all of them. */
    const single = new THREE.Box3()
    const boxes = new Map(picks.map((id) => [id, new THREE.Box3()]))
    group.current!.updateWorldMatrix(true, true)
    group.current!.traverse((mesh) => {
      if (!(mesh instanceof THREE.Mesh) || mesh === floor.current) return
      const partId = partIdOf(mesh)
      const extra = !!partId?.startsWith('#')
      const picked = !!partId && (extra || (!inside && picks.includes(partId)))
      const spare = SPARE_IDS.has(partId ?? '')
      const sketch = !extra && (!spare || marked(mesh, 'sketch'))
      if (sketch) {
        if (!REAL.has(mesh)) REAL.set(mesh, mesh.material)
        // A picked wheel is replaced by its detailed model.
        mesh.visible = picked ? !spare : mode === 'car'
        mesh.material = picked ? REAL.get(mesh)! : FILL
        if (!(mesh instanceof THREE.InstancedMesh)) linesFor(mesh).visible = !picked
      }
      if (!mesh.visible) return
      // The picked part is painted after the drawing, so it shows through the body.
      mesh.renderOrder = picked ? 11 : 0
      mesh.castShadow = picked && !(mesh.material as THREE.Material).transparent
      mesh.receiveShadow = picked
      if (!picked || extra) return
      const own = new THREE.Box3().setFromObject(mesh)
      boxes.get(partId)!.union(own)
      if (picks.length === 1 && !marked(mesh, 'repeat')) single.union(own)
    })
    boxes.forEach((b) => box.union(b))
    // Empty only when a model could not be downloaded.
    boxes.forEach((b, id) => { if (b.isEmpty()) b.setFromCenterAndSize(new THREE.Vector3(...(SPARES.find((o) => o.partId === id)?.at ?? [0, 0.7, 0])), new THREE.Vector3(0.2, 0.2, 0.2)) })
    if (box.isEmpty()) boxes.forEach((b) => box.union(b))
    const g = goal.current
    box.getCenter(g.center)
    box.getSize(g.half).multiplyScalar(0.5)
    g.radius = Math.max(0.03, g.half.length())
    floor.current!.visible = alone
    floor.current!.position.set(g.center.x, box.min.y - g.radius * 0.01, g.center.z)
    floor.current!.scale.setScalar(g.radius * 9)
    ring.current!.visible = mode === 'car' && picks.length === 1 && g.radius < 0.26
    ring.current!.position.copy(g.center)
    ring.current!.scale.setScalar(Math.max(0.34, g.radius * 2.6))
    // Look from the end and side of the car where the part sits.
    const lookFrom = (c: THREE.Vector3) => (c.x < -0.1 ? -1 : 1) * (c.z < -0.35 ? 2.45 : 0.72)
    g.az = alone && ids === 'fuel-tank' ? -0.45 : lookFrom(g.center)
    g.el = picks.every((id) => UNDERSIDE.has(id)) ? (alone ? 0.5 : 0.02) : g.radius < 0.4 && g.center.z > 0.9 ? 0.42 : 0.24
    if (single.isEmpty()) single.copy(box)
    single.getCenter(g.focus)
    const size = Math.max(0.03, single.getSize(AT).length() / 2)
    const close = THREE.MathUtils.clamp(0.95 / (size * 1.5), 1, 9)
    zoom.current = mode === 'car' ? { min: 1, max: Math.max(3, close * 1.8), part: close } : { min: alone ? 0.7 : 1, max: alone ? 6 : 3.5, part: 1 }
    travel.current = []
    spots.current.clear()
    if (inside && scene) {
      g.az = scene.az
      g.el = scene.el
      const across = new THREE.Vector3(Math.cos(scene.az), 0, -Math.sin(scene.az))
      group.current!.traverse((o) => {
        const placed = o.userData.partId === '#piece' && scene.pieces.find((p) => p.id === o.userData.pieceId)
        if (!placed) return
        const from = new THREE.Vector3(...placed.at)
        // The open place is where the middle of the piece goes, so that uneven pieces still line up.
        o.position.set(0, 0, 0)
        o.updateWorldMatrix(true, true)
        const own = new THREE.Box3().setFromObject(o)
        const to = across.clone().multiplyScalar(placed.to[0]).setY(placed.to[1]).sub(own.getCenter(new THREE.Vector3()))
        const one: Traveller = { id: placed.id, object: o, from: { p: from, q: o.quaternion.clone() }, to: { p: to, q: o.quaternion.clone() }, box: own }
        travel.current.push(one)
        spots.current.set(placed.id, { at: own.getCenter(new THREE.Vector3()), with: one })
      })
    }
    if (linked && plan) {
      g.az = plan.az
      g.el = plan.el
      picks.forEach((id) => {
        const origin = origins.get(id)!
        const [x, y, z, turned = 0] = plan.place[id] ?? [0, 0, 0]
        const q = new THREE.Quaternion().setFromAxisAngle(UP, turned)
        group.current!.traverse((o) => {
          if (o.userData.partId !== id || o.userData.sketch) return
          const own = new THREE.Box3().setFromObject(o)
          const to = o.position.clone().sub(origin).applyQuaternion(q).add(new THREE.Vector3(x, y, z))
          travel.current.push({ id, object: o, from: { p: o.position.clone(), q: o.quaternion.clone() }, to: { p: to, q: q.clone().multiply(o.quaternion) }, box: own.translate(AT.copy(o.position).negate()) })
        })
      })
    }
    if (inside || linked) {
      const boxesAt = [new THREE.Box3(), new THREE.Box3()]
      corners.current = [[], []]
      const measure = (k: 0 | 1) => {
        group.current!.updateWorldMatrix(true, true)
        travel.current.forEach((t) => {
          const b = new THREE.Box3().setFromObject(t.object)
          boxesAt[k].union(b)
          corners.current[k].push(...cornersOf(b))
          if (linked && k === 1) {
            const known = spots.current.get(t.id)
            const low = b.getCenter(new THREE.Vector3()).setY(b.min.y)
            if (known) known.at.lerp(low, 0.5).setY(Math.min(known.at.y, low.y))
            else spots.current.set(t.id, { at: low })
          }
        })
      }
      travel.current.forEach((t) => { t.object.position.copy(t.from.p); t.object.quaternion.copy(t.from.q) })
      measure(0)
      travel.current.forEach((t) => { t.object.position.copy(t.to.p); t.object.quaternion.copy(t.to.q) })
      measure(1)
      if (linked) {
        const b = new THREE.Box3().setFromObject(joints.current!)
        if (!b.isEmpty()) { boxesAt[1].union(b); corners.current[1].push(...cornersOf(b)) }
        Object.entries(plan?.names ?? {}).forEach(([id, p]) => spots.current.set(id, { at: new THREE.Vector3(...p) }))
        built.forEach(({ link, middle }) => spots.current.set(`link-${link.id}`, { at: middle }))
      }
      boxesAt.forEach((b, k) => b.getCenter(middles.current[k]))
      g.radius = boxesAt[1].getSize(AT).length() / 2
      const small = 0.12
      zoom.current = { min: 0.7, max: 9, part: THREE.MathUtils.clamp(g.radius / (small * 3.2), 1.5, 4) }
    }
    // Small parts start closer, with enough of the car around them to see where they are.
    turn.current = { yaw: 0, pitch: 0, x: 0, y: 0, zoom: mode === 'car' && picks.length === 1 ? (size < 0.26 ? 2.2 : size < 0.6 ? 1.5 : 1) : 1 }
    onFrame()
    apart.current = 0
    movers.current = !line ? [] : picks.map((id) => {
      const objects: Mover['objects'] = []
      group.current!.traverse((o) => {
        if (o.userData.partId === id && !o.userData.sketch) objects.push({ object: o, position: o.position.clone(), quaternion: o.quaternion.clone(), scale: o.scale.clone() })
      })
      const from = boxes.get(id)!.getCenter(new THREE.Vector3())
      return { objects, from, half: boxes.get(id)!.getSize(new THREE.Vector3()).multiplyScalar(0.5), yaw: id === 'fuel-tank' ? 0.45 : -lookFrom(from), id, cell: new THREE.Vector3() }
    })
    invalidate()
    const moved = travel.current
    return () => { moved.forEach((t) => { t.object.position.copy(t.from.p); t.object.quaternion.copy(t.from.q) }); movers.current.forEach((m) => m.objects.forEach(({ object, position, quaternion, scale }) => {
      object.position.copy(position)
      object.quaternion.copy(quaternion)
      object.scale.copy(scale)
    })) }
  }, [body, ids, alone, line, linked, inside, scene, plan, built, origins, mode, turn, zoom, onFrame, invalidate])

  useEffect(() => invalidate(), [current, piece, open, invalidate])

  useFrame(({ camera, size }, delta) => {
    const g = goal.current
    const from = view.current
    const still = !from || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let moving = false
    const damp = (a: number, b: number) => {
      if (still || Math.abs(a - b) < 0.0008) return b
      moving = true
      return THREE.MathUtils.damp(a, b, 8, Math.min(delta, 0.05))
    }
    const aspect = size.width / size.height
    if (line) {
      apart.current = damp(apart.current, 1)
      const rows = Math.ceil(movers.current.length / cols)
      const px = 2 / size.height
      const cell = { w: (size.width / cols) * px, h: 2 / rows }
      const pitch = THREE.MathUtils.clamp(0.4 + turn.current.pitch, -1.2, 1.4)
      movers.current.forEach(({ objects, from: start, half, yaw, cell: middle }, i) => {
        // Room the part needs at any turn, so that dragging never pushes it out of its cell.
        const across = Math.hypot(half.x, half.z)
        const up = half.y * Math.cos(0.4) + across * Math.sin(0.4)
        const fit = Math.min((cell.w * 0.44) / across, ((cell.h - NAME * px) * 0.46) / up)
        const inRow = Math.min(cols, movers.current.length - Math.floor(i / cols) * cols)
        const to = AT.set(((i % cols) - (inRow - 1) / 2) * cell.w, MIDDLE + 1 - (Math.floor(i / cols) + 0.5) * cell.h + (NAME / 2) * px, 0)
        middle.copy(to)
        const k = apart.current
        const scale = THREE.MathUtils.lerp(1, fit, k)
        SPIN.setFromEuler(ANGLE.set(pitch * k, (yaw - turn.current.yaw) * k, 0))
        to.lerpVectors(start, to, k)
        for (const o of objects) {
          o.object.position.copy(o.position).sub(start).applyQuaternion(SPIN).multiplyScalar(scale).add(to)
          o.object.quaternion.copy(SPIN).multiply(o.quaternion)
          o.object.scale.copy(o.scale).multiplyScalar(scale)
        }
      })
    }
    if (inside || linked) {
      apart.current = damp(apart.current, inside ? open : 1)
      const k = apart.current
      travel.current.forEach(({ object, from: a, to: b }) => {
        object.position.lerpVectors(a.p, b.p, k)
        object.quaternion.slerpQuaternions(a.q, b.q, k)
      })
      if (joints.current) joints.current.visible = k > 0.985
      g.center.lerpVectors(middles.current[0], middles.current[1], k)
      const spot = piece ? spots.current.get(linked ? `link-${piece}` : piece) : linked ? spots.current.get(current) : undefined
      if (!spot) g.focus.copy(g.center)
      else {
        g.focus.copy(spot.at)
        if (spot.with) g.focus.add(spot.with.object.position)
      }
    }
    const az = line ? 0 : g.az + turn.current.yaw
    const { zoom: near, x: panX, y: panY } = turn.current
    const el = line ? 0 : THREE.MathUtils.clamp(g.el + turn.current.pitch, -0.5, 1.4)
    const [cos, sin] = [Math.abs(Math.cos(az)), Math.abs(Math.sin(az))]
    // Half the outline as seen from this angle.
    const halfWidth = solo ? (cos * g.half.x + sin * g.half.z) * 1.08 : cos * 0.9 + sin * 2.2 + 0.2
    const deep = sin * g.half.x + cos * g.half.z
    const halfHeight = solo ? (g.half.y * Math.cos(el) + deep * Math.abs(Math.sin(el))) * 1.1 : 1.02
    const fit = line ? 1 / FOV_TAN : inside || linked ? distanceFor(corners.current, apart.current, middles.current, az, el, aspect) : Math.max(halfWidth / (FOV_TAN * aspect), halfHeight / FOV_TAN) + (alone ? deep * 0.8 : 0)
    // Zooming in on the car also moves towards the part.
    const part = line ? movers.current.find((m) => m.id === current)?.cell : alone ? g.center : g.focus
    const base = linked || inside ? g.center : AT.set(0, MIDDLE, 0)
    const near01 = alone ? 1 : THREE.MathUtils.smoothstep(near, 1, 2)
    const aim = AIM.copy(base).lerp(part ?? AIM, near01)
    const half = fit * FOV_TAN
    const next = {
      x: damp(from?.x ?? 0, aim.x + Math.cos(az) * panX * half - Math.sin(az) * Math.sin(el) * panY * half),
      y: damp(from?.y ?? 0, aim.y + Math.cos(el) * panY * half),
      z: damp(from?.z ?? 0, aim.z - Math.sin(az) * panX * half - Math.cos(az) * Math.sin(el) * panY * half),
      dist: damp(from?.dist ?? 0, fit / near),
      az: damp(from?.az ?? 0, az),
      el: damp(from?.el ?? 0, el),
    }
    ring.current!.material.opacity = 1 - THREE.MathUtils.smoothstep(near, 2.3, 3.2)
    view.current = next
    camera.position.set(
      next.x + Math.sin(next.az) * Math.cos(next.el) * next.dist,
      next.y + Math.sin(next.el) * next.dist,
      next.z + Math.cos(next.az) * Math.cos(next.el) * next.dist,
    )
    camera.lookAt(next.x, next.y, next.z)
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.near = next.dist * 0.04
      camera.far = next.dist + 20
      camera.updateProjectionMatrix()
    }
    // Labels follow their pieces.
    if (inside || linked) {
      camera.updateMatrixWorld()
      const ready = apart.current > 0.35
      const taken: [x: number, y: number, half: number][] = []
      // Pipes come first, because a part is still easy to match when its name moves down a little.
      const order = linked ? [...pins.current].sort(([a], [b]) => Number(b.startsWith('link-')) - Number(a.startsWith('link-'))) : [...pins.current]
      order.forEach(([id, el]) => {
        const spot = spots.current.get(id)
        if (!spot || !ready) { el.style.visibility = 'hidden'; return }
        AT.copy(spot.at)
        if (spot.with) AT.applyQuaternion(spot.with.object.quaternion).add(spot.with.object.position)
        AT.project(camera)
        el.style.visibility = Math.abs(AT.x) > 1.02 || Math.abs(AT.y) > 1.02 ? 'hidden' : 'visible'
        const half = (el.firstElementChild as HTMLElement).offsetWidth / 2 + 2
        const x = THREE.MathUtils.clamp(((AT.x + 1) / 2) * size.width, half, size.width - half)
        let y = ((1 - AT.y) / 2) * size.height + (linked && !id.startsWith('link-') ? 21 : 0)
        if (linked) {
          const step = id.startsWith('link-') ? -26 : 31
          for (let tries = 0; tries < 12; tries++) {
            const hit = taken.find((t) => Math.abs(t[0] - x) < t[2] + half && Math.abs(t[1] - y) < Math.abs(step))
            if (!hit) break
            y = hit[1] + step * 1.01
          }
          taken.push([x, y, half])
        }
        el.style.transform = `translate(${x}px, ${y}px)`
      })
    }
    // The main light hangs above the viewer's left shoulder, and its shadows are fitted to the part.
    const lamp = light.current!
    const reach = line ? Math.max(aspect, 1) * 1.1 : g.radius * (alone ? 1.9 : 1.05)
    lamp.target.position.copy(line ? AIM.set(0, MIDDLE, 0) : g.center)
    lamp.position.set(-0.75, 1.25, 0.8).applyAxisAngle(UP, next.az).multiplyScalar(reach * 2.2).add(lamp.target.position)
    lamp.target.updateMatrixWorld()
    const eye = lamp.shadow.camera
    eye.left = eye.bottom = -reach
    eye.right = eye.top = reach
    eye.near = reach * 0.4
    eye.far = reach * 6.5
    eye.updateProjectionMatrix()
    lamp.shadow.normalBias = reach * 0.0022
    if (moving) invalidate()
  })

  const onClick = (e: ThreeEvent<MouseEvent>) => {
    // Rays also hit hidden pieces, so use the nearest one that is showing.
    const hit = e.intersections.find((i) => i.object.visible)
    e.stopPropagation()
    const id = hit && partIdOf(hit.object)
    if (!id || e.delta > 5) return
    if (id.startsWith('#')) {
      const inner = pieceIdOf(hit.object)
      if (inner && mode !== 'car') onPiece(inner)
    } else onPick(id)
  }

  return (
    <group ref={group} onClick={onClick}>
      <primitive object={body.root} />
      {WHEELS.map((wheel, i) => <group key={i} position={wheel.at} userData={{ partId: wheel.partId, sketch: true }}>{wheel.el}</group>)}
      {scene && <group key={ids}>{scene.pieces.map((p) => <group key={p.id} userData={{ partId: '#piece', pieceId: p.id }}>{p.el}</group>)}</group>}
      <group ref={joints}><Links key={`${ids} ${mode} ${system}`} built={built} selected={piece} /></group>
      {!inside && SPARES.map((spare, i) => ids.split(' ').includes(spare.partId) && (mode === 'car' || !REPEATS.has(spare))
        && <group key={`${ids} ${mode} ${i}`} position={spare.at} userData={{ partId: spare.partId, repeat: REPEATS.has(spare) }}>{spare.partId === 'engine' ? <Engine without={ids.split(' ')} /> : spare.el}</group>)}
      <directionalLight ref={light} intensity={2.1} castShadow shadow-mapSize={[2048, 2048]} shadow-radius={5} shadow-bias={-0.0004} />
      <mesh ref={floor} rotation={[-Math.PI / 2, 0, 0]} renderOrder={11} receiveShadow raycast={() => null}>
        <planeGeometry />
        <shadowMaterial opacity={0.2} depthWrite={false} toneMapped={false} />
      </mesh>
      <sprite ref={ring} material={RING} renderOrder={13} raycast={() => null} />
      {/* Clears depth between the drawing and the picked part. */}
      <points renderOrder={10} frustumCulled={false} raycast={() => null} onBeforeRender={(gl) => gl.clearDepth()}>
        <bufferGeometry><bufferAttribute attach="attributes-position" args={[ONE_POINT, 3]} /></bufferGeometry>
        <pointsMaterial size={0} colorWrite={false} depthWrite={false} />
      </points>
    </group>
  )
}
interface Traveller { id: string; object: THREE.Object3D; from: Spot; to: Spot; box: THREE.Box3 }
interface Spot { p: THREE.Vector3; q: THREE.Quaternion }

const pieceIdOf = (object: THREE.Object3D): string | null => {
  for (let o: THREE.Object3D | null = object; o; o = o.parent) if (o.userData.pieceId) return o.userData.pieceId
  return null
}

const cornersOf = (b: THREE.Box3) => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => new THREE.Vector3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z))

/** The nearest the camera can stand with every corner in view. */
function distanceFor(corners: [THREE.Vector3[], THREE.Vector3[]], k: number, middles: [THREE.Vector3, THREE.Vector3], az: number, el: number, aspect: number) {
  const back = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el))
  const right = new THREE.Vector3(Math.cos(az), 0, -Math.sin(az))
  const up = new THREE.Vector3().crossVectors(back, right)
  const [closed, open] = corners.map((points, i) => points.reduce((far, p) => {
    AT.copy(p).sub(middles[i])
    const near = AT.dot(back)
    return Math.max(far, near + Math.abs(AT.dot(right)) / (FOV_TAN * aspect), near + Math.abs(AT.dot(up)) / FOV_TAN)
  }, 0.1))
  return THREE.MathUtils.lerp(closed, open, k) * 1.05
}

const ONE_POINT = new Float32Array(3)
const AT = new THREE.Vector3()
const AIM = new THREE.Vector3()
const UP = new THREE.Vector3(0, 1, 0)
const SPIN = new THREE.Quaternion()
const ANGLE = new THREE.Euler()
const SPARE_IDS = new Set(SPARES.map((s) => s.partId))
const marked = (object: THREE.Object3D, mark: 'sketch' | 'repeat'): boolean => {
  for (let o: THREE.Object3D | null = object; o; o = o.parent) if (o.userData[mark]) return true
  return false
}

const LIGHTS: { at: [number, number, number]; size: [number, number]; power: number }[] = [
  { at: [0, 6, 0], size: [9, 3], power: 5 },
  { at: [7, 2.4, 1], size: [9, 1.1], power: 4 },
  { at: [-7, 2.4, 0], size: [9, 1.1], power: 3 },
  { at: [0, 2.2, 8], size: [6, 2.4], power: 4 },
  { at: [0, 2.5, -8], size: [5, 1.2], power: 2.5 },
]

/** Soft boxes around the car, baked once into a reflection map. */
function Studio() {
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => {
    const room = new THREE.Scene()
    room.background = new THREE.Color('#a2a2a5')
    const plane = new THREE.PlaneGeometry()
    for (const { at, size, power } of LIGHTS) {
      const box = new THREE.Mesh(plane, new THREE.MeshBasicMaterial({ color: new THREE.Color(power, power, power), side: THREE.DoubleSide }))
      box.position.set(...at)
      box.scale.set(...size, 1)
      box.lookAt(0, 0, 0)
      room.add(box)
    }
    const pmrem = new THREE.PMREMGenerator(gl)
    const target = pmrem.fromScene(room, 0.015)
    scene.environment = target.texture
    invalidate()
    return () => {
      scene.environment = null
      target.dispose()
      pmrem.dispose()
    }
  }, [gl, scene, invalidate])
  return null
}

class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    return this.state.failed ? <p className="stage-note">The 3D drawing could not load. The part details still work.</p> : this.props.children
  }
}

/** Tells React Three Fiber to draw again after a drag, which does not re-render React. */
function Redraw({ api }: { api: RefObject<() => void> }) {
  const invalidate = useThree((s) => s.invalidate)
  useEffect(() => { api.current = invalidate }, [api, invalidate])
  return null
}

/** The number of columns that gives each part the largest cell. */
function bestCols(count: number, width: number, height: number) {
  if (width < 520) return Math.min(2, count)
  let best = 1
  let most = 0
  for (let cols = 1; cols <= count; cols++) {
    const room = Math.min(width / cols, height / Math.ceil(count / cols) - NAME)
    if (room > most) { best = cols; most = room }
  }
  return best
}

interface DrawingProps extends Omit<Props, 'turn' | 'cols' | 'zoom' | 'onFrame' | 'pins'> {
  labels: Pin[]
  label: string
  /** The names to put under the parts in line mode, in the same order as the ids. */
  names: { id: string; name: string }[]
  /** Draw arrows from each part to the next. */
  flow: boolean
}

export default function CarDrawing({ label, labels, names, current, flow, ids, mode, paint, system, piece, onPiece, open, onPick }: DrawingProps) {
  const stage = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState({ width: 700, height: 500 })
  useLayoutEffect(() => {
    const read = () => setSize({ width: stage.current!.clientWidth, height: stage.current!.clientHeight })
    read()
    const watch = new ResizeObserver(read)
    watch.observe(stage.current!)
    return () => watch.disconnect()
  }, [])
  /** What is drawn now. It changes once the models of the next part have arrived. */
  const [shown, setShown] = useState<{ ids: string; mode: Mode; system: string } | null>(null)
  const pins = useRef(new Map<string, HTMLElement>())
  const [missing, setMissing] = useState(false)
  useEffect(() => {
    let wanted = true
    const show = (failed: boolean) => { if (wanted) { setMissing(failed); setShown({ ids, mode, system }) } }
    loadReal([...new Set(mode === 'inside' ? INSIDE_SCENES[ids].needs : ids.split(' ').flatMap((id) => NEEDS[id] ?? []))]).then(() => show(false), () => show(true))
    return () => { wanted = false }
  }, [ids, mode, system])
  const ready = shown?.ids === ids && shown.mode === mode && shown.system === system
  const line = mode === 'line'
  const cols = bestCols(names.length, size.width, size.height)
  const rows = Math.ceil(names.length / cols)
  const turn = useRef<Turn>({ yaw: 0, pitch: 0, zoom: 1, x: 0, y: 0 })
  const limits = useRef<Zoom>({ min: 1, max: 3, part: 1 })
  const last = useRef<{ x: number; y: number } | null>(null)
  const redraw = useRef(() => {})
  /** The zoom as last shown on the buttons. */
  const [level, setLevel] = useState({ zoom: 1, min: 1, max: 3, part: 1 })
  const onFrame = useCallback(() => setLevel({ zoom: turn.current.zoom, ...limits.current }), [])
  const rotate = (yaw: number, pitch: number) => {
    turn.current.yaw += yaw
    turn.current.pitch = THREE.MathUtils.clamp(turn.current.pitch + pitch, -0.8, 1.2)
    redraw.current()
  }
  const zoomTo = useCallback((zoom: number) => {
    const t = turn.current
    const next = THREE.MathUtils.clamp(zoom, limits.current.min, limits.current.max)
    if (next === t.zoom) return false
    t.zoom = next
    // Shifting makes sense only while something is out of view.
    const room = Math.max(0, 1 - 1 / next) * 1.4
    t.x = THREE.MathUtils.clamp(t.x, -room, room)
    t.y = THREE.MathUtils.clamp(t.y, -room, room)
    onFrame()
    redraw.current()
    return true
  }, [onFrame])
  const shift = useCallback((dx: number, dy: number) => {
    const t = turn.current
    const unit = 2 / stage.current!.clientHeight / t.zoom
    const room = Math.max(0, 1 - 1 / t.zoom) * 1.4
    t.x = THREE.MathUtils.clamp(t.x - dx * unit, -room, room)
    t.y = THREE.MathUtils.clamp(t.y + dy * unit, -room, room)
    redraw.current()
  }, [])
  const frame = (zoom: number) => {
    Object.assign(turn.current, { x: 0, y: 0 })
    zoomTo(zoom)
    redraw.current()
  }

  // Choosing an inner piece moves in on it.
  useEffect(() => {
    if (mode !== 'inside') return
    Object.assign(turn.current, { x: 0, y: 0 })
    zoomTo(piece ? Math.max(turn.current.zoom, limits.current.part) : 1)
    redraw.current()
  }, [piece, mode, zoomTo])

  // Added by hand, because React's own wheel and touch listeners cannot stop the page from moving.
  useEffect(() => {
    const el = stage.current!
    const onWheel = (e: WheelEvent) => {
      // Scrolling past the drawing keeps working until someone clicks into it. A trackpad pinch arrives with ctrlKey.
      if (!e.ctrlKey && !e.metaKey && document.activeElement !== el) return
      const by = e.deltaY * (e.deltaMode === 1 ? 16 : 1)
      if (zoomTo(turn.current.zoom * Math.exp(-by * (e.ctrlKey ? 0.01 : 0.0018))) || e.ctrlKey) e.preventDefault()
    }
    let pinch: { gap: number; zoom: number; x: number; y: number } | null = null
    const read = ({ touches: [a, b] }: TouchEvent) => ({ gap: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), x: (a.clientX + b.clientX) / 2, y: (a.clientY + b.clientY) / 2 })
    const onTouch = (e: TouchEvent) => {
      if (e.touches.length !== 2) { pinch = null; return }
      e.preventDefault()
      last.current = null
      const now = read(e)
      if (!pinch) { pinch = { ...now, zoom: turn.current.zoom }; return }
      zoomTo(pinch.zoom * (now.gap / pinch.gap))
      shift(now.x - pinch.x, now.y - pinch.y)
      Object.assign(pinch, { x: now.x, y: now.y })
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    for (const type of ['touchstart', 'touchmove', 'touchend', 'touchcancel'] as const) el.addEventListener(type, onTouch, { passive: false })
    return () => {
      el.removeEventListener('wheel', onWheel)
      for (const type of ['touchstart', 'touchmove', 'touchend', 'touchcancel'] as const) el.removeEventListener(type, onTouch)
    }
  }, [shift, zoomTo])
  const zoomed = level.zoom > 1.01
  return (
    <div className={line ? 'stage-wrap in-line' : 'stage-wrap'}>
      <div className="zoom" role="group" aria-label="Zoom">
        <button type="button" aria-label="Zoom in" title="Zoom in" disabled={level.zoom >= level.max} onClick={() => zoomTo(turn.current.zoom * 1.4)}><Plus /></button>
        <button type="button" aria-label="Zoom out" title="Zoom out" disabled={level.zoom <= level.min} onClick={() => zoomTo(turn.current.zoom / 1.4)}><Minus /></button>
        {(mode === 'car' || (piece && (mode === 'inside' || mode === 'linked'))) && level.part > 1.05 && <button type="button" aria-label="Zoom to the part" title="Zoom to the part" onClick={() => frame(level.part)}><Focus /></button>}
        <button type="button" aria-label={mode === 'car' ? 'Show the whole car' : 'Show everything'} title={mode === 'car' ? 'Show the whole car' : 'Show everything'} onClick={() => { Object.assign(turn.current, { yaw: 0, pitch: 0 }); frame(1) }}><RotateCcw /></button>
      </div>
    <div className="stage-box">
    <div
      ref={stage} style={line && size.width < 520 ? { height: rows * 170, minHeight: rows * 170 } : undefined}
      className="stage" role="application" tabIndex={0} aria-label={`${label}. Use the arrow keys to turn it, and plus and minus to zoom.`}
      onPointerDown={(e) => { last.current = { x: e.clientX, y: e.clientY } }}
      onPointerMove={(e) => {
        if (!last.current || !e.buttons) return
        // On touch screens, vertical drags scroll the page.
        if (e.shiftKey) shift(e.clientX - last.current.x, e.clientY - last.current.y)
        else rotate((last.current.x - e.clientX) * 0.008, e.pointerType === 'mouse' ? (e.clientY - last.current.y) * 0.005 : 0)
        last.current = { x: e.clientX, y: e.clientY }
      }}
      onPointerUp={() => { last.current = null }}
      onPointerCancel={() => { last.current = null }}
      onKeyDown={(e) => {
        if (e.ctrlKey || e.metaKey) return
        const zoom = { '+': 1.3, '=': 1.3, '-': 1 / 1.3, _: 1 / 1.3 }[e.key]
        if (zoom) { e.preventDefault(); zoomTo(turn.current.zoom * zoom); return }
        if (e.key === '0') { e.preventDefault(); frame(1); return }
        const move = { ArrowLeft: [-0.25, 0], ArrowRight: [0.25, 0], ArrowUp: [0, 0.15], ArrowDown: [0, -0.15] }[e.key]
        if (!move) return
        e.preventDefault()
        rotate(move[0], move[1])
      }}
    >
      <Boundary>
        <Canvas shadows="percentage" frameloop="demand" dpr={[1, 2]} camera={{ fov: 28, near: 0.05, far: 60 }} gl={{ antialias: true, alpha: true, toneMapping: THREE.NeutralToneMapping }}>
          <Redraw api={redraw} />
          <Studio />
          {shown && <Suspense fallback={null}><Car ids={shown.ids} mode={shown.mode} system={shown.system} paint={paint} current={current} piece={piece} onPiece={onPiece} open={open} pins={pins} cols={cols} turn={turn} zoom={limits} onFrame={onFrame} onPick={onPick} /></Suspense>}
        </Canvas>
      </Boundary>
    </div>
      {ready && labels.length > 0 && (
        // The same list is next to the drawing, so these are for the mouse only.
        <div className="pins" aria-hidden="true">
          {labels.map((pin) => {
            const id = pin.kind === 'link' ? `link-${pin.id}` : pin.id
            const chosen = pin.kind === 'part' ? !piece && pin.id === current : pin.id === piece
            return (
              <div key={id} ref={(el) => { if (el) pins.current.set(id, el); else pins.current.delete(id) }} data-kind={pin.kind} style={{ visibility: 'hidden' }}>
                <button type="button" tabIndex={-1} data-on={chosen || undefined} title={pin.name} onClick={() => (pin.kind === 'part' ? onPick(pin.id) : onPiece(pin.id))}>
                  <b>{pin.mark}</b>{(pin.kind === 'part' || chosen) && <span>{pin.name}</span>}
                </button>
              </div>
            )
          })}
        </div>
      )}
    </div>
      {!ready && <p className="stage-load" role="status">Loading the 3D part</p>}
      {ready && missing && <p className="stage-load" role="status">Some 3D parts could not load. Check your connection and select the part again.</p>}
      {line && ready && !zoomed && (
        <ol className="cells" aria-label="Parts in this assembly">
          {names.map(({ id, name }, i) => {
            const row = Math.floor(i / cols)
            const inRow = Math.min(cols, names.length - row * cols)
            return (
              <li key={id} style={{ width: `${100 / cols}%`, height: `${100 / rows}%`, left: `${50 + ((i % cols) - inRow / 2) * (100 / cols)}%`, top: `${row * (100 / rows)}%` }}>
                <button type="button" aria-pressed={id === current} onClick={() => onPick(id)}><span>{i + 1}</span>{name}</button>
                {flow && i < names.length - 1 && (i + 1) % cols !== 0 && <ArrowRight aria-hidden="true" />}
              </li>
            )
          })}
        </ol>
      )}
    </div>
  )
}
