import * as T from 'three'
import { axes, center, frame, v, type Face, type Level, type Route } from './world'
import {
  Draft,
  pi,
  gold,
  lemon,
  amber,
  rose,
  tile,
  ivory,
  red,
  sand,
  mint,
  sea,
  pine,
  sky,
  rng,
  mix,
  type Paint,
} from './draft'
import { arch, column, tree, frond, finialPost, tower, shrine, house, creeper, guardian, lamp } from './carving'
import { masonry, pool, fall, plane, glowAt, incense } from './materials'
const Y = axes.top,
  X = axes.east,
  Z = axes.south
export function facing(up: T.Vector3) {
  return up.z !== 0 ? v(0, -up.z, 0) : Z.clone()
}
export function basis(f: Face) {
  const y = axes[f],
    z = facing(y)
  return new T.Matrix4().makeBasis(y.clone().cross(z), y, z)
}

export function viewDirection(level: Level, f: Face, quarter: number) {
  return v(0, 0, 1)
    .applyEuler(new T.Euler((-level.pitch * pi) / 180, (level.angle * pi) / 180 + (quarter * pi) / 2, 0, 'YXZ'))
    .applyMatrix4(basis(f))
}
const rainbow = [
  '#fa3358',
  '#ff512b',
  '#ff8c15',
  '#ffcd12',
  '#ace444',
  '#2dd987',
  '#02c8c0',
  '#1694f5',
  '#4854da',
  '#9243ed',
  '#e044ad',
]
function hungLantern(d: Draft, x: number, y: number, z: number, drop: number) {
  d.at(x, y - drop, z, () => {
    d.can(0, drop * 0.5, 0, 0.016, 0.016, drop, gold, 5)
    d.can(0, 0.02, 0, 0.143, 0.21, 0.095, amber, 8)
    d.can(0, -0.235, 0, 0.19, 0.19, 0.409, red, 8)
    d.can(0, -0.46, 0, 0.21, 0.15, 0.065, gold, 8)
    for (let j = 0; j < 6; j++)
      d.at(
        0,
        0,
        0,
        () => {
          d.box(0, -0.23, 0.18, 0.106, 0.326, 0.036, lemon)
        },
        (j * pi) / 3,
      )
    d.can(0, -0.61, 0, 0.077, 0.028, 0.241, red, 6)
  })
}
function stairs(d: Draft, length: number, rise: number, count: number) {
  const dz = length / count,
    dy = rise / count
  for (let j = 0; j < count; j++) {
    const y = dy * (j + 0.5),
      z = (j + 0.5) * dz
    const c = rainbow[Math.floor(((dy > 0 ? j : count - 1 - j) * rainbow.length) / count)]
    d.box(0, y - 0.204, z, 1.75, 0.408, dz + 0.001, c)
    d.box(0, y - 0.027, z, 1.77, 0.054, dz + 0.019, mix(c, '#fff7e4', 0.137))
  }
  const l = Math.hypot(length, rise),
    ang = -Math.atan2(rise, length)
  d.box(0, rise / 2 - 0.47, length / 2, 1.71, 0.38, l, tile, 0, ang)
  d.box(0, rise / 2 - 0.664, length / 2, 1.795, 0.071, l, gold, 0, ang)
  if (length > 6) {
    // Two tall vaults tuck into the slope of the longest painted flight.
    const l = length / 2
    for (let i = 0; i < 2; i++) {
      d.at(
        0,
        -0.613 + (i * rise) / 2,
        l * (i + 0.5),
        () => {
          const infill = new T.Shape()
          infill.moveTo(-l * 0.5, 0)
          infill.lineTo(l * 0.5, rise * 0.5)
          infill.lineTo(l * 0.5, 0)
          infill.closePath()
          d.shape(infill, 1.318, i === 0 ? rose : tile, 0, 0, -0.659)
          arch(d, l, l * 0.5 + 1.07, 1.32, i === 0 ? rose : tile)
          d.box(0, -0.075, 0, l, 0.087, 1.461, lemon)
          if (i === 0) {
            d.box(0, 0.035, 0, l, 0.089, 1.32, rose)
            d.box(l * 0.5, -l * 0.5 - 0.33, 0, 0.32, 1.46, 1.327, tile)
            d.box(l * 0.5, -l * 0.5 - 1.05, 0, 0.58, 0.197, 1.57, lemon)
            d.box(-l * 0.5, -l * 0.5 - 1.05, 0, 0.52, 0.186, 1.53, gold)
            d.can(-l * 0.5, -l * 0.5 - 1.36, 0, 0.34, 0.01, 0.51, rose, 6)
            for (const side of [-1, 1]) {
              d.can(l * 0.5, -l * 0.5 - 1.34, 0.45 * side, 0.22, 0.059, 0.51, red)
              hungLantern(d, 0.01, -0.296, side * 0.285, 0.24)
            }
          } else {
            d.box(0, 0.035, 0, l, 0.089, 1.32, tile)
            d.at(l * 0.444, -0.096, 0.72, () => creeper(d, 672, 0.86, 1.68))
          }
        },
        -pi / 2,
      )
    }
  }
  for (const x of [-0.898, 0.898]) {
    d.box(x, rise / 2 - 0.081, length / 2, 0.173, 0.382, l, ivory, 0, ang)
    d.box(x, rise / 2 + 0.119, length / 2, 0.205, 0.059, l, gold, 0, ang)
    d.box(x, rise / 2 - 0.309, length / 2, 0.187, 0.122, l, red, 0, ang)
    d.box(x, rise / 2 - 0.389, length / 2, 0.185, 0.059, l, sand, 0, ang)
    const reps = Math.round(l / 0.39)
    for (let i = 0; i < reps; i++) {
      d.can(x, (rise * (i + 0.5)) / reps + 0.241, (length * (i + 0.5)) / reps, 0.054, 0.067, 0.252, ivory, 7)
    }
    d.box(x, rise / 2 + 0.37, length / 2, 0.113, 0.083, l, rose, 0, ang)
    d.box(x, rise / 2 + 0.424, length / 2, 0.12, 0.035, l, lemon, 0, ang)
    if (length > 3.7) finialPost(d, x, rise / 2, length / 2, 0.85)
  }
}

