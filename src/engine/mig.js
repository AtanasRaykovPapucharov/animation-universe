/**
 * Mig – the original lantern creature of this app, drawn entirely in code.
 * One parametric rig feeds the home page, the lab, the quizzes, the museum and the book.
 * Units: feet at (0,0), total height about 120, y grows downward.
 */
import { TAU, clamp, lerp } from './math'

export const PAL = {
  glass: '#fbe3a6', glow: '#ffd27a', body: '#5a3a96', wing: '#8f74c9', boot: '#26262f',
  scarf: '#f2755c', line: '#14163a', eye: '#14163a', metal: '#e6bd6a'
}

const STYLES = {
  cel: { line: 2.4, pal: PAL },
  pencil: { line: 1.6, pal: null, ink: '#f5eddc', rough: 1.1 },
  chalk: { line: 2.6, pal: null, ink: '#f4f1e6', rough: 1.6 },
  hose: { line: 3, pal: { glass: '#fff', glow: '#fff', body: '#111', wing: '#999', boot: '#fff', scarf: '#555', line: '#111', eye: '#111', metal: '#ddd' } },
  flat: { line: 0, pal: { glass: '#f6c64f', glow: '#f6c64f', body: '#d9482f', wing: '#2f7f86', boot: '#1d1d1f', scarf: '#1d1d1f', line: '#1d1d1f', eye: '#1d1d1f', metal: '#1d1d1f' } },
  cutout: { line: 0, pal: { glass: '#f2d59b', glow: '#f2d59b', body: '#7b3f45', wing: '#b9895a', boot: '#3b2a2a', scarf: '#c75a3a', line: '#3b2a2a', eye: '#3b2a2a', metal: '#8b6a3a' }, shadow: true },
  shadow: { line: 0, pal: { glass: '#0b0c22', glow: '#0b0c22', body: '#0b0c22', wing: '#0b0c22', boot: '#0b0c22', scarf: '#0b0c22', line: '#0b0c22', eye: '#f5eddc', metal: '#0b0c22' } },
  cgi: { line: 0, pal: PAL, shade: true },
  ghost: { line: 1.5, pal: null, ink: '#f2755c' }
}

export const neutral = () => ({
  x: 0, y: 0, s: 1, rot: 0, flip: false, sx: 1, sy: 1, lean: 0, head: 0,
  footL: [-9, 0], footR: [9, 0], armL: 0.5, armR: -0.5,
  scarf: [0.2, 0.3, 0.35, 0.3, 0.2], ant: 0, blink: 0, look: 0.3, mouth: 0.6, glow: 1,
  eye: 1, headSize: 1, wing: 0
})

