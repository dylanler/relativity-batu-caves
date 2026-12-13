import { Vector3 } from 'three'

export const v = (x = 0, y = 0, z = 0) => new Vector3(x, y, z)
export const axes = {
  top: v(0, 1, 0),
  east: v(1),
  south: v(0, 0, 1),
  base: v(0, -1),
  west: v(-1),
  north: v(0, 0, -1),
}
export type Face = keyof typeof axes
type Decor = 'spire' | 'tree' | 'shrine' | 'clock' | 'lotus' | 'palm' | 'pool' | 'bloom' | 'pillar' | 'arch'
type Block = [number, number, number, Decor?]
export type Kind = 'steps' | 'water' | 'arcade' | 'bridge'
export interface Route {
  a: string
  b: string
  face: Face
  kind: Kind
  align?: number
}
export interface Level {
  name: string
  blocks: Record<string, Block>
  links: Route[]
  lamps: [string, Face][]
  sun: string
  angle: number
  pitch: number
  story: string
}
const connect = (a: string, b: string, face: Face = 'top', kind: Kind = 'steps', align?: number): Route => ({
  a,
  b,
  face,
  kind,
  align,
})
export const levels: Level[] = [
  {
    name: 'Rainbow Ascent',
    sun: '#ffdea2',
    angle: 41,
    pitch: 24.4,
    story: 'Climb the painted stairs. At the golden turn, gravity bends around the stone.',
    blocks: {
      S: [1.3, -2.45, 5.15, 'pillar'],
      L: [-6.1, -0.4, 5.15, 'bloom'],
      A: [-6.1, 1.95, -4.3, 'spire'],
      B: [1.3, 1.95, -4.3, 'palm'],
      M: [1.3, 0.35, -1, 'lotus'],
      R: [6.85, 0.35, -1, 'clock'],
      W: [7.83, -3.16, -1, 'pool'],
      U: [7.83, -3.16, 5.15],
    },
    links: [
      connect('S', 'L'),
      connect('L', 'A'),
      connect('A', 'B', 'top', 'arcade'),
      connect('S', 'M'),
      connect('M', 'R', 'top', 'arcade'),
      connect('R', 'W', 'east', 'steps'),
      connect('W', 'U', 'east', 'water'),
      connect('S', 'U', 'top', 'bridge'),
    ],
    lamps: [
      ['L', 'top'],
      ['B', 'top'],
      ['U', 'east'],
    ],
  },
  {
    name: 'The Jade Arcade',
    sun: '#ffcc91',
    angle: 32,
    pitch: 28,
    story: 'Two ends of a broken path become one when seen from the right angle.',
    blocks: {
      S: [-4, -2.1, 3.8, 'lotus'],
      A: [-4, 1, -2, 'arch'],
      B: [2, 1, -2, 'shrine'],
      C: [6, 3, -2, 'bloom'],
      D: [6, 3, 3.8],
      E: [6, -2.1, 3.8, 'pool'],
      F: [6, -2.1, -2],
      G: [-4, -2.1, -2, 'pillar'],
      H: [-6.7, 1, 2.95],
    },
    links: [
      connect('S', 'A'),
      connect('A', 'B', 'top', 'arcade', 1),
      connect('B', 'C'),
      connect('C', 'D', 'top', 'water'),
      connect('D', 'E', 'east', 'bridge'),
      connect('E', 'F', 'east', 'water'),
      connect('F', 'G', 'base', 'arcade'),
      connect('A', 'H', 'west', 'steps'),
    ],
    lamps: [
      ['H', 'west'],
      ['D', 'top'],
      ['F', 'east'],
      ['G', 'base'],
    ],
  },
  {
    name: 'Bells of Melaka',
    sun: '#ffad89',
    angle: 45,
    pitch: 25,
    story: 'Follow the bells past the clock and onto the underside of the tower.',
    blocks: {
      S: [0, -2, 5, 'lotus'],
      A: [-5, 0.9, 5],
      B: [-5, 0.9, -1, 'clock'],
      C: [-5, -3, -1],
      D: [0, -3, -1],
      E: [5, -0.4, -1, 'tree'],
      F: [5, -0.4, -6],
      G: [5, 3.6, -6, 'arch'],
      H: [0, 3.6, -6, 'spire'],
      I: [0, 1.4, -1],
      J: [5, -2, 5, 'pillar'],
    },
    links: [
      connect('S', 'A'),
      connect('A', 'B', 'top', 'arcade'),
      connect('B', 'C', 'west', 'water'),
      connect('C', 'D', 'base', 'bridge'),
      connect('D', 'E', 'base', 'steps', 3),
      connect('E', 'F', 'east', 'bridge'),
      connect('F', 'G', 'north', 'bridge'),
      connect('G', 'H', 'top', 'arcade'),
      connect('H', 'I'),
      connect('E', 'J', 'top'),
      connect('J', 'S', 'south', 'bridge'),
    ],
    lamps: [
      ['A', 'top'],
      ['D', 'base'],
      ['G', 'north'],
      ['I', 'top'],
    ],
  },
  {
    name: 'Monsoon Mirror',
    sun: '#a5ffee',
    angle: 38,
    pitch: 28,
    story: 'The water falls in every direction. Look for its reflection beneath the bridge.',
    blocks: {
      S: [0, 0, 5],
      A: [-5, 2.8, 5, 'tree'],
      B: [-5, 2.8, -1, 'arch'],
      C: [-5, -2.8, -1],
      D: [-5, -2.8, -6, 'pool'],
      E: [0, 0, -6, 'shrine'],
      F: [5.5, 0, -6],
      G: [5.5, 3.6, -6, 'palm'],
      H: [5.5, 3.6, 0, 'spire'],
      I: [0, 1, 0, 'pool'],
      J: [5.5, 0, 5, 'lotus'],
      K: [5.5, -3.4, 0],
    },
    links: [
      connect('S', 'A'),
      connect('A', 'B', 'top', 'water'),
      connect('B', 'C', 'west', 'bridge', 2),
      connect('C', 'D', 'west', 'water'),
      connect('D', 'E', 'base'),
      connect('E', 'F', 'north', 'arcade'),
      connect('F', 'G', 'east', 'water'),
      connect('G', 'H', 'top', 'bridge'),
      connect('H', 'I', 'top', 'steps', 1),
      connect('H', 'K', 'east', 'arcade'),
      connect('K', 'J', 'east', 'bridge'),
      connect('J', 'S', 'south', 'water'),
    ],
    lamps: [
      ['B', 'top'],
      ['D', 'base'],
      ['F', 'north'],
      ['I', 'top'],
      ['K', 'east'],
    ],
  },
  {
    name: 'The Infinite Lotus',
    sun: '#ffc474',
    angle: 41,
    pitch: 24,
    story: 'Six skies meet at the last sanctuary. Carry the light around every face.',
    blocks: {
      S: [0, -2, 5],
      A: [-6, 0.4, 5, 'lotus'],
      B: [-6, 3, -1, 'spire'],
      C: [0, 3, -1, 'lotus'],
      D: [5.2, 0.4, -1, 'shrine'],
      E: [5.2, 0.4, 5, 'bloom'],
      F: [5.2, -4, 5],
      G: [5.2, -4, -1],
      H: [0, -1, -1],
      I: [0, -1, -6],
      J: [0, 3, -6, 'clock'],
      K: [-6, 3, -6],
      L: [-6, 0.4, -6],
      M: [-6, 0.4, -1],
    },
    links: [
      connect('S', 'A'),
      connect('A', 'B', 'top', 'steps', 3),
      connect('B', 'C', 'top', 'arcade'),
      connect('C', 'D'),
      connect('D', 'E', 'top', 'arcade'),
      connect('E', 'F', 'south', 'water'),
      connect('F', 'G', 'east', 'arcade', 1),
      connect('G', 'H', 'base'),
      connect('H', 'I', 'base', 'water'),
      connect('I', 'J', 'north', 'bridge', 2),
      connect('J', 'K', 'top', 'arcade'),
      connect('K', 'L', 'west', 'water'),
      connect('L', 'M', 'west', 'bridge'),
      connect('M', 'A', 'west', 'arcade'),
      connect('J', 'C', 'top', 'water'),
    ],
    lamps: [
      ['C', 'top'],
      ['F', 'south'],
      ['G', 'east'],
      ['I', 'base'],
      ['J', 'north'],
      ['M', 'west'],
    ],
  },
]
export const center = (level: Level, id: string) => {
  const [x, y, z] = level.blocks[id]
  return v(x, y, z)
}
export function frame(level: Level, edge: Route) {
  const up = axes[edge.face]
  const a = center(level, edge.a).add(up),
    b = center(level, edge.b).add(up)
  const delta = b.clone().sub(a)
  const rise = delta.dot(up)
  const forward = delta.addScaledVector(up, -rise).normalize()
  const start = a.clone().add(forward),
    end = b.clone().sub(forward)
  const length = end.clone().sub(start).dot(forward)
  const count = edge.kind === 'steps' ? Math.max(8, Math.round(length * 4.2)) : 0
  return { up, forward, start, end, length, rise, count }
}