function walkway(d: Draft, route: Route, length: number, rise: number) {
  const water = route.kind === 'water',
    arcade = route.kind === 'arcade'
  const c = water ? sky : arcade ? tile : rose
  const l = Math.hypot(length, rise),
    ang = -Math.atan2(rise, length)
  d.at(
    0,
    rise / 2,
    length / 2,
    () => {
      d.box(0, -0.092, 0, 1.868, 0.181, l, ivory)
      d.box(0, -0.26, 0, 1.92, 0.156, l, c)
      d.box(0, -0.387, 0, 1.96, 0.098, l, gold)
      d.box(0, -0.488, 0, 1.7, 0.12, l, sea)
      for (const x of [-0.846, 0.846]) {
        d.box(x, 0.02, 0, 0.228, 0.131, l, ivory)
        d.box(x, 0.092, 0, 0.24, 0.038, l, gold)
        if (!water) {
          const steps = Math.ceil(l / 0.395)
          for (let i = 1; i < steps; i++)
            d.can(x, 0.243, (i * l) / steps - l / 2, 0.067, 0.084, 0.323, ivory, 7)
          d.box(x, 0.397, 0, 0.18, 0.094, l, c)
          d.box(x, 0.468, 0, 0.2, 0.059, l, gold)
        }
      }
      if (!water) {
        const n = Math.ceil(l / 0.57)
        for (let j = 0; j < n; j++)
          d.box(0, 0.002, ((j + 0.5) * l) / n - l / 2, 0.233, 0.009, 0.233, j % 2 ? sand : c, pi / 4)
      }
      if (arcade) {
        const n = Math.max(1, Math.floor((l + 0.8) / 2.31))
        const span = l / n
        for (let k = 0; k < n; k++) {
          d.at(0, -0.45, -l / 2 + span * (k + 0.5), () => arch(d, span, span * 0.5 + 0.65, 1.58, c), pi / 2)
          if (span > 2.2) {
            hungLantern(d, 0.214, -0.64, -l / 2 + span * (k + 0.5), 0.46)
          }
          if (k > 0) {
            d.box(0, -span * 0.5 - 1.01, -l / 2 + span * k, 1.82, 0.16, 0.58, gold)
            for (const x of [-0.58, 0.58]) {
              d.can(x, -span * 0.5 - 1.35, -l / 2 + span * k, 0.245, 0, 0.56, rose, 6)
            }
          }
        }
      }
    },
    0,
    ang,
  )
}
function rosette(d: Draft, turn: boolean) {
  d.can(0, 0.016, 0, 0.728, 0.749, 0.032, turn ? amber : sand, 8)
  d.can(0, 0.039, 0, 0.626, 0.67, 0.022, turn ? sea : tile, 8)
  for (let i = 0; i < 8; i++)
    d.at(
      0,
      0,
      0,
      () => {
        d.box(0, 0.056, 0.413, 0.206, 0.014, 0.206, turn ? gold : mint, pi / 4)
        d.box(0, 0.062, 0.432, 0.097, 0.017, 0.097, lemon, pi / 4)
        d.box(0, 0.042, 0.67, 0.109, 0.025, 0.109, lemon, pi / 4)
      },
      i * pi * 0.25,
    )
  d.can(0, 0.064, 0, 0.28, 0.28, 0.036, lemon, 8)
  d.can(0, 0.088, 0, 0.2, 0.2, 0.005, turn ? red : tile, 8)
}
function foundation(d: Draft, c: Paint) {
  d.box(0, -0.064, 0, 2.07, 0.127, 2.07, ivory)
  d.box(0, -0.165, 0, 2.115, 0.087, 2.115, sand)
  d.box(0, -0.251, 0, 2.05, 0.1, 2.05, c)
  d.box(0, -0.33, 0, 2.122, 0.079, 2.122, gold)
  d.box(0, -0.445, 0, 1.919, 0.161, 1.919, c)
}
function island(d: Draft, seed: number, size: number, h: number) {
  const random = rng(seed)
  for (let i = 0; i < 17; i++) {
    const a = i * 2.399,
      r = Math.sqrt(random()) * 0.86 * size
    const len = (1.2 - r / size) * h * (0.65 + random() * 0.55)
    const w = (0.21 + random() * 0.43) * size
    const x = Math.sin(a) * r,
      z = Math.cos(a) * r
    const c = mix('#263856', '#328e8a', random() * 0.67)
    d.can(x, -len * 0.51, z, w, w * 0.19, len, c, 5)
    if (i % 4 === 0) d.can(x, -len * 0.44, z, w * 0.72, w * 0.7, 0.086 * size, gold, 5)
    d.orb(x, -0.07, z, w, 0.36 * size, w, mix(pine, '#76b72b', random() * 0.63), 2)
  }
  d.can(0, -h * 0.35, 0, 0.89 * size, 0.07 * size, h * 0.77, sea, 8)
}

