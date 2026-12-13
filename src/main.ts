import './style.css'
import * as T from 'three'
import { initUI, el, modal, icon, instructions, complete, choose, dismiss, message, setHUD } from './ui'
import { traveler } from './traveler'
import { Painter } from './render'
import { temple, pelita, basis, satellite } from './temple'
import { levels, axes, center, frame, v, type Route, type Level } from './world'
import { lighting, time, masonry, pool, fall } from './materials'
import { motion, orientation, start, foot, same, passages, routeTo, type Spot, type Step } from './navigation'
import { Gamelan } from './audio'
import { Orbit } from './camera'

const painter = new Painter()
const canvas = painter.renderer.domElement
initUI()
const music = new Gamelan()
const orbit = new Orbit()
const scene = new T.Scene()
lighting(scene)
const player = traveler()
const statue = satellite(182, true),
  tree = satellite(62)
statue.castShadow = tree.castShadow = false
scene.add(player.g, statue, tree)
function marker(className: string) {
  const mark = document.createElement('i')
  mark.className = 'marker ' + className
  el('markers').appendChild(mark)
  return mark
}
const hoverRing = new T.Mesh(
  new T.TorusGeometry(0.735, 0.035, 6, 40),
  new T.MeshBasicMaterial({
    color: '#fffcd5',
    transparent: true,
    opacity: 0.91,
    depthTest: false,
    depthWrite: false,
  }),
)
hoverRing.renderOrder = 5
hoverRing.visible = false
scene.add(hoverRing)
function hover(goal?: Spot) {
  hoverRing.visible = !!goal
  if (!goal) return
  hoverRing.quaternion.setFromUnitVectors(axes.south, axes[goal.face])
  hoverRing.position.copy(foot(level, goal)).addScaledVector(axes[goal.face], 0.044)
}
const playerMark = marker('traveler')
const hintMark = marker('go')
let index = 0,
  level: Level,
  board: ReturnType<typeof temple>
let lamps: (ReturnType<typeof pelita> & { spot: Spot; lit: number; offset: number })[] = []
let spot: Spot = start
let active: ReturnType<typeof motion> | undefined
let steps: Step[] = []
let intent: Spot | undefined
let queuedTurn = false
let hintSpot: Spot | undefined
let waiting: Route | undefined
const joined = new Set<Route>()
const open = (edge: Route) => edge.align === undefined || joined.has(edge)
let elapsed = 0,
  walk = 0,
  visualTime = 0
let completeAt = Infinity,
  flashUntil = 0
let done: number[] = []
try {
  const saved = JSON.parse(localStorage.getItem('tangga:finished') || '[]')
  if (Array.isArray(saved)) done = levels.map((_, i) => i).filter((i) => saved.includes(i))
  music.muted = localStorage.getItem('tangga:mute') === 'yes'
} catch {
  /* Storage is optional in private browsing. */
}
const save = (key: string, val: string) => {
  try {
    localStorage.setItem('tangga:' + key, val)
  } catch {
    /* temporary session */
  }
}

function dispose(root: T.Object3D) {
  scene.remove(root)
  root.traverse((o) => {
    if (o instanceof T.Mesh || o instanceof T.Points || o instanceof T.Sprite) {
      if (o instanceof T.Mesh || o instanceof T.Points) o.geometry.dispose()
      if (![masonry, pool, fall].includes(o.material)) o.material.dispose()
    }
  })
}

function load(i: number) {
  dismiss()
  hover()
  message()
  if (board) dispose(board.group)
  active = undefined
  steps = []
  intent = hintSpot = waiting = undefined
  queuedTurn = false
  index = i
  level = levels[index]
  board = temple(level)
  scene.add(board.group)
  lamps = level.lamps.map(([id, face]) => {
    const l = pelita()
    l.g.quaternion.setFromRotationMatrix(basis(face))
    l.g.position.copy(center(level, id)).addScaledVector(axes[face], 1.147)
    board.group.add(l.g)
    return { ...l, spot: { id, face }, lit: 0, offset: 0 }
  })
  spot = start
  completeAt = Infinity
  orbit.fit(level)
  player.g.position.copy(foot(level, spot))
  player.g.quaternion.copy(orientation(axes.top, orbit.front.applyAxisAngle(axes.top, 0.21)))
  joined.clear()
  setHUD(
    index,
    lamps.map(() => false),
  )
  painter.resize(level.sun)
  painter.renderer.shadowMap.needsUpdate = true
  el('shift').classList.toggle(
    'available',
    passages(level, spot).some((s) => !s.link),
  )
  hintMark.hidden = true
}

