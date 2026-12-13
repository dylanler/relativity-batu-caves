import { axes, frame, v, center, type Level, type Face, type Route } from './world.ts'
import * as T from 'three'

export type Spot = { id: string; face: Face }
export const same = (a: Spot, b: Spot) => a.id === b.id && a.face === b.face
export const start: Spot = { id: 'S', face: 'top' }
export type Step = { from: Spot; to: Spot; link?: Route }

export function passages(level: Level, at: Spot): Step[] {
  const paths: Step[] = []
  for (const e of level.links) {
    if (e.a !== at.id && e.b !== at.id) continue
    const turn = at.face !== e.face
    if (turn && axes[at.face].dot(axes[e.face]) !== 0) continue
    const to = { id: turn ? at.id : e.a === at.id ? e.b : e.a, face: e.face }
    if (!paths.some((n) => same(n.to, to))) paths.push({ from: at, to, link: turn ? undefined : e })
  }
  return paths
}

// Uniform-cost search over (landing, surface) pairs. Prefer staying on the
// current surface and already aligned bridges when there are equivalent paths.
export function routeTo(level: Level, at: Spot, goal: Spot, open: (r: Route) => boolean = () => true) {
  const queue: { at: Spot; cost: number; steps: Step[] }[] = [{ at, cost: 0, steps: [] }]
  const seen = new Set<string>()
  while (queue.length) {
    queue.sort((a, b) => a.cost - b.cost)
    const n = queue.shift()!
    if (same(n.at, goal)) return n.steps
    const key = n.at.id + n.at.face
    if (seen.has(key)) continue
    seen.add(key)
    for (const step of passages(level, n.at)) {
      const cost = n.cost + (step.link ? (open(step.link) ? 1 : 5) : 2.8)
      queue.push({ at: step.to, cost, steps: [...n.steps, step] })
    }
  }
  throw new Error('Disconnected landing ' + goal.id)
}

export function foot(level: Level, spot: Spot) {
  return center(level, spot.id).addScaledVector(axes[spot.face], 1.102)
}

export function motion(level: Level, step: Step) {
  const { from, to, link } = step
  const origin = foot(level, from),
    destination = foot(level, to)
  const u = axes[from.face],
    endUp = axes[to.face]
  const rotation = new T.Quaternion().setFromUnitVectors(u, endUp)
  if (!link) {
    // Walk up to the shared edge and pivot on the rounded outer corner.
    const pivot = center(level, from.id).add(u).add(endUp)
    const begin = pivot.clone().addScaledVector(u, 0.103)
    const end = pivot.clone().addScaledVector(endUp, 0.103)
    return {
      step,
      duration: 1.13,
      sample(t: number) {
        const blend = T.MathUtils.smoothstep(t, 0.32, 0.68)
        const turn = new T.Quaternion().slerp(rotation, blend)
        const up = u.clone().applyQuaternion(turn)
        const dir = endUp.clone().applyQuaternion(turn).normalize()
        const p =
          t < 0.32
            ? origin.clone().lerp(begin, t / 0.32)
            : t > 0.68
              ? end.clone().lerp(destination, (t - 0.68) / 0.32)
              : pivot.clone().addScaledVector(up, 0.103)
        return { p, up, dir }
      },
    }
  }
  const data = frame(level, link)
  const { forward, rise, count, length, start } = data
  const reverse = link.a !== from.id
  const total = 2 + length
  return {
    step,
    duration: Math.hypot(total, rise) / 4.86,
    sample(t: number) {
      const s = (reverse ? 1 - t : t) * total - 1
      const progress = T.MathUtils.clamp(s / length, 0, 1)
      let height = progress * rise
      if (count) {
        const index = progress * count
        // Ease up each riser, then stay level through the middle of the tread.
        height = ((Math.round(index) * 0.44 + index * 0.56) * rise) / count
      }
      const p = start
        .clone()
        .addScaledVector(forward, s)
        .addScaledVector(u, height + 0.09)
      return { p, up: u, dir: forward.clone().multiplyScalar(reverse ? -1 : 1) }
    },
  }
}

export function orientation(up: T.Vector3, direction: T.Vector3) {
  const side = v().crossVectors(up, direction).normalize()
  return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(side, up, direction))
}
