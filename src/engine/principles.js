/**
 * Twelve live demonstrations. Each one is { frames, params, off, draw }.
 *   params – sliders shown to the user: key, min, max, step, def, label {bg,en}
 *   off    – the values used for the "without the principle" half of the comparison
 *   draw(ctx, w, h, f, p, total)
 */
import { TAU, clamp, lerp, inOut, inQuad, span } from './math'
import { drawMig, runPose, jumpPose, footAt, PAL } from './mig'
import { star } from './scene'

const b = (bg, en) => ({ bg, en })
const COL = { floor: '#2b2d72', ink: '#f5eddc', gold: '#e6bd6a', hot: '#ff8a70', blue: '#9db4ff', bg: '#1a1c4c' }

function stage(ctx, w, h, floor = true) {
  ctx.fillStyle = COL.bg; ctx.fillRect(0, 0, w, h)
  const y = h * 0.84
  if (floor) { ctx.fillStyle = COL.floor; ctx.fillRect(0, y, w, h - y) }
  const u = Math.min(h / 300, w / 330)
  return { y, u }
}
function ball(ctx, x, y, r, sx = 1, sy = 1, rot = 0, col = COL.hot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sx, sy)
  ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill()
  ctx.strokeStyle = 'rgba(20,22,58,.55)'; ctx.lineWidth = r * 0.12; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.45, r, 0.5, 0, TAU); ctx.stroke()
  ctx.restore()
}
const shade = (ctx, x, y, r, a = 0.35) => { ctx.fillStyle = `rgba(8,9,28,${a})`; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.16, 0, 0, TAU); ctx.fill() }
const text = (ctx, s, x, y, size, col = COL.ink, al = 'center') => { ctx.fillStyle = col; ctx.font = `600 ${size}px "Sofia Sans Variable", sans-serif`; ctx.textAlign = al; ctx.fillText(s, x, y) }

/** Scarf and antennae simulated from the start of the shot, so scrubbing is exact. */
function chain(posAt, f, drag, n = 5) {
  const a = Array(n).fill(0.9), v = Array(n).fill(0)
  for (let i = 1; i <= f; i++) {
    const acc = posAt(i) - posAt(i - 1)
    let parent = clamp(1.35 - acc * 0.16, -0.2, 1.35)
    for (let k = 0; k < n; k++) {
      v[k] = (v[k] + (parent - a[k]) * 0.34 / (1 + drag)) * (0.72 + 0.1 * Math.min(1, drag))
      a[k] += v[k]; parent = lerp(parent, a[k], 0.9)
    }
  }
  return a
}