export function drawMig(ctx, pose, opt = {}) {
  const p = { ...neutral(), ...pose }
  const st = STYLES[opt.style || 'cel']
  const pal = opt.pal ? { ...PAL, ...opt.pal } : st.pal
  const ink = opt.ink || st.ink || pal?.line
  let wob = 0
  ctx.save()
  ctx.globalAlpha *= opt.alpha ?? 1
  ctx.translate(p.x, p.y)
  ctx.rotate(p.rot)
  ctx.scale(p.s * (p.flip ? -1 : 1) * p.sx, p.s * p.sy)
  ctx.lineJoin = ctx.lineCap = 'round'

  const part = (role, path, open = false) => {
    ctx.save()
    if (st.rough) { wob += 1.7; ctx.translate(Math.sin(wob + (opt.boil || 0)) * st.rough, Math.cos(wob * 1.3 + (opt.boil || 0)) * st.rough) }
    ctx.beginPath()
    path()
    if (pal && !open) {
      if (st.shadow) { ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 5; ctx.shadowOffsetY = 3 }
      ctx.fillStyle = pal[role]
      if (st.shade) {
        const g = ctx.createRadialGradient(-9, -96, 2, 0, -60, 74)
        g.addColorStop(0, '#fff'); g.addColorStop(0.22, pal[role]); g.addColorStop(1, '#0d0e28')
        ctx.fillStyle = g
      }
      ctx.fill()
      ctx.shadowColor = 'transparent'
    }
    if (st.line && !open) { ctx.lineWidth = st.line; ctx.strokeStyle = ink; ctx.stroke() }
    ctx.restore()
  }
  const limb = (role, w, path) => {
    ctx.beginPath(); path()
    if (pal) {
      if (st.line) { ctx.lineWidth = w + st.line * 1.6; ctx.strokeStyle = ink; ctx.stroke() }
      ctx.lineWidth = w; ctx.strokeStyle = pal[role]; ctx.stroke()
    } else { ctx.lineWidth = st.line; ctx.strokeStyle = ink; ctx.stroke() }
  }

  const hipY = -30
  const leg = (foot, side) => {
    const [fx, fy] = foot
    const hx = side * 5
    const kx = (hx + fx) / 2 + 6 + Math.abs(fy) * 0.25
    const ky = (hipY + fy) / 2
    limb('body', 6, () => { ctx.moveTo(hx, hipY - 2); ctx.quadraticCurveTo(kx, ky, fx, fy - 5) })
    part('boot', () => { ctx.ellipse(fx + 4, fy - 4, 9, 5, clamp(-fy * 0.012, 0, 0.7), 0, TAU) })
  }
  leg(p.footL, -1)

  ctx.save()
  ctx.translate(0, hipY)
  ctx.rotate(p.lean)
  ctx.translate(0, -hipY)

  // Scarf: a chain of angles measured from "straight back"
  const scarf = (off) => {
    let x = -8, y = -57 + off, a = Math.PI
    ctx.moveTo(x, y)
    for (const k of p.scarf) { a = Math.PI - k; x += Math.cos(a) * 12; y += Math.sin(a) * 12; ctx.lineTo(x, y) }
  }
  limb('scarf', 7, () => scarf(0))

  // Wing-cape
  part('wing', () => {
    ctx.moveTo(-4, -56)
    ctx.bezierCurveTo(-30, -58 - p.wing * 18, -34, -34 - p.wing * 24, -14, -26 - p.wing * 8)
    ctx.quadraticCurveTo(-6, -36, -4, -56)
  })
  const arm = (a, side) => {
    const sx = side * 11, sy = -49
    const ex = sx + Math.cos(Math.PI / 2 - a) * 13, ey = sy + Math.sin(Math.PI / 2 - a) * 13
    const hx = ex + Math.cos(Math.PI / 2 - a * 1.35) * 13, hy = ey + Math.sin(Math.PI / 2 - a * 1.35) * 13
    limb('body', 5.5, () => { ctx.moveTo(sx, sy); ctx.quadraticCurveTo(ex, ey, hx, hy) })
    part('glass', () => ctx.arc(hx, hy, 4.6, 0, TAU))
    return [hx, hy]
  }
  arm(p.armL, -1)
  part('body', () => ctx.ellipse(0, -43, 14, 17, 0, 0, TAU))
  const hand = arm(p.armR, 1)

  // Head: a lantern of glass
  ctx.save()
  ctx.translate(0, -58)
  ctx.rotate(p.head)
  ctx.scale(p.headSize, p.headSize)
  ctx.translate(0, 58)
  for (const s of [-1, 1]) {
    const tip = [s * 20 + p.ant * 26, -128 + Math.abs(p.ant) * 9]
    limb('metal', 2.6, () => { ctx.moveTo(s * 8, -106); ctx.quadraticCurveTo(s * 10, -122, tip[0], tip[1]) })
    part('scarf', () => ctx.ellipse(tip[0], tip[1], 5, 3.4, s * 0.6 + p.ant, 0, TAU))
  }
  if (pal && !st.shade && p.glow > 0 && opt.glow !== false && (opt.style || 'cel') === 'cel') {
    const g = ctx.createRadialGradient(0, -82, 8, 0, -82, 78)
    g.addColorStop(0, `rgba(255,214,130,${0.55 * p.glow})`); g.addColorStop(1, 'rgba(255,214,130,0)')
    ctx.fillStyle = g; ctx.fillRect(-80, -162, 160, 160)
  }
  part('glass', () => ctx.ellipse(0, -82, 27, 26, 0, 0, TAU))
  part('metal', () => ctx.roundRect(-11, -111, 22, 8, 3))
  const ey = 9 * p.eye * (1 - 0.92 * p.blink)
  ctx.fillStyle = pal ? pal.eye : ink
  for (const s of [-1, 1]) {
    const ex = s * 8.5 + p.look * 7
    ctx.beginPath(); ctx.ellipse(ex, -82, 4.6 * Math.sqrt(p.eye), Math.max(0.9, ey), 0, 0, TAU); ctx.fill()
    if (pal && ey > 3 && opt.style !== 'shadow') { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(ex + 1.6, -85.4, 1.6, 0, TAU); ctx.fill(); ctx.fillStyle = pal.eye }
  }
  if (opt.style !== 'shadow') {
    ctx.beginPath(); ctx.lineWidth = 2; ctx.strokeStyle = pal ? pal.eye : ink
    const mx = p.look * 7
    if (p.mouth > 1.2) { ctx.ellipse(mx, -66, 4, 2 + (p.mouth - 1) * 5, 0, 0, TAU); ctx.fill() }
    else { ctx.moveTo(mx - 6, -68); ctx.quadraticCurveTo(mx, -68 + p.mouth * 7, mx + 6, -68); ctx.stroke() }
  }
  ctx.restore()
  ctx.restore()
  leg(p.footR, 1)
  ctx.restore()
  return hand
}

