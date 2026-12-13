import { rng } from './draft'
type XY = [number, number]
type Ink = string | CanvasGradient
// Layers of limestone and jungle, drawn once at display resolution.
export function valley(w: number, h: number, sun: string) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const c = canvas.getContext('2d', { willReadFrequently: true })!
  const rand = rng(6503)
  const H = 1080,
    W = (H * w) / h
  const sx = Math.min(1, W / 1600)
  c.scale(h / H, h / H)
  function gradient(y: number, end: number, ...colors: string[]) {
    const g = c.createLinearGradient(0, y, 0, end)
    colors.forEach((s, i) => g.addColorStop(i / (colors.length - 1), s))
    return g
  }
  function poly(pts: XY[], ink: Ink) {
    c.beginPath()
    pts.forEach(([x, y]) => c.lineTo(x, y))
    c.closePath()
    c.fillStyle = ink
    c.fill()
  }
  function oval(x: number, y: number, w: number, h: number, col: Ink, a = 0) {
    c.fillStyle = col
    c.beginPath()
    c.ellipse(x, y, w, h, a, 0, Math.PI * 2)
    c.fill()
  }
  function cloud(x: number, y: number, rx: number, ry: number, co: string, op: number) {
    c.save()
    c.translate(x, y)
    c.scale(rx, ry)
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 1)
    g.addColorStop(0, co)
    g.addColorStop(1, co + '00')
    c.globalAlpha = op
    c.fillStyle = g
    c.fillRect(-1, -1, 2, 2)
    c.restore()
  }
  c.fillStyle = gradient(0, 1080, '#ffe2ad', '#fff3bf', '#7bd3bc', '#1f9d97', '#116979', '#063044')
  c.fillRect(0, 0, W, H)
  cloud(W * 0.55, 163, W * 0.53, 440, sun, 0.7)
  cloud(W * 0.51, 193, W * 0.33, 450, '#fffecc', 0.78)
  function broken(a: XY, b: XY, dev: number, pts: XY[], n = 4) {
    if (!n) {
      pts.push(a)
      return
    }
    const mid: XY = [(a[0] + b[0]) / 2 + dev * (rand() - 0.5), (a[1] + b[1]) / 2 + dev * (rand() - 0.5)]
    broken(a, mid, dev * 0.58, pts, n - 1)
    broken(mid, b, dev * 0.58, pts, n - 1)
  }
  function brush(x: number, y: number, s: number, col: Ink) {
    for (let i = 0; i < 7; i++) {
      const xx = x + (rand() - 0.5) * s * 2,
        r = (rand() * 0.3 + 0.12) * s
      oval(xx, y - r * 0.53, r, r, col)
      oval(xx, y - r * 1.6, r * 0.55, r * 0.67, col, rand())
    }
  }
  function shrine(x: number, y: number, s: number, col: Ink) {
    c.fillStyle = col
    c.fillRect(x - s * 0.6, y - s * 1.6, s * 1.2, s * 1.8)
    for (let i = 0; i < 3; i++) {
      const r = s * (0.84 - 0.18 * i)
      poly(
        [
          [x - r, y - s * (1.25 + i * 0.52)],
          [x + r, y - s * (1.25 + i * 0.52)],
          [x + r * 0.53, y - s * (1.97 + i * 0.52)],
          [x - r * 0.53, y - s * (1.97 + i * 0.52)],
        ],
        col,
      )
    }
    poly(
      [
        [x - s * 0.27, y - s * 2.82],
        [x, y - 3.58 * s],
        [x + s * 0.21, y - s * 2.82],
      ],
      col,
    )
  }
  function crag(x: number, y: number, w: number, bottom: number, co: string, fade: string, temple = false) {
    const shape: XY[] = []
    const k = bottom - y
    const outline: XY[] = [
      [x - w, bottom],
      [x - w * 0.72, y + k * 0.38],
      [x - w * 0.62, y + 42],
      [x - w * 0.37, y + 11],
      [x, y],
      [x + w * 0.37, y + 15],
      [x + w * 0.58, y + 48],
      [x + w * 0.69, y + k * 0.62],
      [x + w, bottom],
    ]
    for (let i = 0; i < outline.length - 1; i++) broken(outline[i], outline[i + 1], w * 0.19, shape, 5)
    shape.push([x + w, bottom])
    const col = gradient(y, bottom, co, fade)
    poly(shape, col)
    for (let i = 1; i < shape.length; i += 4) {
      const [ax, ay] = shape[i]
      brush(ax, ay, w * (0.08 + rand() * 0.13), col)
    }
    if (temple) shrine(x, y + 12, w * 0.34, col)
    c.save()
    c.beginPath()
    shape.forEach(([x, y]) => c.lineTo(x, y))
    c.clip()
    for (let i = 0; i < 58; i++) {
      const xx = x + (rand() - 0.5) * w * 1.72,
        r = w * (rand() * 0.153 + 0.03)
      const yy = y + (rand() * 0.39 - 0.13) * k
      poly(
        [
          [xx, yy],
          [xx + r, yy + r],
          [xx + r * 0.6, yy + k * rand()],
          [xx - r * 0.31, yy + k * rand()],
        ],
        rand() < 0.5 ? '#0422400b' : '#dbffc30b',
      )
    }
    c.restore()
  }
  for (let i = 0; i < 14; i++) {
    const x = (i * W) / 13
    crag(x, 196 + rand() * 336, 112 * sx, 795, '#97cdb8', '#99dcc4', false)
  }
  for (let i = 0; i < 80; i++)
    cloud(rand() * W, 398 + rand() * 300, 118 + rand() * 220, 37 + rand() * 82, '#fffbca', 0.15)
  const mirror = (i: number, fn: () => void) => {
    c.save()
    if (i) {
      c.translate(W, 0)
      c.scale(-1, 1)
    }
    fn()
    c.restore()
  }
  for (let i = 0; i < 2; i++)
    mirror(i, () => {
      crag(0.267 * W, 465 + rand() * 90, 136 * sx, 866, '#55afa4', '#80d6c4', false)
      crag(0.124 * W, 168 + i * 70, 218 * sx, 820, '#11666e', '#64bcad')
      crag(0.19 * W, 411 + i * 64, 110 * sx, 830, '#21767a', '#5db7ac', true)
      crag(0.076 * W, 322 + rand() * 75, 194 * sx, 865, '#0a4c5c', '#278d8a')
      for (let j = 0; j < 3; j++) {
        const x = 0.15 * W + rand() * 50 * sx,
          y = 561 + i * 64 + rand() * 44
        const g = gradient(y, 815, '#e3ffdc00', '#dcffda60', '#b2f9d104')
        c.fillStyle = g
        c.fillRect(x, y, rand() * 13 + 6, 810 - y)
        c.fillRect(x - 6, y, 3, 810 - y)
      }
    })
  c.fillStyle = gradient(450, 814, '#61c7b500', '#69c8bd70', '#5dcabb')
  c.fillRect(0, 450, W, 364)
  for (let i = 0; i < 90; i++)
    cloud(rand() * W, 723 + rand() * 127, 96 + rand() * 242, 27 + rand() * 66, '#a1f9d6', 0.23)
  c.fillStyle = gradient(788, 1080, '#71d1bd00', '#49c9b7', '#219ca1', '#146678', '#073745')
  c.fillRect(0, 788, W, 292)
  for (let j = 0; j < 540; j++) {
    const x = rand() * W,
      y = 797 + rand() * 283
    oval(x, y, rand() * ((y - 797) * 0.22 + 15), rand() * 1.7, rand() < 0.63 ? '#d4fff629' : '#08687119')
  }
  for (let i = 0; i < 2; i++)
    mirror(i, () => {
      crag(0.128 * W, 688 + i * 14, 148 * sx, 821, '#187277', '#44b2a2')
      crag(0.019 * W, 507 + i * 60, 200 * sx, 896, '#125067', '#248a8c')
      for (let j = 0; j < 8; j++) {
        const x = rand() * 0.19 * W,
          y = 810 + Math.pow(rand(), 2) * 188
        oval(x, y + 5, 84 * sx, 8, '#94fdd150')
        crag(x, y - 8 - rand() * 29, (30 + rand() * 60) * sx, y, '#207478', '#0b666c')
      }
      cloud(0.194 * W, 800, 270, 102, '#a4ebd4', 0.23)
    })
  // Low flying swifts
  for (let i = 0; i < 15; i++) {
    const x = (i < 8 ? 0.68 : 0.186) * W + rand() * W * 0.127
    const y = 190 + rand() * 100 + (i < 8 ? 0 : 125) + Math.sin(x * 0.027) * 25
    const r = 3 + rand() * 9
    poly(
      [
        [x - r, y - r * 0.37],
        [x - r * 0.23, y - r * 0.29],
        [x, y],
        [x + r * 0.42, y - r * 0.47],
        [x + r * 1.17, y - r * 0.63],
        [x + r * 0.48, y - r * 0.22],
        [x, y + r * 0.32],
        [x - r * 0.28, y - r * 0.05],
      ],
      '#144c55aa',
    )
  }
  function leaf(x: number, y: number, a: number, len: number, w: number, col: Ink) {
    c.save()
    c.translate(x, y)
    c.rotate(a)
    c.beginPath()
    c.moveTo(0, 0)
    c.quadraticCurveTo(-w, len * 0.42, 0, len)
    c.quadraticCurveTo(w, len * 0.28, 0, 0)
    c.fillStyle = col
    c.fill()
    c.restore()
  }
  function vine(x: number, y: number, length: number, col: string) {
    c.lineWidth = rand() * 2 + 1
    c.strokeStyle = col
    c.beginPath()
    c.moveTo(x, y)
    c.bezierCurveTo(x + 14, y + length * 0.23, x - 10, y + length * 0.61, x, y + length)
    c.stroke()
    for (let i = 0; i < length; i += 7 + rand() * 10) {
      const a = rand() > 0.5 ? -1 : 1
      leaf(
        x + Math.sin((i / length) * 6.28) * 3,
        y + i,
        a * (0.3 + rand() * 0.9),
        5 + rand() * 17,
        4 + rand() * 10,
        col,
      )
    }
  }
  for (let i = 0; i < 2; i++)
    mirror(i, () => {
      c.scale(sx, 1)
      const width = W / sx
      for (let j = 0; j < 3; j++) {
        const lo = j === 0 ? 530 : j === 1 ? 401 : 297
        const ink = ['#175156', '#0a3d47', '#062733'][j]
        const edge: XY[] = [
          [0, -20],
          [width * (0.39 - 0.062 * j), -20],
        ]
        const a = width * (0.39 - 0.062 * j)
        for (let k = a; k > 0; k -= 6) {
          const f = k / a
          const y =
            lo * (1 - Math.pow(f, 0.4)) +
            20 * Math.sin(k / 88 + i * 3 + j) +
            12 * Math.cos(k / 49) +
            rand() * 19
          if (rand() < 0.153) vine(k, y - 6, rand() * 259 * (1 - f * 0.62) + 23, ink)
          if (rand() < 0.26)
            poly(
              [
                [k - 13, y - 14],
                [k + 10, y - 8],
                [k - 3, y + rand() * 80],
              ],
              ink,
            )
          brush(k, y, 12 + rand() * 23, ink)
          edge.push([k, y])
        }
        edge.push([0, lo])
        poly(edge, ink)
      }
      const wall: XY[] = []
      const pts: XY[] = [
        [0, 0],
        [190, 0],
        [141, 163],
        [92, 296],
        [69, 499],
        [116, 639],
        [85, 730],
        [167, 871],
        [219, 1080],
        [0, 1080],
      ]
      for (let j = 0; j < pts.length - 1; j++) broken(pts[j], pts[j + 1], 64, wall)
      const shade = gradient(0, 960, '#0a3041', '#104550', '#092b3c')
      poly(wall, shade)
      for (let j = 9; j < wall.length; j += 2) {
        const [x, y] = wall[j]
        if (y > 718 || y < 245 || rand() < 0.24) brush(x, y, rand() * 45 + 5, shade)
      }
      for (let j = 0; j < 22; j++) {
        const x = rand() * 118,
          y = rand() * 674 + 126
        vine(x, y, rand() * 164, '#0a3940')
      }
      for (let j = 0; j < 160; j++) {
        const x = rand() * 460
        const y = 1070 - Math.pow(1 - x / 460, 2) * 173 + rand() * 130
        brush(x, y, rand() * 75 + 45, '#07283a')
      }
      for (let j = 0; j < 17; j++) {
        const x = rand() * 288 - 25,
          y = 1080 - 232 * Math.pow(1 - x / 288, 2) + rand() * 135
        for (let k = 0; k < 18; k++) {
          const a = rand() * 4 - 2
          leaf(
            x,
            y,
            Math.PI + a,
            rand() * 124 + 31,
            rand() * 43 + 7,
            ['#061f31', '#0b3541', '#10504c', '#0f5050'][Math.floor(rand() * 4)],
          )
        }
      }
      // split palm leaves framing the skylight
      for (let k = 0; k < 6; k++) {
        const x = rand() * 130 - 74,
          y = k > 2 ? 884 + rand() * 223 : rand() * 224 - 96
        const l = 148 + rand() * 164,
          ink = k % 2 ? '#092833' : '#0d3e40'
        for (let j = 0; j < 16; j++) {
          const f = j / 16,
            s = Math.sin(f * Math.PI)
          const yy = y - 163 * f + 187 * f * f
          leaf(x + l * f, yy, 0.04 - 1.25 * f, (125 + 39 * rand()) * s + 16, 13 * s + 6, ink)
          leaf(x + l * f, yy, 3.58 + 0.91 * f, (56 + 49 * rand()) * s + 14, 12 * s + 6, ink)
          oval(x + l * f, yy, 13, 7, ink)
        }
      }
    })
  for (let i = 0; i < 2; i++)
    mirror(i, () => {
      c.scale(sx, 1)
      for (let j = 0; j < 300; j++) {
        const x = rand() * 456 - 70,
          y = 1080 - 292 * Math.pow(1 - x / 426, 2) + rand() * 166
        leaf(
          x,
          y,
          Math.PI + rand() * 2 + 0.4,
          rand() * 161 + 31,
          rand() * 47 + 14,
          ['#061e2c', '#0a2a32', '#0c393c', '#0c4545'][Math.floor(rand() * 4)],
        )
      }
      for (let j = 0; j < 48; j++) {
        const x = rand() * 360,
          y = 88 - (124 * x) / 360
        for (let k = 0; k < 7; k++)
          leaf(x, y, rand() * 2.6 - 1.74, 12 + rand() * 77, 14 + rand() * 19, '#082b33')
      }
    })
  return canvas
}