function light() {
  const l = lamps.find((item) => !item.lit && same(item.spot, spot))
  if (!l) return
  l.lit = visualTime
  flashUntil = visualTime + 1.34
  const count = lamps.filter((x) => x.lit).length
  music.play([count - 1, count + 1, count + 3, count + 6], 0.094)
  setHUD(
    index,
    lamps.map((l) => !!l.lit),
  )
  if (count === lamps.length) {
    steps = []
    intent = undefined
    completeAt = visualTime + 1.25
    if (!done.includes(index)) done.push(index)
    save('finished', JSON.stringify(done))
    music.play([0, 2, 3, 5, 6, 7, 8, 10], 0.157, 0.71)
  }
}

function alignText(edge: Route) {
  const turns = orbit.turns(edge)
  return turns === 0
    ? 'Turn until the two ends meet.'
    : `Rotate ${turns === 3 ? 'left' : 'right'}${turns === 2 ? ' twice' : ''} to join the path.`
}
function nearest() {
  const unlit = lamps.filter((l) => !l.lit)
  const options = unlit.map((l) => ({ goal: l.spot, path: routeTo(level, spot, l.spot, open) }))
  return options.sort((a, b) => a.path.length - b.path.length)[0]
}
function hint() {
  const next = nearest()
  if (!next) return
  const step = steps[0] || next.path[0]
  if (active) {
    message('Finish this walk to see the next move.')
    return
  }
  hintSpot = step.to
  if (!step.link) message('Shift gravity here to reach the next face.', 5000)
  else if (!open(step.link)) message(alignText(step.link), 5200)
  else message('Walk to the gold diamond.', 4800)
}

function proceed() {
  active = undefined
  if (completeAt !== Infinity) return
  const turn = passages(level, spot).find((s) => !s.link)
  el('shift').classList.toggle('available', !!turn)
  const step = steps[0]
  if (!step) {
    waiting = undefined
    intent = undefined
    if (queuedTurn) shift()
    return
  }
  if (!step.link && !queuedTurn) {
    message('Shift gravity to turn the corner.', 4300)
    return
  }
  if (step.link && !open(step.link)) {
    waiting = step.link
    queuedTurn = false
    message('Rotate until the floating path lines up.', 5400)
    return
  }
  waiting = undefined
  message()
  if (!step.link) {
    queuedTurn = false
    music.play([0, 3, 4, 7], 0.125)
  }
  active = motion(level, steps.shift()!)
  elapsed = 0
}
function go(goal: Spot) {
  if (completeAt !== Infinity) return
  hover()
  if (active) {
    // A second tap can redirect the traveler at the next safe landing.
    intent = goal
    steps = routeTo(level, active.step.to, goal, open)
    hintSpot = undefined
    queuedTurn = false
    return
  }
  hintSpot = undefined
  queuedTurn = false
  if (same(spot, goal)) {
    if (passages(level, spot).some((s) => !s.link)) shift()
    else message('Choose another path or a pelita.')
    return
  }
  waiting = undefined
  intent = goal
  steps = routeTo(level, spot, goal, open)
  music.play([2], 0, 0.37)
  proceed()
}
function shift() {
  if (completeAt !== Infinity) return
  hintSpot = undefined
  if (waiting) {
    message(alignText(waiting))
    return
  }
  queuedTurn = true
  if (active) return
  const immediate = passages(level, spot).find((s) => !s.link)
  if (steps.some((s) => !s.link) && intent) {
    proceed()
    return
  }
  if (immediate) {
    steps = [immediate]
    proceed()
    return
  }
  const possible = Array.from(board.faces)
    .filter(([, faces]) => faces.has(spot.face) && faces.size > 1)
    .map(([id, faces]) =>
      routeTo(level, spot, { id, face: [...faces].find((face) => face !== spot.face)! }, open),
    )
  const byDistance = (a: Step[], b: Step[]) => a.length - b.length
  steps = possible.sort(byDistance)[0]
  if (steps) proceed()
  else {
    steps = []
    queuedTurn = false
    message('Walk to a golden turn first.')
  }
}

