import * as T from 'three'
import { v } from './world'
import {
  Draft,
  pi,
  type Paint,
  gold,
  lemon,
  amber,
  ivory,
  sand,
  red,
  rose,
  plum,
  tile,
  sea,
  dark,
  pine,
  rng,
  mix,
} from './draft'

export function peak(d: Draft, x: number, y: number, z: number, s = 1) {
  d.at(
    x,
    y,
    z,
    () => {
      d.can(0, 0.04, 0, 0.15, 0.18, 0.08, amber)
      d.orb(0, 0.19, 0, 0.156, 0.15, 0.156, gold)
      d.can(0, 0.39, 0, 0, 0.11, 0.26, lemon, 8)
    },
    0,
    0,
    0,
    s,
  )
}
export function floral(d: Draft, x: number, y: number, z: number, size: number, c: Paint = lemon, n = 8) {
  for (let i = 0; i < n; i++) {
    const a = (i * pi * 2) / n
    d.orb(
      x + Math.sin(a) * size * 0.58,
      y + Math.cos(a) * size * 0.58,
      z,
      size * 0.21,
      size * 0.54,
      size * 0.18,
      c,
      1,
      -a,
    )
  }
  d.orb(x, y, z, size * 0.38, size * 0.38, size * 0.3, gold, 2)
}
export function column(d: Draft, x: number, y: number, z: number, h: number, r: number, c: Paint) {
  d.box(x, y + 0.09, z, r * 2.5, 0.18, r * 2.5, ivory)
  d.can(x, y + 0.22, z, r, r * 1.38, 0.1, gold, 8)
  d.can(x, y + h / 2, z, r * 0.81, r * 0.97, h - 0.4, c, 8)
  d.can(x, y + h - 0.22, z, r * 1.25, r * 0.9, 0.1, lemon, 8)
  d.box(x, y + h - 0.1, z, r * 2.6, 0.14, r * 2.6, ivory)
  d.can(x, y + 0.34, z, r * 1.05, r * 1.05, 0.045, amber, 8)
}
// Filled spandrel with a genuine opening. Local X runs between the columns.
export function arch(
  d: Draft,
  span: number,
  h: number,
  depth: number,
  c: Paint,
  trim: Paint = ivory,
  posts = true,
) {
  const r = span * 0.5
  const inset = Math.min(0.2, span * 0.112)
  const radius = r - inset
  const cy = -Math.min(h - 0.15, radius + 0.21)
  const vault = new T.Shape()
  vault.moveTo(-r, 0)
  vault.lineTo(-r, -h)
  vault.lineTo(-radius, -h)
  vault.lineTo(-radius, cy)
  vault.absarc(0, cy, radius, pi, 0, true)
  vault.lineTo(radius, -h)
  vault.lineTo(r, -h)
  vault.lineTo(r, 0)
  vault.closePath()
  d.shape(vault, depth, c, 0, 0, -depth / 2)
  const arc = new T.Shape()
  arc.absarc(0, cy, radius + 0.105, 0, pi, false)
  arc.absarc(0, cy, radius - 0.012, pi, 0, true)
  arc.closePath()
  for (const side of [-1, 1])
    d.at(
      0,
      0,
      0,
      () => {
        d.shape(arc, 0.09, trim, 0, 0, depth / 2 - 0.03)
        d.box(0, cy + radius + 0.04, depth / 2 + 0.055, 0.18, 0.24, 0.105, gold, 0, 0, pi / 4)
        for (const sign of [-1, 1]) {
          if (posts && h + cy > 0.12) {
            const x = sign * (r - inset * 0.5)
            d.box(x, cy - (h + cy) / 2, depth / 2, 0.135, h + cy, 0.14, trim)
            d.box(x, cy, depth / 2, 0.26, 0.1, 0.22, lemon)
            d.box(x, -h + 0.075, depth / 2, 0.24, 0.15, 0.22, sand)
          }
          if (span > 1.65) floral(d, sign * r * 0.71, -0.255, depth / 2 + 0.03, 0.124)
        }
      },
      side === 1 ? 0 : pi,
    )
}
export function finialPost(d: Draft, x: number, y: number, z: number, s = 1, c: Paint = red) {
  d.at(
    x,
    y,
    z,
    () => {
      d.box(0, 0.07, 0, 0.28, 0.14, 0.28, ivory)
      d.box(0, 0.26, 0, 0.225, 0.3, 0.225, c)
      d.box(0, 0.435, 0, 0.3, 0.06, 0.3, gold)
      d.can(0, 0.5, 0, 0.13, 0.18, 0.085, lemon, 4)
      d.orb(0, 0.622, 0, 0.094, 0.112, 0.094, gold, 2)
    },
    0,
    0,
    0,
    s,
  )
}

