<script setup>
/** One principle demo, alone or split: left half without it, right half with the chosen settings. */
import { reactive, computed, ref } from 'vue'
import { DEMOS } from '@/engine/principles'
import { useLocalized } from '@/composables/useLocalized'
import AnimStage from './AnimStage.vue'
const props = defineProps({ id: { type: String, required: true }, compare: Boolean, sliders: Boolean, ratio: { type: String, default: '16 / 10' }, controls: { type: Boolean, default: true }, quiet: Boolean })
const emit = defineEmits(['touch'])
const { t, L } = useLocalized()
const demo = DEMOS[props.id]
const defs = () => Object.fromEntries(demo.params.map((p) => [p.key, p.def]))
const p = reactive(defs())
const stage = ref(null)
const offP = computed(() => ({ ...p, ...demo.off }))
const total = computed(() => Math.max(demo.frames(p), props.compare ? demo.frames(offP.value) : 0))
const draw = computed(() => {
  const v = { ...p }, o = offP.value, both = props.compare, a = t('lab.without'), b = t('lab.with'), quiet = props.quiet
  return (c, w, h, f) => {
    if (!both) { demo.draw(c, w, h, f % demo.frames(v), v); return }
    const split = (x, prm, label) => { c.save(); c.beginPath(); c.rect(x, 0, w / 2, h); c.clip(); c.translate(x, 0); demo.draw(c, w / 2, h, f % demo.frames(prm), prm); if (!quiet) { c.globalAlpha = 1; c.fillStyle = '#f5eddc'; c.textAlign = 'left'; c.font = `600 ${Math.max(13, h * 0.036)}px "Sofia Sans Variable", sans-serif`; c.fillText(label, 14, h * 0.075) } c.restore() }
    split(0, o, a); split(w / 2, v, b)
    c.fillStyle = '#f5eddc'; c.fillRect(w / 2 - 1, 0, 2, h)
  }
})
const set = (k, v) => { p[k] = v; emit('touch') }
const reset = () => Object.assign(p, defs())
</script>

<template>
  <div>
    <anim-stage ref="stage" :draw="draw" :frames="Math.round(total)" :controls="controls" :ratio="ratio" />
    <div v-if="sliders" class="sl"><div v-for="d in demo.params" :key="d.key"><div class="lb"><span>{{ L(d.label) }}</span><b>{{ +p[d.key].toFixed(2) }}</b></div><q-slider :model-value="p[d.key]" :min="d.min" :max="d.max" :step="d.step" color="deep-orange-4" :aria-label="L(d.label)" @update:model-value="(v) => set(d.key, v)" /></div><q-btn flat no-caps icon="restart_alt" :label="t('lab.reset')" @click="reset" /></div>
  </div>
</template>

<style scoped>
.sl{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px 28px;margin-top:16px;align-items:end}
.lb{display:flex;justify-content:space-between;gap:10px}.lb b{font-variant-numeric:tabular-nums}
</style>
