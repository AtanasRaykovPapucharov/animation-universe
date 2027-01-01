<script setup>
/**
 * Generated title card. Abstract and original: the same id always gives the same picture.
 * It stands in for posters and photographs, which this app does not have the rights to ship.
 */
import { computed } from 'vue'
import { seeded } from '@/engine/math'
const props = defineProps({ seed: { type: String, required: true }, title: { type: String, default: '' }, sub: { type: [String, Number], default: '' }, kind: { type: String, default: 'film' }, tech: { type: String, default: '' }, shape: { type: String, default: '' }, big: Boolean })
const PALS = [['#14163a', '#4a2f80', '#e6bd6a', '#f5eddc'], ['#f2755c', '#14163a', '#f5eddc', '#e6bd6a'], ['#e6bd6a', '#4a2f80', '#14163a', '#f2755c'], ['#4a2f80', '#f2755c', '#f5eddc', '#e6bd6a'], ['#26262f', '#e6bd6a', '#f5eddc', '#f2755c'], ['#1f5a66', '#f5eddc', '#f2755c', '#14163a'], ['#f5eddc', '#14163a', '#f2755c', '#4a2f80'], ['#7b2f4a', '#e6bd6a', '#14163a', '#f5eddc']]
const art = computed(() => {
  const r = seeded(props.seed), p = PALS[Math.floor(r() * PALS.length)], [bg, a, c, d] = p
  const n = (x) => x.toFixed(1)
  let s = `<rect width="300" height="400" fill="${bg}"/>`
  if (props.kind === 'character') {
    const sh = props.shape, k = 78 + r() * 20
    const one = (x, y, z, col) => sh === 'square' ? `<rect x="${n(x - z)}" y="${n(y - z)}" width="${n(z * 2)}" height="${n(z * 2)}" rx="${n(z * 0.08)}" fill="${col}"/>` : sh === 'triangle' ? `<path d="M${n(x)} ${n(y - z * 1.15)}L${n(x + z * 1.1)} ${n(y + z * 0.85)}L${n(x - z * 1.1)} ${n(y + z * 0.85)}Z" fill="${col}"/>` : sh === 'circle' ? `<circle cx="${n(x)}" cy="${n(y)}" r="${n(z)}" fill="${col}"/>` : `<path d="M${n(x - z)} ${n(y + z)}V${n(y)}A${n(z)} ${n(z)} 0 0 1 ${n(x + z)} ${n(y)}V${n(y + z)}Z" fill="${col}"/>`
    s += one(150, 300, k * 1.15, a) + one(150, 165, k * 0.82, c)
    const e = 9 + r() * 7, g = 22 + r() * 10
    s += `<ellipse cx="${n(150 - g)}" cy="165" rx="${n(e * 0.75)}" ry="${n(e)}" fill="${bg}"/><ellipse cx="${n(150 + g)}" cy="165" rx="${n(e * 0.75)}" ry="${n(e)}" fill="${bg}"/>`
  } else if (props.kind === 'animator') {
    for (let i = 0; i < 5; i++) s += `<path d="M${n(-20 + r() * 40)} ${n(60 + i * 66)}Q${n(r() * 300)} ${n(r() * 400)} ${n(300 + r() * 20)} ${n(40 + i * 62)}" fill="none" stroke="${[a, c, d][i % 3]}" stroke-width="${n(3 + r() * 16)}" stroke-linecap="round"/>`
  } else if (props.kind === 'studio') {
    const cols = 4 + Math.floor(r() * 3), w = 300 / cols
    for (let i = 0; i < cols; i++) { const h = 110 + r() * 200; s += `<rect x="${n(i * w)}" y="${n(400 - h)}" width="${n(w + 1)}" height="${n(h)}" fill="${[a, c, d][i % 3]}"/>`; for (let y = 400 - h + 16; y < 380; y += 26) if (r() > 0.45) s += `<rect x="${n(i * w + w * 0.25)}" y="${n(y)}" width="${n(w * 0.5)}" height="9" fill="${bg}"/>` }
  } else {
    const m = ({ silhouette: 2, cutout: 3, clay: 5, puppet: 5, stopmotion: 5, cgi: 6, experimental: 1, limited: 4, mixed: 7, roto: 1 })[props.tech] ?? Math.floor(r() * 3)
    if (m === 0 || m === 2) { const y = 120 + r() * 60; s += `<circle cx="${n(70 + r() * 160)}" cy="${n(y)}" r="${n(40 + r() * 44)}" fill="${c}"/>`; for (let i = 0; i < 4; i++) { const b = 190 + i * 50; s += `<path d="M0 ${b}Q${n(40 + r() * 60)} ${n(b - 30 - r() * 60)} 150 ${n(b - r() * 20)}T300 ${n(b - r() * 30)}V400H0Z" fill="${[a, d, bg, a][i]}" opacity="${m === 2 ? 1 : 0.9}"/>` } if (m === 2) for (let i = 0; i < 7; i++) { const x = r() * 300; s += `<path d="M${n(x)} 400L${n(x + (r() - 0.5) * 20)} ${n(150 + r() * 120)}" stroke="${bg}" stroke-width="${n(3 + r() * 7)}"/>` } }
    if (m === 1) for (let i = 9; i > 0; i--) s += `<circle cx="${n(150 + (r() - 0.5) * 30)}" cy="${n(180 + (r() - 0.5) * 30)}" r="${i * 24}" fill="${[a, c, bg, d][i % 4]}"/>`
    if (m === 3) for (let i = 0; i < 6; i++) { let q = ''; const cx = 30 + r() * 240, cy = 60 + r() * 260, R = 40 + r() * 70; for (let k = 0; k < 7; k++) { const t = k / 7 * 6.28; q += `${k ? 'L' : 'M'}${n(cx + Math.cos(t) * R * (0.6 + r() * 0.6))} ${n(cy + Math.sin(t) * R * (0.6 + r() * 0.6))}` } s += `<path d="${q}Z" fill="${[a, c, d][i % 3]}"/>` }
    if (m === 4) { s += `<rect x="0" y="${n(180 + r() * 60)}" width="300" height="240" fill="${a}"/>`; for (let i = 0; i < 5; i++) { const x = 20 + r() * 220, y = 50 + r() * 230, z = 26 + r() * 54; s += [`<rect x="${n(x)}" y="${n(y)}" width="${n(z * 1.3)}" height="${n(z)}" fill="${[c, d][i % 2]}"/>`, `<circle cx="${n(x)}" cy="${n(y)}" r="${n(z * 0.6)}" fill="${[c, d][i % 2]}"/>`, `<path d="M${n(x)} ${n(y)}l${n(z)} ${n(z)}h${n(-z * 2)}z" fill="${[c, d][i % 2]}"/>`][i % 3] } }
    if (m === 5) for (let i = 0; i < 9; i++) { const x = 30 + r() * 240, y = 330 - r() * 230, z = 22 + r() * 44; s += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(z * 1.1)}" ry="${n(z)}" fill="${[a, c, d][i % 3]}"/><path d="M${n(x - z * 0.4)} ${n(y - z * 0.3)}q${n(z * 0.4)} ${n(-z * 0.35)} ${n(z * 0.8)} 0" fill="none" stroke="${bg}" stroke-width="2.5" opacity=".45"/>` }
    if (m === 6) { const hy = 200 + r() * 40; for (let i = -8; i <= 8; i++) s += `<path d="M150 ${n(hy)}L${150 + i * 70} 400" stroke="${a}" stroke-width="2"/>`; for (let i = 1; i < 9; i++) { const y = hy + (i / 8) ** 2 * (400 - hy); s += `<path d="M0 ${n(y)}H300" stroke="${a}" stroke-width="2"/>` } const x = 90 + r() * 120, z = 56 + r() * 26; s += `<circle cx="${n(x)}" cy="${n(hy - 20)}" r="${n(z)}" fill="${c}"/><path d="M${n(x)} ${n(hy - 20 - z)}a${n(z)} ${n(z)} 0 0 1 0 ${n(z * 2)}a${n(z * 0.5)} ${n(z)} 0 0 0 0 ${n(-z * 2)}" fill="${d}"/>` }
    if (m === 7) { s += `<path d="M0 400L${n(100 + r() * 80)} 0H300V400Z" fill="${a}"/>`; for (let y = 0; y < 14; y++) for (let x = 0; x < 12; x++) { const z = (x / 12) * (y / 14) * 11; if (z > 1) s += `<circle cx="${x * 26 + (y % 2) * 13}" cy="${y * 30}" r="${n(z)}" fill="${c}"/>` } s += `<circle cx="${n(60 + r() * 90)}" cy="${n(110 + r() * 80)}" r="52" fill="${d}"/>` }
  }
  return { s, bg }
})
const initials = computed(() => props.title.split(/[\s-]+/).filter((w) => /^\p{Lu}/u.test(w)).map((w) => w[0]).slice(0, 2).join(''))
</script>