function cascade(group: T.Group, d: Draft, p: T.Vector3, dir: T.Vector3, w: number, len: number, seed: number) {
  const right = Y.clone().cross(dir)
  plane(group, fall, p.clone().addScaledVector(Y, -len / 2 + 0.035), right, Y, w, len)
  const random = rng(seed)
  for (let j = 0; j < 15; j++) {
    const pos = p.clone().addScaledVector(right, (random() - 0.5) * w * 0.96)
    const r = random() * 0.103
    d.orb(pos.x, pos.y, pos.z, 0.06 + r, 0.044 + r, 0.06 + r, mix(mint, ivory, random() * 0.8), 2)
  }
}

export interface Illusion {
  edge: Route
  part: T.Mesh
  offset: T.Vector3
}
export function temple(level: Level) {
  const group = new T.Group()
  const illusions: Illusion[] = []
  const d = new Draft()
  const faces = new Map<string, Set<Face>>()
  const random = rng(4621)
  for (const route of level.links) {
    const { a, b, face, kind, align } = route
    for (const node of [a, b]) {
      if (!faces.has(node)) faces.set(node, new Set())
      faces.get(node)!.add(face)
    }
    const { forward, up, start, length, rise, count } = frame(level, route)
    const span = align !== undefined ? new Draft() : d
    span.frame(start, up, forward, () => {
      if (kind === 'steps') stairs(span, length, rise, count)
      else walkway(span, route, length, rise)
    })
    if (align !== undefined) {
      const part = span.finish(masonry)
      part.castShadow = false
      const offset = viewDirection(level, face, align).multiplyScalar(2.45)
      part.position.copy(offset)
      group.add(part)
      illusions.push({ edge: route, part, offset })
    }
    if (kind === 'water') {
      const axis = forward.clone().multiplyScalar(length).addScaledVector(up, rise)
      const surface = start.clone().addScaledVector(axis, 0.5).addScaledVector(up, 0.075)
      plane(group, pool, surface, up.clone().cross(forward), axis.clone().normalize(), 1.56, axis.length())
    }
  }

  for (const [idx, [id, block]] of Object.entries(level.blocks).entries()) {
    const origin = center(level, id),
      top = origin.clone().add(Y)
    const decor = block[3]
    const sides = faces.get(id)!
    const corners = [...sides]
    const c = [rose, tile, red, mint, sand, red, tile, rose][idx % 8]
    const isTurn = corners.length > 1
    const hasLamp = level.lamps.find(([node]) => node === id)
    const exits = level.links.filter((e) => e.a === id || e.b === id)
    d.at(origin.x, origin.y, origin.z, () => {
      d.box(0, 0, 0, 1.857, 1.871, 1.857, c)
      if (!sides.has('base')) {
        d.box(0, -0.874, 0, 1.96, 0.11, 1.96, ivory)
        d.box(0, -0.965, 0, 1.98, 0.074, 1.98, gold)
      }
      for (let i = 0; i < 4; i++)
        d.at(
          0,
          0,
          0,
          () => {
            d.box(0.828, -0.06, 0.902, 0.184, 1.53, 0.143, mix(c, ivory, 0.4))
            d.box(0, -0.26, 0.94, 0.574, 0.574, 0.044, gold, 0, 0, pi / 4)
            d.box(0, -0.26, 0.975, 0.43, 0.43, 0.04, sea, 0, 0, pi / 4)
            d.box(0, -0.26, 1, 0.253, 0.253, 0.038, lemon, 0, 0, pi / 4)
          },
          (i * pi) / 2,
        )
    })
    for (const f of corners) {
      const up = axes[f],
        z = facing(up)
      const p = origin.clone().add(up)
      d.frame(p, up, z, () => {
        foundation(d, c)
        if (id === 'S' || hasLamp?.[1] === f || isTurn || decor === 'lotus') rosette(d, isTurn)
        if (decor === 'spire' || decor === 'clock' || decor === 'arch' || decor === 'shrine') return
        for (const a of [-1, 1])
          for (const b of [-1, 1]) {
            if (
              corners.some(
                (other) => axes[other].dot(up.clone().cross(z)) * a > 0 || axes[other].dot(z) * b > 0,
              )
            )
              continue
            finialPost(d, 0.876 * a, 0, 0.876 * b, 0.86, c)
          }
      })
    }
    d.frame(top, Y, Z, () => {
      if (!sides.has('top') && decor) foundation(d, c)
      if (decor === 'spire') {
        tower(d)
        d.at(-0.78, -0.28, 0.94, () => creeper(d, 519, 0.75, 1.57))
      }
      if (decor === 'clock') {
        tower(d, true)
        d.at(-0.72, -0.34, 1.0, () => creeper(d, 45, 0.83, 1.52))
      }
      if (decor === 'shrine') shrine(d)
      if (decor === 'arch') d.at(0, 2.34, 0, () => arch(d, 2.23, 2.34, 0.64, red))
      if (decor === 'pillar' && !sides.has('base')) d.at(0, -1, 0, () => house(d, tile))
      if (decor === 'tree') d.at(-0.572, 0, 0.513, () => tree(d, 182, 0.842))
      if (decor === 'lotus') d.at(-0.755, 0, -0.709, () => frond(d, 921), 0, 0, 0, 0.65)
      if (decor === 'palm' || decor === 'bloom') {
        d.at(
          -1.48,
          -0.41,
          -0.5,
          () => {
            island(d, 184, 1.04, 2.94)
            if (decor === 'bloom') tree(d, 37, 1.06)
            else tree(d, 12, 0.86)
          },
          decor === 'palm' ? pi / 2 : 0,
        )
      }
      if (
        (decor === 'spire' || decor === 'bloom' || decor === 'palm' || decor === 'clock' || decor === 'pool') &&
        !sides.has('base')
      ) {
        d.at(0, -1.95, 0, () => island(d, 567 + idx, 1.12, decor === 'spire' ? 3.14 : 1.83))
      }
      if (!sides.has('south') && !sides.has('base') && decor !== 'pillar' && decor !== 'pool') {
        d.at(-0.55, -0.397, 1.03, () => creeper(d, idx * 83, 0.85, 0.75 + random()))
      }
      if (decor === 'lotus' && id === 'M' && level.blocks['W']) {
        d.at(0.478, -0.3, 0.98, () => creeper(d, 379, 0.74, 2.16))
        d.at(0.968, -0.34, 0.48, () => creeper(d, 38, 0.461, 1.59), pi / 2)
        d.at(0, -1.958, 0, () => island(d, 654, 0.88, 1.98))
      }
      if (decor === 'spire' && !sides.has('east')) {
        for (const x of [-0.64, 0.64]) column(d, x, -3.16, 0.73, 2.6, 0.201, rose)
      }
    })
    if (decor === 'bloom' || decor === 'pool' || decor === 'palm') {
      const dirs = decor === 'bloom' ? [Z, X] : decor === 'pool' ? [X, Z] : [X, Z]
      const dir = dirs.find(
        (axis) =>
          !sides.has(axis === X ? 'east' : 'south') &&
          !exits.some((e) => {
            const f = frame(level, e).forward
            return f.dot(axis) * (e.a === id ? 1 : -1) > 0.9
          }),
      )
      if (dir) {
        const edge = top.clone().addScaledVector(dir, 1.44).addScaledVector(Y, -0.49)
        const right = Y.clone().cross(dir)
        d.frame(edge, Y, dir, () => {
          d.box(0, -0.29, 0.0, 1.942, 0.423, 1.15, sky)
          for (const sign of [-1, 1]) d.box(sign * 0.877, 0, 0, 0.213, 0.233, 1.18, lemon)
        })
        plane(group, pool, edge, right, dir, 1.61, 1.2)
        cascade(group, d, edge.clone().addScaledVector(dir, 0.61), dir, 1.6, 6.54, idx * 291)
      }
    }
  }
  group.add(d.finish(masonry))
  return { group, illusions, faces }
}

