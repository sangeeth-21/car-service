import * as THREE from 'three'

/** Fine surface detail worked out in the shader, so that it needs no image files. Sizes are in metres. */
interface Grain {
  /** Height of the bumps. */
  bump?: number
  /** Bumps per metre. */
  density?: number
  /** How much the colour varies from place to place, 0 to 1. */
  stain?: number
  /** How much the shine varies from place to place. */
  wear?: number
}

const NOISE = /* glsl */ `
varying vec3 vSurface;
float surfaceHash(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float surfaceNoise(vec3 x) {
  vec3 i = floor(x), f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(surfaceHash(i), surfaceHash(i + vec3(1, 0, 0)), f.x), mix(surfaceHash(i + vec3(0, 1, 0)), surfaceHash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(surfaceHash(i + vec3(0, 0, 1)), surfaceHash(i + vec3(1, 0, 1)), f.x), mix(surfaceHash(i + vec3(0, 1, 1)), surfaceHash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
float surfaceCloud(vec3 p) { return surfaceNoise(p) * 0.55 + surfaceNoise(p * 2.3 + 7.0) * 0.3 + surfaceNoise(p * 5.1 + 3.0) * 0.15; }
`

export function addGrain<M extends THREE.MeshStandardMaterial>(material: M, { bump = 0, density = 900, stain = 0, wear = 0 }: Grain): M {
  const n = (v: number) => v.toFixed(7)
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vSurface;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSurface = position;')
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${NOISE}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float surfaceStain = surfaceCloud(vSurface * 38.0) - 0.5;
        diffuseColor.rgb *= 1.0 + ${n(stain * 2)} * surfaceStain;`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = clamp(roughnessFactor + ${n(wear)} * (surfaceCloud(vSurface * 90.0 + 11.0) - 0.5) * 2.0, 0.05, 1.0);`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {
          vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition);
          float span = max(length(dFdx(vSurface)), length(dFdy(vSurface)));
          // The bumps fade out before they get smaller than a pixel, so they never shimmer.
          float near = 1.0 - smoothstep(0.25, 0.8, span * ${n(density)});
          float size = length(px) / max(length(dFdx(vSurface)), 1e-7);
          float height = surfaceNoise(vSurface * ${n(density)}) * ${n(bump)} * size * near;
          vec3 r1 = cross(py, normal), r2 = cross(normal, px);
          float det = dot(px, r1);
          vec3 slope = sign(det) * (dFdx(height) * r1 + dFdy(height) * r2);
          normal = normalize(abs(det) * normal - slope);
        }`)
  }
  material.customProgramCacheKey = () => `grain-${bump}-${density}-${stain}-${wear}`
  return material
}

const make = (color: string, metalness: number, roughness: number, grain: Grain = {}) =>
  addGrain(new THREE.MeshStandardMaterial({ color, metalness, roughness }), grain)

export const M = {
  /** Sand-cast aluminium: housings and brackets. */
  cast: make('#b7babb', 0.82, 0.5, { bump: 0.00025, density: 950, stain: 0.12, wear: 0.12 }),
  /** Machined aluminium: flanges and faces. */
  machined: make('#c9ccce', 1, 0.27, { stain: 0.05, wear: 0.1 }),
  steel: make('#b4b7ba', 1, 0.3, { stain: 0.08, wear: 0.12 }),
  /** Zinc-plated bolts and clips. */
  zinc: make('#c6c3b2', 0.95, 0.36, { stain: 0.1, wear: 0.1 }),
  iron: make('#75767a', 0.75, 0.6, { bump: 0.0003, density: 800, stain: 0.2, wear: 0.12 }),
  /** Pressed steel with black corrosion paint. */
  painted: make('#2d2e30', 0.25, 0.42, { bump: 0.00015, density: 500, wear: 0.1 }),
  /** Glass-filled plastic. */
  plastic: make('#303133', 0, 0.56, { bump: 0.0002, density: 1500, wear: 0.08 }),
  gloss: make('#222325', 0.1, 0.24, { wear: 0.05 }),
  rubber: make('#29292a', 0, 0.86, { bump: 0.0002, density: 1100, stain: 0.1 }),
  /** Milky plastic used for fluid tanks. */
  tank: make('#e9e8df', 0, 0.38, { stain: 0.04, wear: 0.05 }),
  paper: make('#dcc48c', 0, 0.95, { bump: 0.0002, density: 1300, stain: 0.08 }),
  charcoal: make('#5e6163', 0, 1, { bump: 0.0005, density: 1100, stain: 0.2 }),
  fleece: make('#dfe0dc', 0, 0.95, { bump: 0.0002, density: 1300, stain: 0.05 }),
  /** Brake friction material. */
  lining: make('#4a4038', 0.1, 0.95, { bump: 0.0006, density: 900, stain: 0.35 }),
  copper: make('#b8734a', 1, 0.3, { wear: 0.1 }),
  brass: make('#c9a24d', 0.95, 0.34, { stain: 0.08, wear: 0.1 }),
  /** Stitched cover around the gear lever. */
  leather: make('#29282a', 0, 0.62, { bump: 0.0003, density: 700, wear: 0.1 }),
  /** Marks the pipe, wire or piece that is selected. */
  picked: make('#8f2bd6', 0.1, 0.35),
  ceramic: make('#efeeea', 0, 0.25),
  heat: make('#8f8478', 0.95, 0.38, { stain: 0.3, wear: 0.15 }),
  blue: make('#1d58a8', 0, 0.42, { bump: 0.0001, density: 1500 }),
  yellow: make('#d9a514', 0, 0.45),
  red: make('#b3261e', 0, 0.45),
  battery: make('#313235', 0, 0.5, { bump: 0.0002, density: 1400, wear: 0.08 }),
  tyre: make('#303031', 0, 0.84, { bump: 0.0002, density: 900, stain: 0.12, wear: 0.06 }),
  alloy: make('#c0c3c6', 0.9, 0.28, { wear: 0.05 }),
} satisfies Record<string, THREE.MeshStandardMaterial>

export type Finish = keyof typeof M
