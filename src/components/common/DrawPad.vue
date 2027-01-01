<script setup>
/** Paper with pen, eraser, undo and upload. v-model is a compact image data URL ('' = blank). */
import { ref, onMounted, watch } from 'vue'
import { useQuasar } from 'quasar'
import { useLocalized } from '@/composables/useLocalized'
const model = defineModel({ type: String, default: '' })
const props = defineProps({ ratio: { type: Number, default: 16 / 9 }, upload: { type: Boolean, default: true }, under: { type: Function, default: null }, width: { type: Number, default: 640 } })
const { t } = useLocalized()
const $q = useQuasar()
const cv = ref(null), file = ref(null)
const color = ref('#26262f'), size = ref(4), erase = ref(false)
const COLORS = ['#26262f', '#4a2f80', '#f2755c', '#e6bd6a', '#2f7f86', '#9a9aa6']
const W = props.width, H = Math.round(W / props.ratio)
const undo = ref([]), guide = ref(null), showGuide = ref(true)
/** The guide lies over the paper but is never part of the saved drawing. */
const paintGuide = () => { const g = guide.value; if (!g || !props.under) return; g.width = W; g.height = H; props.under(g.getContext('2d'), W, H) }
let ctx, last = null, sent = null
const paper = () => { ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#fffdf7'; ctx.fillRect(0, 0, W, H) }
const load = (src) => { paper(); if (src) { const i = new Image(); i.onload = () => ctx.drawImage(i, 0, 0, W, H); i.src = src } }
const commit = () => { sent = cv.value.toDataURL('image/jpeg', 0.72); model.value = sent }
const snap = () => { undo.value.push(cv.value.toDataURL('image/jpeg', 0.8)); if (undo.value.length > 20) undo.value.shift() }
const at = (e) => { const r = cv.value.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H] }
const down = (e) => { if (e.button > 0) return; cv.value.setPointerCapture(e.pointerId); snap(); last = at(e); stroke(e) }
const stroke = (e) => {
  if (!last) return
  for (const ev of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) {
    const p = at(ev), k = ev.pointerType === 'pen' ? 0.4 + ev.pressure * 1.2 : 1
    ctx.strokeStyle = erase.value ? '#fffdf7' : color.value; ctx.lineWidth = (erase.value ? size.value * 5 : size.value) * k; ctx.lineCap = ctx.lineJoin = 'round'
    ctx.beginPath(); ctx.moveTo(...last); ctx.lineTo(p[0] + 0.01, p[1]); ctx.stroke(); last = p
  }
}
const up = () => { if (last) { last = null; commit() } }
const back = () => { const s = undo.value.pop(); if (s) { load(s); sent = s; model.value = s } }
const clear = () => { snap(); paper(); sent = ''; model.value = '' }
const pick = (e) => {
  const f = e.target.files[0]; e.target.value = ''
  if (!f) return
  if (!f.type.startsWith('image/')) { $q.notify({ type: 'negative', message: t('pad.notImage') }); return }
  const i = new Image(), url = URL.createObjectURL(f)
  i.onload = () => { snap(); paper(); const k = Math.min(W / i.width, H / i.height); ctx.drawImage(i, (W - i.width * k) / 2, (H - i.height * k) / 2, i.width * k, i.height * k); URL.revokeObjectURL(url); commit() }
  i.onerror = () => $q.notify({ type: 'negative', message: t('pad.notImage') })
  i.src = url
}
onMounted(() => { cv.value.width = W; cv.value.height = H; ctx = cv.value.getContext('2d'); load(model.value); paintGuide() })
watch(() => props.under, paintGuide)
watch(model, (v) => { if (v !== sent) { sent = v; undo.value = []; load(v) } })
</script>

<template>
  <div>
    <div class="sheet"><canvas ref="cv" class="pad" :style="{ aspectRatio: ratio }" role="img" :aria-label="t('pad.label')" @pointerdown="down" @pointermove="stroke" @pointerup="up" @pointercancel="up" /><canvas v-show="under && showGuide" ref="guide" class="guide" aria-hidden="true" /></div>
    <div class="bar" role="toolbar" :aria-label="t('pad.tools')">
      <button v-for="c in COLORS" :key="c" type="button" class="sw" :class="{ on: !erase && color === c }" :style="{ background: c }" :aria-label="t('pad.color', { c })" :aria-pressed="!erase && color === c" @click="color = c; erase = false" />
      <q-btn flat round dense class="q-ml-xs" :class="{ sel: erase }" :aria-pressed="erase" :aria-label="t('pad.eraser')" @click="erase = !erase"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M16.2 3.6 21 8.4 11.4 18H21v2H7.4L3 15.6zM5.8 15.6 8.2 18h.4l3.2-3.2-3.2-3.2z" /></svg></q-btn>
      <label class="sz"><span class="small">{{ t('pad.size') }}</span><input v-model.number="size" type="range" min="1" max="14"></label>
      <q-btn flat round dense icon="undo" :disable="!undo.length" :aria-label="t('pad.undo')" @click="back" />
      <q-btn flat round dense icon="delete_outline" :aria-label="t('pad.clear')" @click="clear" />
      <q-btn v-if="upload" flat no-caps dense icon="upload" :label="t('pad.upload')" @click="file.click()" />
      <q-btn v-if="under" flat no-caps dense :icon="showGuide ? 'visibility' : 'visibility_off'" :label="t('pad.guide')" :aria-pressed="showGuide" @click="showGuide = !showGuide" />
      <input ref="file" type="file" accept="image/*" hidden @change="pick">
    </div>
  </div>
</template>

<style scoped>
.pad{display:block;width:100%;background:#fffdf7;border-radius:var(--r);touch-action:none;cursor:crosshair;border:1px solid var(--line)}
.sheet{position:relative}.guide{position:absolute;inset:0;width:100%;height:100%;opacity:.3;pointer-events:none;mix-blend-mode:multiply}
.bar{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:8px}
.sw{width:34px;height:34px;border-radius:50%;border:2px solid var(--line);cursor:pointer}
.sw.on{outline:3px solid var(--hot);outline-offset:2px}
.sel{background:var(--accent);color:var(--accent-ink)}
.sz{display:flex;align-items:center;gap:8px}.sz input{width:90px;accent-color:var(--accent)}
.bar :deep(.q-btn .q-icon){min-width:22px}
</style>