function shutter(d: Draft) {
  const s = new T.Shape()
  s.moveTo(-0.38, 0)
  s.lineTo(-0.38, 0.52)
  s.absarc(0, 0.52, 0.38, pi, 0, true)
  s.lineTo(0.38, 0)
  s.closePath()
  d.shape(s, 0.04, dark, 0, 0.07, 0.0)
  d.box(0, 0.078, 0.06, 0.95, 0.11, 0.15, sand)
  d.box(0, 0.5, 0.084, 0.065, 0.83, 0.075, ivory)
  for (let i = 0; i < 2; i++) d.box(0, 0.25 + i * 0.24, 0.084, 0.65, 0.035, 0.035, tile)
  for (const a of [-1, 1]) d.box(a * 0.348, 0.345, 0.064, 0.08, 0.54, 0.09, ivory)
  const arc = new T.Shape()
  arc.absarc(0, 0.59, 0.45, 0, pi, false)
  arc.absarc(0, 0.59, 0.31, pi, 0, true)
  d.shape(arc, 0.09, ivory, 0, 0, 0.04)
}

export function tower(d: Draft, clock = false) {
  const base = clock ? 0.77 : 0.93,
    c = clock ? red : tile
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      column(d, x * base, 0, z * base, 1.62, 0.158, c)
    }
  for (let i = 0; i < 4; i++)
    d.at(
      0,
      1.94,
      0,
      () => {
        d.at(0, 0, base, () => arch(d, base * 2, 1.03, 0.28, c), 0, 0, 0)
        d.box(0, -0.1, base + 0.16, base * 2, 0.06, 0.06, gold)
        for (const sign of [-1, 1]) {
          d.can(sign * base, 0, base, 0.2, 0.25, 0.23, lemon, 4)
          peak(d, sign * base, 0.12, base, 0.57)
        }
      },
      (i * pi) / 2,
    )
  d.box(0, 1.99, 0, base * 2 + 0.53, 0.16, base * 2 + 0.53, ivory)
  d.box(0, 2.12, 0, base * 2 + 0.68, 0.095, base * 2 + 0.68, gold)
  if (clock) {
    d.box(0, 2.69, 0, 1.42, 1.14, 1.42, red)
    for (let i = 0; i < 4; i++)
      d.at(
        0,
        2.67,
        0,
        () => {
          d.at(0, 0, 0.72, () => d.can(0, 0, 0, 0.37, 0.37, 0.08, ivory, 24), 0, pi / 2)
          d.ring(0, 0, 0.78, 0.366, 0.041, gold)
          for (let j = 0; j < 12; j++)
            d.at(0, 0, 0.775, () => d.box(0, 0.284, 0, 0.024, 0.069, 0.025, plum), 0, 0, (j * pi) / 6)
          d.box(-0.076, 0.065, 0.796, 0.045, 0.242, 0.035, sea, 0, 0, 0.88)
          d.box(0.073, 0.103, 0.795, 0.035, 0.28, 0.035, sea, 0, 0, -0.61)
          for (const side of [-1, 1]) d.box(0.64 * side, 0, 0.721, 0.113, 1.07, 0.13, sand)
        },
        (i * pi) / 2,
      )
    d.box(0, 3.25, 0, 1.66, 0.14, 1.66, ivory)
    d.box(0, 3.38, 0, 1.85, 0.1, 1.85, plum)
    d.can(0, 3.72, 0, 0.51, 1.34, 0.62, red, 4)
    for (let i = 0; i < 4; i++)
      d.at(
        0,
        0,
        0,
        () => {
          d.line(v(0.94, 3.42, 0.94), v(0.36, 4.04, 0.36), 0.036, sand)
          d.box(0.31, 4.28, 0.31, 0.086, 0.56, 0.086, gold)
        },
        (i * pi) / 2,
      )
    d.can(0, 4.31, 0, 0.143, 0.14, 0.23, amber)
    d.can(0, 4.21, 0, 0.16, 0.21, 0.13, gold)
    d.box(0, 4.59, 0, 0.92, 0.11, 0.92, ivory)
    d.can(0, 4.94, 0, 0, 0.75, 0.62, red, 4)
    peak(d, 0, 5.13, 0, 0.77)
  } else {
    d.box(0, 2.27, 0, 1.68, 0.24, 1.68, plum)
    // Tapered, painted tiers of the gatehouse
    for (let k = 0; k < 3; k++) {
      const y = 2.36 + k * 0.51,
        s = 1.15 - 0.214 * k
      d.box(0, y, 0, s * 2, 0.108, s * 2, red)
      d.box(0, y + 0.067, 0, s * 2 + 0.08, 0.052, s * 2 + 0.08, lemon)
      d.can(0, y + 0.193, 0, (s - 0.25) * 1.414, s * 1.414, 0.202, k % 2 ? rose : red, 4)
      d.box(0, y + 0.395, 0, (s - 0.25) * 2, 0.24, (s - 0.25) * 2, k === 1 ? tile : rose)
      for (let i = 0; i < 4; i++)
        d.at(
          0,
          y,
          0,
          () => {
            peak(d, s - 0.055, 0.086, s - 0.055, 0.63)
            for (const side of [-1, 1]) d.can((s - 0.32) * side, 0.399, s - 0.255, 0.095, 0.1, 0.215, lemon, 8)
            d.orb(0, 0.39, s - 0.215, 0.174, 0.19, 0.06, sea, 2)
            floral(d, 0, 0.39, s - 0.132, 0.142)
          },
          (i * pi) / 2,
        )
    }
    d.box(0, 3.93, 0, 1.13, 0.13, 1.13, gold)
    d.can(0, 4.07, 0, 0.48, 0.55, 0.24, red, 8)
    d.orb(0, 4.24, 0, 0.482, 0.39, 0.482, gold)
    d.can(0, 4.52, 0, 0.142, 0.31, 0.236, lemon)
    peak(d, 0, 4.6, 0, 0.91)
  }
}
export function shrine(d: Draft) {
  for (let i = 0; i < 4; i++)
    d.at(
      0,
      2.08,
      0,
      () => {
        d.at(0, 0, 0.84, () => arch(d, 1.88, 2.08, 0.24, rose))
        d.box(0, -0.03, 0.93, 2.12, 0.109, 0.18, lemon)
      },
      (i * pi) / 2,
    )
  d.box(0, 2.19, 0, 2.31, 0.17, 2.31, red)
  d.can(0, 2.5, 0, 0.94, 1.69, 0.53, tile, 4)
  d.box(0, 2.79, 0, 1.49, 0.12, 1.49, lemon)
  d.can(0, 3.09, 0, 0, 1.1, 0.59, tile, 4)
  peak(d, 0, 3.25, 0)
}
export function house(d: Draft, c: Paint) {
  d.box(0, -1.36, 0, 1.68, 1.79, 1.68, c)
  d.box(0, -2.2, 0, 1.86, 0.12, 1.86, lemon)
  d.box(0, -2.34, 0, 1.74, 0.17, 1.74, sea)
  for (let i = 0; i < 4; i++)
    d.at(
      0,
      0,
      0,
      () => {
        d.at(0, -1.97, 0.84, () => shutter(d))
        d.box(-0.79, -1.36, 0.82, 0.13, 1.5, 0.13, ivory)
      },
      (i * pi) / 2,
    )
  d.can(0, -2.61, 0, 1.17, 0.65, 0.43, c, 4)
  d.can(0, -2.89, 0, 0.49, 0.39, 0.14, gold, 8)
  d.can(0, -3.22, 0, 0.32, 0.02, 0.54, amber, 8)
}