export const DEMOS = {
  squash: {
    frames: (p) => p.beat * 2, off: { amount: 0 },
    params: [
      { key: 'amount', min: 0, max: 1.6, step: 0.1, def: 1, label: b('Деформация', 'Deformation') },
      { key: 'beat', min: 10, max: 32, step: 2, def: 18, label: b('Кадри за отскок', 'Frames per bounce') }],
    draw(ctx, w, h, f, p) {
      const { y, u } = stage(ctx, w, h); const r = 34 * u, H = h * 0.56
      const at = (g) => { const t = ((g % p.beat) + p.beat) % p.beat / p.beat; return 4 * t * (1 - t) }
      const k = at(f), t = (f % p.beat) / p.beat
      const contact = clamp(1 - k * 9), vel = Math.abs(1 - 2 * t) * (1 - contact)
      const sy = 1 - contact * 0.42 * p.amount + vel * 0.34 * p.amount
      const sx = 1 / sy
      for (const d of [-3, -2, -1]) { ctx.globalAlpha = 0.14 * (4 + d); const q = at(f + d); ball(ctx, w / 2, y - r - q * H, r) } ctx.globalAlpha = 1
      shade(ctx, w / 2, y + 5 * u, r * (1.3 - k * 0.7))
      ball(ctx, w / 2, y - r * sy - k * H, r, sx, sy, 0)
    }
  },
  anticipation: {
    frames: (p) => p.ant + 44, off: { ant: 0 },
    params: [
      { key: 'ant', min: 0, max: 20, step: 1, def: 11, label: b('Кадри подготовка', 'Anticipation frames') },
      { key: 'power', min: 30, max: 120, step: 5, def: 85, label: b('Височина на скока', 'Jump height') }],
    draw(ctx, w, h, f, p) {
      const { y, u } = stage(ctx, w, h); const s = 1.25 * u
      const t = f < p.ant ? (f / p.ant) * 0.24 : 0.24 + ((f - p.ant) / 44) * 0.76
      const q = jumpPose(t, p.ant ? 0.5 + p.ant / 18 : 0, p.power)
      const air = clamp((t - 0.3) / 0.42), x = lerp(w * 0.28, w * 0.72, air)
      shade(ctx, x, y + 4 * u, 30 * s)
      if (f < p.ant) { ctx.strokeStyle = COL.gold; ctx.lineWidth = 3 * u; ctx.beginPath(); ctx.moveTo(x - 44 * s, y - 84 * s); ctx.lineTo(x - 44 * s, y - 56 * s); ctx.lineTo(x - 50 * s, y - 64 * s); ctx.moveTo(x - 44 * s, y - 56 * s); ctx.lineTo(x - 38 * s, y - 64 * s); ctx.stroke() }
      drawMig(ctx, { ...q, x, y: y + q.y * s, s })
    }
  },
  staging: {
    frames: () => 72, off: { clarity: 0, light: 0 },
    params: [
      { key: 'clarity', min: 0, max: 1, step: 0.05, def: 1, label: b('Яснота на силуета', 'Silhouette clarity') },
      { key: 'light', min: 0, max: 1, step: 0.05, def: 1, label: b('Насочена светлина', 'Directed light') },
      { key: 'shadow', min: 0, max: 1, step: 1, def: 0, label: b('Само силует', 'Silhouette only') }],
    draw(ctx, w, h, f, p) {
      const { y, u } = stage(ctx, w, h)
      const c = inOut(p.clarity), cx = lerp(w * 0.32, w * 0.5, c), s = lerp(0.95, 1.5, c) * u
      const clutter = (i, x, hh, ww, col) => { ctx.globalAlpha = lerp(1, 0.25, c); ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x - ww / 2, y - hh, ww, hh, 6 * u); ctx.fill(); ctx.globalAlpha = 1 }
      ;[[0.12, 120, 44, '#5a3a96'], [0.25, 70, 60, '#47307f'], [0.42, 150, 36, '#6b4aa8'], [0.66, 96, 70, '#47307f'], [0.84, 170, 48, '#5a3a96'], [0.95, 84, 60, '#6b4aa8']].forEach(([x, a, bb, col], i) => clutter(i, w * (x + (x < 0.5 ? -0.12 : 0.12) * c), a * u, bb * u, col))
      if (p.light) { const g = ctx.createRadialGradient(cx, y - 70 * s, 10 * u, cx, y - 60 * s, 190 * u); g.addColorStop(0, `rgba(255,214,130,${0.6 * p.light})`); g.addColorStop(1, `rgba(255,214,130,0)`); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h) }
      const wave = Math.sin(f / 72 * TAU * 2) * 0.15
      const hand = drawMig(ctx, { x: cx, y, s, armR: lerp(0.15, 1.9 + wave, c), armL: lerp(-0.1, -0.7, c), look: lerp(0, 0.6, c), head: lerp(0, -0.14, c), lean: lerp(0, -0.06, c) }, { style: p.shadow ? 'shadow' : 'cel' })
      star(ctx, cx + hand[0] * s + lerp(-12, 6, c) * s, y + hand[1] * s - 6 * s, 9 * s, p.shadow ? '#0b0c22' : undefined)
    }
  },
  posing: {
    frames: () => 64, off: { mode: 0 },
    params: [
      { key: 'mode', min: 0, max: 1, step: 1, def: 1, label: b('0: кадър след кадър · 1: от поза към поза', '0: straight ahead · 1: pose to pose') },
      { key: 'drift', min: 0, max: 1, step: 0.05, def: 0.7, label: b('Натрупана грешка', 'Accumulated drift') }],
    draw(ctx, w, h, f, p) {
      const { y, u } = stage(ctx, w, h); const N = 9, s = 0.72 * Math.min(u * 1.25, w / 420)
      const order = p.mode ? [0, 8, 4, 2, 6, 1, 3, 5, 7] : [0, 1, 2, 3, 4, 5, 6, 7, 8]
      const done = Math.min(N, Math.floor(f / 6) + 1)
      for (let k = 0; k < done; k++) {
        const i = order[k], t = i / (N - 1)
        const q = jumpPose(0.1 + t * 0.66, 1, 110)
        const e = p.mode ? 0 : p.drift * t
        const key = p.mode && [0, 4, 8].includes(i)
        const last = k === done - 1 && done < N
        drawMig(ctx, { ...q, x: lerp(w * 0.12, w * 0.88, t) - e * 26 * u, y: y + q.y * s * (1 - e * 0.35), s: s * (1 + e * 0.55), rot: e * 0.24 }, key || last ? { glow: false } : { style: 'pencil', alpha: 0.85 })
      }
    }
  },
  followthrough: {
    frames: () => 72, off: { drag: 0, loose: 0 },
    params: [
      { key: 'drag', min: 0, max: 3, step: 0.1, def: 1.4, label: b('Изоставане на шала', 'Scarf drag') },
      { key: 'loose', min: 0, max: 1.5, step: 0.1, def: 1, label: b('Гъвкавост на антените', 'Antenna flex') }],
    draw(ctx, w, h, f, p) {
      const { y, u } = stage(ctx, w, h); const s = 1.3 * u
      const pos = (g) => { const t = span(g, 0, 26); return (t < 0.75 ? t : 0.75 + 0.25 * (1 - (1 - (t - 0.75) * 4) ** 2) * 0.9) * 200 }
      const running = f < 24, run = runPose(f / 12)
      const off = f - 24
      const settle = off > 0 ? Math.exp(-off * 0.11) * Math.sin(off * 0.55) : 0
      const sc = p.drag === 0 ? [1.35, 1.35, 1.35, 1.35, 1.35] : chain(pos, f, p.drag)
      const x = lerp(w * 0.2, w * 0.6, pos(f) / 200)
      const stop = off >= 0 ? Math.exp(-off * 0.25) * 0.2 : 0
      drawMig(ctx, { ...(running ? run : { lean: -stop, armL: stop * 4, armR: stop * 4 }), x, y: y + (running ? run.y * s : 0), s, scarf: sc, ant: p.loose * (running ? -0.5 : settle * 0.9 + (off < 3 ? -0.2 : 0)) })
    }
  },
  easing: {
    frames: (p) => p.count * 2, off: { ease: 0 },
    params: [
      { key: 'ease', min: 0, max: 1, step: 0.05, def: 1, label: b('Смекчаване', 'Easing') },
      { key: 'count', min: 8, max: 36, step: 1, def: 20, label: b('Кадри за пътя', 'Frames for the move') }],
    draw(ctx, w, h, f, p) {
      const { y, u } = stage(ctx, w, h)
      const e = (t) => lerp(t, inOut(inOut(t) * 0.5 + t * 0.5), p.ease)
      const g = f <= p.count ? f / p.count : 2 - f / p.count
      const X = (t) => lerp(w * 0.14, w * 0.86, e(t))
      const yy = y - 46 * u
      for (let i = 0; i <= p.count; i++) { const x = X(i / p.count); ctx.fillStyle = COL.gold; ctx.fillRect(x - 1.2, h * 0.2, 2.4, (i % 5 ? 14 : 24) * u); ctx.globalAlpha = 0.25; ctx.beginPath(); ctx.arc(x, yy, 5 * u, 0, TAU); ctx.fill(); ctx.globalAlpha = 1 }
      ctx.fillRect(w * 0.14, h * 0.2, w * 0.72, 2)
      ctx.strokeStyle = COL.blue; ctx.lineWidth = 3 * u; ctx.beginPath()
      const gx = w * 0.42, gy = h * 0.62, gs = Math.min(w * 0.18, h * 0.24)
      for (let i = 0; i <= 30; i++) ctx.lineTo(gx + i / 30 * gs, gy - e(i / 30) * gs); ctx.stroke()
      ctx.fillStyle = COL.hot; ctx.beginPath(); ctx.arc(gx + g * gs, gy - e(g) * gs, 5 * u, 0, TAU); ctx.fill()
      const x = X(g); shade(ctx, x, y + 4 * u, 30 * u); ball(ctx, x, yy, 40 * u, 1, 1, x / (40 * u), COL.hot)
    }
  },
  arcs: {
    frames: () => 48, off: { arc: 0 },
    params: [
      { key: 'arc', min: 0, max: 1.4, step: 0.05, def: 1, label: b('Извивка на дъгата', 'Arc depth') },
      { key: 'trail', min: 0, max: 24, step: 1, def: 16, label: b('Следа в кадри', 'Trail length') }],
    draw(ctx, w, h, f, p) {
      const { y, u } = stage(ctx, w, h); const s = 1.35 * u, X = w / 2
      const ang = (g) => lerp(-0.4, 2.6, (1 - Math.cos(g / 48 * TAU)) / 2)
      const pos = (g) => {
        const a = ang(g), R = 92 * s
        const c = [X + Math.sin(a) * R * 0.95 + 6 * s, y - 52 * s + Math.cos(a) * R]
        const k = (a + 0.4) / 3, A = [X + Math.sin(-0.4) * R, y - 52 * s + Math.cos(-0.4) * R], B = [X + Math.sin(2.6) * R * 0.95, y - 52 * s + Math.cos(2.6) * R]
        const mix = (i) => lerp(lerp(A[i], B[i], k), c[i], p.arc)
        return [mix(0), mix(1)]
      }
      for (let i = p.trail; i > 0; i--) { const [a, c] = pos(f - i); ctx.globalAlpha = 1 - i / (p.trail + 1); ctx.fillStyle = COL.blue; ctx.beginPath(); ctx.arc(a, c, 3.6 * u, 0, TAU); ctx.fill() }
      ctx.globalAlpha = 1
      const [hx, hy] = pos(f)
      const a = ang(f)
      const hand = drawMig(ctx, { x: X, y, s, armR: a, look: 0.5, head: lerp(0.12, -0.18, a / 2.6), lean: lerp(0.05, -0.05, a / 2.6) })
      ctx.strokeStyle = COL.gold; ctx.lineWidth = 3 * u; ctx.beginPath(); ctx.moveTo(X + hand[0] * s, y + hand[1] * s); ctx.lineTo(hx, hy); ctx.stroke()
      star(ctx, hx, hy, 11 * u)
    }
  },
  secondary: {
    frames: () => 96, off: { amount: 0 },
    params: [
      { key: 'amount', min: 0, max: 1.4, step: 0.1, def: 1, label: b('Вторично действие', 'Secondary action') },
      { key: 'mood', min: 0, max: 1, step: 0.05, def: 0.9, label: b('Настроение', 'Mood') }],
    draw(ctx, w, h, f, p) {
      const { y, u } = stage(ctx, w, h); const s = 1.35 * u, ph = f / 24, A = p.amount
      const sn = Math.sin(ph * TAU), m = p.mood
      const k = lerp(0.55, 0.8, m)
      drawMig(ctx, {
        x: w / 2, y: y - Math.abs(sn) * 4 * m * s, s, footL: footAt(ph, 17 * k, 14 * k), footR: footAt(ph + 0.5, 17 * k, 14 * k),
        armL: lerp(0.1, 0.8, m) * sn, armR: A ? lerp(-0.8 * sn, 2.35 + Math.sin(ph * TAU * 2) * 0.28, Math.min(1, A)) : -0.8 * sn * lerp(0.2, 1, m),
        lean: lerp(0.24, -0.04, m), head: lerp(0.28, -0.05, m) + A * 0.1 * Math.sin(ph * TAU), look: 0.4 + A * 0.35 * Math.sin(f / 96 * TAU), mouth: lerp(-0.7, 0.9, m) + (A > 0.4 && m > 0.5 && f % 48 < 18 ? 0.8 : 0),
        blink: f % 48 > 44 ? 1 : 0, scarf: [0, 1, 2, 3, 4].map((i) => lerp(1.3, 0.7, m) + 0.2 * Math.sin(ph * TAU - i)), ant: 0.2 * A * Math.sin(ph * TAU * 2)
      })
      ctx.fillStyle = 'rgba(245,237,220,.2)'; for (let i = 0; i < 8; i++) ctx.fillRect(((i * w / 7 - f * 3.2 * u * k) % (w * 8 / 7) + w * 8 / 7) % (w * 8 / 7) - 30, y + 18 * u, 26 * u, 3 * u)
    }
  },
  timing: {
    frames: (p) => p.count + 22, off: { count: 24 },
    params: [{ key: 'count', min: 4, max: 48, step: 1, def: 9, label: b('Кадри за падането', 'Frames for the fall') }],
    draw(ctx, w, h, f, p) {
      const { y, u } = stage(ctx, w, h); const heavy = clamp(1 - (p.count - 5) / 26)
      const r = 30 * u, t = clamp(f / p.count), after = f - p.count
      const drop = lerp(t, inQuad(t), heavy), sway = (1 - heavy) * Math.sin(t * TAU) * 40 * u
      const bounce = after > 0 ? Math.abs(Math.sin(after / lerp(16, 7, heavy) * Math.PI)) * Math.exp(-after * 0.14) * lerp(50, 7, heavy) * u : 0
      const shake = after >= 0 && after < 6 ? heavy * (6 - after) * u * (after % 2 ? 1 : -1) : 0
      ctx.save(); ctx.translate(0, shake)
      for (let i = 0; i <= p.count; i++) { const q = lerp(i / p.count, inQuad(i / p.count), heavy); ctx.fillStyle = COL.gold; ctx.globalAlpha = 0.7; ctx.fillRect(w * 0.14, lerp(h * 0.16, y - r, q), (i % 6 ? 10 : 20) * u, 2) } ctx.globalAlpha = 1
      shade(ctx, w / 2, y + 4 * u, r * (0.6 + t * 0.7))
      ball(ctx, w / 2 + sway, lerp(h * 0.16, y - r, drop) - bounce, r, 1, 1, sway / 90, lerp(0, 1, heavy) > 0.5 ? '#8d8aa8' : COL.hot)
      ctx.restore()
      text(ctx, `${p.count} / 24 = ${(p.count / 24).toFixed(2)} s`, w / 2, h * 0.95, Math.max(13, 15 * u))
    }
  },
  exaggeration: {
    frames: () => 60, off: { amount: 0.12 },
    params: [{ key: 'amount', min: 0, max: 2, step: 0.1, def: 1.2, label: b('Сила на реакцията', 'Strength of the take') }],
    draw(ctx, w, h, f, p) {
      const { y, u } = stage(ctx, w, h); const s = 1.2 * u, A = p.amount
      const down = Math.sin(span(f, 10, 18) * Math.PI / 2) * (1 - span(f, 18, 22)), up = span(f, 19, 23) * (1 - inOut(span(f, 42, 54)))
      const shiver = up * Math.sin(f * 2.4) * 0.05 * A
      const q = -down * 0.28 * A + up * 0.3 * A
      drawMig(ctx, { x: w * 0.42, y: y - up * 26 * A * s * (f < 32 ? Math.sin(span(f, 19, 32) * Math.PI) : 0), s, sy: 1 + q, sx: 1 - q * 0.6 + shiver, armL: up * -2.3 * Math.min(1.2, A), armR: up * 2.3 * Math.min(1.2, A), eye: 1 + up * 0.55 * A - down * 0.5 * Math.min(1, A), mouth: up > 0.3 ? 1 + A * 0.9 : 0.4, look: 0.6, ant: shiver * 4, head: -up * 0.1, scarf: [0, 1, 2, 3, 4].map((i) => 1 - up * 1.3 * A * (1 - i * 0.1)) })
      const pop = inOut(span(f, 4, 10)) * (1 - span(f, 50, 56))
      star(ctx, w * 0.8, y - 30 * u - pop * 44 * u, 16 * u * (0.4 + pop))
    }
  },
  solid: {
    frames: () => 96, off: { volume: 0 },
    params: [
      { key: 'volume', min: 0, max: 1, step: 0.05, def: 1, label: b('Обем', 'Volume') },
      { key: 'tilt', min: -0.8, max: 0.8, step: 0.05, def: 0.35, label: b('Наклон', 'Tilt') }],
    draw(ctx, w, h, f, p) {
      const { u } = stage(ctx, w, h, false); const a = f / 96 * TAU, V = p.volume, T = p.tilt * V
      const proj = (x, y, z) => { const X = x * Math.cos(a) + z * Math.sin(a), Z = -x * Math.sin(a) + z * Math.cos(a); const Y = y * Math.cos(T) - Z * Math.sin(T), Q = y * Math.sin(T) + Z * Math.cos(T); const k = 1 + V * Q / 420; return [lerp(x, X, V) * k, lerp(y, Y, V) * k, Q] }
      const poly = (pts, cx, cy, back) => { ctx.beginPath(); let prev; for (const q of pts) { const [x, y, z] = proj(...q); if (prev !== undefined) { ctx.globalAlpha = (z + prev) / 2 < 0 && V > 0.2 && back ? 0.22 : 1; } prev = z; ctx.lineTo(cx + x * u, cy + y * u) } ctx.stroke() }
      ctx.lineWidth = 2.4 * u; ctx.lineJoin = 'round'
      const cy = h * 0.48, C = [w * 0.19, w * 0.5, w * 0.81], R = 42
      ctx.strokeStyle = COL.hot
      const c = R * 0.75; const sq = (z) => [[-c, -c, z], [c, -c, z], [c, c, z], [-c, c, z], [-c, -c, z]]
      poly(sq(c), C[0], cy); if (V > 0.05) { poly(sq(-c), C[0], cy); for (const [x, y] of [[-c, -c], [c, -c], [c, c], [-c, c]]) poly([[x, y, c], [x, y, -c]], C[0], cy) }
      ctx.strokeStyle = COL.gold
      ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(C[1], cy, R * u, 0, TAU); ctx.stroke()
      const ring = (fn) => Array.from({ length: 49 }, (_, i) => fn(i / 48 * TAU))
      if (V > 0.05) for (const pts of [ring((t) => [Math.cos(t) * R, 0, Math.sin(t) * R]), ring((t) => [0, Math.cos(t) * R, Math.sin(t) * R])]) { for (let i = 0; i < 48; i++) { ctx.beginPath(); const A = proj(...pts[i]), B = proj(...pts[i + 1]); ctx.globalAlpha = A[2] < 0 ? 0.2 : 1; ctx.moveTo(C[1] + A[0] * u, cy + A[1] * u); ctx.lineTo(C[1] + B[0] * u, cy + B[1] * u); ctx.stroke() } }
      ctx.globalAlpha = 1; ctx.strokeStyle = COL.blue
      const r2 = R * 0.66, top = (yy) => ring((t) => [Math.cos(t) * r2, yy, Math.sin(t) * r2])
      if (V > 0.05) { poly(top(-R), C[2], cy); poly(top(R), C[2], cy); const e = Math.cos(T); ctx.globalAlpha = 1; for (const q of [-1, 1]) { ctx.beginPath(); ctx.moveTo(C[2] + q * r2 * u, cy - R * e * u); ctx.lineTo(C[2] + q * r2 * u, cy + R * e * u); ctx.stroke() } } else { ctx.strokeRect(C[2] - r2 * u, cy - R * u, r2 * 2 * u, R * 2 * u) }
      ctx.globalAlpha = 1
    }
  },
  appeal: {
    frames: () => 96, off: { headSize: 0.8, eye: 0.45, life: 0 },
    params: [
      { key: 'headSize', min: 0.7, max: 1.5, step: 0.05, def: 1.15, label: b('Размер на главата', 'Head size') },
      { key: 'eye', min: 0.4, max: 1.7, step: 0.05, def: 1.1, label: b('Размер на очите', 'Eye size') },
      { key: 'life', min: 0, max: 1, step: 0.05, def: 1, label: b('Асиметрия и живот', 'Asymmetry and life') }],
    draw(ctx, w, h, f, p) {
      const { y, u } = stage(ctx, w, h); const t = f / 96 * TAU, L = p.life
      drawMig(ctx, { x: w / 2, y, s: 1.45 * u, headSize: p.headSize, eye: p.eye, head: L * (0.1 + 0.05 * Math.sin(t)), lean: -L * 0.07, armL: lerp(0, -0.9, L), armR: lerp(0, 2.2 + 0.3 * Math.sin(t * 4), L), footR: [lerp(9, 15, L), 0], look: L * 0.35 * Math.sin(t), blink: L && f % 48 > 44 ? 1 : 0, mouth: lerp(0, 0.95, L), ant: L * 0.1 * Math.sin(t * 2), scarf: L ? [0, 1, 2, 3, 4].map((i) => 0.7 + 0.22 * Math.sin(t * 2 - i * 0.8)) : [1.5, 1.5, 1.5, 1.5, 1.5] })
    }
  }
}
export { PAL }
