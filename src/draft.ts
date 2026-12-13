import * as T from 'three'
import { v } from './world'

export const pi = Math.PI
export function rng(seed: number) {
  return () => ((seed = (Math.imul(1664525, seed) + 1013904223) | 0) >>> 0) / 4294967296
}
const unit = new T.BoxGeometry()
const ball = new T.SphereGeometry(1, 12, 9)
const gem = new T.IcosahedronGeometry(1)
const bud = new T.DodecahedronGeometry(1)
const cans = new Map<string, T.BufferGeometry>()
const e = new T.Euler()
const q = new T.Quaternion()
const mat = new T.Matrix4()
const local = new T.Matrix4()
const nm = new T.Matrix3()
const cp = v(),
  cn = v(),
  up = v(0, 1, 0)
const colors = new Map<string, T.Color>()
export type Paint = string | T.Color
export function color(c: Paint) {
  if (typeof c !== 'string') return c
  if (!colors.has(c)) colors.set(c, new T.Color(c))
  return colors.get(c)!
}
export const mix = (c: Paint, to: Paint, t: number) => color(c).clone().lerp(color(to), t)
export const gold = '#ffb538',
  amber = '#ce621b',
  lemon = '#ffea82',
  ivory = '#fff1ca',
  sand = '#ffbe73',
  plum = '#71293f'
export const tile = '#0da6a2',
  mint = '#60e0c3',
  sea = '#135568',
  sky = '#4abce8',
  red = '#eb453a',
  rose = '#fc8283'
export const dark = '#192939',
  pine = '#105451'
const metals = new Set([gold, amber, lemon])
export class Draft {
  private positions: number[] = []
  private normals: number[] = []
  private paints: number[] = []
  private metals: number[] = []
  private indices: number[] = []
  private matrix = new T.Matrix4()
  get empty() {
    return !this.positions.length
  }
  transform(m: T.Matrix4, draw: () => void) {
    const prev = this.matrix
    this.matrix = prev.clone().multiply(m)
    draw()
    this.matrix = prev
  }
  at(x: number, y: number, z: number, draw: () => void, ry = 0, rx = 0, rz = 0, scale = 1) {
    this.transform(
      new T.Matrix4().compose(v(x, y, z), q.setFromEuler(e.set(rx, ry, rz, 'YXZ')), v(scale, scale, scale)),
      draw,
    )
  }
  frame(origin: T.Vector3, y: T.Vector3, z: T.Vector3, draw: () => void) {
    this.transform(new T.Matrix4().makeBasis(y.clone().cross(z), y, z).setPosition(origin), draw)
  }
  add(geo: T.BufferGeometry, c: Paint, x = 0, y = 0, z = 0, w = 1, h = 1, d = 1, rot?: T.Quaternion) {
    const idx = this.positions.length / 3
    const p = geo.getAttribute('position'),
      n = geo.getAttribute('normal')
    const co = color(c),
      metal = typeof c === 'string' && metals.has(c) ? 1 : 0
    if (geo.index) {
      const ind = geo.index.array
      for (let i = 0; i < ind.length; i++) this.indices.push(idx + ind[i])
    } else for (let i = 0; i < p.count; i++) this.indices.push(idx + i)
    mat.makeScale(w, h, d)
    if (rot) mat.premultiply(local.makeRotationFromQuaternion(rot))
    mat.setPosition(x, y, z).premultiply(this.matrix)
    nm.getNormalMatrix(mat)
    for (let i = 0; i < p.count; i++) {
      cp.fromBufferAttribute(p, i).applyMatrix4(mat)
      cn.fromBufferAttribute(n, i).applyMatrix3(nm).normalize()
      this.positions.push(cp.x, cp.y, cp.z)
      this.normals.push(cn.x, cn.y, cn.z)
      this.paints.push(co.r, co.g, co.b)
      this.metals.push(metal)
    }
  }
  box(x: number, y: number, z: number, w: number, h: number, d: number, c: Paint, ry = 0, rx = 0, rz = 0) {
    this.add(unit, c, x, y, z, w, h, d, q.setFromEuler(e.set(rx, ry, rz, 'YXZ')))
  }
  orb(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: Paint,
    facets = 0,
    rz = 0,
    rx = 0,
    ry = 0,
  ) {
    this.add(
      facets === 1 ? gem : facets === 2 ? bud : ball,
      c,
      x,
      y,
      z,
      w,
      h,
      d,
      q.setFromEuler(e.set(rx, ry, rz, 'YXZ')),
    )
  }
  can(x: number, y: number, z: number, t: number, b: number, h: number, c: Paint, n = 12, ry = 0) {
    const size = Math.max(t, b)
    const key = n + ':' + (t / size).toFixed(3) + ':' + (b / size).toFixed(3)
    if (!cans.has(key)) cans.set(key, new T.CylinderGeometry(t / size, b / size, 1, n, 1, false, pi / n))
    this.add(cans.get(key)!, c, x, y, z, size, h, size, q.setFromAxisAngle(up, ry))
  }
  ring(x: number, y: number, z: number, r: number, t: number, c: Paint, rx = 0, ry = 0, n = 24) {
    const key = 'ring' + r + ':' + t + ':' + n
    if (!cans.has(key)) cans.set(key, new T.TorusGeometry(r, t, 5, n))
    this.add(cans.get(key)!, c, x, y, z, 1, 1, 1, q.setFromEuler(e.set(rx, ry, 0, 'YXZ')))
  }
  line(a: T.Vector3, b: T.Vector3, r: number, c: Paint, r2 = r, n = 6) {
    const delta = b.clone().sub(a),
      len = delta.length()
    const key = 'line' + n + ':' + (r2 / r).toFixed(2)
    if (!cans.has(key)) cans.set(key, new T.CylinderGeometry(r2 / r, 1, 1, n))
    this.add(
      cans.get(key)!,
      c,
      (a.x + b.x) / 2,
      (a.y + b.y) / 2,
      (a.z + b.z) / 2,
      r,
      len,
      r,
      q.setFromUnitVectors(up, delta.normalize()),
    )
  }
  shape(s: T.Shape, depth: number, c: Paint, x = 0, y = 0, z = 0, ry = 0, rx = 0) {
    const geo = new T.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 12 })
    this.add(geo, c, x, y, z, 1, 1, 1, q.setFromEuler(e.set(rx, ry, 0, 'YXZ')))
    geo.dispose()
  }
  finish(material: T.Material) {
    const geometry = new T.BufferGeometry()
    geometry.setAttribute('position', new T.Float32BufferAttribute(this.positions, 3))
    geometry.setAttribute('normal', new T.Float32BufferAttribute(this.normals, 3))
    geometry.setAttribute('color', new T.Float32BufferAttribute(this.paints, 3))
    geometry.setAttribute('gilt', new T.Float32BufferAttribute(this.metals, 1))
    geometry.setIndex(this.indices)
    const mesh = new T.Mesh(geometry, material)
    mesh.castShadow = mesh.receiveShadow = true
    return mesh
  }
}
