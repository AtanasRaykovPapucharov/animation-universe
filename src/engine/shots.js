/** Composition guide shown in an empty storyboard panel: how big the figure is, where the camera stands, how it moves. */
import { drawMig } from './mig'
const SIZE = { extremeWide: 0.16, wide: 0.5, medium: 1.25, twoShot: 0.95, overShoulder: 1.1, closeup: 2.9, extremeClose: 6, pov: 0.8 }
export function drawShot(c, w, h, p) {
  c.save(); c.fillStyle = '#eee6d3'; c.fillRect(0, 0, w, h)
  const s = (SIZE[p.shot] || 1) * h / 150
  const hz = { high: 0.24, birds: -0.2, low: 0.82, worms: 1.1 }[p.angle] ?? 0.56
  c.translate(w / 2, h / 2); if (p.angle === 'dutch') c.rotate(-0.16); c.translate(-w / 2, -h / 2)
  c.fillStyle = '#d9cdb0'; c.fillRect(-w, h * hz, w * 3, h * 3)
  c.strokeStyle = 'rgba(38,38,47,.22)'; c.lineWidth = 1; for (let i = -6; i <= 6; i++) { c.beginPath(); c.moveTo(w / 2, h * hz); c.lineTo(w / 2 + i * w * 0.34, h * 1.6); c.stroke() }
  const face = ['closeup', 'extremeClose'].includes(p.shot), foot = face ? h * 0.5 + 82 * s : p.shot === 'medium' ? h * 0.5 + 66 * s : h * 0.88
  const sy = { high: 0.84, birds: 0.6, low: 1.1, worms: 1.2 }[p.angle] || 1
  const fig = (x, flip, st = 'pencil') => drawMig(c, { x: w * x, y: foot, s, sy, flip, look: 0.5 }, { style: st, ink: '#26262f', alpha: 0.85 })
  if (p.shot === 'twoShot') { fig(0.34); fig(0.66, true) } else if (p.shot === 'overShoulder') { fig(0.64, true); drawMig(c, { x: w * 0.2, y: h * 1.3, s: h / 62 }, { style: 'shadow', alpha: 0.8 }) } else fig(0.5)
  c.restore()
  c.strokeStyle = c.fillStyle = '#c4432b'; c.lineWidth = Math.max(2, h * 0.018); c.lineCap = 'round'
  const ar = (x1, y1, x2, y2) => { const a = Math.atan2(y2 - y1, x2 - x1), k = h * 0.06; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x2 - Math.cos(a - 0.5) * k, y2 - Math.sin(a - 0.5) * k); c.moveTo(x2, y2); c.lineTo(x2 - Math.cos(a + 0.5) * k, y2 - Math.sin(a + 0.5) * k); c.stroke() }
  const m = p.move
  if (m === 'pan') ar(w * 0.12, h * 0.1, w * 0.42, h * 0.1)
  if (m === 'tilt') ar(w * 0.07, h * 0.76, w * 0.07, h * 0.36)
  if (m === 'track') { ar(w * 0.1, h * 0.93, w * 0.34, h * 0.93); ar(w * 0.4, h * 0.93, w * 0.64, h * 0.93) }
  if (m === 'crane') { ar(w * 0.93, h * 0.84, w * 0.93, h * 0.3); ar(w * 0.93, h * 0.3, w * 0.76, h * 0.14) }
  if (m === 'dollyIn' || m === 'zoom') for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) ar(w * (0.05 + x * 0.9), h * (0.07 + y * 0.86), w * (0.16 + x * 0.68), h * (0.22 + y * 0.56))
  if (m === 'dollyOut') for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) ar(w * (0.16 + x * 0.68), h * (0.22 + y * 0.56), w * (0.05 + x * 0.9), h * (0.07 + y * 0.86))
  if (m === 'handheld') { c.beginPath(); for (let i = 0; i <= 12; i++) c.lineTo(w * (0.08 + i * 0.025), h * (0.1 + (i % 2) * 0.05)); c.stroke() }
}
