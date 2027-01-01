<script setup>
import { ref, computed, onMounted } from 'vue'
import { useLocalized } from '@/composables/useLocalized'
import { drawMig, runPose } from '@/engine/mig'
import { lerp, inQuad } from '@/engine/math'
import { star } from '@/engine/scene'
import AnimStage from '@/components/animation/AnimStage.vue'
import SequencePuzzle from './SequencePuzzle.vue'
const props = defineProps({ type: { type: String, required: true }, solved: Boolean })
const emit = defineEmits(['solved'])
const { t } = useLocalized()
const msg = ref('')
const win = (k) => { msg.value = t(k); emit('solved') }

// missing: which pose fits between two others
const OPT = [0.58, 0.25, 0.9]
const opts = ref([])
const mini = (el, ph, ask) => { if (!el || el.dataset.p === String(ph)) return; el.dataset.p = ph; el.width = 200; el.height = 220; const c = el.getContext('2d'); c.fillStyle = '#fffdf7'; c.fillRect(0, 0, 200, 220); if (ask) { c.fillStyle = '#4a2f80'; c.font = '90px "Yeseva One"'; c.textAlign = 'center'; c.fillText('?', 100, 140); return } const q = runPose(ph); drawMig(c, { ...q, x: 100, y: 196 + q.y, s: 1.35 }, { style: 'pencil', ink: '#26262f' }) }
const choose = (p) => { if (p === 0.25) win('puzzle.missingDone'); else msg.value = t('puzzle.missingNo') }

// timing: find the weight of light
const frames = ref(6)
const fall = computed(() => { const n = frames.value; return (c, w, h, f) => { c.fillStyle = '#1a1c4c'; c.fillRect(0, 0, w, h); const g = h * 0.86; c.fillStyle = '#35307a'; c.fillRect(0, g, w, h); c.fillRect(0, h * 0.2, w * 0.34, 10); const k = Math.min(1, f / n), y = lerp(h * 0.2, g, inQuad(k) * 0.75 + k * 0.25), x = w * 0.34 + k * w * 0.16; for (let i = 0; i <= n; i++) { const q = i / n; c.fillStyle = '#e6bd6a'; c.globalAlpha = 0.6; c.fillRect(w * 0.9, lerp(h * 0.2, g, inQuad(q) * 0.75 + q * 0.25), 18, 2) } c.globalAlpha = 1; drawMig(c, { x, y, s: h / 420, rot: k < 1 ? k * 1.2 : 0, sy: k === 1 ? 0.8 : 1, sx: k === 1 ? 1.15 : 1, armL: -2, armR: 2, mouth: k < 1 ? 1.5 : 0.1, scarf: [1, 2, 3, 4, 5].map(() => (k < 1 ? -1 : 1)) }); star(c, x, y - 30, 2) } })
const tryTiming = () => { const n = frames.value; if (n >= 13 && n <= 18) win('puzzle.timingDone'); else msg.value = t(n < 13 ? 'puzzle.timingHeavy' : 'puzzle.timingLight') }

// pegs: register two sheets
const dx = ref(0), dy = ref(0), da = ref(0)
onMounted(() => { const s = () => (Math.random() < 0.5 ? -1 : 1); dx.value = s() * (22 + Math.round(Math.random() * 24)); dy.value = s() * (16 + Math.round(Math.random() * 18)); da.value = s() * (6 + Math.round(Math.random() * 6)); opts.value = [...OPT].sort(() => Math.random() - 0.5) })
const register = computed(() => { const X = dx.value, Y = dy.value, A = da.value; return (c, w, h, f) => {
  const u = h / 300; c.fillStyle = '#fff3cf'; c.fillRect(0, 0, w, h)
  const holes = (col) => { c.fillStyle = col; c.beginPath(); c.arc(w / 2, h * 0.93, 7 * u, 0, 7); c.fill(); for (const k of [-1, 1]) { c.beginPath(); c.roundRect(w / 2 + k * 90 * u - 16 * u, h * 0.93 - 5 * u, 32 * u, 10 * u, 5 * u); c.fill() } }
  c.strokeStyle = '#26262f'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, h * 0.8); c.lineTo(w, h * 0.8); c.stroke(); holes('#26262f')
  drawMig(c, { x: w / 2 + 48 * u, y: h * 0.8, s: 1.45 * u, flip: true, armR: 1.15, look: 0.6 }, { style: 'pencil', ink: '#26262f' })
  c.save(); c.globalAlpha = 0.72; c.translate(w / 2 + X * u, h * 0.5 + Y * u); c.rotate(A * Math.PI / 180); c.translate(-w / 2, -h * 0.5); holes('#f2755c'); drawMig(c, { x: w / 2 - 48 * u, y: h * 0.8, s: 1.45 * u, armR: 1.15, look: 0.6, ant: Math.sin(f / 16) * 0.05 }, { style: 'shadow' }); c.restore()
} })
const off = computed(() => Math.abs(dx.value) + Math.abs(dy.value) + Math.abs(da.value) * 3)
const slid = () => { if (!props.solved && off.value <= 5) { dx.value = dy.value = da.value = 0; win('puzzle.pegsDone') } }
</script>

