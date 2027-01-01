<script setup>
/** Six drawings of one jump. Tap two to swap them; the flip-book above plays the current order. */
import { ref, computed, onMounted } from 'vue'
import { useLocalized } from '@/composables/useLocalized'
import { drawMig, jumpPose } from '@/engine/mig'
import { shuffle } from '@/services/quizEngine'
import AnimStage from '@/components/animation/AnimStage.vue'
const emit = defineEmits(['solved'])
const { t } = useLocalized()
const T = [0.02, 0.2, 0.36, 0.51, 0.68, 0.79]
const order = ref([0, 1, 2, 3, 4, 5]), pick = ref(-1), cells = ref([]), done = ref(false)
const pose = (c, w, h, i, x = 0.5) => { const q = jumpPose(T[i], 1, 52), s = h / 232; c.fillStyle = '#fffdf7'; c.fillRect(0, 0, w, h); c.fillStyle = '#d9cfb8'; c.fillRect(0, h * 0.9, w, 2); drawMig(c, { ...q, x: w * x, y: h * 0.9 + q.y * s, s }, { style: 'pencil', ink: '#26262f' }) }
const flip = (c, w, h, f) => { const k = Math.floor(f / 5) % 7; const i = order.value[Math.min(5, k)]; pose(c, w, h, i, 0.3 + Math.min(5, k) * 0.08) }
const paint = () => order.value.forEach((i, n) => { const c = cells.value[n]; if (!c) return; c.width = 180; c.height = 220; pose(c.getContext('2d'), 180, 220, i) })
const tap = (n) => {
  if (done.value) return
  if (pick.value < 0) { pick.value = n; return }
  const a = [...order.value];[a[n], a[pick.value]] = [a[pick.value], a[n]]; order.value = a; pick.value = -1; paint()
  if (a.every((v, i) => v === i)) { done.value = true; emit('solved') }
}
onMounted(() => { do order.value = shuffle([0, 1, 2, 3, 4, 5]); while (order.value.filter((v, i) => v === i).length > 1); paint() })
const say = computed(() => (done.value ? t('puzzle.orderDone') : pick.value < 0 ? t('puzzle.order') : t('puzzle.orderPick')))
</script>

<template>
  <div>
    <div class="flip"><anim-stage :draw="flip" :frames="35" ratio="16 / 7" :label="t('puzzle.orderLabel')" /></div>
    <p aria-live="polite" class="q-my-sm"><b>{{ say }}</b></p>
    <div class="cells"><button v-for="(v, n) in order" :key="n" type="button" :class="{ on: pick === n, ok: done }" :aria-label="t('puzzle.drawing', { n: n + 1 })" @click="tap(n)"><canvas :ref="(el) => { cells[n] = el }" /></button></div>
  </div>
</template>

<style scoped>
.cells{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px}
.cells button{padding:0;border:3px solid transparent;border-radius:var(--r);background:none;cursor:pointer}
.cells canvas{display:block;width:100%;border-radius:3px}
.on{border-color:var(--hot)!important}.ok{border-color:var(--accent)!important}
@media(max-width:560px){.cells{grid-template-columns:repeat(3,minmax(0,1fr))}}
</style>
