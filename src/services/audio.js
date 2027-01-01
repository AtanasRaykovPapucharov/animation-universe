/** Tiny synthesiser for the sound lessons. No audio files are shipped. */
let ctx
export function ac() { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); return ctx }
export function tone({ at = 0, from = 440, to = from, len = 0.2, type = 'sine', vol = 0.18 }) {
  const c = ac(), t = c.currentTime + at, o = c.createOscillator(), g = c.createGain()
  o.type = type; o.frequency.setValueAtTime(from, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + len)
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + len)
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + len + 0.03)
}
export const click = (at = 0) => tone({ at, from: 1400, to: 900, len: 0.05, type: 'square', vol: 0.1 })
export const boing = (at = 0) => { tone({ at, from: 180, to: 520, len: 0.28, type: 'triangle' }); tone({ at: at + 0.05, from: 360, to: 900, len: 0.2, type: 'sine', vol: 0.07 }) }
export const thud = (at = 0) => tone({ at, from: 120, to: 42, len: 0.22, type: 'sine', vol: 0.4 })
export const slide = (up, at = 0) => tone({ at, from: up ? 300 : 1100, to: up ? 1100 : 300, len: 0.7, type: 'triangle', vol: 0.14 })
export const steps = (n, gap, at = 0) => { for (let i = 0; i < n; i++) tone({ at: at + i * gap, from: i % 2 ? 660 : 520, len: 0.08, type: 'triangle', vol: 0.16 }) }