export function satellite(seed: number, statue = false) {
  const d = new Draft()
  island(d, seed, 1.19, 3)
  d.can(0, 0.005, 0, 1.13, 1.13, 0.447, sea, 8)
  d.can(0, -0.216, 0, 1.154, 1.087, 0.062, gold, 8)
  // Interlocking gold diamonds repeat around the octagonal plinth.
  for (let side = 0; side < 8; side++) {
    d.at(0, 0, 0, () => {
      for (const x of [-0.29, 0, 0.29]) {
        d.box(x, 0, 1.052, 0.196, 0.196, 0.043, gold, 0, 0, pi / 4)
        d.box(x, 0, 1.085, 0.113, 0.113, 0.03, x ? tile : red, 0, 0, pi / 4)
        d.box(x, 0, 1.105, 0.05, 0.05, 0.02, lemon, 0, 0, pi / 4)
      }
    }, side * pi / 4)
  }
  d.can(0, 0.273, 0, 1.13, 1.066, 0.13, gold, 8)
  d.can(0, 0.39, 0, 0.954, 1.076, 0.132, ivory, 8)
  if (statue) d.at(0, 0.45, 0, () => guardian(d), 0.44, 0, 0, 1.47)
  else d.at(0, 0.46, 0, () => tree(d, seed, 0.8))
  d.at(0.82, 0.273, 0.06, () => frond(d, seed), 0, 0, 0, 0.65)
  d.at(-0.15, 0.222, 1.054, () => creeper(d, seed, 1.5, 1.6))
  return d.finish(masonry)
}

export function pelita() {
  const d = new Draft()
  lamp(d)
  const g = new T.Group()
  const body = d.finish(masonry)
  body.castShadow = false
  g.add(body)
  const fire = new T.Group()
  const aura = glowAt(g, v(0, 1.34), 2.13, '#ffb31c', 0.77)
  const vert = [
    new T.Vector2(0, 0),
    new T.Vector2(0.145, 0.035),
    new T.Vector2(0.211, 0.145),
    new T.Vector2(0.197, 0.27),
    new T.Vector2(0.032, 0.596),
    new T.Vector2(0, 0.756),
  ]
  const flame = new T.Mesh(new T.LatheGeometry(vert, 12), new T.MeshBasicMaterial({ color: '#fff8b4' }))
  fire.position.y = 0.926
  fire.add(flame)
  const halo = glowAt(fire, v(0, 0.24), 1.32, '#ff8e00')
  g.add(fire)
  const ring = new T.Mesh(
    new T.TorusGeometry(0.737, 0.025, 8, 40),
    new T.MeshBasicMaterial({ color: '#fff198' }),
  )
  ring.rotation.x = pi / 2
  ring.position.y = 0.11
  g.add(ring)
  return { g, aura, halo, flame, fire, ring, age: incense(g) }
}