<template>
  <div class="plate" :class="[kind, { big }]">
    <!-- eslint-disable-next-line vue/no-v-html : numbers and palette values only -->
    <svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true" v-html="art.s" />
    <span v-if="kind === 'animator'" class="ini" aria-hidden="true">{{ initials }}</span>
    <span class="cap"><b>{{ title }}</b><i v-if="sub">{{ sub }}</i></span>
  </div>
</template>

<style scoped>
.plate{position:relative;aspect-ratio:3/4;overflow:hidden;border-radius:var(--r);isolation:isolate;background:#14163a}
svg{position:absolute;inset:0;width:100%;height:100%}
.cap{position:absolute;inset:auto 0 0;padding:12px 14px 13px;background:#14163a;color:#f5eddc;display:flex;flex-direction:column;gap:2px}
.cap b{font-family:var(--font-display);font-weight:400;font-size:1.14rem;line-height:1.14;overflow-wrap:break-word;hyphens:auto}
.cap i{font-style:normal;font-size:.92rem;color:#c3bfdc}
.ini{position:absolute;inset:0 0 62px;display:grid;place-items:center;font-family:var(--font-display);font-size:5rem;color:#f5eddc;text-shadow:0 0 22px #14163a,0 0 6px #14163a}
.studio{aspect-ratio:4/3}
.big .cap b{font-size:1.7rem}
</style>