function updateWalker(dt: number) {
  if (active) {
    elapsed += dt
    walk += dt * 18
    const t = Math.min(1, elapsed / active.duration)
    const { p, up, dir } = active.sample(t)
    player.g.position.copy(p)
    player.g.quaternion.slerp(orientation(up, dir), 1 - Math.exp(-dt * 17))
    const step = active.step
    if (!step.link && t > 0.36 && orbit.face !== step.to.face) orbit.shift(step.to.face)
    if (t === 1) {
      spot = step.to
      player.g.position.copy(foot(level, spot))
      active = undefined
      light()
      proceed()
    }
  } else {
    player.g.quaternion.slerp(
      orientation(axes[spot.face], orbit.front.applyAxisAngle(axes[spot.face], 0.185)),
      1 - Math.exp(-dt * 5),
    )
  }
  player.animate(visualTime, walk, !!active)
  const high = player.g.position
    .clone()
    .addScaledVector(
      v(0, 1, 0).applyQuaternion(player.g.quaternion),
      2.41 + 0.082 * Math.cos(visualTime * 2.21),
    )
  placeMarker(playerMark, high)
  playerMark.hidden = !!active || completeAt !== Infinity
  hintMark.hidden = !hintSpot
  if (hintSpot) placeMarker(hintMark, foot(level, hintSpot).addScaledVector(axes[hintSpot.face], 2.37))
}
function placeMarker(el: HTMLElement, at: T.Vector3) {
  const p = orbit.screen(at)
  el.style.transform = `translate(${p.x}px,${p.y}px)`
}

function updateWorld(dt: number) {
  for (const lamp of lamps) {
    const { g, aura, fire, halo, flame, ring, spot: s, lit } = lamp
    const hover = 0.056 * Math.cos(visualTime * 2.41 + s.id.charCodeAt(0))
    lamp.offset = T.MathUtils.damp(lamp.offset, lit && same(spot, s) ? 1 : 0, 9, dt)
    const side = orbit.front.cross(axes[s.face]).normalize()
    g.position
      .copy(center(level, s.id))
      .addScaledVector(axes[s.face], 1.17 + hover)
      .addScaledVector(side, 0.72 * lamp.offset)
    g.scale.setScalar(1 - 0.34 * lamp.offset)
    fire.scale.y = (lit ? 1.62 : 0.55) + 0.075 * Math.sin(visualTime * 7.35)
    fire.rotation.z = 0.136 * Math.sin(visualTime * 5.12)
    halo.material.opacity = lit ? 1 : 0.29
    flame.material.color.set(lit ? '#fffee2' : '#ffc034')
    aura.material.opacity = lit ? 1 : 0.685 + hover * 1.4
    aura.scale.setScalar(lit ? 4.17 : 2.26)
    lamp.age.value = lit ? visualTime - lit : -1
    ring.visible = !!lit && lamp.age.value < 0.57
    if (lit) {
      const a = visualTime - lit
      ring.scale.setScalar(0.73 + Math.min(1.92, a * 3.4))
      ring.material.transparent = true
      ring.material.opacity = Math.max(0, 1 - a * 1.87)
    }
  }
  const wide = innerWidth / innerHeight > (index === 0 ? 1.37 : 1.61)
  const tall = innerWidth / innerHeight < 0.56 && index === 0
  const dist = orbit.scale
  const screenWidth = (dist * innerWidth) / innerHeight
  for (const [item, sign, scale] of [
    [statue, 1, 0.043],
    [tree, -1, 0.028],
  ] as const) {
    item.visible = wide || (tall && sign === 1)
    if (!item.visible) continue
    const local = v(
      (sign * 0.348 - 0.016 * Math.sin(orbit.rotation)) * screenWidth,
      dist * ((sign === 1 ? 0.05 : -0.16) + Math.sin(visualTime * 0.6 + sign) * 0.007),
      -10,
    )
    if (tall) local.set(screenWidth * 0.307, dist * 0.238, -9)
    item.position
      .copy(orbit.camera.position)
      .add(local.applyQuaternion(orbit.camera.quaternion))
      .addScaledVector(v(0, 0, -1).applyQuaternion(orbit.camera.quaternion), orbit.camera.far - 48)
    item.scale.setScalar(dist * scale * (tall ? 0.44 : 0.91))
    item.quaternion
      .copy(orbit.camera.quaternion)
      .multiply(new T.Quaternion().setFromEuler(new T.Euler(0.37, -0.48, 0, 'XYZ')))
  }
  for (const { edge, part } of board.illusions) {
    if (open(edge) || !orbit.aligned(edge)) continue
    // The offset is parallel to the view ray. Sliding the span along that
    // ray in orthographic projection makes the join invisible on screen.
    joined.add(edge)
    part.position.set(0, 0, 0)
    part.castShadow = true
    painter.renderer.shadowMap.needsUpdate = true
    music.play([0, 4, 7], 0.108)
    if (waiting === edge) proceed()
    if (!modal()) message('Path aligned', 1450)
  }
}

