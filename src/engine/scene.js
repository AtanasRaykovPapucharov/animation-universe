/** Multiplane night town used behind Mig. Every layer is periodic, so a loop has no seam. */
import { TAU, seeded, inOut, span, lerp } from './math'
import { drawMig, runPose, jumpPose } from './mig'

const LAYERS = [
  { n: 1, h: 0.46, col: '#262a68', kind: 'hill', seed: 'a' },
  { n: 2, h: 0.36, col: '#35307a', kind: 'town', seed: 'b' },
  { n: 4, h: 0.2, col: '#47307f', kind: 'town', seed: 'c' }
]
const PERIOD = 1400
const cache = new Map()
function layer(l) {
  if (!cache.has(l.seed)) {
    const r = seeded('layer' + l.seed)
    const items = []
    let x = 0
    while (x < PERIOD) { const w = 60 + r() * 110; items.push({ x, w: Math.min(w, PERIOD - x), h: 0.35 + r() * 0.65, roof: r(), win: [r(), r(), r(), r()] }); x += w }
    cache.set(l.seed, items)
  }
  return cache.get(l.seed)
}

export function drawNight(ctx, w, h, cam, opt = {}) {
  const u = h / 520
  const sky = ctx.createLinearGradient(0, 0, 0, h)
  sky.addColorStop(0, opt.top || '#14163a'); sky.addColorStop(0.62, opt.mid || '#3a2a74'); sky.addColorStop(1, opt.low || '#a45372')
  ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h)
  const r = seeded('stars')
  ctx.fillStyle = '#f5eddc'
  for (let i = 0; i < 90; i++) { const a = r(), b = r(), c = r(); ctx.globalAlpha = 0.25 + c * 0.65; const s = (0.7 + c * 1.5) * u; ctx.beginPath(); ctx.arc(a * w, b * h * 0.55, s, 0, TAU); ctx.fill() }
  ctx.globalAlpha = 1
  // Moon
  const mx = w * (opt.moon ?? 0.8), my = h * 0.2
  const g = ctx.createRadialGradient(mx, my, 20 * u, mx, my, 170 * u)
  g.addColorStop(0, 'rgba(245,237,220,.34)'); g.addColorStop(1, 'rgba(245,237,220,0)')
  ctx.fillStyle = g; ctx.fillRect(mx - 180 * u, my - 180 * u, 360 * u, 360 * u)
  ctx.fillStyle = '#f5eddc'; ctx.beginPath(); ctx.arc(mx, my, 44 * u, 0, TAU); ctx.fill()

  const ground = h * 0.84
  for (const l of LAYERS) {
    const P = PERIOD * u
    const off = ((cam * l.n * P) % P + P) % P
    ctx.fillStyle = l.col
    for (let k = -1; k * P - off < w; k++) {
      for (const b of layer(l)) {
        const x = (b.x * u) + k * P - off, bw = b.w * u
        if (x > w || x + bw < 0) continue
        const bh = b.h * l.h * h
        ctx.fillStyle = l.col
        if (l.kind === 'hill') { ctx.beginPath(); ctx.ellipse(x + bw / 2, ground, bw * 1.3, bh, 0, Math.PI, TAU); ctx.fill(); continue }
        ctx.fillRect(x, ground - bh, bw - 5 * u, bh)
        ctx.beginPath()
        if (b.roof < 0.5) { ctx.moveTo(x - 5 * u, ground - bh); ctx.lineTo(x + bw / 2, ground - bh - 34 * u * (0.6 + b.roof)); ctx.lineTo(x + bw, ground - bh) }
        else { ctx.rect(x + bw * 0.62, ground - bh - 26 * u, 12 * u, 28 * u) }
        ctx.fill()
        ctx.fillStyle = '#ffd27a'
        b.win.forEach((v, i) => { if (v > 0.5) { ctx.globalAlpha = 0.35 + v * 0.5; ctx.fillRect(x + bw * (0.2 + 0.34 * (i % 2)), ground - bh + (22 + 34 * (i >> 1)) * u, 11 * u, 16 * u) } })
        ctx.globalAlpha = 1
      }
    }
  }
  ctx.fillStyle = opt.ground || '#1b1c48'; ctx.fillRect(0, ground, w, h - ground)
  ctx.fillStyle = 'rgba(245,237,220,.16)'
  const gap = 90 * u, go = (cam * 8 * PERIOD * u) % gap
  for (let x = -go; x < w; x += gap) ctx.fillRect(x, ground + 16 * u, 34 * u, 3 * u)
  return { u, ground }
}

export const HERO_FRAMES = 96
/** The hero loop: run, gather, leap for the light, land, run on. */
export function heroState(f) {
  f = ((f % HERO_FRAMES) + HERO_FRAMES) % HERO_FRAMES
  if (f < 52) return { ...runPose(f / 13), kind: 'run' }
  if (f < 88) return { ...jumpPose((f - 52) / 36, 1, 120), kind: 'jump' }
  const k = inOut(span(f, 88, 96)); const r = runPose((f - 88) / 13 - 8 / 13)
  return { ...r, lean: lerp(0, r.lean, k), y: r.y * k, kind: 'run' }
}
export function drawHero(ctx, w, h, f, { onion = true, place = 0.68 } = {}) {
  const { u, ground } = drawNight(ctx, w, h, (f % HERO_FRAMES) / HERO_FRAMES, { moon: w < 700 ? 3 : 0.9 })
  const s = 1.55 * u * Math.min(1, Math.max(0.72, w / 760))
  const X = w * place, step = 30 * u
  // the light Mig is after
  const lit = f % HERO_FRAMES
  const caught = lit > 69 && lit < 84
  const lx = X + 62 * s, ly = ground - 232 * s + Math.sin(f / HERO_FRAMES * TAU * 3) * 6 * u
  if (!caught) star(ctx, lx - (lit > 69 ? 0 : 0), ly, 11 * s)
  if (onion) {
    for (const d of [-9, -6, -3, 9, 6, 3]) {
      const q = heroState(f + d)
      drawMig(ctx, { ...q, x: X + d * step * 0.62, y: ground + q.y * s, s }, { style: 'ghost', ink: d < 0 ? '#ff8a70' : '#9db4ff', alpha: 0.85 - Math.abs(d) * 0.065 })
    }
  }
  const p = heroState(f)
  ctx.fillStyle = 'rgba(8,9,28,.35)'; ctx.beginPath(); ctx.ellipse(X, ground + 4 * u, 32 * s * (1 + p.y / 300), 5 * s, 0, 0, TAU); ctx.fill()
  const hand = drawMig(ctx, { ...p, x: X, y: ground + p.y * s, s })
  if (caught) star(ctx, X + hand[0] * s, ground + (p.y + hand[1] * (p.sy || 1)) * s, 9 * s)
}
export function star(ctx, x, y, r, col = '#ffe6a8') {
  const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 4.5)
  g.addColorStop(0, 'rgba(255,220,140,.75)'); g.addColorStop(1, 'rgba(255,220,140,0)')
  ctx.fillStyle = g; ctx.fillRect(x - r * 5, y - r * 5, r * 10, r * 10)
  ctx.fillStyle = col; ctx.beginPath()
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) }
  ctx.fill()
}
