const steps = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24]
/** Small resonant metal bars and a sympathetically tuned plucked string. */
export class Gamelan {
  private ctx?: AudioContext
  private out?: GainNode
  muted = false
  unlock() {
    if (!window.AudioContext) return
    if (!this.ctx) {
      const a = (this.ctx = new AudioContext())
      const out = (this.out = a.createGain())
      out.gain.value = this.muted ? 0 : 0.49
      const tail = a.createDelay(),
        echo = a.createGain()
      tail.delayTime.value = 0.284
      echo.gain.value = 0.2
      out.connect(tail).connect(echo).connect(tail)
      echo.connect(a.destination)
      out.connect(a.destination)
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume()
  }
  toggle() {
    this.muted = !this.muted
    if (this.out && this.ctx) this.out.gain.setTargetAtTime(this.muted ? 0 : 0.49, this.ctx.currentTime, 0.013)
    if (!this.muted) this.play([3, 5], 0.093)
  }
  play(notes: number[], spacing = 0.124, strength = 1) {
    const a = this.ctx
    if (!a || !this.out || this.muted) return
    const out = this.out
    notes.forEach((index, n) => {
      const hz = 220 * 2 ** (steps[index % steps.length] / 12)
      const at = a.currentTime + n * spacing
      for (const [ratio, gain, decay] of [
        [1, 0.26, 1.72],
        [1.006, 0.059, 1.19],
        [2.01, 0.071, 0.52],
        [2.752, 0.044, 0.31],
        [4.07, 0.021, 0.16],
      ]) {
        const tone = a.createOscillator(),
          env = a.createGain()
        tone.frequency.value = hz * ratio
        tone.frequency.setValueAtTime(hz * ratio * 1.005, at)
        tone.frequency.exponentialRampToValueAtTime(hz * ratio, at + 0.113)
        env.gain.setValueAtTime(0.0001, at)
        env.gain.exponentialRampToValueAtTime(gain * strength, at + 0.009)
        env.gain.exponentialRampToValueAtTime(0.0001, at + decay)
        tone.connect(env).connect(out)
        tone.start(at)
        tone.stop(at + decay + 0.07)
      }
      const sine = a.createOscillator(),
        g = a.createGain(),
        filter = a.createBiquadFilter()
      sine.type = 'triangle'
      sine.frequency.setValueAtTime(hz * 0.51, at)
      sine.frequency.exponentialRampToValueAtTime(hz * 0.5, at + 0.068)
      filter.frequency.value = hz * 6
      filter.frequency.exponentialRampToValueAtTime(hz, at + 0.49)
      g.gain.setValueAtTime(0.115 * strength, at)
      g.gain.exponentialRampToValueAtTime(0.0001, at + 1.35)
      sine.connect(filter).connect(g).connect(out)
      sine.start(at)
      sine.stop(at + 1.38)
    })
  }
}