function playFrame(dt: number) {
  if (!modal()) {
    visualTime += dt
    time.value = visualTime
    orbit.update(dt)
    updateWalker(dt)
    updateWorld(dt)
    if (visualTime >= completeAt) {
      completeAt = Infinity
      complete(index, done, load, select)
    }
  }
  painter.paint(scene, orbit.camera, orbit.rotation)
}

function select() {
  choose(index, done, (i) => {
    if (i === index && lamps.some((l) => !l.lit)) dismiss()
    else load(i)
  })
}
function help() {
  instructions(index, hint)
}
function turn(direction: number) {
  music.play([direction > 0 ? 4 : 2], 0, 0.38)
  orbit.rotate(direction)
  if (waiting && orbit.turns(waiting) !== 0) message('Keep turning to align the path.')
}

function hitTest(x: number, y: number) {
  const pos = new T.Vector2(x, y),
    best: { score: number; spot?: Spot } = { score: Infinity }
  const unit = innerHeight / orbit.scale
  function offer(p: T.Vector3, point: Spot, weight: number, radius: number) {
    const dist = orbit.screen(p).distanceTo(pos)
    if (dist > Math.max(18, unit * radius)) return
    const score = dist / Math.max(18, unit * radius) + weight
    if (score < best.score) {
      best.score = score
      best.spot = point
    }
  }
  for (const l of lamps) {
    for (const h of [0, 0.6, 1.2, 1.56])
      offer(l.g.position.clone().addScaledVector(axes[l.spot.face], h), l.spot, l.lit ? 0.17 : -0.36, 0.855)
  }
  for (const [id, faces] of board.faces) {
    for (const face of faces) {
      const goal = { id, face }
      offer(foot(level, goal), goal, face === spot.face ? -0.055 : 0.224, 1.13)
      const h = level.blocks[id][3]
      if (h === 'clock' || h === 'spire' || h === 'shrine')
        offer(center(level, id).add(v(0, 2)), goal, 0.36, 0.85)
    }
  }
  for (const edge of level.links) {
    const { start, end } = frame(level, edge)
    const delta = board.illusions.find((i) => i.edge === edge && !open(edge))?.offset || v()
    const a = { id: edge.a, face: edge.face },
      b = { id: edge.b, face: edge.face }
    for (let j = 0; j <= 18; j++) {
      const target = same(a, spot) ? b : same(b, spot) ? a : j < 9 ? a : b
      offer(
        start
          .clone()
          .lerp(end, j / 18)
          .add(delta),
        target,
        edge.face === spot.face ? 0.046 : 0.23,
        0.99,
      )
    }
  }
  return best.spot
}

let pointer = new T.Vector2(),
  hold = false,
  moved = false
