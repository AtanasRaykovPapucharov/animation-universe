/** Parametric character for the design studio. Returns SVG markup; every colour is checked before use. */
import { clamp } from './math'
const hex = (c, d) => (/^#[0-9a-f]{6}$/i.test(c) ? c : d)
const n = (x) => (+x).toFixed(1)
export const OPTIONS = {
  shape: ['circle', 'square', 'triangle'], hair: ['none', 'tuft', 'bob', 'long', 'curls', 'cap'], ears: ['none', 'round', 'pointed', 'long'],
  eyes: ['round', 'dot', 'sleepy', 'sharp'], costume: ['none', 'scarf', 'coat', 'belt', 'cape', 'apron']
}
export const EXPRESSIONS = { neutral: [0, 0, 1, 0.1], joy: [-4, -0.1, 0.75, 1], sad: [-1, -0.42, 0.7, -0.8], anger: [3, 0.5, 0.75, -0.55], fear: [-8, -0.32, 1.25, -1.6], surprise: [-10, 0, 1.35, 2], sly: [2, 0.28, 0.5, 0.55], tired: [1, -0.15, 0.3, -0.2] }
export const POSES = { stand: [0, 0.16, 0.16, 0.05, 0.05], walk: [0.05, 0.5, 0.55, 0.36, 0.34], jump: [-0.04, 2.5, 2.5, 0.5, 0.16], think: [0.04, 0.2, 2.25, 0.04, 0.1], hero: [0, 0.75, 0.75, 0.28, 0.28], run: [0.2, 1.05, 1.25, 0.72, 0.5] }
export const VIEWS = ['front', 'quarter', 'side', 'back']
const TURN = { front: [1, 0], quarter: [0.9, 0.42], side: [0.72, 0.86], back: [1, 0] }

/** Figure stands on (0,0), total height `size`. */
export function figure(d, { view = 'front', expression = 'neutral', pose = 'stand', silhouette = false, size = 300 } = {}) {
  const C = { skin: hex(d.skin, '#f0c9a0'), main: hex(d.main, '#4a2f80'), accent: hex(d.accent, '#f2755c'), dark: hex(d.dark, '#26262f'), extra: hex(d.extra, '#e6bd6a') }
  const S = silhouette ? '#14163a' : null, col = (k) => S || C[k]
  const [tw, off] = TURN[view] || TURN.front
  const [lean, aL, aR, lL, lR] = POSES[pose] || POSES.stand
  const heads = clamp(+d.heads || 3, 1.8, 8)
  const hh = clamp((size / heads) * (+d.headSize || 1), 24, size * 0.62), rest = size - hh * 0.94
  const torso = rest * (heads < 3 ? 0.58 : 0.46), leg = rest - torso
  const w = (d.shape === 'circle' ? 0.5 : d.shape === 'square' ? 0.46 : 0.56) * (torso * 0.62 + hh * 0.42) * (+d.width || 1) * tw
  const lw = clamp(size * 0.028 + w * 0.06, 6, 22), y0 = -leg, y1 = -leg - torso
  let o = ''
  const line = (x1, y1_, x2, y2, c, wd) => `<path d="M${n(x1)} ${n(y1_)}L${n(x2)} ${n(y2)}" stroke="${c}" stroke-width="${n(wd)}" stroke-linecap="round" fill="none"/>`
  const limbLeg = (s, a) => { const hx = s * w * 0.34, fx = hx + Math.sin(a) * leg * s * (view === 'side' ? 1.1 : 1), fy = -Math.abs(Math.sin(a)) * leg * 0.16 - 4; const toe = view === 'back' ? 0 : (off ? 1 : s) * lw * 0.7; return line(hx, y0 - 2, fx, fy, col('dark'), lw) + `<ellipse cx="${n(fx + toe)}" cy="${n(fy)}" rx="${n(lw * 1.15)}" ry="${n(lw * 0.62)}" fill="${col('dark')}"/>` }
  const arm = (s, a) => { const sh = d.shape === 'triangle' ? 0.94 : d.shape === 'circle' ? 0.72 : 0.96, sx = s * w * sh * (view === 'side' ? 0.1 : 1), sy = y1 + torso * (d.shape === 'circle' ? 0.34 : 0.16), L = torso * 0.86, ex = sx + s * Math.sin(a) * L, ey = sy + Math.cos(a) * L; return line(sx, sy, ex, ey, d.costume === 'coat' ? col('accent') : col('main'), lw * 0.92) + `<circle cx="${n(ex)}" cy="${n(ey)}" r="${n(lw * 0.66)}" fill="${col('skin')}"/>` }
  const body = (c, k = 1) => d.shape === 'circle' ? `<ellipse cx="0" cy="${n((y0 + y1) / 2)}" rx="${n(w * k)}" ry="${n(torso * 0.54 * k)}" fill="${c}"/>` : d.shape === 'square' ? `<rect x="${n(-w * k)}" y="${n(y1)}" width="${n(w * 2 * k)}" height="${n(torso * (k > 1 ? 1.04 : 1))}" rx="${n(w * 0.14)}" fill="${c}"/>` : `<path d="M${n(-w * k)} ${n(y1 + 4)}Q0 ${n(y1 - 8)} ${n(w * k)} ${n(y1 + 4)}L${n(w * 0.4 * k)} ${n(y0 + 2)}H${n(-w * 0.4 * k)}Z" fill="${c}"/>`
  if (d.costume === 'cape') o += `<path d="M${n(-w * 0.7)} ${n(y1 + 4)}H${n(w * 0.7)}L${n(w * 1.35)} ${n(-leg * 0.25)}Q0 ${n(-leg * 0.05)} ${n(-w * 1.35)} ${n(-leg * 0.25)}Z" fill="${col('accent')}"/>`
  o += limbLeg(-1, lL) + limbLeg(1, lR) + arm(-1, aL) + body(col('main'))
  if (!S) {
    const mid = (y0 + y1) / 2
    if (d.costume === 'belt') o += `<path d="M${n(-w * (d.shape === 'triangle' ? 0.6 : 0.97))} ${n(mid + torso * 0.18)}H${n(w * (d.shape === 'triangle' ? 0.6 : 0.97))}" stroke="${C.dark}" stroke-width="${n(lw * 0.7)}"/><rect x="${n(-lw * 0.6)}" y="${n(mid + torso * 0.18 - lw * 0.5)}" width="${n(lw * 1.2)}" height="${n(lw)}" fill="${C.extra}"/>`
    if (d.costume === 'apron' && view !== 'back') o += `<path d="M${n(-w * 0.42)} ${n(y1 + torso * 0.24)}H${n(w * 0.42)}V${n(y0)}Q0 ${n(y0 + leg * 0.2)} ${n(-w * 0.42)} ${n(y0)}Z" fill="${C.extra}"/>`
    if (d.costume === 'coat') o += body(C.accent, 1.05) + (view === 'back' ? '' : `<path d="M${n(-w * 0.2)} ${n(y1 + 3)}L0 ${n(y1 + torso * 0.5)}L${n(w * 0.2)} ${n(y1 + 3)}Z" fill="${C.main}"/><circle cx="0" cy="${n(y1 + torso * 0.64)}" r="${n(lw * 0.24)}" fill="${C.extra}"/><circle cx="0" cy="${n(y1 + torso * 0.82)}" r="${n(lw * 0.24)}" fill="${C.extra}"/>`)
  } else if (d.costume === 'coat') o += body(S, 1.05)
  o += arm(1, aR)
  // head
  const r = hh / 2, cy = y1 - r * 0.86, hw = r * (d.shape === 'square' ? 0.98 : 1) * (view === 'side' ? 0.96 : 1), f = r * off
  const head = d.shape === 'square' ? `<rect x="${n(-hw)}" y="${n(cy - r)}" width="${n(hw * 2)}" height="${n(r * 2)}" rx="${n(r * 0.34)}" fill="${col('skin')}"/>` : d.shape === 'triangle' ? `<path d="M${n(-hw)} ${n(cy - r * 0.3)}Q${n(-hw)} ${n(cy - r)} 0 ${n(cy - r)}T${n(hw)} ${n(cy - r * 0.3)}Q${n(hw * 0.8)} ${n(cy + r * 0.7)} ${n(f * 0.14)} ${n(cy + r * 1.06)}Q${n(-hw * 0.8)} ${n(cy + r * 0.7)} ${n(-hw)} ${n(cy - r * 0.3)}Z" fill="${col('skin')}"/>` : `<ellipse cx="0" cy="${n(cy)}" rx="${n(hw)}" ry="${n(r)}" fill="${col('skin')}"/>`
  let h = ''
  const hair = col('dark')
  if (d.hair === 'long') h += `<path d="M${n(-hw * 1.08)} ${n(cy - r * 0.1)}V${n(cy + r * 1.7)}Q0 ${n(cy + r * 1.95)} ${n(hw * (view === 'side' ? 0.2 : 1.08))} ${n(cy + r * 1.7)}V${n(cy - r * 0.1)}Z" fill="${hair}"/>`
  const ear = (s) => d.ears === 'round' ? `<circle cx="${n(s * hw * 0.82)}" cy="${n(cy - r * 0.84)}" r="${n(r * 0.36)}" fill="${col('skin')}"/>` : d.ears === 'pointed' ? `<path d="M${n(s * hw * 0.35)} ${n(cy - r * 0.88)}L${n(s * hw * 0.98)} ${n(cy - r * 1.6)}L${n(s * hw * 0.98)} ${n(cy - r * 0.3)}Z" fill="${col('skin')}"/>` : d.ears === 'long' ? `<ellipse cx="${n(s * hw * 0.44)}" cy="${n(cy - r * 1.5)}" rx="${n(r * 0.2)}" ry="${n(r * 0.74)}" transform="rotate(${s * 11} ${n(s * hw * 0.44)} ${n(cy - r)})" fill="${col('skin')}"/>` : ''
  h += ear(-1) + ear(1) + head
  const top = (k, dy = 0) => `<path d="M${n(-hw * 1.05)} ${n(cy - r * 0.08 + dy)}Q${n(-hw * 1.12)} ${n(cy - r * 1.14)} 0 ${n(cy - r * 1.14)}T${n(hw * 1.05)} ${n(cy - r * 0.08 + dy)}Q${n(hw * 0.55 + f * 0.3)} ${n(cy - r * k)} ${n(f * 0.3)} ${n(cy - r * k)}T${n(-hw * 1.05)} ${n(cy - r * 0.08 + dy)}Z" fill="${hair}"/>`
  if (view === 'back' && ['bob', 'long', 'curls', 'cap'].includes(d.hair)) h += `<ellipse cx="0" cy="${n(cy)}" rx="${n(hw * 1.05)}" ry="${n(r * 1.02)}" fill="${d.hair === 'cap' ? col('accent') : hair}"/>`
  else {
    if (d.hair === 'bob') h += `<path d="M${n(-hw * 1.14)} ${n(cy + r * 0.66)}Q${n(-hw * 1.24)} ${n(cy - r * 1.16)} 0 ${n(cy - r * 1.16)}T${n(hw * 1.14)} ${n(cy + r * 0.66)}L${n(hw * 0.84)} ${n(cy + r * 0.66)}V${n(cy - r * 0.3)}Q${n(f * 0.3)} ${n(cy - r * 0.58)} ${n(-hw * 0.84)} ${n(cy - r * 0.3)}V${n(cy + r * 0.66)}Z" fill="${hair}"/>`
    if (d.hair === 'long') h += top(0.62)
    if (d.hair === 'curls') for (let i = 0; i < 9; i++) { const a = Math.PI + (i / 8) * Math.PI; h += `<circle cx="${n(Math.cos(a) * hw * 0.95)}" cy="${n(cy - r * 0.18 + Math.sin(a) * r * 0.86)}" r="${n(r * 0.3)}" fill="${hair}"/>` }
    if (d.hair === 'cap') h += `<path d="M${n(-hw * 1.06)} ${n(cy - r * 0.26)}Q${n(-hw)} ${n(cy - r * 1.24)} 0 ${n(cy - r * 1.24)}T${n(hw * 1.06)} ${n(cy - r * 0.26)}Z" fill="${col('accent')}"/><path d="M${n(off ? -hw * 0.2 : -hw * 0.9)} ${n(cy - r * 0.28)}H${n(hw * (off ? 1.7 : 0.9))}" stroke="${col('accent')}" stroke-width="${n(r * 0.16)}" stroke-linecap="round"/>`
  }
  if (d.hair === 'tuft') h += `<path d="M${n(-r * 0.3)} ${n(cy - r * 0.9)}Q${n(-r * 0.2)} ${n(cy - r * 1.6)} ${n(r * 0.36)} ${n(cy - r * 1.5)}Q${n(r * 0.04)} ${n(cy - r * 1.3)} ${n(r * 0.3)} ${n(cy - r * 0.9)}Z" fill="${hair}"/>`
  if (!S && view !== 'back') {
    const [by, ba, open, mouth] = EXPRESSIONS[expression] || EXPRESSIONS.neutral
    const ex = r * 0.38 * (1 - off * 0.34), ey = cy + r * 0.06, er = r * (d.eyes === 'dot' ? 0.09 : 0.19), fx = f * 0.5
    for (const s of view === 'side' ? [1] : [-1, 1]) {
      const X = fx + s * ex * (s < 0 && off ? 0.9 : 1), lid = d.eyes === 'sleepy' ? 0.55 : 1, hhE = er * 1.15 * open * lid
      if (d.eyes === 'dot') h += `<ellipse cx="${n(X)}" cy="${n(ey)}" rx="${n(er)}" ry="${n(er * open)}" fill="${C.dark}"/>`
      else h += `${d.eyes === 'sharp' ? `<path d="M${n(X - er * 1.25)} ${n(ey + hhE * 0.5)}Q${n(X)} ${n(ey - hhE * 1.5)} ${n(X + er * 1.25)} ${n(ey - s * hhE * 0.5)}Q${n(X)} ${n(ey + hhE)} ${n(X - er * 1.25)} ${n(ey + hhE * 0.5)}Z" fill="#fff"/>` : `<ellipse cx="${n(X)}" cy="${n(ey)}" rx="${n(er)}" ry="${n(hhE)}" fill="#fff"/>`}<ellipse cx="${n(X + off * er * 0.34)}" cy="${n(ey)}" rx="${n(er * 0.52)}" ry="${n(Math.min(er * 0.6, hhE * 0.9))}" fill="${C.dark}"/>`
      const b = r * 0.24, yy = ey - r * 0.36 + by * r * 0.022; h += `<path d="M${n(X - b)} ${n(yy - s * -ba * b)}L${n(X + b)} ${n(yy + s * -ba * b)}" stroke="${C.dark}" stroke-width="${n(r * 0.075)}" stroke-linecap="round"/>`
    }
    const my = cy + r * 0.52, mw = r * 0.26, mx = fx * 1.05
    h += `<path d="M${n(mx)} ${n(cy + r * 0.2)}q${n(r * (off ? 0.16 : 0.07))} ${n(r * 0.12)} ${n(-r * 0.02)} ${n(r * 0.14)}" stroke="${C.dark}" stroke-opacity=".5" stroke-width="${n(r * 0.05)}" fill="none" stroke-linecap="round"/>`
    h += Math.abs(mouth) > 1.3 ? `<ellipse cx="${n(mx)}" cy="${n(my + r * 0.03)}" rx="${n(mw * (mouth > 0 ? 0.5 : 0.75))}" ry="${n(r * (mouth > 0 ? 0.19 : 0.11))}" fill="${C.dark}"/>` : mouth >= 1 ? `<path d="M${n(mx - mw)} ${n(my - r * 0.04)}Q${n(mx)} ${n(my + r * 0.42)} ${n(mx + mw)} ${n(my - r * 0.04)}Z" fill="${C.dark}"/>` : `<path d="M${n(mx - mw)} ${n(my)}Q${n(mx)} ${n(my + mouth * r * 0.28)} ${n(mx + mw)} ${n(my - (expression === 'sly' ? r * 0.1 : 0))}" stroke="${C.dark}" stroke-width="${n(r * 0.07)}" fill="none" stroke-linecap="round"/>`
  }
  o += `<g transform="rotate(${pose === 'think' ? 7 : 0} 0 ${n(y1)})">${h}</g>`
  if (d.costume === 'scarf') o += `<path d="M${n(-hw * 0.56)} ${n(y1 + 2)}Q0 ${n(y1 + lw * 0.9)} ${n(hw * 0.56)} ${n(y1 + 2)}" stroke="${col('accent')}" stroke-width="${n(lw)}" stroke-linecap="round" fill="none"/><path d="M${n(-hw * 0.5)} ${n(y1 + 4)}q${n(-lw * 2)} ${n(torso * 0.2)} ${n(-lw * 1.3)} ${n(torso * 0.46)}" stroke="${col('accent')}" stroke-width="${n(lw * 0.9)}" stroke-linecap="round" fill="none"/>`
  return `<g transform="rotate(${n(lean * 57)}) translate(0 ${pose === 'jump' ? n(-size * 0.1) : 0})">${o}</g>`
}
export const figureDoc = (d, opt = {}, w = 300, h = 360) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${-150} ${-345} 300 360">${figure(d, opt)}</svg>`