<template>
  <section class="pz" :aria-label="t('puzzle.title')">
    <sequence-puzzle v-if="type === 'order'" @solved="emit('solved')" />
    <template v-else-if="type === 'missing'">
      <p><b>{{ t('puzzle.missing') }}</b></p>
      <div class="row3"><canvas :ref="(el) => mini(el, 0.08)" /><canvas :ref="(el) => mini(el, 9, true)" /><canvas :ref="(el) => mini(el, 0.42)" /></div>
      <p class="q-mt-md">{{ t('puzzle.missingPick') }}</p>
      <div class="row3"><button v-for="p in opts" :key="p" type="button" :aria-label="t('puzzle.option')" @click="choose(p)"><canvas :ref="(el) => mini(el, p)" /></button></div>
    </template>
    <template v-else-if="type === 'timing'">
      <p><b>{{ t('puzzle.timing') }}</b></p>
      <anim-stage :draw="fall" :frames="frames + 20" ratio="16 / 8" />
      <div class="sl q-mt-md"><label for="pz-frames">{{ t('puzzle.frames', { n: frames }) }}</label><q-slider id="pz-frames" v-model="frames" :min="4" :max="40" :step="1" snap color="deep-orange-4" :aria-label="t('puzzle.frames', { n: frames })" /><q-btn no-caps unelevated class="btn-main" :label="t('puzzle.timingTry')" @click="tryTiming" /></div>
    </template>
    <template v-else>
      <p><b>{{ t('puzzle.pegs') }}</b></p>
      <anim-stage :draw="register" ratio="16 / 9" />
      <div class="sl q-mt-md">
        <label>{{ t('puzzle.pegX') }}</label><q-slider v-model="dx" :min="-60" :max="60" color="deep-orange-4" :aria-label="t('puzzle.pegX')" @update:model-value="slid" />
        <label>{{ t('puzzle.pegY') }}</label><q-slider v-model="dy" :min="-50" :max="50" color="deep-orange-4" :aria-label="t('puzzle.pegY')" @update:model-value="slid" />
        <label>{{ t('puzzle.pegA') }}</label><q-slider v-model="da" :min="-20" :max="20" color="deep-orange-4" :aria-label="t('puzzle.pegA')" @update:model-value="slid" />
      </div>
    </template>
    <p v-if="msg" aria-live="polite" class="q-mt-md q-mb-none"><b>{{ msg }}</b></p>
    <q-btn v-if="!solved" flat no-caps dense class="q-mt-sm" :label="t('puzzle.skip')" @click="emit('solved')" />
  </section>
</template>

<style scoped>
.pz{background:var(--panel);border-radius:var(--r);padding:clamp(14px,2.5vw,24px);font-family:var(--font-ui);font-size:1rem}
.row3{display:grid;grid-template-columns:repeat(3,minmax(0,150px));gap:12px}
.row3 canvas{width:100%;display:block;border-radius:var(--r)}
.row3 button{padding:0;border:3px solid transparent;border-radius:var(--r);background:none;cursor:pointer}
.row3 button:hover{border-color:var(--hot)}
.sl{display:grid;gap:4px;max-width:520px}
</style>