const touches = new Map<number, T.Vector2>()
let pinch = 0
const fingerDistance = () => [...touches.values()][0].distanceTo([...touches.values()][1])
canvas.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return
  hover()
  canvas.setPointerCapture(e.pointerId)
  touches.set(e.pointerId, new T.Vector2(e.clientX, e.clientY))
  hold = true
  moved = touches.size > 1
  pointer.set(e.clientX, e.clientY)
  if (moved) pinch = fingerDistance()
})
canvas.addEventListener('pointerleave', () => hover())
canvas.addEventListener('pointermove', (e) => {
  if (!hold) {
    const goal = hitTest(e.clientX, e.clientY)
    if (e.pointerType === 'mouse') hover(goal)
    canvas.style.cursor = goal ? 'pointer' : 'grab'
    return
  }
  touches.get(e.pointerId)?.set(e.clientX, e.clientY)
  if (touches.size > 1) {
    const dist = fingerDistance()
    if (pinch && dist) orbit.magnify(dist / pinch)
    pinch = dist
    return
  }
  const dx = e.clientX - pointer.x,
    dy = e.clientY - pointer.y
  if (moved || Math.hypot(dx, dy) > 5) {
    moved = true
    canvas.style.cursor = 'grabbing'
    orbit.drag(dx, dy)
    pointer.set(e.clientX, e.clientY)
  }
})
function release(e: PointerEvent) {
  if (!touches.delete(e.pointerId)) return
  if (touches.size > 0) {
    pointer.copy([...touches.values()][0])
    return
  }
  hold = false
  canvas.style.cursor = 'grab'
  if (moved) orbit.release()
  else if (e.type === 'pointerup') {
    const goal = hitTest(e.clientX, e.clientY)
    if (goal) go(goal)
    else message('Select a lamp or path to walk there.', 2300)
  }
}
canvas.addEventListener('pointerup', release)
canvas.addEventListener('pointercancel', release)
canvas.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault()
    orbit.magnify(Math.exp(-e.deltaY * 0.00086))
  },
  { passive: false },
)
function toggleSound() {
  const m = music.muted,
    b = el('sound')
  b.innerHTML = icon(m ? 'muted' : 'sound')
  b.title = m ? 'Enable sound' : 'Mute sound'
  b.setAttribute('aria-label', b.title)
  b.setAttribute('aria-pressed', String(!m))
}
toggleSound()
async function fullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch {
    message('Full screen is unavailable in this window.')
  }
}
document.addEventListener('fullscreenchange', () => {
  const b = el('expand')
  b.innerHTML = icon(document.fullscreenElement ? 'shrink' : 'expand')
  b.title = document.fullscreenElement ? 'Exit full screen' : 'Full screen'
  b.setAttribute('aria-label', b.title)
})
if (!document.fullscreenEnabled) el('expand').style.display = 'none'
el('levels').onclick = select
el('lamps').onclick = (e) => {
  const chosen = (e.target as Element).closest<HTMLButtonElement>('[data-lamp]')
  if (chosen) go(lamps[Number(chosen.dataset.lamp)].spot)
}
el('sound').onclick = () => {
  music.toggle()
  toggleSound()
  save('mute', music.muted ? 'yes' : 'no')
}
el('help').onclick = help
el('reset').onclick = () => {
  music.play([4, 2, 0])
  load(index)
}
el('expand').onclick = fullscreen
el('shift').onclick = shift
el('left').onclick = () => turn(-1)
el('right').onclick = () => turn(1)
let keyboardFocus = false
document.addEventListener(
  'pointerdown',
  () => {
    keyboardFocus = false
    music.unlock()
  },
  { capture: true },
)
document.addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || e.repeat) return
  music.unlock()
  if (e.key === 'Tab') keyboardFocus = true
  if (modal()) return
  if (
    e.key === ' ' &&
    e.target instanceof HTMLButtonElement &&
    e.target.matches(':focus-visible') &&
    keyboardFocus
  )
    return
  const key = e.key.toLowerCase()
  if (lamps[Number(key) - 1]) go(lamps[Number(key) - 1].spot)
  const actions: Record<string, () => void> = {
    q: () => turn(-1),
    arrowleft: () => turn(-1),
    e: () => turn(1),
    arrowright: () => turn(1),
    h: help,
    r: () => load(index),
    f: fullscreen,
    ' ': shift,
    '?': help,
    m: () => el('sound').click(),
    l: select,
    '+': () => orbit.magnify(1.14),
    '-': () => orbit.magnify(0.875),
  }
  if (actions[key]) {
    e.preventDefault()
    actions[key]()
  }
})
let sizing = 0
window.addEventListener('resize', () => {
  clearTimeout(sizing)
  sizing = window.setTimeout(() => {
    painter.resize(level.sun)
    orbit.update(1, true)
  }, 100)
})

load(0)
let last = 0
function animate(t: number) {
  requestAnimationFrame(animate)
  if (document.hidden || !painter.ready()) return
  const moving = !!active || !orbit.still || visualTime < flashUntil
  if (t - last < (modal() ? 250 : painter.software && !moving ? 145 : 13)) return
  const dt = last ? Math.min(0.26, (t - last) * 0.001) : 0.016
  last = t
  painter.quality(moving)
  playFrame(dt)
}
requestAnimationFrame(animate)