export function tree(d: Draft, seed: number, s = 1) {
  const rand = rng(seed)
  d.at(
    0,
    0,
    0,
    () => {
      const wood = '#6a3032'
      d.can(0, 0.13, 0, 0.64, 0.48, 0.26, tile, 10)
      d.can(0, 0.255, 0, 0.66, 0.65, 0.07, lemon, 10)
      d.orb(0, 0.26, 0, 0.62, 0.18, 0.62, pine, 2)
      d.line(v(0, 0.26), v(0.17, 1.08), 0.18, wood, 0.113)
      d.line(v(0.17, 1.06), v(-0.11, 1.64), 0.126, wood, 0.093)
      for (let i = 0; i < 12; i++) {
        const a = i * 2.39,
          dist = 0.34 + rand() * 0.85
        const y = 2.75 - dist * 0.88 + rand() * 0.38,
          x = Math.sin(a) * dist,
          z = Math.cos(a) * dist
        const b = v(x, y, z),
          mid = v(x * 0.69, y - 0.63, z * 0.52)
        d.line(v(0.11, 0.84 + rand() * 0.47), mid, 0.073, wood, 0.042)
        d.line(mid, b, 0.045, wood, 0.023)
        const r = 0.39 + rand() * 0.28
        d.orb(x, y, z, r, r * 0.77, r, '#d52553', 2)
        for (let j = 0; j < 9; j++) {
          const ang = j * 2.39,
            off = rand() * 0.65
          d.orb(
            x + Math.sin(ang) * r * off,
            y + r * (0.18 + rand() * 0.45),
            z + Math.cos(ang) * r * off,
            r * 0.54,
            r * 0.53,
            r * 0.53,
            ['#ff3860', '#ff5975', '#fe7693', '#ff98a1', '#ff4559'][Math.floor(rand() * 5)],
            (j % 2) + 1,
            rand(),
            rand(),
          )
        }
      }
    },
    0,
    0,
    0,
    s,
  )
}
export function frond(d: Draft, seed: number) {
  const rand = rng(seed)
  d.can(0, 0.17, 0, 0.4, 0.28, 0.34, red, 10)
  d.can(0, 0.32, 0, 0.43, 0.43, 0.08, gold)
  for (let n = 0; n < 17; n++)
    d.at(
      0,
      0.28,
      0,
      () => {
        const a = rand() * 0.95 + 0.14,
          l = rand() * 0.29 + 0.4
        d.orb(l * Math.sin(a), l * Math.cos(a), 0, 0.098, l, 0.19, mix(tile, '#a3df45', rand() * 0.67), 1, -a)
      },
      n * 2.4,
    )
}
export function creeper(d: Draft, seed: number, w: number, h: number) {
  const rand = rng(seed)
  for (let j = 0; j < 8; j++) {
    const x = rand() * w - w / 2,
      z = rand() * 0.13
    const height = h * (0.22 + 0.81 * rand())
    d.line(v(x, 0, z), v(x, -height, z), 0.019, pine, 0.009)
    for (let y = 0; y < height; y += 0.13) {
      const s = (0.095 + rand() * 0.07) * (1 - (0.66 * y) / height)
      d.orb(
        x + rand() * 0.12 - 0.06,
        -y,
        z + 0.05,
        s,
        s * 1.4,
        s * 0.81,
        mix('#118c75', '#a0d63d', rand() * 0.64),
        1,
        rand() * 1.9 - 0.9,
      )
      if (rand() < 0.13) d.orb(x, -y, z + 0.17, 0.066, 0.07, 0.06, rose, 1)
    }
  }
}

