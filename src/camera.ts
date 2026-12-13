import * as T from 'three'
import { v, axes, center, type Level, type Face, type Route } from './world'
import { basis } from './temple'
import { pi } from './draft'
const quart = pi / 2
const rad = pi / 180
const damp = T.MathUtils.damp
const clamp = T.MathUtils.clamp
const q = new T.Quaternion()

export class Orbit {
  private ortho = new T.OrthographicCamera()
  private lens = new T.PerspectiveCamera()
  camera: T.PerspectiveCamera | T.OrthographicCamera = this.ortho
  private orientation = new T.Quaternion()
  private orbit = 0
  private elevation = 0
  private perspective = 0
  private distance = 23
  private framing: { p: T.Vector3; r: number }[] = []
  private yaw = 0
  private zoom = 1
  private focus = v()
  private goal = v()
  private elevationGoal = 0
  private rolling = false
  dragging = false
  face: Face = 'top'
  level!: Level
  still = true
  get rotation() {
    return this.orbit
  }
  get scale() {
    return this.distance
  }
  get quarter() {
    return Math.round(this.yaw / quart)
  }
  get front() {
    return v(0, 0, 1)
      .applyMatrix4(basis(this.face))
      .applyAxisAngle(axes[this.face], this.level.angle * rad + this.orbit)
  }
  fit(level: Level) {
    this.level = level
    this.face = 'top'
    this.yaw = this.orbit = 0
    this.elevation = this.elevationGoal = level.pitch * rad
    this.perspective = 0
    this.zoom = 1
    this.dragging = false
    this.orientation.identity()
    this.rolling = false
    this.framing = []
    for (const [id, data] of Object.entries(level.blocks)) {
      const p = center(level, id),
        decor = data[3]
      this.framing.push({ p, r: 1.73 })
      const h =
        decor === 'spire'
          ? 6.08
          : decor === 'clock'
            ? 6.53
            : decor === 'tree'
              ? 3.87
              : decor === 'shrine'
                ? 4.79
                : decor === 'pillar'
                  ? -3.61
                  : 0
      if (h) this.framing.push({ p: p.clone().add(v(0, h)), r: 0.37 })
      if (decor === 'bloom' || decor === 'palm')
        this.framing.push({ p: p.clone().add(v(-1.45, 2.48, -0.5)), r: 1.78 })
    }
    for (const [id, f] of level.lamps)
      this.framing.push({ p: center(level, id).addScaledVector(axes[f], 2.38), r: 0.48 })
    this.update(1, true)
  }
  shift(f: Face) {
    this.face = f
    this.rolling = true
    this.orbit = Math.atan2(Math.sin(this.orbit), Math.cos(this.orbit))
    this.yaw = 0
    this.elevationGoal = this.level.pitch * rad
  }
  rotate(direction: number) {
    this.yaw = (this.quarter + direction) * quart
    this.elevationGoal = this.level.pitch * rad
  }
  drag(dx: number, dy: number) {
    this.dragging = true
    this.yaw -= (dx * 5.55) / Math.min(innerWidth, innerHeight)
    this.elevationGoal = clamp(this.elevationGoal + dy * 0.0055, -1.22, 1.28)
  }
  release() {
    this.dragging = false
    if (Math.abs(this.quarter * quart - this.yaw) < 0.28) this.yaw = this.quarter * quart
    this.elevationGoal = this.level.pitch * rad
  }
  magnify(factor: number) {
    this.zoom = clamp(this.zoom * factor, 0.68, 2.1)
  }
  aligned(edge: Route) {
    if (edge.align === undefined) return true
    return (
      this.face === edge.face &&
      Math.cos(this.orbit - quart * edge.align) > 0.9999 &&
      Math.cos(this.yaw - this.orbit) > 0.9999 &&
      Math.abs(this.elevation - this.level.pitch * rad) < 0.012 &&
      this.perspective < 0.002 &&
      !this.rolling
    )
  }
  turns(edge: Route) {
    return (((edge.align! - this.quarter) % 4) + 4) % 4
  }
  private framingTarget(pose: T.Quaternion) {
    const portrait = innerWidth <= 780 && innerHeight >= innerWidth
    const aspect = innerWidth / innerHeight
    const top = portrait ? 0.127 : 0.055
    let bottom = portrait ? 1 - (0.12 + 86 / innerHeight) : 1 - Math.max(0.157, 113 / innerHeight)
    if (innerHeight <= 570 && !portrait) bottom = 1 - 66 / innerHeight
    let minX = Infinity,
      minY = Infinity,
      maxX = -Infinity,
      maxY = -Infinity
    const inv = pose.clone().invert()
    for (const { p, r } of this.framing) {
      const vec = p.clone().applyQuaternion(inv)
      minX = Math.min(minX, vec.x - r)
      maxX = Math.max(maxX, vec.x + r)
      minY = Math.min(minY, vec.y - r)
      maxY = Math.max(maxY, vec.y + r)
    }
    const w = maxX - minX,
      h = maxY - minY
    const dist = Math.max(h / (bottom - top), w / (aspect * (portrait ? 0.907 : 0.898)))
    const focus = v(
      (maxX + minX) * 0.5,
      (maxY + minY) * 0.5 + dist * ((top + bottom) * 0.5 - 0.5),
      0,
    ).applyQuaternion(pose)
    this.goal.copy(focus)
    return dist / this.zoom
  }
  update(dt: number, instant = false) {
    const k = instant ? 1 : 1 - Math.exp(-dt * (this.dragging ? 19 : 8.7))
    const base = q.setFromRotationMatrix(basis(this.face))
    const flatTurn = this.orientation.angleTo(base)
    this.still =
      !this.dragging &&
      flatTurn < 0.001 &&
      Math.abs(this.orbit - this.yaw) < 0.001 &&
      Math.abs(this.elevation - this.elevationGoal) < 0.001
    this.orbit = T.MathUtils.lerp(this.orbit, this.yaw, k)
    this.elevation = T.MathUtils.lerp(this.elevation, this.elevationGoal, k)
    if (Math.abs(this.orbit - this.yaw) < 0.001) this.orbit = this.yaw
    this.orientation.slerp(base, instant ? 1 : this.rolling ? 1 - Math.exp(-5.71 * dt) : k)
    if (flatTurn < 0.008) {
      this.rolling = false
      this.orientation.copy(base)
    }
    this.perspective = damp(this.perspective, this.dragging ? 0.91 : this.rolling ? 0.57 : 0, 9, dt)
    if (this.perspective < 0.002) this.perspective = 0
    // Pose the rig independently of the lens so changing projection preserves scale.
    const pose = this.orientation
      .clone()
      .multiply(q.setFromEuler(new T.Euler(-this.elevation, this.level.angle * rad + this.orbit, 0, 'YXZ')))
    const want = this.framingTarget(pose)
    this.still =
      this.still &&
      Math.abs(this.distance - want) < 0.009 &&
      this.focus.distanceTo(this.goal) < 0.008 &&
      this.perspective === 0
    this.distance = T.MathUtils.lerp(this.distance, want, k)
    this.focus.lerp(this.goal, k)
    const h = this.distance,
      w = (h * innerWidth) / innerHeight
    const z = this.perspective > 0 ? Math.max(16, h * 1.38) / this.perspective : 46
    if (!this.perspective) {
      this.camera = this.ortho
      Object.assign(this.ortho, { left: -w / 2, right: w / 2, top: h / 2, bottom: -h / 2 })
    } else {
      this.camera = this.lens
      this.lens.aspect = w / h
      this.lens.fov = (2 * Math.atan(h / (2 * z))) / rad
    }
    this.camera.near = Math.max(0.1, z - 29)
    this.camera.far = z + 48
    this.camera.position.copy(v(0, 0, z).applyQuaternion(pose).add(this.focus))
    this.camera.quaternion.copy(pose)
    this.camera.updateMatrixWorld()
    this.camera.updateProjectionMatrix()
  }
  screen(at: T.Vector3) {
    const p = at.clone().project(this.camera)
    return new T.Vector2((p.x + 1) * innerWidth * 0.5, (1 - p.y) * innerHeight * 0.5)
  }
}