/** Foot path of a walk/run. ph 0..1, stride and lift in units. */
export function footAt(ph, stride = 18, lift = 14) {
  ph = ((ph % 1) + 1) % 1
  return ph < 0.5
    ? [lerp(stride, -stride, ph * 2), 0]
    : [lerp(-stride, stride, (ph - 0.5) * 2), -Math.sin((ph - 0.5) * TAU) * lift]
}

export function runPose(ph, k = 1) {
  const s = Math.sin(ph * TAU)
  return {
    footL: footAt(ph, 20 * k, 20 * k), footR: footAt(ph + 0.5, 20 * k, 20 * k),
    armL: 1.1 * s * k, armR: -1.1 * s * k, lean: 0.16 * k,
    y: -Math.abs(Math.sin(ph * TAU)) * 7 * k, head: -0.06 + 0.04 * Math.cos(ph * TAU * 2),
    scarf: [0, 1, 2, 3, 4].map((i) => 0.05 + 0.38 * Math.sin(ph * TAU * 2 - i * 0.9)),
    ant: -0.35 * k + 0.08 * Math.sin(ph * TAU * 2), wing: 0.3 + 0.3 * s
  }
}

/** A complete jump, t 0..1: anticipation, take-off, arc, landing, settle. */
export function jumpPose(t, ant = 1, height = 70) {
  const crouch = ant * (t < 0.3 ? Math.sin(Math.min(1, t / 0.24) * Math.PI / 2) * (t > 0.24 ? 1 - (t - 0.24) / 0.06 : 1) : 0)
  const air = clamp((t - 0.3) / 0.42)
  const land = t > 0.72 ? Math.exp(-(t - 0.72) * 16) * Math.cos((t - 0.72) * 26) : 0
  const up = air > 0 && air < 1 ? Math.sin(air * Math.PI) : 0
  const vel = air > 0 && air < 1 ? Math.abs(Math.cos(air * Math.PI)) : 0
  const sq = crouch * 0.24 + Math.max(-0.1, land) * 0.3 - vel * 0.16
  return {
    y: -up * height, sy: 1 - sq, sx: 1 + sq * 0.8, lean: crouch * 0.3 - up * 0.1,
    armL: -crouch * 1.2 + up * 2.6, armR: -crouch * 1.4 + up * 2.9,
    footL: [-9 - up * 8, -up * 12], footR: [9 - up * 2, -up * 4],
    scarf: [0, 1, 2, 3, 4].map((i) => 0.5 - crouch * 0.3 + (air > 0 && air < 1 ? (air < 0.5 ? 0.7 : -1.1) : 0) + land * (0.4 + i * 0.16)),
    ant: -0.1 * crouch + (air > 0 && air < 1 ? (air - 0.5) * -0.6 : 0) + land * 0.5,
    mouth: up > 0.4 ? 1.5 : 0.6, look: 0.35, wing: up
  }
}
