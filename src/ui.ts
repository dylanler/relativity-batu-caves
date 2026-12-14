import { levels } from './world'
import { rng } from './draft'

const icons = {
  sound: '<path d="M11 4 5.8 8H3v8h2.8L11 20zm4 5a4.3 4.3 0 0 1 0 6m3-9a8.4 8.4 0 0 1 0 12"/>',
  muted: '<path d="M11 4 5.8 8H3v8h2.8L11 20zm5 5 6 6m-6 0 6-6"/>',
  reset: '<path d="M4 10a8.4 8.4 0 1 1 1 7M4 4v6h6"/>',
  help: '<path d="M7.6 8a4.37 4.37 0 0 1 8.64.75c0 3.5-4.24 3.4-4.24 6.49"/><circle cx="12" cy="19.5" r="1.27" stroke="none" fill="currentColor"/>',
  expand: '<path d="M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4"/>',
  shrink: '<path d="M4 8h4V4m8 0v4h4M4 16h4v4m8 0v-4h4"/>',
  cube: '<path d="m12 2 9 5v10l-9 5-9-5V7zm0 20V12L3 7m9 5 9-5m-4.5 2.5-9-5"/>',
  left: '<path d="M8.25 6.5 3.5 11l4.75 4.5M4 11h11.4c4.1 0 5.6 2.1 5.6 4 0 2.7-2.4 4.25-6.2 4.25H12"/>',
  right: '<path d="M15.75 6.5 20.5 11l-4.75 4.5M20 11H8.6C4.5 11 3 13.1 3 15c0 2.7 2.4 4.25 6.2 4.25H12"/>',
  lamp: '<path d="M2 12q10 3.1 20 0-1.6 6-8 6.7l1.9 2.3H8.1l1.9-2.3Q4 18 2 12Z"/><path d="M12 10.6C7.7 9 10 5.25 12.3 2c-.2 2.9 4.9 5.7-.3 8.6Z"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  check: '<path d="m5 13 4 4 10-11"/>',
  arrow: '<path d="M3 12h18m-7-7 7 7-7 7"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  levels: '<path d="M3 11h7V4H3zm11 0h7V4h-7zm0 10h7v-6h-7zM3 21h7v-6H3z"/>',
  click: '<path d="m5 3 15 10-7 .8-3.5 6.4Z"/>',
  drag: '<rect x="5.5" y="2.5" width="13" height="19" rx="6.5"/><path d="M12 6v4"/>',
  hint: '<path d="M9.5 18c0-5-4-4.8-4-9a6.5 6.5 0 0 1 13 0c0 4-4 4-4 9zm.5 3h4"/>',
}
type Icon = keyof typeof icons
export const icon = (name: Icon) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`
function button(id: string, label: string, img: Icon) {
  return `<button id="${id}" class="round glass" aria-label="${label}" title="${label}">${icon(img)}</button>`
}
export const el = (id: string) => document.getElementById(id)!
const two = (n: number) => String(n).padStart(2, '0')
const dialog = document.createElement('dialog')
document.body.append(dialog)
export const modal = () => dialog.open
const touch = matchMedia('(pointer:coarse)').matches
export function initUI() {
  el('app').innerHTML = `
    <div id="atmosphere"></div>
    <header>
      <div class="brand">
        <img src="/lotus.svg" alt="">
        <div><h1>Tangga <span>272</span></h1><p>Batu Caves Impossible</p></div>
      </div>
      <div class="tools">
        ${button('sound', 'Mute sound', 'sound')}${button('reset', 'Restart level (R)', 'reset')}${button('help', 'How to play (H)', 'help')}${button('expand', 'Full screen (F)', 'expand')}
      </div>
    </header>
    <footer>
      <button id="levels" aria-label="Choose level" title="Choose level">
        <span class="label">Level <b id="number"></b><span class="slash">/</span>05<span class="rule"></span></span>
        <span id="name"></span>${icon('down')}
      </button>
      <div class="controls">
        <div class="actions">
          ${button('left', 'Rotate left (Q)', 'left')}
          <button id="shift" class="primary" title="Shift gravity (Space)">${icon('cube')}Shift Gravity</button>
          ${button('right', 'Rotate right (E)', 'right')}
        </div>
        <div class="guide"><span>${icon('drag')} Drag to rotate</span><i></i><span>${icon('click')} ${touch ? 'Tap' : 'Click'} to walk</span></div>
      </div>
      <div class="status" aria-live="polite"><div id="lamps"></div><span id="score" class="label"></span></div>
    </footer>
    <div id="toast" role="status"></div>
    <div id="markers"></div>`
  const rand = rng(23)
  const motes = Array.from({ length: 95 }, (_, i) => {
    const size = (i % 10 === 3 ? 7 : 1.5) + rand() * 2.7
    return `<i class="mote ${i % 10 === 3 ? 'spark' : ''}" style="top:${rand() * 100}%;left:${rand() * 100}%;width:${size}px;height:${size}px;animation-duration:${4 + rand() * 7}s;animation-delay:-${rand() * 10}s"></i>`
  })
  const floating = [
    [11, 36, 22],
    [23, 72, 12],
    [78.2, 20.6, 17],
    [90, 58.5, 29],
    [8.5, 65.2, 12],
    [78, 70, 11],
    [17, 23, 11],
  ]
  el('atmosphere').innerHTML =
    motes.join('') +
    floating
      .map(
        ([x, y, w], i) =>
          `<div class="lantern" style="left:${x}%;top:${y}%;font-size:${w / 9}vh;animation-delay:-${1 + i * 1.9}s"><i></i></div>`,
      )
      .join('')
}
export function setHUD(index: number, lit: boolean[]) {
  const level = levels[index]
  const count = lit.filter(Boolean).length
  el('number').textContent = two(index + 1)
  el('name').textContent = level.name
  el('lamps').innerHTML = level.lamps
    .map(
      (_, i) =>
        `<button data-lamp="${i}" title="${lit[i] ? 'Revisit' : 'Walk to'} pelita ${i + 1}" aria-label="Pelita ${i + 1}, ${lit[i] ? 'lit' : 'unlit'}" class="${lit[i] ? 'lit' : ''}">${icon('lamp')}</button>`,
    )
    .join('')
  el('score').innerHTML = `<b>${count}</b> <span class="slash">/</span> ${level.lamps.length} Pelita lit`
}
let msgTimer = 0
export function message(s = '', delay = 3400) {
  clearTimeout(msgTimer)
  if (s) el('toast').textContent = s
  el('toast').classList.toggle('open', !!s)
  msgTimer = window.setTimeout(() => el('toast').classList.remove('open'), delay)
}
export function dismiss() {
  if (dialog.open) dialog.close()
}
function panel(title: string, sub: string, body: string, canClose = true) {
  dialog.innerHTML = `${canClose ? button('close', 'Close', 'close') : ''}
    <img alt="" class="lotus" src="/lotus.svg">
    <div class="label">${sub}</div>
    <h2>${title}</h2>${body}`
  if (canClose) el('close').onclick = dismiss
  dialog.oncancel = (ev) => {
    if (!canClose) ev.preventDefault()
  }
  dialog.onclick = (e) => {
    if (e.target === dialog && canClose) {
      const b = dialog.getBoundingClientRect()
      if (e.clientX <= b.left || e.clientX >= b.right || e.clientY <= b.top || e.clientY >= b.bottom) dismiss()
    }
  }
  if (!dialog.open) dialog.showModal()
}
export function choose(index: number, done: number[], start: (i: number) => void) {
  panel(
    'Choose a level',
    'Tangga 272',
    `
    <div class="list">
    ${levels.map((item, i) => `<button ${index === i ? 'aria-current="step"' : ''} data-level="${i}"><b>${two(i + 1)}</b>${item.name}${icon(done.includes(i) ? 'check' : 'arrow')}</button>`).join('')}
    </div>`,
  )
  dialog
    .querySelectorAll<HTMLButtonElement>('[data-level]')
    .forEach((b) => (b.onclick = () => start(Number(b.dataset.level))))
}
export function instructions(index: number, hint: () => void) {
  panel(
    'How to play',
    'Light every pelita',
    `
  <p class="description">${levels[index].story}</p>
  <div class="help-line">${icon('click')}<p><strong>Walk</strong> by selecting a path or lamp. The lamp icons also lead to each pelita.</p></div>
  <div class="help-line">${icon('cube')}<p><strong>Shift Gravity</strong> takes you to a gold wheel and turns the next wall or ceiling into your floor.</p></div>
  <div class="help-line">${icon('drag')}<p><strong>Drag to look around.</strong> Turn a quarter circle with the arrows. Align floating paths to cross them.</p></div>
  <div class="keys">${touch ? 'Pinch to zoom' : 'Q / E to turn &nbsp; · &nbsp; Space to flip &nbsp; · &nbsp; Scroll to zoom'}</div>
  <button class="primary" id="hint">${icon('hint')}Show a hint</button>`,
  )
  el('hint').onclick = () => {
    dismiss()
    hint()
  }
}
export function complete(index: number, done: number[], start: (i: number) => void, select: () => void) {
  const last = index === 4
  const all = done.length === levels.length
  panel(
    all ? 'Thank you!' : 'All lit up!',
    all ? 'All five levels complete' : `Level ${two(index + 1)} complete`,
    `
    <p class="description">All ${levels[index].lamps.length} pelita shine in ${levels[index].name}.</p>
    <button class="primary" id="next">${last ? (all ? 'Play again' : 'Choose level') : 'Next level'}${icon('arrow')}</button>
    <button class="link" id="replay">Replay this level</button>`,
    false,
  )
  el('next').onclick = () => (last && !all ? select() : start((index + 1) % 5))
  el('replay').onclick = () => start(index)
}