export function lamp(d: Draft) {
  d.can(0, 0.055, 0, 0.36, 0.46, 0.11, amber, 16)
  d.can(0, 0.14, 0, 0.3, 0.38, 0.1, gold, 16)
  d.can(0, 0.265, 0, 0.129, 0.25, 0.17, amber)
  d.can(0, 0.421, 0, 0.071, 0.079, 0.272, gold)
  d.orb(0, 0.441, 0, 0.14, 0.127, 0.14, lemon)
  d.can(0, 0.602, 0, 0.26, 0.11, 0.143, gold)
  d.can(0, 0.756, 0, 0.514, 0.21, 0.201, amber, 18)
  d.can(0, 0.883, 0, 0.54, 0.55, 0.062, lemon, 18)
  d.can(0, 0.91, 0, 0.43, 0.43, 0.03, plum, 18)
  for (let i = 0; i < 10; i++)
    d.at(
      0,
      0.727,
      0,
      () => {
        d.orb(0, 0, 0.366, 0.122, 0.073, 0.237, gold, 2, 0, -0.55)
        d.orb(0, 0.152, 0.51, 0.061, 0.061, 0.072, lemon, 1)
      },
      (i * pi) / 5,
    )
}

// Sculpted gilt guardian with a tiered crown, garlands and pleated dhoti.
export function guardian(d: Draft) {
  d.can(0, 0.1, 0, 0.54, 0.61, 0.2, amber, 8)
  d.can(0, 0.235, 0, 0.51, 0.57, 0.09, lemon, 8)
  for (const i of [-1, 1]) {
    d.orb(0.15 * i, 0.31, 0.046, 0.09, 0.084, 0.163, gold)
    d.line(v(0.15 * i, 0.37), v(0.15 * i, 1.09), 0.079, amber, 0.16)
  }
  d.can(0, 0.91, 0, 0.27, 0.318, 1.02, gold, 14)
  for (let i = 0; i < 10; i++)
    d.at(0, 0, 0, () => d.line(v(0, 0.39, 0.309), v(0, 1.36, 0.213), 0.022, lemon, 0.049), i * pi * 0.2)
  d.orb(0, 1.51, 0, 0.25, 0.33, 0.17, gold)
  d.orb(0, 1.83, 0, 0.355, 0.272, 0.195, gold)
  d.can(0, 1.358, 0, 0.253, 0.311, 0.11, lemon, 16)
  d.can(0, 2, 0, 0.122, 0.155, 0.27, gold)
  d.orb(0, 2.24, 0, 0.206, 0.236, 0.198, gold)
  d.orb(0, 2.23, 0.17, 0.046, 0.053, 0.061, gold, 2)
  for (const i of [-1, 1]) {
    d.orb(i * 0.285, 1.891, 0, 0.142, 0.148, 0.169, gold)
    const a = v(i * 0.3, 1.9),
      b = v(i * 0.45, 1.51),
      c = i === 1 ? v(0.584, 1.717, 0.19) : v(-0.252, 1.386, 0.167)
    d.line(a, b, 0.123, gold, 0.076)
    d.line(b, c, 0.079, gold, 0.051)
    d.orb(c.x, c.y, c.z, 0.072, 0.083, 0.08, gold)
    d.orb(0.21 * i, 2.172, 0, 0.047, 0.11, 0.061, lemon)
    d.line(v(0.23 * i, 2, 0.135), v(0, 1.55, 0.182), 0.053, lemon)
  }
  d.can(0, 2.562, 0, 0.091, 0.227, 0.39, gold)
  for (let j = 0; j < 4; j++) d.can(0, 2.386 + 0.098 * j, 0, 0.218 - 0.03 * j, 0.236 - 0.03 * j, 0.04, lemon)
  peak(d, 0, 2.74, 0, 0.53)
  d.can(0.592, 1.51, 0.15, 0.019, 0.019, 2.5, lemon, 6)
  d.orb(0.592, 2.822, 0.15, 0.119, 0.17, 0.047, gold, 2)
  d.can(0.592, 3.014, 0.15, 0, 0.103, 0.271, lemon, 6)
  d.ring(0, 2.361, -0.224, 0.569, 0.028, gold)
}
